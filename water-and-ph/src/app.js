const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = (n) => String(n).split("").map((c) => SUP[c]).join("");
const mn = (s) => String(s).replace("-", "−");
const fmt = (v, d = 2) => mn((Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d));
const fmtSigned = (v, d = 2) => { const t = Math.abs(v) < .5 * 10 ** -d; return t ? (0).toFixed(d) : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(d); };
const fmtN = (v) => v >= 1000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u202f") : v >= 100 ? v.toFixed(0) : v.toFixed(1);
const sciH = (v, d = 1) => { let e = Math.floor(lg(v) + 1e-12), m = (v / 10 ** e).toFixed(d); if (+m >= 10) { e++; m = (v / 10 ** e).toFixed(d); } return `${m} × 10${sup(e)}`; };
const pct = (a) => { const p = a * 100; return p > 99.99 ? "over 99.99%" : p < .01 ? "under 0.01%" : p > 99 || p < 1 ? p.toFixed(2) + "%" : p.toFixed(1) + "%"; };
const ratioT = (r) => r >= 1e5 || r < 1e-3 ? sciH(r) : r >= 100 ? fmtN(r) : r >= 1 ? r.toFixed(2) : r.toFixed(3);

const Q = (id, v, text) => ({ id, v, text });
const CONF = [
  { id: "solvent", added: true, controls: [{ key: "eps", values: [1, 1.9, 24.3, 78.5] }, { key: "r", min: 2, max: 10, step: .1, text: (v) => fmt(v, 1) + " Å" }],
    presets: [{ eps: 1.9, r: 3 }, { eps: 78.5, r: 3 }], tryState: { eps: 78.5, r: 3 }, model: coulomb,
    outs: (o) => [Q("force", o.force, fmtN(o.force) + " pN"), Q("vacuum", o.vacuum, fmtN(o.vacuum) + " pN"), Q("cancelled", o.cancelled, fmt(o.cancelled * 100, 1) + "%")],
    read: (s, o) => `${fmtN(o.force)} pN` },
  { id: "rope", controls: [{ key: "given", values: ["H", "OH"] }, { key: "co", min: 1, max: 9.9, step: .1, text: (v) => fmt(v, 1) }, { key: "ex", min: -14, max: -1, step: 1, text: (v) => "10" + sup(v) }],
    presets: [{ given: "H", co: 3.2, ex: -4 }, { given: "OH", co: 4, ex: -4 }], tryState: { given: "H", co: 3.2, ex: -3 }, model: ions,
    outs: (o) => [Q("h", o.h, sciH(o.h)), Q("oh", o.oh, sciH(o.oh)), Q("pH", o.pH, fmt(o.pH)), Q("pOH", o.pOH, fmt(o.pOH)), Q("sum", 14, "14.00")],
    read: (s, o) => `pH ${fmt(o.pH)}` },
  { id: "count", controls: [{ key: "co", min: 1, max: 9.9, step: .1, text: (v) => fmt(v, 1) }, { key: "ex", min: -9, max: -1, step: 1, text: (v) => "10" + sup(v) }, { key: "method", values: ["ignore", "add", "exact"] }],
    presets: [{ co: 2, ex: -2, method: "add" }, { co: 2, ex: -6, method: "add" }], tryState: { co: 1, ex: -8, method: "exact" }, model: koh,
    outs: (o) => [Q("c", o.c, sciH(o.c)), Q("water", o.water, o.water ? sciH(o.water) : "0"), Q("total", o.total, sciH(o.total, 3)), Q("share", o.share, o.share === 0 ? "0%" : pct(o.share)), Q("pH", o.pH, fmt(o.pH))],
    read: (s, o) => `pH ${fmt(o.pH)}`,
    chart: (s, o) => ({ x: [-9, -1], y: [4, 14], xt: [-9, -7, -5, -3, -1], yt: [4, 7, 10, 13], xf: (v) => "10" + sup(v), series: ["ignore", "add", "exact"].map((method) => ({ f: (x) => koh({ co: 10 ** x, ex: 0, method }).pH, cls: "s-" + method })), dots: [{ x: lg(o.c), y: o.pH, cls: "now" }], ends: [[-8.75, 8.1, 3], [-8.1, 5.2, 0]], tip: (x) => `10${sup(Math.round(x))} mol/L: ` }) },
  { id: "ramp", controls: [{ key: "pH", min: 0, max: 14, step: .02, text: (v) => fmt(v) }, { key: "pKa", min: 2, max: 12, step: .02, text: (v) => fmt(v) }],
    presets: [{ pH: 5, pKa: 5 }, { pH: 7, pKa: 5 }, { pH: 4, pKa: 5 }, { pH: 7.4, pKa: 3.86 }], tryState: { pH: 7, pKa: 5 }, model: weak,
    outs: (o) => [Q("ratio", o.ratio, ratioT(o.ratio)), Q("a", o.a, pct(o.a)), Q("ha", o.ha, pct(o.ha)), Q("charge", o.charge, fmtSigned(o.charge, 2))],
    read: (s, o) => `A⁻ ${pct(o.a)}` },
  { id: "buffer", controls: [{ key: "add", min: -.5, max: .5, step: .01, text: (v) => fmt(v) + " meq" }, { key: "share", min: .01, max: .99, step: .01, text: (v) => fmt(v * 100, 0) + "%" }, { key: "total", min: .5, max: 4, step: .5, text: (v) => fmt(v, 1) + " meq" }, { key: "pKa", min: 4, max: 10, step: .1, text: (v) => fmt(v, 1) }],
    presets: [.5, .7, .8, .88].map((share) => ({ add: .1, share, total: 1, pKa: 5 })), tryState: { add: .1, share: .88, total: 1, pKa: 5 }, model: buffer,
    outs: (o) => { const u = STR.problems.buffer.spent; return [Q("pH0", o.pH0, fmt(o.pH0)), Q("a1", Math.max(0, o.a1), fmt(Math.max(0, o.a1)) + " meq"), Q("ha1", Math.max(0, o.ha1), fmt(Math.max(0, o.ha1)) + " meq"), Q("ratio", o.spent ? null : o.a1 / o.ha1, o.spent ? "–" : ratioT(o.a1 / o.ha1)), Q("pH1", o.pH1, o.spent ? u : fmt(o.pH1)), Q("d", o.d, o.spent ? "–" : fmtSigned(o.d))]; },
    read: (s, o) => o.spent ? STR.problems.buffer.spent : `pH ${fmt(o.pH0)} → ${fmt(o.pH1)}`,
    chart: (s, o) => ({ x: [0, 100], y: [s.pKa - 3, s.pKa + 3], xt: [0, 25, 50, 75, 100], yt: [-3, -2, -1, 0, 1, 2, 3].map((d) => s.pKa + d), xf: (v) => String(v), yf: (v) => fmt(v, 1), series: [{ f: (x) => s.pKa + lg(x / (100 - x)), cls: "s-exact", from: .11, to: 99.89 }], dots: [{ x: s.share * 100, y: o.pH0, cls: "start", t: "from" }, ...(o.spent ? [] : [{ x: o.a1 / s.total * 100, y: o.pH1, cls: "now", t: "to" }])], tip: (x) => `${fmt(x, 0)}% A⁻: pH ` }) },
  { id: "posts", controls: [{ key: "mol", values: ["phosphoric", "q19", "q25", "citric", "ammonium"] }, { key: "pH", min: 0, max: 14, step: .1, text: (v) => fmt(v, 1) }, { key: "shift", min: 0, max: 1.5, step: .1, text: (v) => fmt(v, 1) }],
    presets: [{ mol: "phosphoric", pH: 7, shift: 0 }, { mol: "q19", pH: 7, shift: 0 }, { mol: "q25", pH: 6.3, shift: 0 }], tryState: { mol: "q19", pH: 1, shift: 0 }, fix: (s) => ({ ...s, groups: MOLECULES[s.mol] }), model: polyion,
    outs: (o) => { const t = STR.problems.posts, b = o.each[o.best]; return [Q("net", o.net, fmtSigned(o.net)), Q("pI", o.pI, o.pI === null ? t.none : fmt(o.pI)), Q("best", o.best, `pKa ${fmt(b.pK)}, ${o.inRange ? t.within : t.outside}`), Q("power", b.power, fmt(b.power * 100, 0) + "%")]; },
    read: (s, o) => `net ${fmtSigned(o.net)}`,
    chart: (s) => ({ x: [0, 14], y: [-3.4, 3.4], xt: [0, 2, 4, 6, 8, 10, 12, 14], yt: [-3, -2, -1, 0, 1, 2, 3], xf: String, yf: (v) => fmtSigned(v, 0), zero: true, series: [{ f: (x) => netCharge(shifted(s.groups, s.shift), x), cls: "s-exact" }], dots: [{ x: s.pH, y: netCharge(shifted(s.groups, s.shift), s.pH), cls: "now" }], tip: (x) => `pH ${fmt(x, 1)}: ` }) },
];

