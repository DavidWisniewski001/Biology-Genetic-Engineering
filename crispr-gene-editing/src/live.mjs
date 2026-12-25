/* The live code for every figure, as source to inline into the page.
   Each figure gets its own block scope so its constants cannot collide. */

export const PRELUDE = `
const S = (p, s) => solidSvg(p, s);
const L = (d, s) => lineSvg(d, s);
const D = (p, s) => dotsSvg(p, s);
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmt = (v, n) => (Math.round(v * 10 ** n) / 10 ** n).toLocaleString(undefined, { minimumFractionDigits: n, maximumFractionDigits: n });
const sci = (v) => {
  if (!isFinite(v) || v === 0) return "0";
  const e = Math.floor(Math.log10(Math.abs(v)));
  if (e >= -2 && e < 5) return fmt(v, Math.max(0, 2 - e));
  return (v / 10 ** e).toFixed(2) + " × 10" + String(e).replace(/[-0-9]/g, (c) => "⁻⁰¹²³⁴⁵⁶⁷⁸⁹"["-0123456789".indexOf(c)]);
};
const say = (id, text) => { const el = document.getElementById(id); if (el && el.textContent !== text) el.textContent = text; };
const html = (id, text) => { const el = document.getElementById(id); if (el && el.innerHTML !== text) el.innerHTML = text; };
const readout = (fig, text) => { const el = document.querySelector('[data-fig="' + fig + '"] [data-readout]'); if (el && el.textContent !== text) el.textContent = text; };
const part = (fig, name) => document.querySelector('[data-fig="' + fig + '"] [data-part="' + name + '"]');
const show = (el, on) => { if (el) el.style.display = on ? "" : "none"; };
/* An exponential follow that respects reduced motion. */
function follower(get, set) {
  let now = get(), target = now, frame = 0, last = 0;
  const tick = (t) => {
    const dt = last ? Math.min((t - last) / 1000, 1 / 30) : 1 / 60;
    last = t;
    now = calm() ? target : now + (target - now) * (1 - Math.exp(-dt / 0.22));
    if (Math.abs(target - now) < 0.002) now = target;
    set(now);
    frame = now === target ? 0 : requestAnimationFrame(tick);
  };
  return (to) => { target = to; if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
}
/* Mark a readout cell as having just changed, and say which way. */
function mark(id, value, prev) {
  const el = document.getElementById(id);
  if (!el) return value;
  if (prev !== undefined && value !== prev) {
    el.dataset.dir = value > prev ? "up" : value < prev ? "down" : "same";
    el.classList.remove("moved"); void el.offsetWidth; el.classList.add("moved");
  }
  return value;
}
const needleOf = (P, at, top, r, turn) => {
  const a = turn * Math.PI * 2;
  return lineOnTop([at[0] - Math.sin(a) * 3.2, at[1] + Math.cos(a) * 3.2],
                   [at[0] + Math.sin(a) * (r - 4), at[1] - Math.cos(a) * (r - 4)], top + 0.2, P);
};
const bind = (id, fn) => { const el = document.getElementById(id); if (el) { el.addEventListener("input", fn); el.addEventListener("change", fn); } return el; };
`;

/* ---------------- Fig 1 ---------------- */
export const F1 = `
{
  const FIG = "f1";
  const gate3 = part(FIG, "gate3"), gate4 = part(FIG, "gate4");
  const clamp20 = part(FIG, "clamp20"), clamp23 = part(FIG, "clamp23");
  const seed = part(FIG, "seed"), bb = part(FIG, "bladeback"), bf = part(FIG, "bladefront"), shear = part(FIG, "shear");
  const state = { nuc: "spcas9", site: 0, mm: 18 };

  function sites() { return findPamSites(SEQ, state.nuc, NUCLEASE[state.nuc].spacer); }

  function draw() {
    const list = sites();
    if (!list.length) { readout(FIG, "no site for this nuclease on this strand"); return; }
    const site = list[clamp(state.site, 0, list.length - 1)];
    const nuc = NUCLEASE[state.nuc];
    const geom = cutGeometry(site, state.nuc);
    const sd = seedOf(site, state.nuc);
    const gc = gcPercent(site.protospacer);
    const pam = SEQ.slice(site.pamIndex, site.pamIndex + nuc.pam.length);

    const threeP = nuc.pamSide === 3;
    show(gate3, nuc.pam.length === 3); show(gate4, nuc.pam.length === 4);
    show(clamp20, nuc.spacer === 20); show(clamp23, nuc.spacer !== 20);
    const gate = nuc.pam.length === 3 ? gate3 : gate4;
    gate.setAttribute("transform", translateAlong(P, [xMidBase(site.pamIndex + nuc.pam.length / 2 - 0.5), 0, 0]));
    const cl = nuc.spacer === 20 ? clamp20 : clamp23;
    cl.setAttribute("transform", translateAlong(P, [xOfBase(site.protoStart), 0, 0]));
    const seedStart = threeP ? site.protoEnd - 5 : site.protoStart;
    seed.setAttribute("transform", translateAlong(P, [xOfBase(seedStart), 0, 0]));
    bb.setAttribute("transform", translateAlong(P, [xOfCut(geom.topCut), 0, 0]));
    bf.setAttribute("transform", translateAlong(P, [xOfCut(geom.bottomCut), 0, 0]));
    shear.setAttribute("transform", translateAlong(P, [xOfCut(geom.topCut), 0, 0]));

    const ends = geom.overhang ? geom.overhang + " nt 5′ overhang" : "blunt";
    readout(FIG, nuc.name + " · PAM " + pam + " at base " + (site.pamIndex + 1) + " · " + ends);
    say("f1-pam", pam + " (" + (threeP ? "3′ of the protospacer" : "5′ of the protospacer") + ")");
    say("f1-proto", site.protospacer + " (" + site.protospacer.length + " nt)");
    say("f1-seed", sd);
    say("f1-gc", fmt(gc, 0) + "%");
    say("f1-cut", geom.overhang
      ? "between bases " + geom.topCut + "/" + (geom.topCut + 1) + " and " + geom.bottomCut + "/" + (geom.bottomCut + 1)
      : "between bases " + geom.topCut + " and " + (geom.topCut + 1));
    say("f1-ends", ends);
    const sitesText = list.length + " site" + (list.length === 1 ? "" : "s") + " on this strand";
    say("f1-sites", sitesText);
    say("f1-sites-2", nuc.name + " looking for " + nuc.pam + " — " + sitesText);

    const rules = designRules(site, state.nuc);
    html("f1-rules", rules.map((r) =>
      '<li class="rule" data-met="' + r.met + '"><span class="rule-k">' + r.label + "</span>" +
      '<span class="rule-v">' + r.detail + "</span>" +
      '<span class="rule-n">' + r.note + "</span></li>").join(""));

    const v = mismatchVerdict(state.mm, nuc.spacer);
    html("f1-mm",
      "A single mismatch " + state.mm + " base" + (state.mm === 1 ? "" : "s") + " from the PAM lies in the " +
      "<strong>" + v.zone + "</strong>. " + v.text);

    // what moved, in one line
    say("f1-moved", threeP
      ? "PAM on the 3′ side, so the cut sits 3 nt upstream of it and the ends are blunt."
      : "PAM on the 5′ side, so the cut sits 18 nt out from it and the two strands part 5 nt apart.");
  }

  bind("f1-nuc", (e) => { state.nuc = e.target.value; state.site = 0;
    const list = sites(); const s = document.getElementById("f1-site");
    s.max = Math.max(0, list.length - 1); s.value = 0; s.disabled = list.length < 2;
    document.getElementById("f1-site-v").textContent = list.length ? "1 of " + list.length : "none";
    draw(); });
  bind("f1-site", (e) => { state.site = +e.target.value;
    document.getElementById("f1-site-v").textContent = (state.site + 1) + " of " + sites().length; draw(); });
  bind("f1-mmpos", (e) => { state.mm = +e.target.value;
    document.getElementById("f1-mmpos-v").textContent = state.mm + " nt from PAM"; draw(); });
  const r1 = document.getElementById("f1-reset");
  if (r1) r1.addEventListener("click", () => {
    state.nuc = "spcas9"; state.site = 0; state.mm = 18;
    document.getElementById("f1-nuc").value = "spcas9";
    const s = document.getElementById("f1-site"); const list = sites();
    s.max = Math.max(0, list.length - 1); s.value = 0; s.disabled = list.length < 2;
    document.getElementById("f1-site-v").textContent = "1 of " + list.length;
    document.getElementById("f1-mmpos").value = 18;
    document.getElementById("f1-mmpos-v").textContent = "18 nt from PAM";
    draw();
  });
  { const list = sites(); const s = document.getElementById("f1-site");
    s.max = Math.max(0, list.length - 1); s.disabled = list.length < 2;
    document.getElementById("f1-site-v").textContent = "1 of " + list.length; }
  draw();
}
`;

