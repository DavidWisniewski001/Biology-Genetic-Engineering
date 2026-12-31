// The page's own JavaScript, as a string. It runs after the inlined Anatomy kit
// and the inlined models, so every kit function (slabOf, cylinder, solidSvg,
// translateAlong, ...) and every model function (cross, chiSquare, threePoint,
// hardyWeinberg, ...) is already in scope.

export function pageScript(geoms) {
  return `
const GEOM = ${JSON.stringify(geoms)};
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const fix = (v, n = 2) => Number(v).toFixed(n);
const pct = (v) => fix(v * 100, 1) + "%";
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// A frequency as a sixteenth where that is exact, otherwise as a decimal.
function sixteenth(v) {
  for (const den of [2, 4, 8, 16, 32, 64]) {
    const num = v * den;
    if (Math.abs(num - Math.round(num)) < 1e-9) return Math.round(num) + "/" + den;
  }
  return fix(v, 4);
}

/* ------------------------------------------------------------ the controls */

// One control framework for every machine: symbol, name, unit, live value, a
// reset to the book's own numbers, and a comparison with them.
function controlPanel(host, specs, onChange) {
  const values = {};
  const book = {};
  const nodes = {};
  for (const spec of specs) {
    values[spec.key] = spec.value;
    book[spec.key] = spec.value;
    const row = document.createElement("label");
    row.className = "ctl" + (spec.wide ? " ctl-wide" : "");
    const head = document.createElement("span");
    head.className = "ctl-head";
    head.innerHTML = '<b class="ctl-sym">' + spec.symbol + "</b> " + spec.name
      + (spec.unit ? ' <i class="ctl-unit">' + spec.unit + "</i>" : "");
    const out = document.createElement("output");
    out.className = "ctl-val";
    let input;
    if (spec.kind === "select") {
      input = document.createElement("select");
      for (const [val, text] of spec.options) {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = text;
        input.append(opt);
      }
      input.value = String(spec.value);
    } else if (spec.kind === "switch") {
      input = document.createElement("input");
      input.type = "checkbox";
      input.checked = Boolean(spec.value);
      row.classList.add("ctl-switch");
    } else {
      input = document.createElement("input");
      input.type = "range";
      input.min = spec.min; input.max = spec.max; input.step = spec.step;
      input.value = spec.value;
    }
    input.setAttribute("aria-label", spec.symbol + ", " + spec.name
      + (spec.unit ? ", " + spec.unit : ""));
    const read = () => {
      if (spec.kind === "switch") return input.checked;
      if (spec.kind === "select") return spec.numeric ? Number(input.value) : input.value;
      return Number(input.value);
    };
    const show = () => {
      const v = values[spec.key];
      out.textContent = spec.format ? spec.format(v)
        : spec.kind === "switch" ? (v ? "on" : "off")
        : spec.kind === "select" ? (spec.options.find((o) => String(o[0]) === String(v)) || ["", v])[1]
        : String(v);
      const same = String(v) === String(book[spec.key]);
      row.classList.toggle("ctl-moved", !same);
    };
    input.addEventListener("input", () => { values[spec.key] = read(); show(); onChange(spec.key); });
    row.dataset.book = spec.format ? spec.format(spec.value)
      : spec.kind === "switch" ? (spec.value ? "on" : "off")
      : spec.kind === "select" ? (spec.options.find((o) => String(o[0]) === String(spec.value)) || ["", spec.value])[1]
      : String(spec.value);
    row.append(head, input, out);
    host.append(row);
    nodes[spec.key] = { input, show, spec };
    show();
  }
  const reset = () => {
    for (const key of Object.keys(values)) {
      values[key] = book[key];
      const n = nodes[key];
      if (n.spec.kind === "switch") n.input.checked = Boolean(book[key]);
      else n.input.value = book[key];
      n.show();
    }
    onChange(null);
  };
  return { values, book, reset, nodes };
}

/* --------------------------------------------- a small line plot beside a figure */

function plot(host, { xLabel, yLabel, yMax = 1, yMin = 0 }) {
  const W = 300, H = 158, m = { l: 36, r: 8, t: 22, b: 26 };
  host.innerHTML = '<svg class="plot" viewBox="0 0 ' + W + " " + H + '" role="img"></svg>';
  const svg = host.firstChild;
  const px = (t) => m.l + t * (W - m.l - m.r);
  const py = (v) => H - m.b - ((v - yMin) / (yMax - yMin)) * (H - m.t - m.b);
  const ns = "http://www.w3.org/2000/svg";
  const add = (tag, attrs, text) => {
    const el = document.createElementNS(ns, tag);
    for (const [a, v] of Object.entries(attrs)) el.setAttribute(a, v);
    if (text !== undefined) el.textContent = text;
    svg.append(el);
    return el;
  };
  for (let i = 0; i <= 4; i++) {
    const v = yMin + ((yMax - yMin) * i) / 4;
    add("line", { class: "plot-grid", x1: px(0), x2: px(1), y1: py(v), y2: py(v) });
    add("text", { class: "plot-tick", x: m.l - 5, y: py(v) + 3, "text-anchor": "end" }, fix(v, 2));
  }
  add("line", { class: "plot-axis", x1: px(0), x2: px(1), y1: py(yMin), y2: py(yMin) });
  add("line", { class: "plot-axis", x1: px(0), x2: px(0), y1: py(yMin), y2: py(yMax) });
  add("text", { class: "plot-label", x: px(0.5), y: H - 6, "text-anchor": "middle" }, xLabel);
  add("text", { class: "plot-label", x: 4, y: 11 }, yLabel);
  const line = add("path", { class: "plot-line", d: "" });
  const markLine = add("line", { class: "plot-mark", x1: 0, x2: 0, y1: py(yMin), y2: py(yMax), style: "display:none" });
  const dot = add("circle", { class: "plot-dot", r: 2.6, style: "display:none" });
  return {
    draw(series, mark) {
      if (!series.length) { line.setAttribute("d", ""); return; }
      const n = series.length - 1 || 1;
      line.setAttribute("d", series.map((v, i) =>
        (i ? "L" : "M") + fix(px(i / n), 1) + " " + fix(py(clamp(v, yMin, yMax)), 1)).join(" "));
      if (mark === undefined) { dot.style.display = "none"; markLine.style.display = "none"; return; }
      const x = px(clamp(mark, 0, n) / n);
      markLine.setAttribute("x1", x); markLine.setAttribute("x2", x);
      markLine.style.display = "";
      dot.setAttribute("cx", x);
      dot.setAttribute("cy", py(clamp(series[Math.round(clamp(mark, 0, n))], yMin, yMax)));
      dot.style.display = "";
    },
  };
}

/* ---------------------------------------------- what moved, and in which way */

// The one line of text the Anatomy skill asks for: which parts changed, in which
// direction, and what did not move.
function changeLine(before, after, labels) {
  if (!before) return "";
  const up = [], down = [], still = [];
  for (const key of Object.keys(labels)) {
    if (!(key in after) || !(key in before)) continue;
    const d = after[key] - before[key];
    if (Math.abs(d) < 1e-9) still.push(labels[key]);
    else (d > 0 ? up : down).push(labels[key]);
  }
  const parts = [];
  if (up.length) parts.push(up.join(", ") + (up.length > 1 ? " up" : " up"));
  if (down.length) parts.push(down.join(", ") + " down");
  if (!parts.length) return "Nothing moved.";
  let text = parts.join("; ") + ".";
  if (still.length && still.length <= 3) text += " " + still.join(", ") + " did not move.";
  return text;
}

/* ============================= machine registry ============================= */

const MACHINES = {};
function machine(id, setup) { MACHINES[id] = setup; }

function start(id) {
  const root = document.getElementById(id);
  if (!root) return;
  const stage = root.querySelector(".iso-stage");
  const svg = stage.querySelector("svg");
  const readout = root.querySelector("[data-readout]");
  const panel = root.querySelector(".controls");
  const effect = root.querySelector(".effect");
  const work = root.querySelector(".working");
  const plotHost = root.querySelector(".plot-host");
  const sr = root.querySelector("[data-readout-sr]");
  if (sr) {
    new MutationObserver(() => { sr.textContent = readout.textContent; })
      .observe(readout, { childList: true, characterData: true, subtree: true });
  }
  const api = MACHINES[id]({ root, stage, svg, readout, panel, effect, work, plotHost });
  if (sr) sr.textContent = readout.textContent;
  const resetBtn = root.querySelector("[data-reset]");
  if (resetBtn) resetBtn.addEventListener("click", () => api.reset());
  const cmp = root.querySelector("[data-compare]");
  if (cmp) cmp.addEventListener("click", () => {
    root.classList.toggle("show-book");
    cmp.setAttribute("aria-pressed", root.classList.contains("show-book") ? "true" : "false");
  });
}

/* -------------------------------------------- 1. the segregation bench (Ch 3) */

machine("fig-segregation", ({ root, svg, readout, panel, effect, work }) => {
  const G = GEOM.segregation;
  const P = G.P;
  const pins = svg.querySelector('[data-part="pins"]');
  const needle = svg.querySelector('[data-part="needle"]');
  const GENO = { 2: "homozygous dominant", 1: "heterozygous", 0: "homozygous recessive" };
  const letters = [["C", "c"], ["B", "b"]];
  const nameOf = (gene, state) => {
    const [D, r] = letters[gene];
    return state === 2 ? D + D : state === 1 ? D + r : r + r;
  };
  const specs = [
    { key: "genes", symbol: "n", name: "genes followed", unit: "", kind: "select", numeric: true,
      value: 2, options: [[1, "1 gene"], [2, "2 genes"]] },
    { key: "a0", symbol: "P1 gene 1", name: "parent 1, comb gene", kind: "select", numeric: true,
      value: 1, options: [[2, "CC checkered"], [1, "Cc checkered"], [0, "cc plain"]] },
    { key: "b0", symbol: "P2 gene 1", name: "parent 2, comb gene", kind: "select", numeric: true,
      value: 1, options: [[2, "CC checkered"], [1, "Cc checkered"], [0, "cc plain"]] },
    { key: "a1", symbol: "P1 gene 2", name: "parent 1, colour gene", kind: "select", numeric: true,
      value: 1, options: [[2, "BB red"], [1, "Bb red"], [0, "bb brown"]] },
    { key: "b1", symbol: "P2 gene 2", name: "parent 2, colour gene", kind: "select", numeric: true,
      value: 1, options: [[2, "BB red"], [1, "Bb red"], [0, "bb brown"]] },
    { key: "watch", symbol: "watch", name: "class on the dial", kind: "select",
      value: "DD", options: [["DD", "checkered, red"], ["rD", "plain, red"],
        ["Dr", "checkered, brown"], ["rr", "plain, brown"]] },
  ];
  let before = null;

  const genotypeOf = (side, v) => {
    const n = v.genes;
    const parts = [];
    for (let g = 0; g < n; g++) parts.push(nameOf(g, v[side + g]));
    return parts.join(" ");
  };

  // The gamete list, repeated out to four slots, so the tray is always full and
  // every well is one sixteenth of the offspring.
  const slots = (genotype) => {
    const list = [];
    for (const [g, f] of gametes(genotype)) for (let i = 0; i < Math.round(f * 4); i++) list.push(g);
    while (list.length < 4) list.push(...list);
    return list.slice(0, 4);
  };

  function draw(v) {
    const pA = genotypeOf("a", v);
    const pB = genotypeOf("b", v);
    const f2 = cross(pA, pB);
    const classify = (g) => g.split(" ").map((l) => (dominant(l) ? "D" : "r")).join("");
    const ph = phenotypes(f2, classify);
    const sA = slots(pA);
    const sB = slots(pB);
    const peak = Math.max(...[...f2.values()]);
    const markup = [];
    const cells = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        const geno = [...sA[r]].map((al, i) => [al, sB[c][i]].sort((x, y) =>
          x.toLowerCase() === y.toLowerCase() ? (x === x.toUpperCase() ? -1 : 1)
            : x.toLowerCase() < y.toLowerCase() ? -1 : 1).join("")).join(" ");
        cells.push({ r, c, geno, freq: f2.get(geno) ?? 0 });
      }
    }
    // Painted back to front, so a tall near pin hides the short one behind it.
    cells.sort((a, b) => depthOf([G.wells[a.r * 4 + a.c][0], G.wells[a.r * 4 + a.c][1], 0], P)
      - depthOf([G.wells[b.r * 4 + b.c][0], G.wells[b.r * 4 + b.c][1], 0], P));
    for (const cell of cells) {
      const [wx, wy] = G.wells[cell.r * 4 + cell.c];
      const h = 4 + (cell.freq / peak) * G.PIN_MAX;
      const watched = classify(cell.geno) === v.watch;
      markup.push(solidSvg(cylinder(wx, wy, 8.2, G.TRAY_Z + G.TRAY_H - 1, h, P, 22, 0.4),
        { tone: watched ? "lit" : "mid", crease: "lo", lit: watched }));
      markup.push(lineSvg(ring(wx, wy, 5.6, G.TRAY_Z + G.TRAY_H - 1 + h, P, 20),
        { tone: watched ? "hi" : "faint" }));
    }
    pins.innerHTML = markup.join("");

    const share = ph.get(v.watch) ?? 0;
    needle.setAttribute("d", needleOf(share));
    const watchName = (specs[5].options.find((o) => o[0] === v.watch) || ["", ""])[1];
    const parts = [...ph.entries()].sort((a, b) => b[1] - a[1])
      .map(([key, f]) => (specs[5].options.find((o) => o[0] === key) || ["", key])[1] + " " + sixteenth(f));
    readout.textContent = pA + " x " + pB + " \\u00b7 " + watchName + " " + sixteenth(share);
    effect.textContent = changeLine(before, { share, kinds: ph.size, genotypes: f2.size },
      { share: "the watched class", kinds: "the number of phenotype classes",
        genotypes: "the number of genotypes" });
    before = { share, kinds: ph.size, genotypes: f2.size };
    work.innerHTML = ""
      + "<p>" + pA + " makes " + [...new Set(sA)].join(" and ") + " gametes; "
      + pB + " makes " + [...new Set(sB)].join(" and ") + ". "
      + "Each of the sixteen wells is one way a pollen grain can meet an ovule.</p>"
      + "<ul>" + parts.map((p) => "<li>" + p + "</li>").join("") + "</ul>"
      + "<p>Genotypes: " + [...f2.entries()].sort((a, b) => b[1] - a[1])
        .map(([g, f]) => g + " " + sixteenth(f)).join(", ") + ".</p>";
    root.querySelectorAll("[data-gene2]").forEach((el) => {
      el.hidden = v.genes < 2;
    });
  }

  const needleOf = (share) => {
    const a = share * Math.PI * 2;
    return lineOnTop([G.DIAL[0] - Math.sin(a) * 3.2, G.DIAL[1] + Math.cos(a) * 3.2],
      [G.DIAL[0] + Math.sin(a) * (G.DIAL_R - 3.6), G.DIAL[1] - Math.cos(a) * (G.DIAL_R - 3.6)],
      G.DIAL_TOP + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  ctl.nodes.a1.input.closest(".ctl").setAttribute("data-gene2", "");
  ctl.nodes.b1.input.closest(".ctl").setAttribute("data-gene2", "");
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* ------------------------------------------- 2. the chi-square bench (Ch 3) */

machine("fig-chi", ({ root, svg, readout, panel, effect, work }) => {
  const G = GEOM.chiSquare;
  const P = G.P;
  const fills = [...svg.querySelectorAll('[data-part="fill"]')];
  const marks = [...svg.querySelectorAll('[data-part="mark"]')];
  const select = svg.querySelector('[data-part="select"]');
  const stop = svg.querySelector('[data-part="stop"]');
  const needle = svg.querySelector('[data-part="needle"]');
  const RATIOS = {
    "3:1": [3, 1], "1:1": [1, 1], "2:1": [2, 1], "1:2:1": [1, 2, 1],
    "9:3:3:1": [9, 3, 3, 1], "1:1:1:1": [1, 1, 1, 1], "9:7": [9, 7],
    "15:1": [15, 1], "12:3:1": [12, 3, 1],
  };
  const KEYS = Object.keys(RATIOS);
  const specs = [
    { key: "ratio", symbol: "H", name: "hypothesised ratio", kind: "select", value: "3:1",
      options: KEYS.map((key) => [key, key]) },
    { key: "n0", symbol: "O1", name: "class 1 counted", unit: "offspring", min: 0, max: 600, step: 1, value: 198 },
    { key: "n1", symbol: "O2", name: "class 2 counted", unit: "offspring", min: 0, max: 600, step: 1, value: 72 },
    { key: "n2", symbol: "O3", name: "class 3 counted", unit: "offspring", min: 0, max: 600, step: 1, value: 0 },
    { key: "n3", symbol: "O4", name: "class 4 counted", unit: "offspring", min: 0, max: 600, step: 1, value: 0 },
  ];
  let before = null;

  function draw(v) {
    const ratio = RATIOS[v.ratio];
    const classes = ratio.length;
    const observed = [v.n0, v.n1, v.n2, v.n3].slice(0, classes);
    const r = chiSquare(observed, ratio);
    const peak = Math.max(1, ...observed, ...r.expected);
    const span = G.COL_TOP - 32;
    for (let i = 0; i < 4; i++) {
      if (i >= classes) { fills[i].innerHTML = ""; marks[i].innerHTML = ""; continue; }
      const x = G.COL_X[i];
      const plan = { x: x + 1.6, y: G.COL_Y + 1.6, w: G.COL_W - 3.2, d: G.COL_D - 3.2, r: 1.4 };
      const h = Math.max(0.8, (observed[i] / peak) * span);
      fills[i].innerHTML = solidSvg(slabOf(plan, 9, h, P, 3, 0.4), { tone: "hi", crease: "lo" })
        + lineSvg(sideSeam(plan, 9 + h - 1.6, P, 3), { tone: "faint" })
        + lineSvg(planOutline(insetPlan(plan, 1.2), 9 + h, P, 3), { tone: "lit" });
      // The expected-number pointer: a collar on the post with a flag.
      const px = x + G.COL_W + 7.5;
      const ph = 10 + (r.expected[i] / peak) * span;
      marks[i].innerHTML = solidSvg(cylinder(px, G.COL_Y + G.COL_D / 2, 4.6, ph, 3.4, P, 20),
        { tone: "hi", crease: "lo" })
        + solidSvg(slabOf({ x: px - 15, y: G.COL_Y + G.COL_D / 2 - 2, w: 15, d: 4, r: 0.8 },
          ph + 0.8, 2, P, 2), { tone: "hi", crease: "none" })
        + lineSvg(lineOnTop([px - 15, G.COL_Y + G.COL_D / 2], [px, G.COL_Y + G.COL_D / 2],
          ph + 2.8, P), { tone: "lit" })
        + lineSvg(knurl(px, G.COL_Y + G.COL_D / 2, 4.6, ph, ph + 3.4, 14, P), { tone: "lo" });
    }
    // The selector pointer on its engraved dial.
    const slot = KEYS.indexOf(v.ratio);
    const a = (slot / KEYS.length) * Math.PI * 2;
    select.innerHTML = solidSvg(cylinder(G.SELECT[0], G.SELECT[1], 9, 4, 4.4, P, 26), { tone: "mid" })
      + lineSvg(knurl(G.SELECT[0], G.SELECT[1], 9, 4, 8.4, P, 26), { tone: "lo" })
      + lineSvg(lineOnTop([G.SELECT[0] - Math.sin(a) * 2, G.SELECT[1] + Math.cos(a) * 2],
        [G.SELECT[0] + Math.sin(a) * 14.4, G.SELECT[1] - Math.cos(a) * 14.4], 8.5, P), { tone: "hi" })
      + dotsSvg([iso([G.SELECT[0], G.SELECT[1], 8.4], P)], { size: 0.5, tone: "hi" });

    // The dial reads 0 to 24. The stop pin stands at the critical value.
    const FULL = 24;
    const turn = clamp(r.chi2 / FULL, 0, 1);
    needle.setAttribute("d", needleOf(turn));
    const sa = (r.critical / FULL) * Math.PI * 2;
    stop.innerHTML = solidSvg(cylinder(G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 7),
      G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 7), 1.5, G.DIAL_TOP, 2.6, P, 12), { tone: "mid" })
      + lineSvg(lineOnTop(
        [G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 9.4), G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 9.4)],
        [G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 2.4), G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 2.4)],
        G.DIAL_TOP + 0.1, P), { tone: "hi" });

    readout.textContent = r.empty
      ? "nothing counted yet \\u00b7 " + r.df + " df \\u00b7 critical " + fix(r.critical, 3)
      : "chi2 = " + fix(r.chi2, 3) + " \\u00b7 " + r.df + " df \\u00b7 critical "
        + fix(r.critical, 3) + " \\u00b7 " + (r.reject ? "reject" : "accept");
    const verdict = root.querySelector("[data-verdict]");
    verdict.textContent = r.empty
      ? "Every column is empty. With nothing counted there is nothing to test: the "
        + "statistic divides by the expected numbers, and they are all zero."
      : r.reject
        ? "The needle is past the stop pin: reject the hypothesis."
        : "The needle is short of the stop pin: the data are consistent with the hypothesis.";
    verdict.className = r.empty ? "verdict" : r.reject ? "verdict bad" : "verdict good";
    effect.textContent = changeLine(before, { chi2: r.chi2, df: r.df, n: r.n },
      { chi2: "chi-square", df: "the degrees of freedom", n: "the total counted" });
    before = { chi2: r.chi2, df: r.df, n: r.n };
    work.innerHTML = "<table class='calc'><thead><tr><th>Class</th><th>Observed</th>"
      + "<th>Expected</th><th>(O &minus; E)&sup2; / E</th></tr></thead><tbody>"
      + observed.map((o, i) => "<tr><td>" + (i + 1) + "</td><td>" + o + "</td><td>"
        + fix(r.expected[i], 2) + "</td><td>" + fix(r.terms[i], 4) + "</td></tr>").join("")
      + "<tr class='sum'><td>Total</td><td>" + r.n + "</td><td>" + fix(r.n, 2) + "</td><td>"
      + fix(r.chi2, 4) + "</td></tr></tbody></table>"
      + "<p>Degrees of freedom = classes &minus; 1 = " + r.df
      + ". The five percent critical value for " + r.df + " df is " + fix(r.critical, 3)
      + " (Table 3.2, p. 52).</p>";
    for (let i = 0; i < 4; i++) {
      const node = ctl.nodes["n" + i];
      if (node) node.input.closest(".ctl").hidden = i >= classes;
    }
  }

  const needleOf = (turn) => {
    const a = turn * Math.PI * 2;
    return lineOnTop([G.DIAL[0] - Math.sin(a) * 3.2, G.DIAL[1] + Math.cos(a) * 3.2],
      [G.DIAL[0] + Math.sin(a) * (G.DIAL_R - 3.6), G.DIAL[1] - Math.cos(a) * (G.DIAL_R - 3.6)],
      G.DIAL_TOP + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  root.querySelectorAll("[data-preset]").forEach((btn) => btn.addEventListener("click", () => {
    const set = JSON.parse(btn.dataset.preset);
    for (const [key, val] of Object.entries(set)) {
      ctl.values[key] = val;
      ctl.nodes[key].input.value = val;
      ctl.nodes[key].show();
    }
    draw(ctl.values);
  }));
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* --------------------------------------------- 3. the pigment flume (Ch 4) */

machine("fig-pigment", ({ root, svg, readout, panel, effect, work }) => {
  const G = GEOM.pigment;
  const P = G.P;
  const gates = [...svg.querySelectorAll('[data-part="gate"]')];
  const flows = [...svg.querySelectorAll('[data-part="flow"]')];
  const inhibitor = svg.querySelector('[data-part="inhibitor"]');
  const pans = svg.querySelector('[data-part="pans"]');
  const alleles = [0, 1].map((i) => [0, 1].map((s) => svg.querySelector(".pig-allele-" + i + "-" + s)));

  // Each pathway is a rule for turning one plant's genotype into what it shows.
  // All five come from the book's own worked cases.
  const PATHWAYS = {
    squash: {
      label: "Summer squash fruit colour (pp. 74-75, problem 4.19, p. 86)",
      genes: ["C, blocks the first step", "G, blocks the second step"],
      classes: ["white", "yellow", "green"],
      ratio: "12 : 3 : 1",
      call: (a, b) => (a > 0 ? "white" : b > 0 ? "yellow" : "green"),
      open: (a, b) => [a === 0, b === 0],
      block: (a) => a > 0,
    },
    sweetpea: {
      label: "Sweet pea flower colour (p. 73)",
      genes: ["C, makes the first step", "P, makes the second step"],
      classes: ["purple", "white"],
      ratio: "9 : 7",
      call: (a, b) => (a > 0 && b > 0 ? "purple" : "white"),
      open: (a, b) => [a > 0, b > 0],
      block: () => false,
    },
    purse: {
      label: "Shepherd's purse capsule shape (p. 74)",
      genes: ["A, one pathway", "B, the other pathway"],
      classes: ["triangular", "ovoid"],
      ratio: "15 : 1",
      call: (a, b) => (a > 0 || b > 0 ? "triangular" : "ovoid"),
      open: (a, b) => [a > 0, b > 0],
      block: () => false,
    },
    fly: {
      label: "Fruit fly eye colour (problem 4.21, p. 86)",
      genes: ["scarlet, makes brown pigment", "brown, makes red pigment"],
      classes: ["dark red", "bright red", "brownish-purple", "white"],
      ratio: "9 : 3 : 3 : 1",
      call: (a, b) => (a > 0 && b > 0 ? "dark red" : a > 0 ? "brownish-purple"
        : b > 0 ? "bright red" : "white"),
      open: (a, b) => [a > 0, b > 0],
      block: () => false,
    },
  };
  const specs = [
    { key: "path", symbol: "pathway", name: "the system on the bench", kind: "select", wide: true,
      value: "squash", options: Object.entries(PATHWAYS).map(([key, p]) => [key, p.label]) },
    { key: "a", symbol: "gene 1", name: "the first gene in this plant", kind: "select", numeric: true,
      value: 1, options: [[2, "two dominant alleles"], [1, "one of each"], [0, "two recessive alleles"]] },
    { key: "b", symbol: "gene 2", name: "the second gene in this plant", kind: "select", numeric: true,
      value: 1, options: [[2, "two dominant alleles"], [1, "one of each"], [0, "two recessive alleles"]] },
  ];
  let before = null;

  function draw(v) {
    const path = PATHWAYS[v.path];
    const [open1, open2] = path.open(v.a, v.b);
    const blocked = path.block(v.a, v.b);
    const show = path.call(v.a, v.b);

    // The gates: a plate that lifts when its step is passable.
    [open1, open2].forEach((isOpen, i) => {
      const gate = G.GATES[i];
      const lift = isOpen ? 22 : 0;
      const plan = { x: gate.x + 0.6, y: G.CH_Y - 1, w: 4.8, d: G.CH_D + 4, r: 0.8 };
      gates[i].innerHTML = solidSvg(slabOf(plan, gate.z + 3.4 + lift, 22, P, 2, 0.4),
        { tone: "hi", crease: "lo", lit: isOpen })
        + lineSvg(sideSeam(plan, gate.z + 3.4 + lift + 18, P, 2), { tone: "faint" })
        + dotsSvg([iso([gate.x + 3, G.CH_Y + G.CH_D / 2, gate.z + 3.4 + lift + 22], P)], { size: 0.5 });
    });

    // The inhibitor bar, dropped across the middle channel when it is present.
    const drop = blocked ? 0 : 26;
    const ip = { x: -11, y: G.CH_Y - 2, w: 12, d: G.CH_D + 4, r: 1.2 };
    inhibitor.innerHTML = solidSvg(slabOf(ip, G.STEPS[1].z + 3.4 + drop, 10, P, 3, 0.5),
      { tone: "hi", crease: "lo", lit: blocked })
      + lineSvg(sideSeam(ip, G.STEPS[1].z + 3.4 + drop + 7, P, 3), { tone: "faint" })
      + dotsSvg([iso([-5, G.CH_Y + 5, G.STEPS[1].z + 3.4 + drop + 10], P),
        iso([-5, G.CH_Y + G.CH_D - 5, G.STEPS[1].z + 3.4 + drop + 10], P)], { size: 0.45 });

    // What is running in each channel.
    const running = [true, open1 && !blocked, open1 && open2 && !blocked];
    G.STEPS.forEach((step, i) => {
      if (!running[i]) { flows[i].innerHTML = ""; return; }
      const plan = { x: step.x + 1.4, y: G.CH_Y + 1.4, w: step.w - 2.8, d: G.CH_D - 2.8, r: 1.2 };
      flows[i].innerHTML = solidSvg(slabOf(plan, step.z + 3.4, 3.6, P, 3, 0.3),
        { tone: "hi", crease: "lo", lit: i === 2 })
        + lineSvg(planOutline(insetPlan(plan, 2), step.z + 7, P, 3), { tone: "faint" });
    });

    // The pans: the one this plant fills stands proud.
    const which = path.classes.indexOf(show);
    const pos = Math.min(which, G.PANS.length - 1);
    pans.innerHTML = G.PANS.map(([px, py], i) => {
      if (i !== pos) return "";
      return solidSvg(cylinder(px, py, 13, 13, 6, P, 32, 0.5), { tone: "hi", crease: "lo", lit: true })
        + lineSvg(ring(px, py, 9.4, 19, P, 28), { tone: "faint" });
    }).join("");

    // The allele pucks on the two gate plates.
    [v.a, v.b].forEach((state, i) => {
      alleles[i].forEach((el, s) => {
        if (!el) return;
        const isDominant = state === 2 || (state === 1 && s === 0);
        el.setAttribute("data-tone", isDominant ? "hi" : "lo");
        el.classList.toggle("is-recessive", !isDominant);
      });
    });

    // The F2 of a cross between two double heterozygotes, from the same rule.
    const f2 = cross("Aa Bb", "Aa Bb");
    const counts = new Map();
    for (const [geno, f] of f2) {
      const [ga, gb] = geno.split(" ");
      const name = path.call(dominant(ga) ? 1 : 0, dominant(gb) ? 1 : 0);
      counts.set(name, (counts.get(name) ?? 0) + f);
    }
    const rows = path.classes.filter((c) => counts.has(c))
      .map((c) => [c, counts.get(c)]);
    // All five pathways split the sixteen wells, so show the shares that way
    // rather than reducing 12/16 to 3/4.
    const asSixteenths = (f) => Math.round(f * 16) + "/16";

    readout.textContent = "this plant: " + show + " \\u00b7 F2 of a double heterozygous cross "
      + rows.map(([c, f]) => asSixteenths(f) + " " + c).join(", ");
    effect.textContent = changeLine(before,
      { steps: running.filter(Boolean).length, classes: rows.length },
      { steps: "the number of channels running", classes: "the number of classes in the F2" });
    before = { steps: running.filter(Boolean).length, classes: rows.length };
    work.innerHTML = "<p>" + path.genes.map((g, i) => "Gene " + (i + 1) + ": " + g).join(". ") + ".</p>"
      + "<p>This plant has " + (v.a === 2 ? "two dominant" : v.a === 1 ? "one dominant and one recessive"
        : "two recessive") + " alleles of the first gene and "
      + (v.b === 2 ? "two dominant" : v.b === 1 ? "one dominant and one recessive" : "two recessive")
      + " of the second, so the bench shows <b>" + show + "</b>.</p>"
      + "<ul>" + rows.map(([c, f]) => "<li>" + c + ": " + asSixteenths(f) + "</li>").join("") + "</ul>"
      + "<p>That is the <b>" + path.ratio + "</b> ratio.</p>";
  }

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* ----------------------------------------- 4. the halving staircase (Ch 4) */

machine("fig-inbreeding", ({ root, svg, readout, panel, effect, work }) => {
  const G = GEOM.inbreeding;
  const P = G.P;
  const walkers = [...svg.querySelectorAll('[data-part="walker"]')];
  const clutches = [...svg.querySelectorAll('[data-part="clutch"]')];
  const adders = svg.querySelector('[data-part="adders"]');
  const needle = svg.querySelector('[data-part="needle"]');
  const RELATIONS = {
    half: { n: [3], label: "half siblings", F: "1/8", cite: "p. 80" },
    full: { n: [3, 3], label: "full siblings", F: "1/4", cite: "p. 80" },
    uncle: { n: [4], label: "uncle and niece", F: "1/8", cite: "Figure 4.19, p. 81" },
    first: { n: [5, 5], label: "first cousins", F: "1/16", cite: "Figure 4.19, p. 81" },
    once: { n: [5], label: "first cousins once removed, one loop (problem 4.29a)", F: "1/32", cite: "p. 87" },
    second: { n: [6, 6], label: "second cousins (problem 4.29b)", F: "1/32", cite: "p. 87" },
    halffirst: { n: [7, 7], label: "half first cousins (problem 4.29c)", F: "1/64", cite: "p. 87" },
  };
  const specs = [
    { key: "rel", symbol: "pedigree", name: "who the parents are to each other", kind: "select",
      wide: true, value: "once", options: Object.entries(RELATIONS).map(([k, r]) => [k, r.label]) },
    { key: "n1", symbol: "n1", name: "individuals in loop 1", unit: "", min: 2, max: 8, step: 1, value: 5 },
    { key: "two", symbol: "loop 2", name: "a second common ancestor", kind: "switch", value: false },
    { key: "n2", symbol: "n2", name: "individuals in loop 2", unit: "", min: 2, max: 8, step: 1, value: 5 },
    { key: "anc", symbol: "F(CA)", name: "the common ancestor's own F", unit: "",
      min: 0, max: 0.5, step: 0.0625, value: 0, format: (v) => fix(v, 4) },
  ];
  let before = null;

  function draw(v) {
    const loops = [{ n: v.n1, ancestorF: v.anc }];
    if (v.two) loops.push({ n: v.n2, ancestorF: v.anc });
    const F = inbreedingCoefficient(loops);
    const riser = (i) => G.FIRST * 0.5 ** i;
    const stepTop = (i) => 4 + riser(i);

    [0, 1].forEach((loop) => {
      const live = loop === 0 || v.two;
      const node = walkers.find((w) => Number(w.dataset.loop) === loop);
      const clutch = clutches.find((c) => Number(c.dataset.loop) === loop);
      const y = G.RUN_Y[loop];
      clutch.innerHTML = solidSvg(cylinder(G.START_X - 16, y + G.RUN_D / 2, 5.4, 5, 4.4, P, 22),
        { tone: live ? "hi" : "lo", crease: "lo", lit: live })
        + lineSvg(knurl(G.START_X - 16, y + G.RUN_D / 2, 5.4, 5, 9.4, P, 18), { tone: "lo" });
      if (!live) { node.innerHTML = ""; return; }
      const n = clamp(loop === 0 ? v.n1 : v.n2, 1, G.STEPS) - 1;
      const x = G.START_X + n * G.TREAD;
      const z = stepTop(n);
      const plan = { x: x + 2.4, y: y + 3, w: G.TREAD - 3.4, d: G.RUN_D - 6, r: 1.4 };
      node.innerHTML = solidSvg(slabOf(plan, z, 7, P, 3, 0.5), { tone: "hi", crease: "lo", lit: true })
        + solidSvg(cylinder(x + G.TREAD / 2, y + G.RUN_D / 2, 3.4, z + 7, 9, P, 18),
          { tone: "hi", crease: "lo", lit: true })
        + solidSvg(cylinder(x + G.TREAD / 2, y + G.RUN_D / 2, 5.4, z + 16, 2.6, P, 20), { tone: "mid" })
        + dotsSvg([iso([x + 4.4, y + 6, z + 7], P), iso([x + G.TREAD - 5, y + G.RUN_D - 6, z + 7], P)],
          { size: 0.45 });
    });

    // The adders on the beam: one block per loop, plus the pre-load block.
    const blocks = [];
    const terms = loops.map((l) => 0.5 ** l.n * (1 + l.ancestorF));
    terms.forEach((t, i) => {
      const y = G.BEAM.y + 16 + i * 44;
      blocks.push(solidSvg(slabOf({ x: G.BEAM.x + 2, y, w: 12, d: 22, r: 1.6 }, 12,
        6 + t * 420, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true }));
    });
    if (v.anc > 0) {
      blocks.push(solidSvg(slabOf({ x: G.BEAM.x + 2, y: G.BEAM.y + 100, w: 12, d: 16, r: 1.4 }, 12,
        6 + v.anc * 60, P, 3, 0.4), { tone: "mid", crease: "lo" }));
    }
    adders.innerHTML = blocks.join("");

    // The F dial reads 0 to 0.5.
    needle.setAttribute("d", needleOf(clamp(F / 0.5, 0, 1)));
    readout.textContent = "F = " + sixteenth(F) + " = " + fix(F, 5)
      + " \\u00b7 " + loops.length + (loops.length === 1 ? " loop" : " loops");
    effect.textContent = changeLine(before, { F, loops: loops.length, n: v.n1 },
      { F: "the inbreeding coefficient", loops: "the number of inbreeding loops",
        n: "the length of loop 1" });
    before = { F, loops: loops.length, n: v.n1 };
    work.innerHTML = "<p>" + loops.map((l, i) =>
      "Loop " + (i + 1) + ": (1/2)<sup>" + l.n + "</sup>"
      + (l.ancestorF ? " &times; (1 + " + fix(l.ancestorF, 4) + ")" : "")
      + " = " + fix(terms[i], 6)).join("<br>")
      + "</p><p>F = " + terms.map((t) => fix(t, 6)).join(" + ") + " = <b>" + sixteenth(F)
      + "</b></p><p>Each (1/2) in the product is one transmission: the chance that a "
      + "particular gene copy in the common ancestor is the one passed on. A loop with "
      + "n individuals has n of them.</p>";
    const rel = RELATIONS[v.rel];
    root.querySelector("[data-book]").textContent = rel
      ? "The book gives F = " + rel.F + " for " + rel.label + " (" + rel.cite + ")."
      : "";
  }

  const needleOf = (turn) => {
    const a = turn * Math.PI * 2;
    return lineOnTop([G.DIAL[0] - Math.sin(a) * 3.2, G.DIAL[1] + Math.cos(a) * 3.2],
      [G.DIAL[0] + Math.sin(a) * (G.DIAL_R - 3.6), G.DIAL[1] - Math.cos(a) * (G.DIAL_R - 3.6)],
      G.DIAL_TOP + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, (key) => {
    if (key === "rel") {
      const rel = RELATIONS[ctl.values.rel];
      ctl.values.n1 = rel.n[0];
      ctl.values.two = rel.n.length > 1;
      ctl.values.n2 = rel.n[1] ?? rel.n[0];
      ctl.nodes.n1.input.value = ctl.values.n1;
      ctl.nodes.two.input.checked = ctl.values.two;
      ctl.nodes.n2.input.value = ctl.values.n2;
      for (const k of ["n1", "two", "n2"]) ctl.nodes[k].show();
    }
    draw(ctl.values);
  });
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* ------------------------------------------- 5. the mapping bench (Ch 7) */

machine("fig-mapping", ({ root, svg, readout, panel, effect, work, plotHost }) => {
  const G = GEOM.mapping;
  const P = G.P;
  const shuttles = svg.querySelector('[data-part="shuttles"]');
  const stacks = [...svg.querySelectorAll('[data-part="stack"]')];
  const needles = [...svg.querySelectorAll('[data-part="needle"]')];
  // The eight classes, in the order the bins stand: two parentals, two single
  // crossovers in region I, two in region II, two double crossovers.
  const BINS = ["111", "000", "100", "011", "110", "001", "101", "010"];
  const DATASETS = {
    bridges: {
      label: "Bridges and Olbrycht, Figures 7.12-7.13, pp. 142-145",
      names: ["sc", "ec", "cv"],
      counts: { 111: 1158, "000": 1455, 100: 163, "011": 130, 110: 192, "001": 148, 101: 1, "010": 1 },
    },
    p721: {
      label: "Problem 7.21, p. 160 (y, echinus, white)",
      names: ["y", "ec", "w"],
      counts: { 111: 469, "000": 475, 100: 8, "011": 7, 110: 0, "001": 0, 101: 18, "010": 23 },
    },
    p723: {
      label: "Problem 7.23, pp. 160-161 (scarlet, spineless, ebony)",
      names: ["st", "ss", "e"],
      counts: { "000": 67, "001": 8, 101: 68, "011": 347, 111: 78, 100: 368, 110: 10, "010": 54 },
    },
    p729: {
      label: "Problem 7.29, p. 161 (genes a, b and c)",
      names: ["a", "b", "c"],
      counts: { "000": 75, "001": 348, "011": 96, 100: 110, 110: 306, 111: 65, "010": 0, 101: 0 },
    },
  };
  const specs = [
    { key: "data", symbol: "cross", name: "the testcross on the bench", kind: "select", wide: true,
      value: "bridges", options: Object.entries(DATASETS).map(([k, d]) => [k, d.label]) },
    ...BINS.map((key, i) => ({
      key: "c" + i, symbol: "bin " + (i + 1), name: "offspring in this class", unit: "flies",
      min: 0, max: 1600, step: 1, value: DATASETS.bridges.counts[key] ?? 0,
    })),
  ];
  let before = null;
  const chart = plot(plotHost, { xLabel: "map distance between two genes (cM)",
    yLabel: "recombinants", yMax: 0.55 });

  function draw(v) {
    const set = DATASETS[v.data];
    const counts = {};
    BINS.forEach((key, i) => { counts[key] = v["c" + i]; });
    const r = threePoint(counts, set.names);
    if (!r) return;
    const peak = Math.max(1, ...Object.values(counts));

    // The eight stacks of counters.
    BINS.forEach((key, i) => {
      const x = G.BINS.x + 4 + i * ((G.BINS.w - 8) / 8);
      const plan = { x: x + 2, y: G.BINS.y + 7, w: G.BIN_W - 4, d: G.BINS.d - 14, r: 1.2 };
      // Kept clear of the rail above: the tallest stack reaches 38 units.
      const h = Math.max(0.6, (counts[key] / peak) * 38);
      const isParental = r.parentals.includes(key);
      const isDouble = r.doubles.includes(key);
      stacks[i].innerHTML = solidSvg(slabOf(plan, 10, h, P, 2, 0.3),
        { tone: isDouble ? "lit" : isParental ? "hi" : "mid", crease: "lo", lit: isDouble })
        + lineSvg(sideSeam(plan, 10 + h - 1.2, P, 2), { tone: isParental ? "lo" : "faint" })
        + lineSvg(planOutline(insetPlan(plan, 0.8), 10 + h, P, 2), { tone: "lit" });
    });

    // The two shuttles, each as far along its region as that region is long.
    const span = G.RAIL_TO - G.RAIL_FROM;
    const ends = [[G.MARKERS[0], G.MARKERS[1]], [G.MARKERS[1], G.MARKERS[2]]];
    shuttles.innerHTML = ends.map(([a, b], i) => {
      const share = clamp((i === 0 ? r.d1 : r.d2) / 25, 0, 1);
      const x = a + (b - a) * (0.12 + 0.76 * share);
      const plan = { x: x - 9, y: G.RAIL_Y - 11, w: 18, d: 22, r: 2 };
      return solidSvg(slabOf(plan, G.RAIL_Z + 4, 6, P, 3, 0.5), { tone: "hi", crease: "lo", lit: true })
        + solidSvg(cylinder(x, G.RAIL_Y, 3, G.RAIL_Z + 10, 7, P, 16), { tone: "hi", crease: "lo", lit: true })
        + solidSvg(cylinder(x, G.RAIL_Y, 4.6, G.RAIL_Z + 17, 2.4, P, 18), { tone: "mid" })
        + dotsSvg([iso([x - 6, G.RAIL_Y - 7, G.RAIL_Z + 10], P),
          iso([x + 6, G.RAIL_Y + 7, G.RAIL_Z + 10], P)], { size: 0.45 });
    }).join("");

    needles[0].setAttribute("d", needleOf(G.DIALS[0], G.DIAL_R, G.DIAL_Z[0] + 9, clamp(r.d1 / 50, 0, 1)));
    needles[1].setAttribute("d", needleOf(G.DIALS[1], G.DIAL_R, G.DIAL_Z[1] + 9, clamp(r.d2 / 50, 0, 1)));
    needles[2].setAttribute("d", needleOf(G.SMALL, 11, G.DIAL_Z[0] + 6, clamp((r.c ?? 0), 0, 1)));

    readout.textContent = r.order.join(" - ") + " \\u00b7 " + fix(r.d1, 1) + " cM and "
      + fix(r.d2, 1) + " cM \\u00b7 c = " + (r.c === null ? "n/a" : fix(r.c, 3));
    effect.textContent = changeLine(before, { d1: r.d1, d2: r.d2, c: r.c ?? 0, n: r.n },
      { d1: "region I", d2: "region II", c: "the coefficient of coincidence",
        n: "the number of offspring" });
    before = { d1: r.d1, d2: r.d2, c: r.c ?? 0, n: r.n };
    work.innerHTML = ""
      + "<p>The two tallest bins are the parental classes. The two shortest are the "
      + "double crossovers, and comparing them with a parental class shows which gene "
      + "sits in the middle: it is the one whose allele has swapped sides. Here that "
      + "gene is <b>" + r.order[1] + "</b>, so the order is <b>" + r.order.join(" - ") + "</b>.</p>"
      + "<table class='calc'><tbody>"
      + "<tr><td>Region I (" + r.order[0] + " to " + r.order[1] + ")</td><td>"
      + r.recombinants1 + " / " + r.n + "</td><td><b>" + fix(r.d1, 1) + " cM</b></td></tr>"
      + "<tr><td>Region II (" + r.order[1] + " to " + r.order[2] + ")</td><td>"
      + r.recombinants2 + " / " + r.n + "</td><td><b>" + fix(r.d2, 1) + " cM</b></td></tr>"
      + "<tr><td>" + r.order[0] + " to " + r.order[2] + "</td><td>added</td><td><b>"
      + fix(r.total, 1) + " cM</b></td></tr>"
      + "<tr><td>Double crossovers expected</td><td>" + fix(r.d1 / 100, 3) + " &times; "
      + fix(r.d2 / 100, 3) + "</td><td>" + fix(r.dcoExpected, 5) + "</td></tr>"
      + "<tr><td>Double crossovers seen</td><td>" + r.dcoCount + " / " + r.n + "</td><td>"
      + fix(r.dcoObserved, 5) + "</td></tr>"
      + "<tr class='sum'><td>Coefficient of coincidence c</td><td>seen / expected</td><td><b>"
      + (r.c === null ? "n/a" : fix(r.c, 3)) + "</b></td></tr>"
      + "<tr class='sum'><td>Interference I = 1 &minus; c</td><td></td><td><b>"
      + (r.c === null ? "n/a" : fix(r.interference, 3)) + "</b></td></tr>"
      + "</tbody></table>"
      + "<p>Both double crossover classes count towards each region, because each of "
      + "them carries one exchange in region I and one in region II.</p>";

    // Why a long map and a recombination frequency part company (p. 146).
    const series = [];
    for (let d = 0; d <= 100; d += 2) series.push(0.5 * (1 - Math.exp(-2 * d / 100)));
    chart.draw(series, clamp(r.total / 2, 0, 50));
  }

  const needleOf = ([x, y], radius, top, turn) => {
    const a = turn * Math.PI * 2;
    return lineOnTop([x - Math.sin(a) * 3.2, y + Math.cos(a) * 3.2],
      [x + Math.sin(a) * (radius - 3.6), y - Math.cos(a) * (radius - 3.6)], top + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, (key) => {
    if (key === "data") {
      const set = DATASETS[ctl.values.data];
      BINS.forEach((binKey, i) => {
        ctl.values["c" + i] = set.counts[binKey] ?? 0;
        ctl.nodes["c" + i].input.value = ctl.values["c" + i];
        ctl.nodes["c" + i].show();
      });
    }
    draw(ctl.values);
  });
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* ------------------------------------------- 6. the gamete pool (Ch 23) */

machine("fig-pool", ({ root, svg, readout, panel, effect, work, plotHost }) => {
  const G = GEOM.pool;
  const P = G.P;
  const pins = svg.querySelector('[data-part="pins"]');
  const vane = svg.querySelector('[data-part="vane"]');
  const clampNode = svg.querySelector('[data-part="clamp"]');
  const stop = svg.querySelector('[data-part="stop"]');
  const needle = svg.querySelector('[data-part="needle"]');
  const specs = [
    { key: "p", symbol: "p", name: "frequency of the first allele", unit: "",
      min: 0, max: 1, step: 0.0005, value: 0.5395, format: (v) => fix(v, 4) },
    { key: "F", symbol: "F", name: "inbreeding coefficient", unit: "",
      min: 0, max: 1, step: 0.01, value: 0, format: (v) => fix(v, 2) },
    { key: "nAA", symbol: "obs 1", name: "first homozygotes counted", unit: "people",
      min: 0, max: 4000, step: 1, value: 1787 },
    { key: "nAa", symbol: "obs 2", name: "heterozygotes counted", unit: "people",
      min: 0, max: 4000, step: 1, value: 3039 },
    { key: "naa", symbol: "obs 3", name: "second homozygotes counted", unit: "people",
      min: 0, max: 4000, step: 1, value: 1303 },
  ];
  let before = null;
  const chart = plot(plotHost, { xLabel: "frequency of the first allele, p",
    yLabel: "genotype frequency", yMax: 1 });

  function draw(v) {
    const h = hardyWeinberg(v.p, v.F);
    const cells = [
      { i: 0, name: "AA", f: h.AA, lit: false },
      { i: 1, name: "Aa", f: h.Aa / 2, lit: true },
      { i: 2, name: "Aa", f: h.Aa / 2, lit: true },
      { i: 3, name: "aa", f: h.aa, lit: false },
    ];
    const peak = Math.max(0.0001, h.AA, h.Aa, h.aa);
    const sorted = [...cells].sort((a, b) =>
      depthOf([G.wells[a.i][0], G.wells[a.i][1], 0], P) - depthOf([G.wells[b.i][0], G.wells[b.i][1], 0], P));
    pins.innerHTML = sorted.map((cell) => {
      const [wx, wy] = G.wells[cell.i];
      const height = 4 + (cell.f / peak) * G.PIN_MAX;
      return solidSvg(cylinder(wx, wy, 15, G.TRAY_Z + G.TRAY_H - 1, height, P, 32, 0.6),
        { tone: cell.lit ? "lit" : "mid", crease: "lo", lit: cell.lit })
        + lineSvg(ring(wx, wy, 11, G.TRAY_Z + G.TRAY_H - 1 + height, P, 30),
          { tone: cell.lit ? "hi" : "faint" })
        + lineSvg(sideArc(wx, wy, 15, G.TRAY_Z + G.TRAY_H - 1 + height - 4, P, 22), { tone: "faint" });
    }).join("");

    // The vane: where it stands across the tank is p.
    const vx = G.TANK.x + 6 + v.p * (G.TANK.w - 12);
    const plan = { x: vx - 2, y: G.TANK.y + 4, w: 4, d: G.TANK.d - 8, r: 0.8 };
    vane.innerHTML = solidSvg(slabOf(plan, G.TANK_Z + 4, G.TANK_H - 2, P, 2, 0.4),
      { tone: "hi", crease: "lo", lit: true })
      + lineSvg(sideSeam(plan, G.TANK_Z + G.TANK_H - 6, P, 2), { tone: "faint" })
      + dotsSvg([iso([vx, G.TANK.y + G.TANK.d / 2, G.TANK_Z + G.TANK_H + 2], P)], { size: 0.5 });

    // The clamp jaws close on the heterozygote wells as F rises.
    const reach = 26 * v.F;
    clampNode.innerHTML = [0, 1].map((j) => {
      const y = G.TRAY.y + 22 + j * 52;
      const jaw = { x: G.TRAY.x + G.TRAY.w - 4 - reach, y: y - 9, w: 12, d: 18, r: 1.6 };
      return solidSvg(slabOf(jaw, G.TRAY_Z + G.TRAY_H, 13, P, 3, 0.4),
        { tone: v.F > 0 ? "hi" : "mid", crease: "lo", lit: v.F > 0 })
        + lineSvg(sideSeam(jaw, G.TRAY_Z + G.TRAY_H + 9, P, 3), { tone: "faint" });
    }).join("");

    const chi = hardyWeinbergChi(v.nAA, v.nAa, v.naa);
    const FULL = 8;
    needle.setAttribute("d", needleOf(clamp(chi.chi2 / FULL, 0, 1)));
    const sa = (3.841 / FULL) * Math.PI * 2;
    stop.innerHTML = solidSvg(cylinder(G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 7),
      G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 7), 1.4, G.DIAL_TOP, 2.4, P, 12), { tone: "mid" })
      + lineSvg(lineOnTop(
        [G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 9), G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 9)],
        [G.DIAL[0] + Math.sin(sa) * (G.DIAL_R - 2.2), G.DIAL[1] - Math.cos(sa) * (G.DIAL_R - 2.2)],
        G.DIAL_TOP + 0.1, P), { tone: "hi" });

    readout.textContent = "p = " + fix(v.p, 4) + ", q = " + fix(1 - v.p, 4)
      + " \\u00b7 " + fix(h.AA, 4) + " : " + fix(h.Aa, 4) + " : " + fix(h.aa, 4)
      + " \\u00b7 chi2 = " + fix(chi.chi2, 4);
    effect.textContent = changeLine(before, { AA: h.AA, Aa: h.Aa, aa: h.aa, chi2: chi.chi2 },
      { AA: "the first homozygote", Aa: "the heterozygote", aa: "the second homozygote",
        chi2: "chi-square" });
    before = { AA: h.AA, Aa: h.Aa, aa: h.aa, chi2: chi.chi2 };
    work.innerHTML = ""
      + "<p>p = " + fix(v.p, 4) + ", so q = 1 &minus; p = " + fix(1 - v.p, 4) + ".</p>"
      + "<table class='calc'><tbody>"
      + "<tr><td>First homozygote</td><td>p&sup2;" + (v.F ? " + pqF" : "") + "</td><td><b>"
      + fix(h.AA, 4) + "</b></td></tr>"
      + "<tr><td>Heterozygote</td><td>2pq" + (v.F ? " &minus; 2pqF" : "") + "</td><td><b>"
      + fix(h.Aa, 4) + "</b></td></tr>"
      + "<tr><td>Second homozygote</td><td>q&sup2;" + (v.F ? " + pqF" : "") + "</td><td><b>"
      + fix(h.aa, 4) + "</b></td></tr>"
      + "</tbody></table>"
      + "<p>From the counts in the three wells, p is estimated as (2 &times; " + v.nAA
      + " + " + v.nAa + ") / (2 &times; " + chi.n + ") = <b>" + fix(chi.p, 4) + "</b>, "
      + "and the numbers the principle predicts for that sample are "
      + chi.expected.map((e) => fix(e, 1)).join(", ") + ", giving chi-square = <b>"
      + fix(chi.chi2, 4) + "</b> on one degree of freedom (critical value 3.841).</p>";

    const series = [];
    for (let i = 0; i <= 100; i++) series.push(hardyWeinberg(i / 100, v.F).Aa);
    chart.draw(series, v.p * 100);
  }

  const needleOf = (turn) => {
    const a = turn * Math.PI * 2;
    return lineOnTop([G.DIAL[0] - Math.sin(a) * 3.2, G.DIAL[1] + Math.cos(a) * 3.2],
      [G.DIAL[0] + Math.sin(a) * (G.DIAL_R - 3.6), G.DIAL[1] - Math.cos(a) * (G.DIAL_R - 3.6)],
      G.DIAL_TOP + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* --------------------------------------- 7. the selection engine (Ch 23) */

machine("fig-selection", ({ root, svg, readout, panel, effect, work, plotHost }) => {
  const G = GEOM.selection;
  const P = G.P;
  const weights = [...svg.querySelectorAll('[data-part="weight"]')];
  const pawl = svg.querySelector('[data-part="pawl"]');
  const spoke = svg.querySelector('[data-part="spoke"]');
  const trace = svg.querySelector('[data-part="trace"]');
  const pen = svg.querySelector('[data-part="pen"]');
  const specs = [
    { key: "p", symbol: "p", name: "starting frequency of A", unit: "",
      min: 0.001, max: 0.999, step: 0.001, value: 0.5, format: (v) => fix(v, 3) },
    { key: "wAA", symbol: "w(AA)", name: "relative fitness of AA", unit: "",
      min: 0, max: 1, step: 0.01, value: 1, format: (v) => fix(v, 2) },
    { key: "wAa", symbol: "w(Aa)", name: "relative fitness of Aa", unit: "",
      min: 0, max: 1, step: 0.01, value: 1, format: (v) => fix(v, 2) },
    { key: "waa", symbol: "w(aa)", name: "relative fitness of aa", unit: "",
      min: 0, max: 1, step: 0.01, value: 0.9, format: (v) => fix(v, 2) },
    { key: "gens", symbol: "t", name: "generations the ratchet has turned", unit: "generations",
      min: 0, max: 200, step: 1, value: 1 },
  ];
  let before = null;
  const chart = plot(plotHost, { xLabel: "generations", yLabel: "q, the frequency of a", yMax: 1 });

  function draw(v) {
    const path = selectionPath(v.p, v.wAA, v.wAa, v.waa, 200);
    const now = path[clamp(v.gens, 0, 200)];
    const step = selectOneGeneration(v.p, v.wAA, v.wAa, v.waa);

    // The three weights: a lower weight is a lower fitness.
    [v.wAA, v.wAa, v.waa].forEach((w, i) => {
      const hx = G.HANGERS[i];
      const drop = 16 + (1 - w) * 54;
      const top = G.BEAM_Z - drop;
      weights[i].innerHTML = solidSvg(cylinder(hx, G.beam.y + 4, 1.1, top, drop - 3, P, 10),
        { tone: "mid", crease: "none" })
        + solidSvg(cylinder(hx, G.beam.y + 4, 8.4, top - 13, 13, P, 26, 0.5),
          { tone: "hi", crease: "lo", lit: true })
        + lineSvg(sideArc(hx, G.beam.y + 4, 8.4, top - 4, P, 18), { tone: "faint" })
        + lineSvg(ring(hx, G.beam.y + 4, 5.4, top, P, 24), { tone: "lo" });
    });

    // The pawl rests on the wheel; the spoke shows how far it has turned.
    const a = ((v.gens % 24) / 24) * Math.PI * 2;
    pawl.innerHTML = solidSvg(slabOf({ x: G.RATCHET[0] - G.RATCHET_R - 16, y: G.RATCHET[1] + 18,
      w: G.RATCHET_R + 12, d: 7, r: 1.6 }, G.RATCHET_Z + 6, 4, P, 3, 0.4), { tone: "mid" })
      + solidSvg(cylinder(G.RATCHET[0] - 6, G.RATCHET[1] + 21.5, 2.6, G.RATCHET_Z + 6, 5, P, 14),
        { tone: "hi", crease: "lo", lit: true })
      + dotsSvg([iso([G.RATCHET[0] - G.RATCHET_R - 11, G.RATCHET[1] + 21.5, G.RATCHET_Z + 10], P)],
        { size: 0.5 });
    spoke.innerHTML = lineSvg(lineOnTop([G.RATCHET[0], G.RATCHET[1]],
      [G.RATCHET[0] + Math.sin(a) * (G.RATCHET_R - 6), G.RATCHET[1] - Math.cos(a) * (G.RATCHET_R - 6)],
      G.RATCHET_Z + 6.2, P), { tone: "lit", free: "end" });

    // The pen trace across the chart on the drum.
    const paper = G.paper;
    const shown = Math.max(1, v.gens);
    const points = [];
    for (let i = 0; i <= shown; i++) {
      const x = paper.x + 4 + ((paper.w - 8) * i) / 200;
      const y = paper.y + paper.d - 4 - (paper.d - 8) * (1 - path[i]);
      points.push([x, y]);
    }
    trace.innerHTML = lineSvg(onTop(points, G.DRUM_Z + 1.5, P), { tone: "lit", free: true });
    const px = points[points.length - 1][0];
    const py = points[points.length - 1][1];
    pen.innerHTML = solidSvg(slabOf({ x: px - 5, y: paper.y - 6, w: 10, d: 10, r: 1.6 },
      G.DRUM_Z + 26, 6, P, 2, 0.4), { tone: "mid" })
      + solidSvg(cylinder(px, paper.y - 1, 2.2, G.DRUM_Z + 20, 6, P, 14), { tone: "mid", crease: "none" })
      + solidSvg(slabOf({ x: px - 1.4, y: paper.y - 1, w: 2.8, d: py - paper.y + 1, r: 0.6 },
        G.DRUM_Z + 18, 3, P, 2), { tone: "mid", crease: "none" })
      + solidSvg(cylinder(px, py, 2.6, G.DRUM_Z + 1.4, 17, P, 14), { tone: "hi", crease: "lo", lit: true })
      + dotsSvg([iso([px, py, G.DRUM_Z + 1.5], P)], { size: 0.6, tone: "hi" });

    const s = 1 - v.waa;
    const t = 1 - v.wAA;
    const bal = (v.wAa >= v.wAA && v.wAa >= v.waa && (s > 0 || t > 0))
      ? balancingEquilibrium(t, s) : null;
    readout.textContent = "generation " + v.gens + " \\u00b7 q = " + fix(1 - now, 4)
      + " \\u00b7 average fitness " + fix(step.wbar, 4);
    effect.textContent = changeLine(before, { q: 1 - now, wbar: step.wbar },
      { q: "the frequency of a", wbar: "the average fitness" });
    before = { q: 1 - now, wbar: step.wbar };
    work.innerHTML = ""
      + "<table class='calc'><thead><tr><th></th><th>AA</th><th>Aa</th><th>aa</th></tr></thead><tbody>"
      + "<tr><td>Relative fitness</td><td>" + fix(v.wAA, 2) + "</td><td>" + fix(v.wAa, 2)
      + "</td><td>" + fix(v.waa, 2) + "</td></tr>"
      + "<tr><td>Frequency at fertilisation</td><td>" + fix(v.p ** 2, 4) + "</td><td>"
      + fix(2 * v.p * (1 - v.p), 4) + "</td><td>" + fix((1 - v.p) ** 2, 4) + "</td></tr>"
      + "<tr><td>Share of the next generation</td><td>" + fix(step.shares[0], 4) + "</td><td>"
      + fix(step.shares[1], 4) + "</td><td>" + fix(step.shares[2], 4) + "</td></tr>"
      + "</tbody></table>"
      + "<p>Average fitness = " + fix(step.wbar, 4)
      + ". After one generation q = " + fix(step.shares[2] + step.shares[1] / 2, 4)
      + ", from q&prime; = (share of aa) + half the share of Aa.</p>"
      + (bal ? "<p>The heterozygote is the fittest genotype here, so the two alleles "
        + "settle at a balance: p = t / (s + t) = " + fix(bal.p, 4) + ", q = " + fix(bal.q, 4)
        + " (p. 648).</p>" : "")
      + "<p>After " + v.gens + (v.gens === 1 ? " generation" : " generations") + ", q = <b>"
      + fix(1 - now, 5) + "</b>.</p>";
    chart.draw(path.map((x) => 1 - x), v.gens);
  }

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  root.querySelectorAll("[data-preset]").forEach((btn) => btn.addEventListener("click", () => {
    const set = JSON.parse(btn.dataset.preset);
    for (const [key, val] of Object.entries(set)) {
      ctl.values[key] = val;
      ctl.nodes[key].input.value = val;
      ctl.nodes[key].show();
    }
    draw(ctl.values);
  }));
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* -------------------------------------- 8. the variance bench (Ch 22) */

machine("fig-variance", ({ root, svg, readout, panel, effect, work, plotHost }) => {
  const G = GEOM.variance;
  const P = G.P;
  const stack = svg.querySelector('[data-part="stack"]');
  const gate = svg.querySelector('[data-part="gate"]');
  const sliders = svg.querySelector('[data-part="sliders"]');
  const pointers = svg.querySelector('[data-part="pointers"]');
  const needle = svg.querySelector('[data-part="needle"]');
  const specs = [
    { key: "VT", symbol: "VT", name: "total phenotypic variance", unit: "days squared",
      min: 1, max: 30, step: 0.01, value: 14.26, format: (v) => fix(v, 2) },
    { key: "Ve", symbol: "Ve", name: "environmental variance", unit: "days squared",
      min: 0, max: 30, step: 0.01, value: 2.28, format: (v) => fix(v, 2) },
    { key: "mean", symbol: "mu", name: "population mean", unit: "units",
      min: 0, max: 200, step: 1, value: 100 },
    { key: "h2", symbol: "h2", name: "narrow-sense heritability", unit: "",
      min: 0, max: 1, step: 0.01, value: 0.4, format: (v) => fix(v, 2) },
    { key: "p1", symbol: "T(M)", name: "first parent", unit: "units",
      min: 0, max: 200, step: 1, value: 110 },
    { key: "p2", symbol: "T(F)", name: "second parent", unit: "units",
      min: 0, max: 200, step: 1, value: 120 },
    { key: "gens", symbol: "t", name: "generations of selection", unit: "generations",
      min: 1, max: 30, step: 1, value: 1 },
  ];
  let before = null;
  const chart = plot(plotHost, { xLabel: "generations of selection", yLabel: "population mean",
    yMin: 0, yMax: 200 });

  function draw(v) {
    const part = partitionVariance(v.VT, v.Ve);
    const Ve = part.Ve;
    const span = G.COL_TOP - G.COL_Z - 12;
    const scale = span / 30;

    // The column's contents: the whole spread, split at the gate.
    const plan = { x: G.COL.x + 1.8, y: G.COL.y + 1.8, w: G.COL.w - 3.6, d: G.COL.d - 3.6, r: 1.8 };
    const hTotal = Math.max(1, v.VT * scale);
    const hEnv = Math.max(0.4, Ve * scale);
    stack.innerHTML = solidSvg(slabOf(plan, G.COL_Z + 2, hEnv, P, 3, 0.4), { tone: "mid", crease: "lo" })
      + lineSvg(sideSeam(plan, G.COL_Z + 2 + hEnv - 1.4, P, 3), { tone: "faint" })
      + solidSvg(slabOf(plan, G.COL_Z + 2 + hEnv, Math.max(0.4, hTotal - hEnv), P, 3, 0.4),
        { tone: "hi", crease: "lo" })
      + lineSvg(sideSeam(plan, G.COL_Z + 2 + hTotal - 1.4, P, 3), { tone: "faint" })
      + lineSvg(planOutline(insetPlan(plan, 1.2), G.COL_Z + 2 + hTotal, P, 3), { tone: "lit" });

    // The gate, sitting where the two parts meet.
    const gz = G.COL_Z + 2 + hEnv;
    const gp = { x: G.COL.x - 10, y: G.COL.y + 3, w: G.COL.w + 20, d: G.COL.d - 6, r: 2 };
    gate.innerHTML = solidSvg(slabOf(gp, gz, 5, P, 3, 0.5), { tone: "mid" })
      + lineSvg(planOutline(insetPlan(gp, 3), gz + 5, P, 3), { tone: "faint" })
      + dotsSvg([iso([G.COL.x - 7, G.COL.y + G.COL.d / 2, gz + 5], P),
        iso([G.COL.x + G.COL.w + 7, G.COL.y + G.COL.d / 2, gz + 5], P)], { size: 0.5 });

    needle.setAttribute("d", needleOf(clamp(part.H2, 0, 1)));

    // The lever: the midparent slider on the long arm, the offspring pointer on
    // the short one, stepped down by h squared.
    const off = predictOffspring(v.mean, v.h2, [v.p1, v.p2]);
    const armSpan = G.LEVER.to - G.LEVER.pivot[0];
    const sx = G.LEVER.pivot[0] + 20 + (clamp((off.midparent - v.mean) / 100, -1, 1) * 0.5 + 0.5)
      * (armSpan - 40);
    const ox = G.LEVER.pivot[0] - 2 - (clamp((off.predicted - v.mean) / 100, -1, 1) * 0.5 + 0.5)
      * (G.LEVER.pivot[0] - G.LEVER.from - 6);
    sliders.innerHTML = [[sx, true], [ox, false]].map(([x, isParent]) => {
      const sp = { x: x - 7, y: G.LEVER.pivot[1] - 9, w: 14, d: 18, r: 1.8 };
      return solidSvg(slabOf(sp, G.LEVER.z + 9.4, 7, P, 3, 0.5),
        { tone: "hi", crease: "lo", lit: true })
        + solidSvg(cylinder(x, G.LEVER.pivot[1], 3, G.LEVER.z + 16.4, 6, P, 16),
          { tone: "hi", crease: "lo", lit: true })
        + lineSvg(knurl(x, G.LEVER.pivot[1], 3, G.LEVER.z + 16.4, G.LEVER.z + 22.4, 14, P), { tone: "lo" })
        + dotsSvg([iso([x, G.LEVER.pivot[1], G.LEVER.z + 22.4], P)], { size: 0.5, tone: "hi" });
    }).join("");

    // Two pointers over the trait scale, and the mean mark between them.
    const toScale = (value) => G.SCALE.x + 6 + clamp(value / 200, 0, 1) * (G.SCALE.w - 12);
    pointers.innerHTML = [[v.mean, "mid"], [off.midparent, "hi"], [off.predicted, "hi"]]
      .map(([value, tone], i) => {
        const x = toScale(value);
        return solidSvg(slabOf({ x: x - 2, y: G.SCALE.y - 7 - i * 6, w: 4, d: 12, r: 0.8 }, 3, 4 + i * 2, P, 2),
          { tone, crease: "lo", lit: i > 0 })
          + dotsSvg([iso([x, G.SCALE.y + 1, 3], P)], { size: 0.5, tone: i ? "hi" : "mid" });
      }).join("");

    const sel = respondToSelection(v.mean, v.h2, off.midparent, v.gens);
    readout.textContent = "H2 = " + fix(part.H2, 3) + " \\u00b7 Vg = " + fix(part.Vg, 2)
      + " \\u00b7 predicted offspring " + fix(off.predicted, 1);
    effect.textContent = changeLine(before,
      { H2: part.H2, Vg: part.Vg, off: off.predicted, mid: off.midparent },
      { H2: "the broad-sense heritability", Vg: "the genetic variance",
        off: "the predicted offspring", mid: "the midparent value" });
    before = { H2: part.H2, Vg: part.Vg, off: off.predicted, mid: off.midparent };
    work.innerHTML = ""
      + (part.overEnvironment
        ? "<p class='note'>The environmental variance has been set above the total, "
          + "which no real pair of measurements can give: a genetically uniform "
          + "population cannot vary more than a mixed one grown beside it. The gate "
          + "is held at the top of the column and the genetic part at zero. A reading "
          + "like this in a real trial means the two populations were not grown under "
          + "the same conditions.</p>"
        : "")
      + "<table class='calc'><tbody>"
      + "<tr><td>Total phenotypic variance VT</td><td><b>" + fix(v.VT, 2) + "</b></td></tr>"
      + "<tr><td>Environmental variance Ve</td><td><b>" + fix(Ve, 2) + "</b></td></tr>"
      + "<tr><td>Genetic variance Vg = VT &minus; Ve</td><td><b>" + fix(part.Vg, 2) + "</b></td></tr>"
      + "<tr class='sum'><td>Broad-sense heritability H&sup2; = Vg / VT</td><td><b>"
      + fix(part.H2, 3) + "</b></td></tr>"
      + "</tbody></table>"
      + "<p>Midparent value = (" + v.p1 + " + " + v.p2 + ") / 2 = <b>" + fix(off.midparent, 1)
      + "</b>, which is " + fix(off.deviation, 1) + " from the mean of " + v.mean
      + ". The narrow-sense heritability passes " + pct(v.h2) + " of that on, so the "
      + "offspring are predicted at " + v.mean + " + " + fix(v.h2, 2) + " &times; "
      + fix(off.deviation, 1) + " = <b>" + fix(off.predicted, 1) + "</b>.</p>"
      + "<p>Read as a breeding programme: the selection differential S = " + fix(sel.S, 1)
      + " and the response R = h&sup2;S = " + fix(sel.R, 2)
      + " a generation, so after " + v.gens + (v.gens === 1 ? " generation" : " generations")
      + " the mean would be <b>" + fix(sel.afterGenerations, 1) + "</b>, as long as the "
      + "population still holds the additive variation to respond with.</p>";
    const series = [];
    for (let i = 0; i <= 30; i++) series.push(clamp(v.mean + sel.R * i, 0, 200));
    chart.draw(series, v.gens);
  }

  const needleOf = (turn) => {
    const a = turn * Math.PI * 2;
    return lineOnTop([G.DIAL[0] - Math.sin(a) * 3.2, G.DIAL[1] + Math.cos(a) * 3.2],
      [G.DIAL[0] + Math.sin(a) * (G.DIAL_R - 3.6), G.DIAL[1] - Math.cos(a) * (G.DIAL_R - 3.6)],
      G.DIAL_TOP + 0.2, P);
  };

  const ctl = controlPanel(panel, specs, () => draw(ctl.values));
  root.querySelectorAll("[data-preset]").forEach((btn) => btn.addEventListener("click", () => {
    const set = JSON.parse(btn.dataset.preset);
    for (const [key, val] of Object.entries(set)) {
      ctl.values[key] = val;
      ctl.nodes[key].input.value = val;
      ctl.nodes[key].show();
    }
    draw(ctl.values);
  }));
  draw(ctl.values);
  return { reset: () => { before = null; ctl.reset(); } };
});

/* ------------------------------------------------------- predict and check */

document.querySelectorAll(".predict").forEach((box) => {
  const answer = box.querySelector(".predict-answer");
  const btn = box.querySelector("button");
  btn.addEventListener("click", () => {
    const open = answer.hidden;
    answer.hidden = !open;
    btn.textContent = open ? btn.dataset.hide : btn.dataset.show;
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
});

document.querySelectorAll(".quiz").forEach((quiz) => {
  const feedback = quiz.querySelector(".quiz-feedback");
  quiz.querySelectorAll("button[data-correct]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const right = btn.dataset.correct === "yes";
      quiz.querySelectorAll("button[data-correct]").forEach((b) => b.classList.remove("picked"));
      btn.classList.add("picked");
      feedback.className = "quiz-feedback " + (right ? "good" : "bad");
      feedback.textContent = (right ? "Yes. " : "Not quite. ") + btn.dataset.why;
    });
  });
});

/* ------------------------------------------------------------ page chrome */

const themeBtn = document.getElementById("theme");
const setTheme = (mode) => {
  document.documentElement.dataset.theme = mode;
  document.querySelectorAll(".iso").forEach((el) => { el.dataset.theme = mode; });
  themeBtn.textContent = mode === "dark" ? "Light theme" : "Dark theme";
  try { localStorage.setItem("pog-theme", mode); } catch (e) { /* private mode */ }
};
themeBtn.addEventListener("click", () =>
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
let saved = null;
try { saved = localStorage.getItem("pog-theme"); } catch (e) { /* private mode */ }
setTheme(saved || "light");

// Start every machine that is on the page.
for (const id of Object.keys(MACHINES)) start(id);
`;
}