function chartSvg(c, T) {
  const W = 440, H = 210, L = 44, R = 14, B = 40, Tp = 12, X = (x) => L + (x - c.x[0]) / (c.x[1] - c.x[0]) * (W - L - R), Y = (y) => H - B - (y - c.y[0]) / (c.y[1] - c.y[0]) * (H - B - Tp);
  const yf = c.yf || String, o = [];
  c.yt.forEach((y) => o.push(`<path class="grid${c.zero && y === 0 ? " zero" : ""}" d="M${L} ${Y(y)}H${W - R}"/><text x="${L - 7}" y="${Y(y) + 4}" text-anchor="end">${yf(y)}</text>`));
  c.xt.forEach((x) => o.push(`<text x="${X(x)}" y="${H - B + 17}" text-anchor="middle">${c.xf(x)}</text>`));
  o.push(`<text class="axis" x="${(L + W - R) / 2}" y="${H - 5}" text-anchor="middle">${T.x}</text><text class="axis" transform="translate(11 ${(H - B + Tp) / 2}) rotate(-90)" text-anchor="middle">${T.y}</text>`);
  for (const s of c.series) { const a = s.from ?? c.x[0], b = s.to ?? c.x[1]; o.push(`<path class="series ${s.cls}" d="${Array.from({ length: 141 }, (_, i) => { const x = a + (b - a) * i / 140; return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.min(c.y[1], Math.max(c.y[0], s.f(x)))).toFixed(1)}`; }).join("")}"/>`); }
  (c.ends || []).forEach(([x, y, i]) => o.push(`<text class="end" x="${X(x)}" y="${Y(y)}">${T.series[i]}</text>`));
  const dy = (y) => Math.min(c.y[1], Math.max(c.y[0], y));
  c.dots.forEach((d) => o.push(`<circle class="dot ${d.cls}" cx="${X(d.x).toFixed(1)}" cy="${Y(dy(d.y)).toFixed(1)}" r="5"/>${d.t ? `<text class="end" x="${X(d.x) + (d.cls === "now" ? 9 : -9)}" y="${Y(dy(d.y)) + (d.cls === "now" ? 15 : -8)}" text-anchor="${d.cls === "now" ? "start" : "end"}">${T[d.t]}</text>` : ""}`));
  o.push(`<g class="cross" hidden><path/></g>`);
  return { svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.y} against ${T.x.replace(/<[^>]+>/g, "")}. ${T.note}">${o.join("")}</svg>`, X, Y, L, R, W, H, B, Tp };
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
function build() {
  const U = STR.ui; document.title = U.doc; document.documentElement.lang = LANG;
  const choices = (q, kind) => `<fieldset class="quiz" data-kind="${kind}"><legend>${q.q}</legend>${q.o.map((o, i) => `<button type="button" data-i="${i}">${o[0]}</button>`).join("")}<p class="feedback" role="status"></p></fieldset>`;
  $("#app").innerHTML = `<header class="top"><p class="kicker">${U.kicker}</p><h1>${U.doc}</h1><p class="lead">${U.lead}</p><p class="need">${U.need}</p>
    <nav aria-label="${U.contents}"><ol>${CONF.map((c) => `<li><a href="#${c.id}">${STR.problems[c.id].title}</a></li>`).join("")}</ol></nav></header>`
    + CONF.map((c, i) => {
      const t = STR.problems[c.id];
      return `<section class="problem" id="${c.id}" aria-labelledby="${c.id}-h"><div class="text"><p class="kicker">${U.problem} ${i + 1} · ${t.ref}${c.added ? ` · ${U.added}` : ""}</p><h2 id="${c.id}-h">${t.title}</h2>${t.story}<h3>${U.predict}</h3>${choices(t.predict, "predict")}</div>
      <div class="lab"><div class="stage"><div class="plate iso-plate"><div class="cap"><span>${t.figTitle}</span><output class="read"></output></div><div class="fig"></div></div>
        <ul class="keys">${t.keys.map(([m, l]) => `<li data-mark="${m}">${l}</li>`).join("")}<li data-mark="ghost">${t.ghost || U.ghost.replace("{ref}", c.added ? U.refStart : U.refBook)}</li></ul><p class="figcap">${t.caption}</p></div>
        <div class="panel"><h3>${U.interact}</h3><div class="presets" role="group" aria-label="${U.book}">${t.presets.map((p, k) => `<button type="button" data-p="${k}">${p}</button>`).join("")}</div>
        <div class="controls">${c.controls.map((k) => k.values ? (k.values.length > 3 ? `<label class="ctl"><span class="name">${t.labels[k.key]}</span><select data-k="${k.key}">${t.opts[k.key].map((o, j) => `<option value="${j}">${o}</option>`).join("")}</select></label>` : `<fieldset class="ctl seg"><legend class="name">${t.labels[k.key]}</legend>${t.opts[k.key].map((o, j) => `<label><input type="radio" name="${c.id}-${k.key}" data-k="${k.key}" value="${j}"><span>${o}</span></label>`).join("")}</fieldset>`)
          : `<label class="ctl"><span class="name">${t.labels[k.key]}</span><output data-o="${k.key}"></output><input type="range" data-k="${k.key}" min="${k.min}" max="${k.max}" step="${k.step}"></label>`).join("")}</div>
        <button type="button" class="reset">${c.added ? U.resetAdded : U.reset}</button>
        <p class="cause" aria-live="polite">${U.idle}</p>
        <table><thead><tr><th scope="col">${U.quantity}</th><th scope="col">${U.now}</th><th scope="col">${c.added ? U.start : U.book}</th></tr></thead><tbody></tbody></table></div></div>
      <div class="after"><div class="text"><h3>${U.theory}</h3>${t.theory}</div><div class="side"><h3>${U.steps}</h3><p class="small">${U.stepsNote}</p><ol class="steps"></ol>${t.chart ? `<figure class="chart"><div class="plot"></div><p class="tip" aria-hidden="true"></p><figcaption>${t.chart.note}</figcaption></figure>` : ""}</div></div>
      ${t.errata ? `<p class="errata">${t.errata}</p>` : ""}
      <div class="text"><h3>${U.check}</h3>${choices(t.check, "check")}<p class="limits"><b>${U.limits}.</b> ${t.limits}</p>${t.bridge ? `<p class="bridge">${t.bridge} <a href="#${CONF[i + 1]?.id}">${U.next}: ${STR.problems[CONF[i + 1]?.id]?.title}</a></p>` : ""}</div></section>`;
    }).join("")
    + `<section class="text end"><h2>${STR.recap.title}</h2><ul>${STR.recap.items.map((x) => `<li>${x}</li>`).join("")}</ul><p>${STR.recap.next}</p><h2>${STR.notes.title}</h2><p>${STR.notes.intro}</p><ul>${STR.notes.items.map((x) => `<li>${x}</li>`).join("")}</ul><p class="limits">${STR.notes.use}</p></section>`;
  CONF.forEach(mount);
}