/* ---------------- Fig 2 ---------------- */
export const F2 = `
{
  const FIG = "f2";
  const bars = part(FIG, "bars"), slides = part(FIG, "slides"), needle = part(FIG, "needle");
  const jawL = part(FIG, "jawL"), jawR = part(FIG, "jawR");
  const PRESETS = {
    pool:   { label: "an ordinary edited pool",            spec: { "0": 34, "-10": 31, "-5": 17, "1": 18 } },
    big:    { label: "a pool with a 20-base deletion",     spec: { "0": 30, "1": 20, "-20": 30, "-5": 20 } },
    clone:  { label: "a diploid clone",                    spec: { "-4": 50, "1": 50 } },
    quiet:  { label: "a barely edited pool",               spec: { "0": 88, "1": 7, "-2": 5 } }
  };
  const state = { preset: "pool", maxIndel: 10, window: 250, noise: 0 };
  const setNeedle = follower(() => 0, (v) => needle.setAttribute("d", needleOf(P, DIAL, DIAL_TOP, DIAL_R, v)));

  function draw() {
    const spec = PRESETS[state.preset].spec;
    const fit = tideFit({ trueSpectrum: spec, maxIndel: state.maxIndel, windowBp: state.window,
                          noisePct: state.noise, seed: 7 });
    // the magazine: one slide per modelled indel size
    let sl = "";
    for (let i = -state.maxIndel; i <= state.maxIndel; i++) sl += slideSvg(i);
    slides.innerHTML = sl;
    // the comb: the recovered spectrum
    let bs = "";
    for (const key of Object.keys(fit.fitted)) {
      const i = +key; if (Math.abs(i) > MAXN) continue;
      bs += barSvg(i, fit.fitted[key], i === 0);
    }
    bars.innerHTML = bs;
    // the jaws: the decomposition window
    const span = (state.window / 320) * (SLOTS - 4) * SLOT;
    const mid = MAG_X0 + (SLOTS * SLOT) / 2;
    jawL.setAttribute("transform", translateAlong(P, [mid - span / 2, 0, 0]));
    jawR.setAttribute("transform", translateAlong(P, [mid + span / 2, 0, 0]));
    setNeedle(fit.r2);

    readout(FIG, "R² " + fmt(fit.r2, 2) + " · efficiency " + fmt(fit.overallEfficiency, 1) + "%");
    say("f2-r2", fmt(fit.r2, 3));
    say("f2-wt", fmt(fit.wildType, 1) + "%");
    say("f2-eff", fmt(fit.overallEfficiency, 1) + "%");
    const top = Object.keys(fit.fitted).map(Number).filter((i) => i !== 0)
      .sort((a, b) => fit.fitted[b] - fit.fitted[a]).slice(0, 4);
    say("f2-spec", top.length ? top.map((i) => (i > 0 ? "+" : "") + i + " / " + fmt(fit.fitted[i], 1) + "%").join("   ") : "none above 0.5%");
    const warn = [];
    if (fit.unmodelled.length) warn.push("The pool contains a " + fit.unmodelled.map((u) => (u > 0 ? "+" : "") + u).join(", ") +
      " indel, which is outside the modelled range of ±" + state.maxIndel + ", so no model can carry it (Note 10).");
    if (fit.r2 <= 0.9) warn.push("R² is at or below the 0.9 the chapter asks for, so this spectrum should not be trusted.");
    if (state.noise > 25) warn.push("Aberrant signal is high; Note 15 says a trace this noisy cannot be analysed reliably.");
    html("f2-warn", warn.length ? "<p>" + warn.join("</p><p>") + "</p>" : "<p class='ok'>Fit is inside the chapter's limits: R² above 0.9 and every indel inside the modelled range.</p>");
    say("f2-moved", fit.unmodelled.length
      ? "Indel range too narrow, so R² falls and the spectrum redistributes — the bars move even though the pool did not."
      : state.noise > 0
        ? "Noise up, so R² falls; the spectrum stays near the truth until the fit gives way."
        : "Every indel has a model to land on, so the recovered spectrum matches the pool.");
  }

  bind("f2-preset", (e) => { state.preset = e.target.value; draw(); });
  bind("f2-max", (e) => { state.maxIndel = +e.target.value;
    document.getElementById("f2-max-v").textContent = "±" + state.maxIndel + " bases"; draw(); });
  bind("f2-win", (e) => { state.window = +e.target.value;
    document.getElementById("f2-win-v").textContent = state.window + " bp"; draw(); });
  bind("f2-noise", (e) => { state.noise = +e.target.value;
    document.getElementById("f2-noise-v").textContent = state.noise + "%"; draw(); });
  const r2b = document.getElementById("f2-reset");
  if (r2b) r2b.addEventListener("click", () => {
    state.preset = "pool"; state.maxIndel = 10; state.window = 250; state.noise = 0;
    document.getElementById("f2-preset").value = "pool";
    document.getElementById("f2-max").value = 10; document.getElementById("f2-max-v").textContent = "±10 bases";
    document.getElementById("f2-win").value = 250; document.getElementById("f2-win-v").textContent = "250 bp";
    document.getElementById("f2-noise").value = 0; document.getElementById("f2-noise-v").textContent = "0%";
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 3 ---------------- */
export const F3 = `
{
  const FIG = "f3";
  const fills = part(FIG, "fills"), discs = part(FIG, "discs"), needle = part(FIG, "needle");
  const state = { row: "3a-lower" };
  const setNeedle = follower(() => 0, (v) => needle.setAttribute("d", needleOf(P, DIAL, DIAL_TOP, DIAL_R, v)));

  function draw() {
    const row = IDAA_TABLE.find((r) => r.id === state.row);
    const a = idaaAnalyse(row);
    let f = "", d = "";
    for (const item of a.listed) {
      if (hasBin(item.size)) f += fillSvg(item.size, item.pct, item.frameshift);
    }
    // the wild-type peak sits in the zero bin
    f += fillSvg(0, a.wtRemaining, false);
    fills.innerHTML = f;
    // three discs on the chute, the three commonest events, sized by amplicon
    a.listed.slice(0, 3).forEach((item, i) => {
      const r = 3 + 2.4 * (item.pct / Math.max(1, a.listed[0].pct));
      d += discSvg(item.size, 0.18 + i * 0.26, r);
    });
    discs.innerHTML = d;
    setNeedle(a.oofShareOfEdits / 100);

    readout(FIG, row.figure + " · " + fmt(row.total, 1) + "% edited · " + fmt(row.outOfFrame, 1) + "% out of frame");
    say("f3-cells", row.cells);
    say("f3-wt", row.wtBp + " bp");
    say("f3-total", fmt(row.total, 1) + "%");
    say("f3-oof", fmt(row.outOfFrame, 1) + "%");
    say("f3-share", fmt(a.oofShareOfEdits, 1) + "%");
    say("f3-left", fmt(a.wtRemaining, 1) + "%");
    html("f3-list", a.listed.map((item) =>
      '<li class="indel" data-shift="' + item.frameshift + '">' +
      '<span class="indel-s">' + (item.size > 0 ? "+" : "") + item.size + "</span>" +
      '<span class="indel-p">' + fmt(item.pct, 1) + "%</span>" +
      '<span class="indel-b">' + item.ampliconBp + " bp</span>" +
      '<span class="indel-f">' + (item.frameshift ? "frameshift" : "in frame") + "</span></li>").join(""));
    const exact = a.exactInFrame
      ? "The five listed events are all there is in this sample: the frame rule gives " + fmt(a.listedInFrame, 1) +
        "% in frame and the book's own total and out-of-frame columns give " + fmt(a.bookInFrame, 1) + "%. They agree exactly."
      : "These are the five commonest events only, so they account for " + fmt(a.listedInFrame, 1) +
        "% of the " + fmt(a.bookInFrame, 1) + "% that the book's columns leave in frame; the rest is in the tail.";
    html("f3-check", "<p>" + exact + "</p>");
    say("f3-moved", a.oofShareOfEdits > 80
      ? "Commonest event is a frameshift, so out-of-frame share is high and total editing is a fair proxy for knockout."
      : "Commonest events divide by three, so total editing stays high while the out-of-frame share falls away.");
  }

  bind("f3-row", (e) => { state.row = e.target.value; draw(); });
  const r3 = document.getElementById("f3-reset");
  if (r3) r3.addEventListener("click", () => { state.row = "3a-lower";
    document.getElementById("f3-row").value = "3a-lower"; draw(); });
  draw();
}
`;

/* ---------------- Fig 4 ---------------- */
export const F4 = `
{
  const FIG = "f4";
  const beam = part(FIG, "beam"), panL = part(FIG, "panL"), panR = part(FIG, "panR");
  const state = { cells: 1, ratio: 5 };
  let shown = 0;
  const setTilt = follower(() => 0, (v) => {
    beam.innerHTML = beamSvg(v);
    panL.innerHTML = panSvg(-1, Math.tan(v) * -ARM, lastL, true);
    panR.innerHTML = panSvg(1, Math.tan(v) * ARM, lastR, false);
  });
  let lastL = 20, lastR = 4;

  function draw() {
    const mix = rnpMix(state.cells, state.ratio);
    lastL = Math.round(mix.grnaPmol / 5);
    lastR = Math.round(mix.cas9Pmol / 5);
    // the beam tips with how far the ratio is from the protocol's 5:1
    const off = clamp((state.ratio - 5) / 5, -1, 1);
    shown = -off * MAX_TILT;
    setTilt(shown);
    readout(FIG, fmt(mix.grnaPmol, 0) + " pmol gRNA : " + fmt(mix.cas9Pmol, 0) + " pmol Cas9 for " + sci(mix.cells) + " cells");
    say("f4-grna", fmt(mix.grnaPmol, 1) + " pmol");
    say("f4-cas9", fmt(mix.cas9Pmol, 1) + " pmol");
    say("f4-cells-o", sci(mix.cells));
    say("f4-ratio-o", fmt(state.ratio, 1) + " : 1");
    html("f4-verdict", mix.matchesBook
      ? "<p class='ok'>Exactly the protocol: 100 pmol guide and 20 pmol Cas9 for one million cells (Sect. 3.5 step 4, p. 56). The pointer sits on the zero mark.</p>"
      : Math.abs(state.ratio - 5) < 0.05
        ? "<p class='ok'>The protocol's 5:1 ratio, scaled to " + sci(mix.cells) + " cells. The pointer sits on the zero mark.</p>"
        : "<p>This is " + fmt(state.ratio, 1) + ":1, not the 5:1 the protocol specifies. The pointer has swung off the zero mark.</p>");
    say("f4-moved", Math.abs(state.ratio - 5) < 0.05
      ? "Cells changed, so both pans changed together and the pointer did not move off zero."
      : "Ratio changed, so only the guide pan moved and the pointer swung off zero.");
  }

  bind("f4-cells", (e) => { state.cells = +e.target.value;
    document.getElementById("f4-cells-v").textContent = fmt(state.cells, 2) + " × 10⁶ cells"; draw(); });
  bind("f4-ratio", (e) => { state.ratio = +e.target.value;
    document.getElementById("f4-ratio-v").textContent = fmt(state.ratio, 1) + " : 1"; draw(); });
  const r4 = document.getElementById("f4-reset");
  if (r4) r4.addEventListener("click", () => { state.cells = 1; state.ratio = 5;
    document.getElementById("f4-cells").value = 1; document.getElementById("f4-cells-v").textContent = "1.00 × 10⁶ cells";
    document.getElementById("f4-ratio").value = 5; document.getElementById("f4-ratio-v").textContent = "5.0 : 1";
    draw(); });
  draw();
}
`;

/* ---------------- Fig 5 ---------------- */
export const F5 = `
{
  const FIG = "f5";
  const fw = part(FIG, "floatW"), fa = part(FIG, "floatA"), bm = part(FIG, "beam");
  const pl = part(FIG, "plunger"), needle = part(FIG, "needle"), moiMark = part(FIG, "moiMark");
  const state = { wpre: 2.4e5, alb: 4.8e5, cells: 2e5, vol: 0.1, moi: 0.2 };
  const setNeedle = follower(() => 0, (v) => needle.setAttribute("d", needleOf(P, DIAL, DIAL_TOP, DIAL_R, v)));

  const hOf = (q) => 6 + COL_H * clamp(Math.log10(Math.max(q, 1e3) / 1e3) / 3.2, 0, 0.94);

  function draw() {
    const v = vectorCopyNumber(state.wpre, state.alb);
    const t = v.vcn === null ? { titre: null } : transductionTitre(state.cells, v.vcn, state.vol);
    const m = t.titre ? moiPlan(t.titre, state.cells, state.moi) : { volumeMl: null };
    const zw = hOf(state.wpre), za = hOf(state.alb);
    fw.innerHTML = floatSvg(WP, zw);
    fa.innerHTML = floatSvg(AL, za);
    bm.innerHTML = beamSvg(zw, za);
    pl.innerHTML = plungerSvg(clamp(state.vol / 1.0, 0.02, 0.98));
    setNeedle(v.vcn === null ? 0 : clamp(v.vcn / 10, 0, 1));
    // the detent wheel's pointer
    const ang = Math.PI * 0.1 + (clamp(state.moi, 0.05, 1) / 1) * Math.PI * 1.2;
    moiMark.setAttribute("d", lineOnTop([WHEEL[0], WHEEL[1]],
      [WHEEL[0] + Math.sin(ang) * (WHEEL_R - 3), WHEEL[1] - Math.cos(ang) * (WHEEL_R - 3)], 12.6, P));

    readout(FIG, v.vcn === null ? v.note
      : "VCN " + fmt(v.vcn, 2) + " · titre " + sci(t.titre) + " TU/mL");
    say("f5-vcn", v.vcn === null ? "—" : fmt(v.vcn, 2) + " per cell");
    say("f5-titre", t.titre === null ? "—" : sci(t.titre) + " TU/mL");
    say("f5-moivol", m.volumeMl === null ? "—" : fmt(m.volumeMl * 1000, 1) + " µL");
    if (t.titre) {
      say("f5-p0", fmt(100 * m.pUntransduced, 1) + "%");
      say("f5-p1", fmt(100 * m.pSingle, 1) + "%");
      say("f5-p2", fmt(100 * m.pMultiple, 1) + "%");
    }
    html("f5-verdict", v.vcn === null
      ? "<p>" + v.note + "</p>"
      : m.inBookRange
        ? "<p class='ok'>MOI " + fmt(state.moi, 2) + " is inside the 0.1–0.3 band Sect. 3.8 uses for Cas9 lines: " +
          fmt(100 * m.pSingle, 1) + "% of cells take exactly one particle and " + fmt(100 * m.pMultiple, 1) + "% take more than one.</p>"
        : "<p>MOI " + fmt(state.moi, 2) + " is outside the 0.1–0.3 band Sect. 3.8 uses: " +
          fmt(100 * m.pMultiple, 1) + "% of cells would take more than one particle, so the line would not be uniform.</p>");
    say("f5-moved", "Volume down, so copies per cell fall — but the titre, a property of the stock, barely moves.");
  }

  const S5 = (id, key, fmtv, mul) => bind(id, (e) => {
    state[key] = +e.target.value * (mul || 1);
    document.getElementById(id + "-v").textContent = fmtv(state[key]); draw(); });
  S5("f5-wpre", "wpre", (x) => sci(x) + " copies");
  S5("f5-alb", "alb", (x) => sci(x) + " copies");
  S5("f5-cells", "cells", (x) => sci(x) + " cells");
  S5("f5-vol", "vol", (x) => fmt(x, 3) + " mL");
  S5("f5-moi", "moi", (x) => fmt(x, 2));
  const r5 = document.getElementById("f5-reset");
  if (r5) r5.addEventListener("click", () => {
    state.wpre = 2.4e5; state.alb = 4.8e5; state.cells = 2e5; state.vol = 0.1; state.moi = 0.2;
    document.getElementById("f5-wpre").value = 2.4e5; document.getElementById("f5-wpre-v").textContent = sci(2.4e5) + " copies";
    document.getElementById("f5-alb").value = 4.8e5; document.getElementById("f5-alb-v").textContent = sci(4.8e5) + " copies";
    document.getElementById("f5-cells").value = 2e5; document.getElementById("f5-cells-v").textContent = sci(2e5) + " cells";
    document.getElementById("f5-vol").value = 0.1; document.getElementById("f5-vol-v").textContent = "0.100 mL";
    document.getElementById("f5-moi").value = 0.2; document.getElementById("f5-moi-v").textContent = "0.20";
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 6 ---------------- */
export const F6 = `
{
  const FIG = "f6";
  const halfR = part(FIG, "halfR"), needle = part(FIG, "needle");
  const gOn = part(FIG, "lensGon"), gOff = part(FIG, "lensGoff");
  const rOn = part(FIG, "lensRon"), rOff = part(FIG, "lensRoff");
  const state = { asred: 48, egfp: 12 };
  const setMesh = follower(() => 0, (v) => {
    halfR.setAttribute("transform", translateAlong(P, [-v * TONGUE, 0, 0]));
  });
  const setNeedle = follower(() => 0, (v) => needle.setAttribute("d", needleOf(P, DIAL, DIAL_TOP, DIAL_R, v)));

  function draw() {
    if (state.egfp > state.asred) { state.egfp = state.asred;
      const el = document.getElementById("f6-egfp"); if (el) el.value = state.egfp;
      document.getElementById("f6-egfp-v").textContent = fmt(state.egfp, 1) + "% of cells"; }
    const c = cCheckActivity(state.egfp, state.asred);
    const act = c.activity === null ? 0 : c.activity;
    setMesh(clamp(act / 100, 0, 1));
    setNeedle(clamp(act / 100, 0, 1));
    show(rOn, state.asred > 0); show(rOff, state.asred <= 0);
    show(gOn, act > 0 && state.asred > 0); show(gOff, !(act > 0 && state.asred > 0));

    readout(FIG, c.activity === null ? "no AsRED⁺ cells — nothing to normalise to"
      : "activity " + fmt(act, 1) + "% of transfected cells");
    say("f6-asred-o", fmt(state.asred, 1) + "%");
    say("f6-egfp-o", fmt(state.egfp, 1) + "%");
    say("f6-act", c.activity === null ? "—" : fmt(act, 1) + "%");
    html("f6-verdict", c.activity === null
      ? "<p>" + c.note + " The well is uninterpretable, whatever the guide did.</p>"
      : "<p>Of the " + fmt(state.asred, 1) + "% of cells that took the reporter, " + fmt(act, 1) +
        "% repaired the cut by single-strand annealing. Raise or lower the transfection and the green count " +
        "moves with it, but this number does not.</p>");
    say("f6-moved", "Transfection changed, so the green count moved and the ratio stayed put — which is what the red lamp is for.");
  }

  bind("f6-asred", (e) => { state.asred = +e.target.value;
    document.getElementById("f6-asred-v").textContent = fmt(state.asred, 1) + "% of cells"; draw(); });
  bind("f6-egfp", (e) => { state.egfp = +e.target.value;
    document.getElementById("f6-egfp-v").textContent = fmt(state.egfp, 1) + "% of cells"; draw(); });
  const r6 = document.getElementById("f6-reset");
  if (r6) r6.addEventListener("click", () => { state.asred = 48; state.egfp = 12;
    document.getElementById("f6-asred").value = 48; document.getElementById("f6-asred-v").textContent = "48.0% of cells";
    document.getElementById("f6-egfp").value = 12; document.getElementById("f6-egfp-v").textContent = "12.0% of cells";
    draw(); });
  draw();
}
`;

export const QUIZ = `
document.querySelectorAll("[data-quiz]").forEach((box) => {
  const fb = box.querySelector("[data-feedback]");
  box.querySelectorAll("button[data-ok]").forEach((btn) => {
    btn.addEventListener("click", () => {
      box.querySelectorAll("button[data-ok]").forEach((b) => b.removeAttribute("data-picked"));
      btn.setAttribute("data-picked", "true");
      const ok = btn.dataset.ok === "true";
      fb.dataset.ok = String(ok);
      fb.innerHTML = "<strong>" + (ok ? "That's right." : "Not quite.") + "</strong> " + btn.dataset.why;
      fb.hidden = false;
    });
  });
});
document.querySelectorAll("[data-reveal]").forEach((btn) => {
  const target = document.getElementById(btn.dataset.reveal);
  btn.addEventListener("click", () => {
    const open = target.hidden;
    target.hidden = !open;
    btn.textContent = open ? "Hide" : btn.dataset.label;
  });
});
`;

/* ---------------- Fig 7 — Chapter 2 detection rack ---------------- */
export const F7 = `
{
  const FIG = "f7";
  const carts = part(FIG, "cartridges"), bars = part(FIG, "bars");
  const rail = part(FIG, "rail"), vial = part(FIG, "vial");
  const ORDER = ["mse", "tide", "idaa", "hrm", "dropoff", "surrogate", "tangs"];
  const state = { sample: 1, need: "profile" };

  // the cartridges never change, so draw them once
  carts.innerHTML = ORDER.map((id, i) => {
    const m = DETECTION_METHODS.find((x) => x.id === id);
    return cartridgeSvg(i, m.kind === "spectrum" ? "spectrum" : m.kind === "presence" ? "presence" : "overall");
  }).join("");

  function draw() {
    const row = IDAA_TABLE[clamp(state.sample, 0, IDAA_TABLE.length - 1)];
    const reports = ORDER.map((id) => methodReport(row, id));
    bars.innerHTML = reports.map((r, i) =>
      r.pct === null ? blankSvg(i) : barSvg(i, r.pct, r.shortfall > 0.05)).join("");
    rail.innerHTML = railSvg(row.total);
    vial.innerHTML = vialSvg((state.sample / SAMPLES) * Math.PI * 2);

    const worst = reports.filter((r) => r.pct !== null).sort((a, b) => b.shortfall - a.shortfall)[0];
    readout(FIG, row.figure + " · truth " + fmt(row.total, 1) + "% · worst miss " +
      fmt(worst.shortfall, 1) + "% (" + worst.method.name + ")");
    say("f7-sample-o", row.figure + " — " + row.cells);
    say("f7-truth", fmt(row.total, 1) + "%");

    html("f7-list", reports.map((r, i) =>
      '<li class="bay" data-short="' + (r.shortfall > 0.05) + '" data-fits="' + methodFits(r.method.id, state.need) + '">' +
      '<span class="bay-n">' + (i + 1) + '</span>' +
      '<span class="bay-k">' + r.method.name + '</span>' +
      '<span class="bay-v">' + (r.pct === null
        ? (r.method.kind === "presence" ? "detected, no number" : "no number, no profile")
        : fmt(r.pct, 1) + "%") + '</span>' +
      '<span class="bay-d">' + (r.shortfall > 0.05 ? "misses " + fmt(r.shortfall, 1) + " points" : "&nbsp;") + '</span>' +
      '<span class="bay-l">' + r.method.limit + ' <em>' + r.method.ref + '</em></span></li>').join(""));

    const fits = DETECTION_METHODS.filter((m) => methodFits(m.id, state.need));
    html("f7-fits", "<p>For <strong>" + document.querySelector('#f7-need option:checked').textContent +
      "</strong>, the chapter leaves you with: " +
      (fits.length ? fits.map((m) => m.name).join(", ") : "none of the seven") + ".</p>");
    say("f7-moved", worst.shortfall > 1
      ? worst.method.name + " falls short of the rail, so this sample has events its method cannot resolve."
      : "Every bay reaches the rail: nothing in this sample hides from any of these methods.");
  }

  bind("f7-sample", (e) => { state.sample = +e.target.value;
    document.getElementById("f7-sample-v").textContent = IDAA_TABLE[state.sample].figure; draw(); });
  bind("f7-need", (e) => { state.need = e.target.value; draw(); });
  document.getElementById("f7-reset")?.addEventListener("click", () => {
    state.sample = 1; state.need = "profile";
    document.getElementById("f7-sample").value = 1;
    document.getElementById("f7-sample-v").textContent = IDAA_TABLE[1].figure;
    document.getElementById("f7-need").value = "profile";
    draw();
  });
  draw();
}
`;

/* ---------------- the guide carried out of Chapter 1 ---------------- */
export const GUIDE_WRITER = `
{
  // Chapter 1's bench is the only place a guide is chosen, so it is the
  // only place that writes the passport the later chapters read.
  const save = () => {
    const nucEl = document.getElementById("f1-nuc"), siteEl = document.getElementById("f1-site");
    if (!nucEl) return;
    const key = nucEl.value;
    const nuc = NUCLEASE[key];
    const list = findPamSites(F1_SEQ, key, nuc.spacer);
    if (!list.length) return;
    const site = list[Math.min(+siteEl.value || 0, list.length - 1)];
    const geom = cutGeometry(site, key);
    guide.write({
      nuclease: nuc.name,
      pam: F1_SEQ.slice(site.pamIndex, site.pamIndex + nuc.pam.length),
      pamBase: site.pamIndex + 1,
      spacer: site.protospacer.length,
      protospacer: site.protospacer,
      seed: seedOf(site, key),
      ends: geom.overhang ? geom.overhang + " nt 5′ overhang" : "blunt ends",
      cutText: geom.overhang
        ? "staggered, between bases " + geom.topCut + "/" + (geom.topCut + 1) + " and " + geom.bottomCut + "/" + (geom.bottomCut + 1)
        : "blunt, between bases " + geom.topCut + " and " + (geom.topCut + 1)
    });
  };
  ["f1-nuc", "f1-site"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) { el.addEventListener("input", save); el.addEventListener("change", save); }
  });
  document.getElementById("f1-reset")?.addEventListener("click", () => setTimeout(save, 0));
  save();
}
`;

/* ---------------- Fig 8 — Chapter 6 assembly bench ---------------- */
export const F8 = `
{
  const FIG = "f8";
  const particle = part(FIG, "particle"), jawL = part(FIG, "jawL"), jawR = part(FIG, "jawR");
  const needle = part(FIG, "needle");
  const state = { stage: 0, plasmid: 5 };
  const setNeedle = follower(() => 0.5, (v) => needle.setAttribute("d", needleOf(P, METER, METER_TOP, METER_R, v)));
  const setJaw = follower(() => 0, (v) => {
    jawL.setAttribute("transform", translateAlong(P, [-v / 2, 0, 0]));
    jawR.setAttribute("transform", translateAlong(P, [v / 2, 0, 0]));
  });
  jawL.innerHTML = jawSvg(-1); jawR.innerHTML = jawSvg(1);

  function draw() {
    const s = RRPHC_STAGES[clamp(state.stage, 0, RRPHC_STAGES.length - 1)];
    const v = rrphcVerdict(s.id);
    const mix = rrphcMix(state.plasmid);
    const nm = s.diameter === null ? 0 : s.diameter;
    setJaw((nm / CAL_MAX) * CAL_SPAN);
    // the meter is centre-zero: 0.5 of a turn is 0 mV, ±40 mV at the ends
    setNeedle(s.zeta === null ? 0.5 : clamp(0.5 + s.zeta / 80, 0.08, 0.92));
    particle.innerHTML = s.diameter === null ? "" : particleSvg((nm / CAL_MAX) * 20, s.zeta < 0);

    readout(FIG, s.diameter === null
      ? "plasmid alone · nothing to measure yet"
      : s.label + " · " + fmt(s.diameter, 1) + " nm · " + (s.zeta > 0 ? "+" : "") + fmt(s.zeta, 1) + " mV");
    say("f8-stage", s.label + " (" + s.minutes + " min)");
    say("f8-dia", s.diameter === null ? "—" : fmt(s.diameter, 1) + " ± " + fmt(s.diameterSd, 1) + " nm");
    say("f8-zeta", s.zeta === null ? "—" : (s.zeta > 0 ? "+" : "") + fmt(s.zeta, 1) + " ± " + fmt(s.zetaSd, 1) + " mV");
    say("f8-plasmid-o", fmt(mix.plasmidUg, 2) + " µg");
    say("f8-pf", fmt(mix.pfUg, 1) + " µg");
    say("f8-rrph", fmt(mix.rrphUg, 1) + " µg (" + fmt(mix.rrphUl, 1) + " µL)");
    say("f8-vol", fmt(mix.totalUl, 1) + " µL");
    html("f8-verdict", "<p>" + s.what + " " + v.note + "</p>" +
      (v.inRange === null ? ""
        : v.inRange
          ? "<p class='ok'>Inside the " + RRPHC_TYPICAL.diameterLo + "–" + RRPHC_TYPICAL.diameterHi +
            " nm the chapter expects of a finished particle, and negative, near its " +
            RRPHC_TYPICAL.zetaAbout + " mV.</p>"
          : "<p>Smaller than the " + RRPHC_TYPICAL.diameterLo + "–" + RRPHC_TYPICAL.diameterHi +
            " nm a finished particle should be, and still positively charged: this is a core, not a product.</p>"));
    html("f8-mix", "<p>Fixed by mass, not volume: PF33 at " + mix.pfPerPlasmid + "× the plasmid and RRPH at " +
      mix.rrphPerPlasmid + "×." + (mix.matchesBook ? " This is the protocol exactly as printed." : "") + "</p>");
    say("f8-moved", state.stage === 2
      ? "Coat on, so the particle grew by 53.8 nm and the charge crossed zero to negative."
      : state.stage === 1
        ? "Polymer in, so a plasmid over 10 kb is now a 77.5 nm particle — small, and positively charged."
        : "Nothing added yet: no diameter and no charge to read.");
  }

  makeTimeline("f8-tl", RRPHC_STAGES.map((s) => ({
    day: s.minutes + " min", title: s.label, body: "<p>" + s.what + "</p>"
  })), (i) => { state.stage = i; draw(); });

  bind("f8-plasmid", (e) => { state.plasmid = +e.target.value;
    document.getElementById("f8-plasmid-v").textContent = fmt(state.plasmid, 2) + " µg"; draw(); });
  document.getElementById("f8-reset")?.addEventListener("click", () => {
    state.plasmid = 5; state.stage = 2;
    document.getElementById("f8-plasmid").value = 5;
    document.getElementById("f8-plasmid-v").textContent = "5.00 µg";
    const tl = document.querySelector("#f8-tl input"); if (tl) { tl.value = 2; tl.dispatchEvent(new Event("input")); }
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 9 — Chapter 8 capsid packing ---------------- */
export const F9 = `
{
  const FIG = "f9";
  const stops = part(FIG, "stops"), blocks = part(FIG, "blocks");
  const flag = part(FIG, "flag"), bands = part(FIG, "bands");
  const state = { cas9: "sacas9", promoter: 0.6, grna: 0.4, sc: false, example: 2 };

  function draw() {
    const parts = [];
    if (CAS9_KB[state.cas9]) parts.push({ name: "Cas9", kb: CAS9_KB[state.cas9] });
    if (state.promoter > 0) parts.push({ name: "promoter", kb: state.promoter });
    if (state.grna > 0) parts.push({ name: "gRNA cassette", kb: state.grna });
    parts.push({ name: "polyA and ITRs", kb: 0.4 });
    const fit = cargoFit(parts, state.sc);

    stops.innerHTML = stopSvg(SCAAV_LIMIT_KB, state.sc) + stopSvg(AAV_LIMIT_KB, !state.sc);
    let run = 0, bs = "";
    for (const p of parts) { bs += blockSvg(run, Math.min(KB_MAX, run + p.kb), run >= fit.limit); run += p.kb; }
    blocks.innerHTML = bs;
    flag.innerHTML = flagSvg(!fit.fits);

    const ex = T7E1_EXAMPLES[clamp(state.example, 0, T7E1_EXAMPLES.length - 1)];
    const t7 = t7e1Bands(ex.amplicon, ex.bands[0]);
    bands.innerHTML = bandSvg(0, ex.amplicon, 1100, false) +
      bandSvg(1, t7.bands[0], 1100, true) + bandSvg(2, t7.bands[1], 1100, true);

    readout(FIG, fmt(fit.total, 2) + " kb of " + fit.limit + " kb · " +
      (fit.fits ? fmt(fit.headroom, 2) + " kb spare" : fmt(fit.over, 2) + " kb over"));
    say("f9-total", fmt(fit.total, 2) + " kb");
    say("f9-limit", fit.limit + " kb");
    say("f9-head", fit.fits ? fmt(fit.headroom, 2) + " kb spare" : fmt(fit.over, 2) + " kb over");
    say("f9-vector", fit.vector);
    html("f9-cargo", parts.map((p) =>
      '<li class="indel"><span class="indel-s">' + p.name + '</span><span class="indel-p">' +
      fmt(p.kb, 2) + ' kb</span><span class="indel-b"></span><span class="indel-f"></span></li>').join(""));
    html("f9-verdict", fit.fits
      ? "<p class='ok'>This genome packages. " + fmt(fit.headroom, 2) + " kb of the " + fit.limit +
        " kb limit is still free.</p>"
      : "<p>Over by " + fmt(fit.over, 2) + " kb, so it will not package. The chapter's own words for the " +
        "SpCas9 case: the limit leaves little space for regulatory sequences such as promoters.</p>");
    say("f9-ex", ex.name + " — " + ex.cells + ", " + ex.nuclease);
    say("f9-bands", t7.bands[0] + " and " + t7.bands[1] + " bp, summing to " + t7.sum);
    html("f9-t7", "<p>The chapter prints " + ex.bands[0] + " and " + ex.bands[1] +
      " bp for this one, so the prediction and the gel agree." +
      (t7.resolvable ? "" : " These two are within 30 bp and would not separate cleanly.") + "</p>");
    say("f9-moved", fit.fits
      ? "Cargo inside the stop, so the flag is down and the genome packages."
      : "Cargo past the stop, so the flag is up: nothing about the biology changed, only the arithmetic.");
  }

  bind("f9-cas9", (e) => { state.cas9 = e.target.value; draw(); });
  bind("f9-promoter", (e) => { state.promoter = +e.target.value;
    document.getElementById("f9-promoter-v").textContent = fmt(state.promoter, 2) + " kb"; draw(); });
  bind("f9-grna", (e) => { state.grna = +e.target.value;
    document.getElementById("f9-grna-v").textContent = fmt(state.grna, 2) + " kb"; draw(); });
  bind("f9-sc", (e) => { state.sc = e.target.value === "sc"; draw(); });
  bind("f9-example", (e) => { state.example = +e.target.value;
    document.getElementById("f9-example-v").textContent = T7E1_EXAMPLES[state.example].name; draw(); });
  document.getElementById("f9-reset")?.addEventListener("click", () => {
    state.cas9 = "sacas9"; state.promoter = 0.6; state.grna = 0.4; state.sc = false; state.example = 2;
    document.getElementById("f9-cas9").value = "sacas9";
    document.getElementById("f9-promoter").value = 0.6;
    document.getElementById("f9-promoter-v").textContent = "0.60 kb";
    document.getElementById("f9-grna").value = 0.4;
    document.getElementById("f9-grna-v").textContent = "0.40 kb";
    document.getElementById("f9-sc").value = "ss";
    document.getElementById("f9-example").value = 2;
    document.getElementById("f9-example-v").textContent = T7E1_EXAMPLES[2].name;
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 10 — Chapter 9 screen board ---------------- */
export const F10 = `
{
  const FIG = "f10";
  const cuvettes = part(FIG, "cuvettes"), needle = part(FIG, "needle");
  const state = { buffers: 4, programs: 5 };
  const setNeedle = follower(() => 0, (v) =>
    needle.setAttribute("d", needleOf(P, DRUM, 22, 11, v)));

  function draw() {
    const p = epPlan(state.buffers, state.programs);
    let out = "";
    for (let r = 0; r < state.buffers; r++) {
      for (let c = 0; c < state.programs + 1; c++) out += cuvetteSvg(r, c, c === state.programs);
    }
    cuvettes.innerHTML = out;
    setNeedle(clamp(p.total / 1.2e7, 0, 1));

    readout(FIG, p.conditions + " conditions · " + p.total.toLocaleString() + " cells in " + p.tubes + " tubes");
    say("f10-cond", p.conditions + " (" + p.buffers + " × " + p.programs + ")");
    say("f10-tubes", p.tubes);
    say("f10-pertube", p.perTube.toLocaleString() + " cells");
    say("f10-total", p.total.toLocaleString() + " cells");
    say("f10-refs", p.buffers + " un-electroporated");
    html("f10-verdict", p.matchesBook
      ? "<p class='ok'>This is the chapter's own worked example: four buffers, five programs, 1,200,000 " +
        "cells into each of four tubes (Note 2, p. 133).</p>"
      : "<p>" + p.buffers + " buffer" + (p.buffers === 1 ? "" : "s") + " × " + p.programs + " program" +
        (p.programs === 1 ? "" : "s") + ", plus one reference per buffer: " + p.perTube.toLocaleString() +
        " cells per tube and " + p.total.toLocaleString() + " in all.</p>");
    say("f10-moved", "Every seat is 200,000 cells, so a row costs " + p.perTube.toLocaleString() +
      " and a column costs " + (p.buffers * 200000).toLocaleString() + ".");
  }

  bind("f10-buffers", (e) => { state.buffers = +e.target.value;
    document.getElementById("f10-buffers-v").textContent = state.buffers + " buffer" + (state.buffers === 1 ? "" : "s"); draw(); });
  bind("f10-programs", (e) => { state.programs = +e.target.value;
    document.getElementById("f10-programs-v").textContent = state.programs + " program" + (state.programs === 1 ? "" : "s"); draw(); });
  document.getElementById("f10-reset")?.addEventListener("click", () => {
    state.buffers = 4; state.programs = 5;
    document.getElementById("f10-buffers").value = 4;
    document.getElementById("f10-buffers-v").textContent = "4 buffers";
    document.getElementById("f10-programs").value = 5;
    document.getElementById("f10-programs-v").textContent = "5 programs";
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 11 — Chapter 10 colony picking ---------------- */
export const F11 = `
{
  const FIG = "f11";
  const colonies = part(FIG, "colonies"), wells = part(FIG, "wells"), head = part(FIG, "head");
  const state = { rate: 40, pick: 6, step: 4 };
  const TOTAL = 46;
  // one fixed scatter of colonies, so the dish does not reshuffle on every change
  const SEED = (() => {
    let s = 20260101, out = [];
    const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
    // bounded: a dish cannot always fit the asked-for number at this spacing
    let gap = 92;
    for (let tries = 0; out.length < TOTAL && tries < 4000; tries++) {
      const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (DISH_R - 14);
      const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.98;
      if (out.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > gap)) out.push({ x, y, r: 2.4 + rnd() * 1.8, u: rnd() });
      if (tries % 800 === 799) gap *= 0.78;        // relax rather than spin
    }
    return out;
  })();

  function draw() {
    const picked = clamp(state.pick, 0, TOTAL);
    const hit = (i) => SEED[i].u < state.rate / 100;
    colonies.innerHTML = SEED.map((p, i) => colonySvg(p.x, p.y, p.r, hit(i), i < picked)).join("");
    wells.innerHTML = SEED.slice(0, Math.min(picked, RACK_COLS * RACK_ROWS))
      .map((p, i) => wellSvg(Math.floor(i / RACK_COLS), i % RACK_COLS, hit(i))).join("");
    const nextIdx = Math.min(picked, TOTAL - 1);
    head.innerHTML = needleHeadSvg(SEED[nextIdx].x, SEED[nextIdx].y);

    const need = coloniesNeeded(state.rate, 95);
    const got = chanceFrom(state.rate, picked);
    const hits = SEED.slice(0, picked).filter((p) => p.u < state.rate / 100).length;
    readout(FIG, picked + " picked · " + hits + " carrying the edit · " +
      fmt(100 * got.chance, 2) + "% chance of at least one");
    say("f11-rate-o", fmt(state.rate, 0) + "% of clones");
    say("f11-pick-o", picked + " colonies");
    say("f11-need", need.n === null ? "—" : need.n + " for 95% confidence");
    say("f11-chance", fmt(100 * got.chance, 2) + "%");
    say("f11-expected", fmt(got.expected, 1) + " clones");
    say("f11-onplate", hits + " of " + picked);
    html("f11-verdict", need.n === null
      ? "<p>At zero frequency no number of colonies is enough.</p>"
      : picked >= need.n
        ? "<p class='ok'>" + need.n + " colonies would have been enough for 95% confidence at this frequency." +
          (picked > need.n ? " You picked " + (picked - need.n) + " more than that." : "") + "</p>"
        : "<p>Short of the " + need.n + " this frequency needs for 95% confidence: you are at " +
          fmt(100 * got.chance, 1) + "%.</p>");
    html("f11-range", "<p>The chapter routinely gets indels in " + IPSC_RATES.indelLo + "–" + IPSC_RATES.indelHi +
      "% of clones and HDR alleles in " + IPSC_RATES.hdrLo + "–" + IPSC_RATES.hdrHi + "%. At the low end that " +
      "is " + coloniesNeeded(IPSC_RATES.hdrLo, 95).n + " colonies; at the high end, " +
      coloniesNeeded(IPSC_RATES.indelHi, 95).n + ".</p>");
    say("f11-moved", picked > need.n
      ? "Picking past what the frequency needs buys very little: the curve is already flat here."
      : "Each extra colony still moves the odds a lot at this point.");
  }

  makeTimeline("f11-tl", IPSC_WORKFLOW.map((s) => ({
    day: "Day " + s.day, title: s.title, body: "<p>" + s.body + "</p>"
  })), (i) => { state.step = i; });

  bind("f11-rate", (e) => { state.rate = +e.target.value;
    document.getElementById("f11-rate-v").textContent = fmt(state.rate, 0) + "% of clones"; draw(); });
  bind("f11-pick", (e) => { state.pick = +e.target.value;
    document.getElementById("f11-pick-v").textContent = e.target.value + " colonies"; draw(); });
  document.getElementById("f11-reset")?.addEventListener("click", () => {
    state.rate = 40; state.pick = 6;
    document.getElementById("f11-rate").value = 40;
    document.getElementById("f11-rate-v").textContent = "40% of clones";
    document.getElementById("f11-pick").value = 6;
    document.getElementById("f11-pick-v").textContent = "6 colonies";
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 12 — Chapter 11 repair template ---------------- */
export const F12 = `
{
  const FIG = "f12";
  const carriage = part(FIG, "carriage"), wells = part(FIG, "wells");
  const lensOk = part(FIG, "lensOk"), lensBad = part(FIG, "lensBad");
  const state = { pos: 1, pam: "other", silent: false };
  carriage.innerHTML = carriageSvg();
  const setPos = follower(() => 0, (v) => carriage.setAttribute("transform", translateAlong(P, [v, 0, 0])));

  function draw() {
    // position counts back from the PAM: 0,1,2 are the PAM bases themselves
    const baseIndex = PAM_AT + 2 - state.pos;
    setPos(xMid(clamp(baseIndex, 0, NBASE - 1)));
    const risk = recutRisk(state.pos, state.pam, state.silent);
    show(lensOk, true); show(lensBad, true);
    lensOk.innerHTML = lensSvg(LAMP_OK, risk.blocked, "green");
    lensBad.innerHTML = lensSvg(LAMP_BAD, !risk.blocked, "red");

    const y = plateYield(PCOLS * PROWS, RNP_CLONE_RATE, RNP_SNV_RATE);
    let out = "", n = 0;
    for (let r = 0; r < PROWS; r++) for (let c = 0; c < PCOLS; c++) {
      n++;
      out += wellFillSvg(r, c, n <= y.snv ? "snv" : n <= y.mutant ? "mut" : "none");
    }
    wells.innerHTML = out;

    readout(FIG, (risk.inPam ? "in the PAM" : state.pos + " bases from the PAM") + " · " +
      (risk.blocked ? "re-cutting blocked" : "will be cut again"));
    say("f12-pos-o", risk.inPam ? "inside the PAM" : state.pos + " bases from the PAM");
    say("f12-zone", risk.inPam ? "PAM" : risk.nearThreePrime ? "within 5 bases of the 3′ end" : "PAM-distal");
    say("f12-blocked", risk.blocked ? "yes" : "no");
    say("f12-mut", y.mutant + " of " + y.wells + " wells");
    say("f12-snv", y.snv + " of " + y.wells + " wells");
    html("f12-advice", "<p" + (risk.blocked ? " class='ok'" : "") + ">" + risk.advice + "</p>");
    html("f12-yield", "<p>At the rates the chapter reports — up to " + RNP_CLONE_RATE + "% of clones mutated " +
      "and up to " + RNP_SNV_RATE + "% carrying the single nucleotide change — a full plate gives about " +
      y.mutant + " mutated wells but only " + y.snv + " with the change you designed.</p>");
    say("f12-moved", risk.blocked
      ? "Change close enough to the PAM, so the repaired allele is no longer a target."
      : "Change too far from the PAM, so repair succeeds and Cas9 immediately undoes it.");
  }

  bind("f12-pos", (e) => { state.pos = +e.target.value;
    document.getElementById("f12-pos-v").textContent = state.pos <= 2 ? "in the PAM" : state.pos + " from PAM";
    draw(); });
  bind("f12-pam", (e) => { state.pam = e.target.value; draw(); });
  bind("f12-silent", (e) => { state.silent = e.target.value === "yes"; draw(); });
  document.getElementById("f12-reset")?.addEventListener("click", () => {
    state.pos = 1; state.pam = "other"; state.silent = false;
    document.getElementById("f12-pos").value = 1;
    document.getElementById("f12-pos-v").textContent = "in the PAM";
    document.getElementById("f12-pam").value = "other";
    document.getElementById("f12-silent").value = "no";
    draw();
  });
  draw();
}
`;

/* ---------------- Fig 13 — Chapter 12 genotyping board ---------------- */
export const F13 = `
{
  const FIG = "f13";
  const bands = part(FIG, "bands"), lamps = part(FIG, "lamps");
  const state = { locus: false, cas9: true, sgrna: true, bb: false };

  function draw() {
    const v = optikoVerdict({ locus: state.locus, cas9Int: state.cas9,
                              sgrnaInt: state.sgrna, backbone: state.bb });
    const lanes = [
      { on: state.locus, run: 0.3, lit: state.locus },
      { on: state.cas9, run: 0.5, lit: true },
      { on: state.cas9, run: 0.62, lit: true },
      { on: state.sgrna, run: 0.45, lit: true },
      { on: state.bb, run: 0.74, lit: false }
    ];
    bands.innerHTML = lanes.map((l, i) => l.on ? bandSvg(i, l.run, l.lit) : "").join("");
    lamps.innerHTML = indicatorSvg(0, v.klass === "clean") +
      indicatorSvg(1, v.klass === "targeted-plus-random") +
      indicatorSvg(2, !v.usable);

    readout(FIG, v.klass === "clean" ? "clean OPTiKO clone"
      : v.klass === "targeted-plus-random" ? "targeted, plus random integration — usable"
      : v.klass === "partial" ? "incomplete — not usable" : "not an OPTiKO clone");
    say("f13-class", v.klass.replace(/-/g, " "));
    say("f13-usable", v.usable ? "yes" : "no");
    html("f13-verdict", "<p" + (v.usable ? " class='ok'" : "") + ">" + v.text + "</p>");
    html("f13-pcrs", OPTIKO_PCRS.map((p) =>
      '<li class="bay"><span class="bay-n"></span><span class="bay-k">' + p.name +
      '</span><span class="bay-v"></span><span class="bay-l">' + p.means + '</span></li>').join(""));
    say("f13-moved", state.locus
      ? "Locus band up, so an allele is still wild type however good the integration lanes look."
      : state.bb
        ? "Backbone bands up: a copy of the plasmid also went in at random, and the clone is still usable."
        : "No locus band and both integrations present: both alleles carry what they should.");
  }

  const T = (id, key) => bind(id, (e) => { state[key] = e.target.value === "yes"; draw(); });
  T("f13-locus", "locus"); T("f13-cas9", "cas9"); T("f13-sgrna", "sgrna"); T("f13-bb", "bb");
  document.getElementById("f13-reset")?.addEventListener("click", () => {
    state.locus = false; state.cas9 = true; state.sgrna = true; state.bb = false;
    document.getElementById("f13-locus").value = "no";
    document.getElementById("f13-cas9").value = "yes";
    document.getElementById("f13-sgrna").value = "yes";
    document.getElementById("f13-bb").value = "no";
    draw();
  });
  draw();
}
`;

/* ---------------- Part IV ---------------- */

export const F14 = `
{
  const FIG = "f14";
  const bricks = part(FIG, "bricks"), hangers = part(FIG, "hangers"),
        fills = part(FIG, "fills"), needle = part(FIG, "needle");
  const state = { pmol: 0.1, conc: 50 };

  function draw() {
    const mix = userMix(DONOR_BRICKS, state.pmol, state.conc);
    const maxNg = Math.max.apply(null, mix.rows.map((r) => r.ng));
    bricks.innerHTML = mix.rows.map((r, i) => brick(i, r.bp, r.id === "backbone")).join("");
    hangers.innerHTML = mix.rows.map((r, i) => hanger(i, r.ng / maxNg)).join("");

    const split = transfectionSplit(TRANSFECT_UG, [
      { id: "Cas9", share: 1 }, { id: "sgRNA", share: 1 }, { id: "donor", share: 1 }], state.conc);
    fills.innerHTML = split.rows.map((r, i) => vesselFill(i, r.ul / 30, i === 2)).join("");
    needle.innerHTML = L(needleOf(P, DIAL_AT, DIAL_Z + 9, DIAL_R, 0.5), { tone: "lit", free: true });

    readout(FIG, fmt(state.pmol, 2) + " pmol each · " + fmt(mix.ng, 0) + " ng of DNA · " +
      fmt(mix.ul, 1) + " µL of mix");
    say("f14-pmol-o", fmt(state.pmol, 2) + " pmol per brick");
    say("f14-conc-o", fmt(state.conc, 0) + " ng/µL");
    say("f14-mass", fmt(mix.ng, 0) + " ng in all");
    say("f14-vol", fmt(mix.ul, 1) + " µL of bricks");
    say("f14-span", HA_BP * 2 + " bp amplified for the arms");
    say("f14-each", fmt(split.rows[0].ug, 2) + " µg per plasmid");
    say("f14-tvol", fmt(split.ul, 1) + " µL of plasmid DNA");

    html("f14-rows", mix.rows.map((r) =>
      '<li class="bay"><span class="bay-n">' + r.bp + ' bp</span><span class="bay-k">' + r.label +
      '</span><span class="bay-v">' + fmt(r.ng, 1) + ' ng</span><span class="bay-l">' +
      fmt(r.ul, 2) + ' µL · ' + r.note + '</span></li>').join(""));

    const heaviest = mix.rows.reduce((a, b) => (a.ng > b.ng ? a : b));
    const lightest = mix.rows.reduce((a, b) => (a.ng < b.ng ? a : b));
    say("f14-moved", "Equal moles, so the " + heaviest.label.toLowerCase() + " takes " +
      fmt(heaviest.ng / lightest.ng, 1) + " times the mass of a homology arm — and the same multiple " +
      "of the volume, at one concentration.");
    say("f14-warn", mix.ul > 7
      ? "Over 7 µL of bricks will not fit the chapter's 10 µL USER reaction. Concentrate them, or use less."
      : state.conc < 20 ? "Below about 20 ng/µL the volumes get awkward to pipette accurately."
      : "");
  }

  bind("f14-pmol", (e) => { state.pmol = Number(e.target.value); draw(); });
  bind("f14-conc", (e) => { state.conc = Number(e.target.value); draw(); });
  draw();
}
`;

export const F15 = `
{
  const FIG = "f15";
  const strandG = part(FIG, "strand"), cutters = part(FIG, "cutters"),
        primers = part(FIG, "primers"), bands = part(FIG, "bands"),
        colonies = part(FIG, "colonies"), needle = part(FIG, "needle");
  const state = { cut1: 240, cut2: 681, puro: 1 };

  function draw() {
    const lo = Math.min(state.cut1, state.cut2), hi = Math.max(state.cut1, state.cut2);
    const delBp = Math.round(hi - lo);
    const pF = 60, pR = 840;                       // the screening primers, fixed
    const wt = pR - pF;
    const b = deletionBands(wt, delBp);

    strandG.innerHTML = strand(pF, lo, "hi") + strand(hi, pR, "hi") +
      (delBp > 2 ? strand(lo, hi, "lo") : "");
    primers.innerHTML = primer(pF, 1) + primer(pR, -1);
    cutters.innerHTML = cutter(hi, true) + cutter(lo, true);
    bands.innerHTML = band(0, b.viable ? b.deleted : 0, true) + band(1, wt, false);
    needle.innerHTML = L(needleOf(P, DIAL_AT, DIAL_Z + 9, DIAL_R, 0.125 + 0.75 * clamp(state.puro / 3, 0, 1)), { tone: "lit", free: true });

    const seen = b.resolvable ? 8 : b.viable ? 2 : 0;
    let out = "";
    for (let r = 0; r < RACK_ROWS; r++) for (let c = 0; c < RACK_COLS; c++) {
      const i = r * RACK_COLS + c;
      if (i < 12) out += colony(c, r, i < seen);
    }
    colonies.innerHTML = out;

    readout(FIG, delBp + " bp deleted · " + (b.viable ? b.deleted + " bp vs " + wt + " bp" : "no product"));
    say("f15-del", delBp + " bp between the cuts");
    say("f15-wt", wt + " bp wild type");
    say("f15-cut", b.viable ? b.deleted + " bp deleted" : "none");
    say("f15-gap", b.viable ? (wt - b.deleted) + " bp apart on the gel" : "—");
    say("f15-puro-o", fmt(state.puro, 1) + " µg/mL");
    html("f15-verdict", b.resolvable
      ? "<p class='ok'>Two bands you can call by eye. This is a plate you can screen in an afternoon.</p>"
      : "<p>" + b.note + "</p>");
    say("f15-moved", b.resolvable
      ? "The two bands are " + (wt - b.deleted) + " bp apart, so a gel sorts the plate and only the " +
        "positives need sequencing."
      : b.viable ? "The bands are too close to separate: every colony would still need sequencing."
      : "The primers now sit inside the deleted region, so an edited allele gives no product at all.");
    say("f15-addgene", "pMA-SpCas9-g1 is Addgene " + addgeneId(1) + ", g10 is " + addgeneId(10));
  }

  bind("f15-cut1", (e) => { state.cut1 = Number(e.target.value); draw(); });
  bind("f15-cut2", (e) => { state.cut2 = Number(e.target.value); draw(); });
  bind("f15-puro", (e) => { state.puro = Number(e.target.value); draw(); });
  draw();
}
`;

export const F16 = `
{
  const FIG = "f16";
  const fills = part(FIG, "fills"), tubeG = part(FIG, "tube"), floatG = part(FIG, "float"),
        zyg = part(FIG, "zygotes"), pulseG = part(FIG, "pulses"), needle = part(FIG, "needle");
  const state = { route: "pn", buffer: 35, donor: 0, volts: 30, gap: 500 };

  function draw() {
    const pn = state.route === "pn";
    let duplex, rnp, finalUM, total;
    if (pn) {
      duplex = duplexMix(5, 5, state.buffer);
      rnp = rnpMixMouse(15, duplex.uM, 12.5, 2.5);
      const inj = injectionMix(30, rnp.cas9UM, state.donor);
      finalUM = inj.uM; total = inj.totalUl;
      say("f16-buffer-o", state.buffer + " µL of duplex buffer");
      say("f16-step", "anneal → load Cas9 → dilute into injection buffer");
    } else {
      duplex = duplexMix(5, 5, 0);
      const ep = epMixMouse(1.3, duplex.uM, 1.1, state.donor);
      rnp = { cas9UM: ep.cas9UM, duplexUM: ep.duplexUM, ratio: ep.duplexUM / ep.cas9UM };
      finalUM = ep.cas9UM; total = ep.totalUl;
      say("f16-buffer-o", "no buffer in the annealing step");
      say("f16-step", "anneal → mix straight into OptiMEM");
    }

    fills.innerHTML = [duplex.uM / 60, rnp.cas9UM / 8, finalUM / 6]
      .map((f, i) => vesselFill(i, clamp(f, 0.04, 1), i === 2)).join("");
    tubeG.innerHTML = tubeFill(clamp(total / 100, 0.08, 1), true);
    floatG.innerHTML = ladderFloat(duplex.uM, true);
    zyg.innerHTML = zygote(pn ? "pn" : "ep", true);

    const field = fieldStrength(state.volts, state.gap);
    pulseG.innerHTML = pn ? "" : pulses(MOUSE.pulses, clamp(field.vPerCm / 1800, 0.08, 1), true);
    needle.innerHTML = L(needleOf(P, DIAL_AT, DIAL_Z + 9, DIAL_R, 0.125 + 0.75 * (pn ? 0 : clamp(field.vPerCm / 1800, 0, 1))), { tone: "lit", free: true });

    readout(FIG, (pn ? "injection" : "electroporation") + " · duplex " + fmt(duplex.uM, 1) +
      " µM · " + fmt(finalUM, 2) + " µM at the embryo");
    say("f16-duplex", fmt(duplex.uM, 1) + " µM duplex");
    say("f16-rnp", fmt(rnp.cas9UM, 2) + " µM Cas9");
    say("f16-ratio", fmt(rnp.ratio, 2) + " : 1 duplex to Cas9");
    say("f16-final", fmt(finalUM, 2) + " µM at the embryo");
    say("f16-total", fmt(total, 1) + " µL in all");
    say("f16-field", pn ? "—" : fmt(field.vPerCm, 0) + " V/cm");
    say("f16-donor-o", state.donor ? state.donor + " µL of donor" : "no donor");
    html("f16-note", pn
      ? "<p>The donor comes out of the buffer's share, so the RNP concentration does not move: the " +
        "recipe fixes 30 µL of RNP in 100 µL.</p>"
      : "<p class='ok'>Two square pulses, " + state.volts + " V, " + MOUSE.pulseMs +
        " ms, " + MOUSE.intervalMs + " ms apart, across a " + state.gap + " µm gap.</p>");
    say("f16-moved", pn
      ? "Three dilutions in a row take 100 µM oligos down to about " + fmt(finalUM, 1) +
        " µM in the needle."
      : "One dilution, so the same oligos arrive at " + fmt(finalUM, 1) + " µM — and at " +
        fmt(field.vPerCm, 0) + " V/cm, which is what the embryo actually feels.");
  }

  bind("f16-route", (e) => { state.route = e.target.value; draw(); });
  bind("f16-buffer", (e) => { state.buffer = Number(e.target.value); draw(); });
  bind("f16-donor", (e) => { state.donor = Number(e.target.value); draw(); });
  bind("f16-gap", (e) => { state.gap = Number(e.target.value); draw(); });
  draw();
}
`;

export const F17 = `
{
  const FIG = "f17";
  const pieces = part(FIG, "pieces"), clamps = part(FIG, "clamps"), marks = part(FIG, "marks"),
        beamG = part(FIG, "beam"), pans = part(FIG, "pans"), colG = part(FIG, "colonies");
  const state = { close: 0, junction: TAG.junctionBp, ratio: TAG.neoRatio };

  function draw() {
    const parts = [{ id: "la", bp: TAG.leftHaBp }, { id: "gfp", bp: TAG.insertBp },
                   { id: "ra", bp: TAG.rightHaBp }];
    const f = fusionPcr(parts, state.junction);
    const joined = state.close >= 0.98;
    const gapUnits = (1 - state.close) * 16;

    let x = RAIL_X0 + 6, out = "", cl = "";
    const xs = [];
    for (let i = 0; i < parts.length; i++) {
      xs.push(x);
      out += piece(x, parts[i].bp, i === 1);
      x += bpToLen(parts[i].bp) + gapUnits - (joined ? bpToLen(state.junction) : 0);
    }
    for (let i = 1; i < parts.length; i++) cl += clamp(xs[i], bpToLen(state.junction), joined);
    pieces.innerHTML = out; clamps.innerHTML = cl;

    marks.innerHTML = gaugeMark(f.sum, "mid", 9) + gaugeMark(f.overlapped, "lit", 13);

    const t = tagTransfection(200, state.ratio);
    const tilt = clamp((t.neoNg - 100) / 200, -1, 1) * MAX_TILT;
    beamG.innerHTML = beam(tilt);
    pans.innerHTML = pan(-1, clamp(t.donorNg / 260, 0.1, 1), true) +
                     pan(1, clamp(t.neoNg / 260, 0.1, 1), false);
    colG.innerHTML = colonies(28, Math.max(1, Math.round(28 / (1 + state.ratio))));

    readout(FIG, joined ? "fused · " + f.sum + " bp printed, " + f.overlapped + " bp by overlap"
                        : "three fragments, " + f.junctions + " junctions to close");
    say("f17-sum", f.sum + " bp");
    say("f17-overlap", f.overlapped + " bp");
    say("f17-shared", f.shared + " bp counted twice");
    say("f17-book", TAG.fusedBookBp + " bp");
    say("f17-junction-o", state.junction + " bp per junction");
    say("f17-ratio-o", state.ratio + " : 1 donor to neo");
    say("f17-neo", t.neoNg + " ng of neo plasmid");
    html("f17-rows", parts.map((p, i) =>
      '<li class="bay"><span class="bay-n">' + p.bp + ' bp</span><span class="bay-k">' +
      (i === 0 ? "Left homology arm" : i === 1 ? "p2A-copGFP" : "Right homology arm") +
      '</span><span class="bay-v"></span><span class="bay-l">' +
      (i === 1 ? "the tag, fused to the arms by its 50-base junctions"
               : "about 1 kb, inside the 0.5–1 kb the chapter reports works well") + '</li>').join(""));
    html("f17-verdict", joined
      ? "<p>The chapter prints " + TAG.fusedBookBp + " bp, which is the three lengths added up. " +
        "Counting each " + state.junction + "-base junction once instead gives " + f.overlapped +
        " bp. The two differ by " + f.shared + " bp — worth knowing which you designed before you " +
        "cut a band out of the gel.</p>"
      : "<p>Slide the fragments together to close the junctions.</p>");
    say("f17-moved", joined
      ? "Two junctions of " + state.junction + " bases, so the two answers are " + f.shared + " bp apart."
      : "Still open: nothing is shared until the junctions overlap.");
  }

  bind("f17-close", (e) => { state.close = Number(e.target.value); draw(); });
  bind("f17-junction", (e) => { state.junction = Number(e.target.value); draw(); });
  bind("f17-ratio", (e) => { state.ratio = Number(e.target.value); draw(); });
  draw();
}
`;

export const F18 = `
{
  const FIG = "f18";
  const pinsG = part(FIG, "pins"), barG = part(FIG, "bar"),
        lamps = part(FIG, "lamps"), drumG = part(FIG, "drum");
  const COUNT = COLS * ROWS;
  const state = { round: 1, edits: 3, noise: 4 };

  /* One fixed, reproducible plate of clones, so stepping the rounds is repeatable. */
  function plate() {
    let seed = 20170304;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const out = [];
    for (let i = 0; i < COUNT; i++) {
      const n = (rnd() + rnd() + rnd() - 1.5) * (state.noise / 100) * 2;
      out.push({ id: "c" + i, ratio: 1 + n, copies: 400 + Math.round(rnd() * 600) });
    }
    // the edited clones, spread through the plate rather than bunched
    const picks = [];
    for (let j = 0; j < state.edits; j++) picks.push(3 + Math.floor(j * COUNT / Math.max(1, state.edits)));
    for (const p of picks) if (out[p]) out[p].ratio = 1.85 + (rnd() - 0.5) * 0.25;
    if (out[COUNT - 2]) { out[COUNT - 2].ratio = Infinity; }
    if (out[5]) { out[5].copies = 18; }
    return out;
  }

  function draw() {
    const clones = plate();
    const r = lowa(clones);
    const rounds = r.rounds.length;
    const step = clamp(Math.round(state.round), 1, Math.max(1, rounds));

    // replay the iteration up to the chosen round
    let live = clones.filter((c) => c.copies >= LIVESTOCK.standardFloor && isFinite(c.ratio));
    const removed = new Set();
    let limit = NaN;
    for (let i = 0; i < step && live.length > 1; i++) {
      const vals = live.map((c) => c.ratio);
      const m = meanOf(vals), s = sdOf(vals);
      limit = m + LIVESTOCK.sdMultiple * s;
      const above = live.filter((c) => c.ratio > limit);
      if (i === step - 1) break;
      above.forEach((c) => removed.add(c.id));
      live = live.filter((c) => c.ratio <= limit);
    }
    const over = live.filter((c) => c.ratio > limit);

    pinsG.innerHTML = clones.map((c, i) => {
      if (!isFinite(c.ratio)) return pin(i, RATIO_MAX, "out");
      if (c.copies < LIVESTOCK.standardFloor) return pin(i, c.ratio, "dim");
      if (removed.has(c.id)) return pin(i, c.ratio, "out");
      return pin(i, c.ratio, over.includes(c) ? "out" : "on");
    }).join("");
    barG.innerHTML = bar(isFinite(limit) ? limit : RATIO_MAX);
    drumG.innerHTML = drumMark(step / Math.max(2, rounds + 1));
    lamps.innerHTML = refLamp(0, r.monoallelic.length > 0) +
                      refLamp(1, r.monoallelic.length > 0 && state.noise <= 8);

    const called = removed.size + over.length;
    readout(FIG, "round " + step + " of " + rounds + " · limit " + fmt(limit, 3) +
      " · " + called + " lifted out");
    say("f18-round-o", "round " + step + " of " + rounds);
    say("f18-limit", fmt(limit, 3));
    say("f18-called", called + " of " + COUNT);
    say("f18-biallelic", r.biallelic.length + " with no target copies");
    say("f18-lowcopy", r.lowCopy.length + " under " + LIVESTOCK.standardFloor + " copies");
    say("f18-final", r.monoallelic.length + " mono-allelic at convergence");
    say("f18-edits-o", state.edits + " clones edited on one allele");
    say("f18-noise-o", "±" + state.noise + "% assay spread");

    html("f18-rounds", r.rounds.map((q) =>
      '<li class="bay"><span class="bay-n">' + q.round + '</span><span class="bay-k">' + q.n +
      ' clones</span><span class="bay-v">' + fmt(q.limit, 3) + '</span><span class="bay-l">' +
      (q.removed ? q.removed + " lifted out" : "nobody lifted out — the iteration has settled") +
      '</li>').join(""));
    html("f18-verdict", r.monoallelic.length >= state.edits
      ? "<p class='ok'>The iteration found every edited clone.</p>"
      : "<p>The limit never came down far enough to catch " +
        (state.edits - r.monoallelic.length) + " of them: with this much spread, or this many edits, " +
        "the outliers inflate the standard deviation that is meant to find them.</p>");
    say("f18-moved", step < rounds
      ? "Lift out what stands over the bar, recompute from what is left, and the bar drops again."
      : "This pass removed nobody, so the limit has settled and the clones still standing over it " +
        "are the answer.");
  }

  bind("f18-round", (e) => { state.round = Number(e.target.value); draw(); });
  bind("f18-edits", (e) => { state.edits = Number(e.target.value); draw(); });
  bind("f18-noise", (e) => { state.noise = Number(e.target.value); draw(); });
  draw();
}
`;

/* ---------------- Part V ---------------- */

export const F19 = `
{
  const FIG = "f19";
  const floats = part(FIG, "floats"), trackG = part(FIG, "track"),
        handle = part(FIG, "handle"), needle = part(FIG, "needle");
  const state = { study: "fah", weeks: 0, growth: 0.5 };

  function draw() {
    const pick = IN_VIVO_STUDIES.findIndex((s) => s.id === state.study);
    const study = IN_VIVO_STUDIES[pick];
    floats.innerHTML = IN_VIVO_STUDIES.map((s, i) => float(i, s.edited, i === pick)).join("");

    const r = study.advantage ? state.growth : 0;
    const now = repopulate(study.edited, r, state.weeks);
    trackG.innerHTML = corrected(now.percent / 100, study.edited / 100);
    handle.innerHTML = crankHandle((state.weeks % 26) / 26);
    needle.innerHTML = L(needleOf(P, DIAL_AT, DIAL_Z + 9, DIAL_R,
      0.125 + 0.75 * clamp(r / 1.2, 0, 1)), { tone: "lit", free: true });

    const half = weeksTo(study.edited, r, 50);
    readout(FIG, study.target + " · " + fmt(study.edited, 1) + "% edited · " +
      fmt(now.percent, 1) + "% of the organ at week " + state.weeks);
    say("f19-study-o", study.organ + " · " + study.target);
    say("f19-route", study.route);
    say("f19-edited", fmt(study.edited, 1) + "% of alleles or cells");
    say("f19-weeks-o", state.weeks + " weeks");
    say("f19-now", fmt(now.percent, 1) + "% corrected");
    say("f19-half", isFinite(half) ? fmt(half, 1) + " weeks to half the organ" : "never reaches half");
    html("f19-outcome", "<p>" + study.outcome + "</p>");
    html("f19-rows", IN_VIVO_STUDIES.map((s) =>
      '<li class="bay"' + (s.id === study.id ? ' data-on="1"' : '') +
      '><span class="bay-n">' + fmt(s.edited, 1) + '%</span><span class="bay-k">' + s.organ +
      ' · ' + s.target + '</span><span class="bay-v">' + (s.advantage ? "grows out" : "") +
      '</span><span class="bay-l">' + s.route + '</span></li>').join(""));
    say("f19-moved", study.advantage
      ? "Corrected cells here outgrow their neighbours, so " + fmt(study.edited, 1) +
        "% is a starting point rather than a result."
      : "No growth advantage here, so what the assay measured is what the animal keeps: " +
        fmt(study.edited, 1) + "%.");
  }

  bind("f19-study", (e) => { state.study = e.target.value; draw(); });
  bind("f19-weeks", (e) => { state.weeks = Number(e.target.value); draw(); });
  bind("f19-growth", (e) => { state.growth = Number(e.target.value); draw(); });
  draw();
}
`;

export const F20 = `
{
  const FIG = "f20";
  const duplexes = part(FIG, "duplexes"), bands = part(FIG, "bands"), combG = part(FIG, "comb");
  const state = { edited: 98, dominant: 87, spike: 0 };
  const SLOTS = TRAY_COLS * TRAY_ROWS;

  function draw() {
    const r = reanneal({ edited: state.edited, dominant: state.dominant, spikeWt: state.spike });

    /* Fill the tray so the share of mismatched slots matches the cleaved fraction. */
    const cut = Math.round(r.fCut * SLOTS);
    let out = "";
    for (let i = 0; i < SLOTS; i++) {
      // spread the mismatched slots through the tray rather than bunching them
      const mismatched = ((i * 7) % SLOTS) < cut;
      out += duplexAt(i, !mismatched, mismatched);
    }
    duplexes.innerHTML = out;

    // the gel: one uncut band and two cut ones, weighted by what survived
    bands.innerHTML = band(0, 1 - r.fCut, false) +
                      band(0.45, r.fCut * 0.6, true) + band(0.72, r.fCut * 0.4, true);

    // the spectrum the trace reports: a dominant species plus the rest
    const e = r.truth / 100;
    const spec = [];
    for (let i = 0; i < COMB_N; i++) spec.push(0);
    spec[COMB_N >> 1] = 1 - e;                              // wild type at the centre
    const dom = (COMB_N >> 1) + 1;
    spec[dom] = e * state.dominant / 100;
    const rest = e * (1 - state.dominant / 100);
    for (let i = 0; i < COMB_N; i++) {
      if (i === (COMB_N >> 1) || i === dom) continue;
      spec[i] += rest / (COMB_N - 2);
    }
    const top = Math.max.apply(null, spec);
    combG.innerHTML = spec.map((v, i) => combBar(i, v / top, i === dom)).join("");

    readout(FIG, "truth " + fmt(r.truth, 0) + "% · Surveyor reads " + fmt(r.estimate, 1) + "%");
    say("f20-truth", fmt(r.truth, 0) + "% of alleles edited");
    say("f20-dom-o", state.dominant + "% of edits are one indel");
    say("f20-homo", fmt(r.homoduplex * 100, 1) + "% homoduplex");
    say("f20-fcut", fmt(r.fCut * 100, 1) + "% cleaved");
    say("f20-est", fmt(r.estimate, 1) + "%");
    say("f20-spike-o", state.spike ? state.spike + "% wild-type amplicon added" : "no spike");
    say("f20-corrected", state.spike ? fmt(r.corrected, 1) + "% after undoing the dilution" : "—");
    html("f20-verdict", r.falseNegative
      ? "<p>A false negative of the kind Note 7 describes: the gel reads " + fmt(r.estimate, 1) +
        "% while " + fmt(r.truth, 0) + "% of alleles are edited. Most edited strands are finding " +
        "their own kind and annealing into homoduplexes the nuclease will not touch.</p>"
      : Math.abs(r.underestimate) < 5
        ? "<p class='ok'>Edits varied enough that the assay and the truth agree.</p>"
        : "<p>The gel is reading " + fmt(r.underestimate, 1) + " percentage points low.</p>");
    say("f20-moved", "Two strands match by chance " + fmt(r.homoduplex * 100, 1) +
      "% of the time, and that — not the editing rate — is what the blade is measuring.");
  }

  bind("f20-edited", (e) => { state.edited = Number(e.target.value); draw(); });
  bind("f20-dominant", (e) => { state.dominant = Number(e.target.value); draw(); });
  bind("f20-spike", (e) => { state.spike = Number(e.target.value); draw(); });
  draw();
}
`;

export const F21 = `
{
  const FIG = "f21";
  const loadG = part(FIG, "load"), markG = part(FIG, "mark"), fillG = part(FIG, "fill"),
        handG = part(FIG, "hand"), cells = part(FIG, "cells");
  const state = { grams: 25, percent: 9, conc: 30, seconds: 5 };
  const CELLS = LIV_COLS * LIV_ROWS;

  function draw() {
    const d = htvDose({ grams: state.grams, percent: state.percent, concUgPerMl: state.conc });
    loadG.innerHTML = load(clamp(state.grams / 40, 0.05, 1));
    markG.innerHTML = weightMark(state.grams);
    fillG.innerHTML = barrelFill(d.ml, d.fits);
    handG.innerHTML = L(needleOf(P, WATCH, WATCH_Z + 9, WATCH_R,
      0.125 + 0.75 * clamp((state.seconds - 2) / 8, 0, 1)), { tone: "lit", free: true });

    // the share of hepatocytes reached, between the chapter's 5 and 40%
    const inWindow = state.seconds >= HTV.seconds[0] && state.seconds <= HTV.seconds[1];
    const reach = !d.fits || d.tooLow ? 0.02
      : inWindow ? 0.05 + 0.35 * clamp((state.percent - 8) / 4, 0, 1) : 0.03;
    const hit = Math.round(reach * CELLS);
    const dead = Math.round(0.05 * CELLS);
    let out = "";
    for (let i = 0; i < CELLS; i++) {
      const spread = (i * 5) % CELLS;
      out += hepatocyte(i, spread < hit ? "hit" : spread >= CELLS - dead ? "dead" : "none");
    }
    cells.innerHTML = out;

    readout(FIG, state.grams + " g · " + fmt(d.ml, 2) + " mL · " + fmt(d.ug, 0) + " µg of plasmid");
    say("f21-grams-o", state.grams + " g");
    say("f21-pct-o", state.percent + "% of body weight");
    say("f21-vol", fmt(d.ml, 2) + " mL");
    say("f21-ug", fmt(d.ug, 0) + " µg");
    say("f21-syringe", d.syringeMl + " mL syringe");
    say("f21-reach", fmt(reach * 100, 0) + "% of hepatocytes");
    html("f21-verdict",
      !d.fits ? "<p>" + fmt(d.ml, 2) + " mL will not go into a " + d.syringeMl +
        " mL syringe. The chapter switches above 30 g.</p>"
      : d.tooLow ? "<p>Below 9% the chapter warns that transfection efficiency falls steeply.</p>"
      : !d.concOk ? "<p>" + state.conc + " µg/mL is outside the chapter's 15–60 µg/mL range.</p>"
      : !inWindow ? "<p>The whole volume has to go in within 4 to 7 seconds; outside that window the " +
        "pressure surge does not reach the liver.</p>"
      : "<p class='ok'>Within every window the chapter sets.</p>");
    const c = htvCohort(state.grams, 10, state.percent);
    say("f21-cohort", fmt(c.prepareMl, 1) + " mL for ten mice");
    say("f21-moved", "Volume comes straight off the scales: " + state.grams + " g at " +
      state.percent + "% is " + fmt(d.ml, 2) + " mL, and at " + state.conc + " µg/mL that is " +
      fmt(d.ug, 0) + " µg of plasmid.");
  }

  bind("f21-grams", (e) => { state.grams = Number(e.target.value); draw(); });
  bind("f21-pct", (e) => { state.percent = Number(e.target.value); draw(); });
  bind("f21-conc", (e) => { state.conc = Number(e.target.value); draw(); });
  bind("f21-seconds", (e) => { state.seconds = Number(e.target.value); draw(); });
  draw();
}
`;

export const F22 = `
{
  const FIG = "f22";
  const hopG = part(FIG, "hopper"), gateG = part(FIG, "gate"),
        blockG = part(FIG, "block"), combG = part(FIG, "comb"), needle = part(FIG, "needle");
  const state = { cells: 8.0e7, moi: 0.5, library: LIBRARY.brunelloGuides, basis: "functional" };

  function draw() {
    const fn = state.basis === "functional";
    const t = transduction(state.moi, { functional: fn });
    const poisson = transduction(state.moi);           // multiplicity is always Poisson
    const s = screenCoverage({ cellsPerReplicate: state.cells, moi: state.moi,
                               guides: state.library, functional: fn });
    hopG.innerHTML = hopperFill(state.cells, true);
    gateG.innerHTML = throughGate(t.any, poisson.multipleOfTransduced);
    blockG.innerHTML = coverageBlock(s.coverage, s.meetsBaseline);
    needle.innerHTML = L(needleOf(P, DIAL_AT, DIAL_Z + 9, DIAL_R,
      0.125 + 0.75 * clamp(state.moi / 2, 0, 1)), { tone: "lit", free: true });

    // Poisson: 0, 1, 2, 3, 4 or more vectors in a cell
    const m = state.moi;
    const pois = [];
    let fact = 1;
    for (let n = 0; n < COMB_N - 1; n++) {
      if (n > 0) fact *= n;
      pois.push(Math.exp(-m) * Math.pow(m, n) / fact);
    }
    pois.push(Math.max(0, 1 - pois.reduce((a, b) => a + b, 0)));
    const top = Math.max.apply(null, pois);
    combG.innerHTML = pois.map((v, i) => combBar(i, v / top, i === 1)).join("");

    readout(FIG, sci(s.transduced) + " transduced · " + fmt(s.coverage, 0) + "× coverage");
    say("f22-cells-o", sci(state.cells) + " cells seeded");
    say("f22-moi-o", "MOI " + fmt(state.moi, 2));
    say("f22-transduced", fmt(t.any * 100, 1) + "% take up a vector");
    say("f22-cov", fmt(s.coverage, 0) + "× per guide");
    say("f22-multi", fmt(poisson.multipleOfTransduced * 100, 1) + "% carry more than one");
    say("f22-needed", sci(s.cellsNeeded) + " cells for 500×");
    html("f22-verdict", s.meetsBaseline
      ? "<p class='ok'>Above the chapter's 500× baseline, with " +
        fmt(poisson.multipleOfTransduced * 100, 0) + "% of transduced cells carrying more than one guide.</p>"
      : "<p>" + fmt(s.shortfall, 0) + "× short of the baseline. Seeding " + sci(s.cellsNeeded) +
        " cells would reach it at this MOI — raising the MOI instead buys coverage at the price of " +
        "cells carrying two guides.</p>");
    const other = screenCoverage({ cellsPerReplicate: state.cells, moi: state.moi,
                                   guides: state.library, functional: !fn });
    say("f22-naive", "Counting seeded cells instead of transduced ones would claim " +
      fmt(state.cells / state.library, 0) + "×. Reading the same MOI the other way gives " +
      fmt(other.coverage, 0) + "×.");
    say("f22-basis-o", fn ? "MOI read as a functional titre, as the chapter's own numbers imply"
                          : "MOI read as a Poisson mean, so 1 − e^(−MOI) of cells are transduced");
    say("f22-moved", "Only transduced cells count, so the gate decides the coverage as much as the " +
      "hopper does.");
  }

  bind("f22-cells", (e) => { state.cells = Number(e.target.value) * 1e7; draw(); });
  bind("f22-moi", (e) => { state.moi = Number(e.target.value); draw(); });
  bind("f22-library", (e) => { state.library = Number(e.target.value); draw(); });
  bind("f22-basis", (e) => { state.basis = e.target.value; draw(); });
  draw();
}
`;