function mount(c) {
  const root = $("#" + c.id), t = STR.problems[c.id], F = FIGS[c.id](), fix = c.fix || ((s) => s);
  let ref = 0, st = { ...c.presets[0] }, prev = null, cur = null, frame = 0, last = 0, seen = false;
  $(".fig", root).innerHTML = figureSvg({ width: FW, height: F.H, label: `${t.figTitle}. ${t.caption}`, body: F.layers.map((_, i) => `<g data-l="${i}"></g>`) });
  const groups = $$("[data-l]", root), cache = [];
  const draw = () => { const s = fix(st), bk = F.vis(fix(c.presets[ref])); F.layers.forEach((f, i) => { const h = f(cur, s, bk); if (h !== cache[i]) { groups[i].innerHTML = h; cache[i] = h; } }); };
  // posts figure needs the reference molecule as well as its numbers
  if (c.id === "posts") { const base = F.vis; F.vis = (s) => ({ ...base(s), groups: s.groups }); }
  const tick = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
    const want = F.vis(fix(st)); let moving = false;
    for (const k in want) { if (typeof want[k] !== "number") { cur[k] = want[k]; continue; } const d = want[k] - cur[k]; if (still.matches || Math.abs(d) < 2e-3) cur[k] = want[k]; else { cur[k] += d * (1 - Math.exp(-dt / .13)); moving = true; } }
    draw(); frame = moving && seen ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  const panel = () => {
    const s = fix(st), o = c.model(s), b = c.model(fix(c.presets[ref])), now = c.outs(o), book = c.outs(b);
    c.controls.forEach((k) => {
      if (k.values) { const j = k.values.indexOf(st[k.key]); $$(`[data-k="${k.key}"]`, root).forEach((e) => { if (e.tagName === "SELECT") e.value = j; else e.checked = +e.value === j; }); }
      else { const e = $(`[data-k="${k.key}"]`, root); if (+e.value !== st[k.key]) e.value = st[k.key]; e.style.setProperty("--at", (st[k.key] - k.min) / (k.max - k.min) * 100 + "%"); const x = k.text(st[k.key]); $(`[data-o="${k.key}"]`, root).textContent = x; e.setAttribute("aria-valuetext", x); }
    });
    $("tbody", root).innerHTML = now.map((q, i) => { const p = prev?.outs[i], d = p && q.text !== p.text && q.v !== null && p.v !== null ? Math.sign(q.v - p.v) : 0; return `<tr><th scope="row">${t.outs[q.id]}</th><td>${q.text}${d ? `<span class="dir" aria-label="${d > 0 ? STR.ui.up : STR.ui.down}">${d > 0 ? "▲" : "▼"}</span>` : ""}</td><td>${book[i].text}</td></tr>`; }).join("");
    $(".read", root).textContent = c.read(s, o);
    $(".steps", root).innerHTML = t.steps(s, o).map((x) => `<li>${x}</li>`).join("");
    if (o.spent) $(".cause", root).textContent = t.spentNote(o, s);
    $$(".presets button", root).forEach((e, i) => e.setAttribute("aria-pressed", String(c.presets[i] && Object.keys(c.presets[i]).every((k) => c.presets[i][k] === st[k]))));
    if (c.chart) { const h = chartSvg(c.chart(s, o), t.chart); $(".plot", root).innerHTML = h.svg; root._chart = { ...h, c: c.chart(s, o) }; }
    return { outs: now, spent: o.spent };
  };
  let origin = null, settle = 0;
  const set = (patch, key) => {
    if (!origin || origin.key !== key) origin = { key, st: { ...st }, outs: c.outs(c.model(fix(st))) };
    clearTimeout(settle); settle = setTimeout(() => { origin = null; }, 1500);
    st = { ...st, ...patch }; prev = origin;
    const r = panel(), k = c.controls.find((x) => x.key === key);
    if (!r.spent && key) {
      const up = [], dn = [], eq = [];
      r.outs.forEach((q, i) => { const p = origin.outs[i], n = t.outsPlain[q.id]; if (q.text === p.text) eq.push(n); else if (q.v === null || p.v === null || q.id === "best") return; else (q.v > p.v ? up : dn).push(n); });
      const d = k && !k.values ? Math.sign(st[key] - origin.st[key]) : 0;
      if (up.length || dn.length) $(".cause", root).textContent = STR.cause(t.plain[key], d ? (d > 0 ? STR.ui.up : STR.ui.down) : "", up, dn, eq);
    } else if (!r.spent) $(".cause", root).textContent = STR.ui.idle;
    kick();
  };
  root.addEventListener("input", (e) => { const key = e.target.dataset?.k; if (!key) return; const k = c.controls.find((x) => x.key === key); set({ [key]: k.values ? k.values[+e.target.value] : +e.target.value }, key); });
  $$(".presets button", root).forEach((b, i) => b.addEventListener("click", () => { ref = i; origin = null; set(c.presets[i], ""); prev = null; panel(); draw(); }));
  $(".reset", root).addEventListener("click", () => { origin = null; set(c.presets[ref], ""); prev = null; panel(); });
  $$(".quiz", root).forEach((f) => { const q = t[f.dataset.kind], fb = $(".feedback", f); f.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]"); if (!b) { if (e.target.closest(".show")) { origin = null; set(c.tryState, ""); $(".lab", root).scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" }); } return; }
    const o = q.o[+b.dataset.i]; $$("button[data-i]", f).forEach((x) => { x.removeAttribute("data-r"); x.setAttribute("aria-pressed", String(x === b)); }); b.dataset.r = o[2] ? "right" : "wrong";
    fb.innerHTML = `<b>${o[2] ? STR.ui.right : STR.ui.wrong}</b> ${o[1]}${f.dataset.kind === "predict" ? ` <button type="button" class="show">${STR.ui.show}</button>` : ""}`; }); });
  const plot = $(".plot", root);
  if (plot) { const tip = $(".tip", root); plot.addEventListener("pointermove", (e) => { const h = root._chart, r = $("svg", plot).getBoundingClientRect(), px = (e.clientX - r.left) / r.width * h.W, x = Math.min(h.c.x[1], Math.max(h.c.x[0], h.c.x[0] + (px - h.L) / (h.W - h.L - h.R) * (h.c.x[1] - h.c.x[0]))), xx = Math.min(h.c.series[0].to ?? h.c.x[1], Math.max(h.c.series[0].from ?? h.c.x[0], h.c.x[1] < 0 ? Math.round(x) : x)); const g = $(".cross", plot); g.removeAttribute("hidden"); $("path", g).setAttribute("d", `M${h.X(xx)} ${h.Tp}V${h.H - h.B}`); tip.textContent = h.c.tip(xx) + (h.c.series.length > 1 ? h.c.series.map((s, i) => `${t.chart.series[i]} ${fmt(s.f(xx))}`).join(" · ") : fmt(h.c.series[0].f(xx))); }); plot.addEventListener("pointerleave", () => { $(".cross", plot)?.setAttribute("hidden", ""); tip.textContent = ""; }); }
  cur = { ...F.vis(fix(st)) }; panel(); draw();
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }, { rootMargin: "120px 0px" }).observe(root);
  root._api = { get: () => ({ ...st }), set: (p) => { set(p, ""); }, jump: () => { cur = { ...F.vis(fix(st)) }; draw(); } };
}
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => { const t = document.documentElement.dataset.theme; document.body.dataset.theme = t === "dark" || t === "light" ? t : dark.matches ? "dark" : "light"; };
dark.addEventListener("change", theme); new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); theme(); build();
const hot = self.claude?.hot;
hot?.snapshot?.(() => Object.fromEntries(CONF.map((c) => [c.id, $("#" + c.id)._api.get()])));
hot?.ready?.((d) => { for (const c of CONF) if (d?.[c.id]) { $("#" + c.id)._api.set(d[c.id]); $("#" + c.id)._api.jump(); } });
