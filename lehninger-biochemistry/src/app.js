const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = (n) => String(n).split("").map((c) => SUP[c] ?? c).join("");
const mn = (s) => String(s).replace(/-/g, "−");
const lg10 = Math.log10;
const fmt = (v, d = 2) => mn((!Number.isFinite(v) ? 0 : Math.abs(v) < .5 * 10 ** -d ? 0 : v).toFixed(d));
const fmtSigned = (v, d = 2) => Math.abs(v) < .5 * 10 ** -d ? (0).toFixed(d) : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(d);
const fmtN = (v) => !Number.isFinite(v) ? "–" : Math.abs(v) >= 1000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u202f") : Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1) : v.toFixed(2);
const sci = (v, d = 1) => {
  if (!Number.isFinite(v) || v === 0) return "0";
  const s = v < 0 ? "−" : "", a = Math.abs(v);
  let e = Math.floor(lg10(a) + 1e-12), m = (a / 10 ** e).toFixed(d);
  if (+m >= 10) { e++; m = (a / 10 ** e).toFixed(d); }
  return `${s}${m} × 10${sup(e)}`;
};
// Three significant figures where they read well, scientific notation where they do not.
const sig = (v) => { const a = Math.abs(v); return !Number.isFinite(v) ? "–" : a === 0 ? "0" : a >= 1e5 || a < 1e-2 ? sci(v) : a >= 100 ? fmt(v, 0) : a >= 10 ? fmt(v, 1) : a >= 1 ? fmt(v, 2) : fmt(v, 3); };
const pct = (a) => { const p = a * 100; return !Number.isFinite(p) ? "–" : p > 99.99 ? "over 99.99%" : p < .01 && p > 0 ? "under 0.01%" : p > 99 || p < 1 ? p.toFixed(2) + "%" : p.toFixed(1) + "%"; };
const ratioT = (r) => !Number.isFinite(r) ? "–" : r >= 1e5 || (r < 1e-3 && r > 0) ? sci(r) : r >= 100 ? fmtN(r) : r >= 1 ? r.toFixed(2) : r.toFixed(3);
const fold = (r) => !Number.isFinite(r) || r == null ? "–" : "×" + (r >= 100 ? fmtN(r) : r.toFixed(2));

const Q = (id, v, text) => ({ id, v, text });
const KIND = { none: "no inhibition", competitive: "competitive", uncompetitive: "uncompetitive", noncompetitive: "noncompetitive", mixed: "mixed", unknown: "–" };
const stepName = (i) => i == null ? "–" : STR.problems.purify.opts.step[i - 1];

const CONF = [
  // 1. Chapter 3, Problem 15
  { id: "purify",
    controls: [{ key: "step", values: [2, 3, 4, 5, 6] },
               { key: "keepProtein", min: 1, max: 100, step: .5, text: (v) => fmt(v, 1) + "%" },
               { key: "keepActivity", min: 1, max: 100, step: .5, text: (v) => fmt(v, 1) + "%" }],
    couple: (s, key) => key === "step" ? { keepProtein: bookKeep(s.step - 1).protein, keepActivity: bookKeep(s.step - 1).activity } : null,
    presets: [{ step: 4, keepProtein: 5, keepActivity: 80 }, { step: 3, keepProtein: 80, keepActivity: 90 }, { step: 5, keepProtein: 25, keepActivity: 40 }],
    tryState: { step: 3, keepProtein: 80, keepActivity: 100 / 3 }, model: purifyRun,
    outs: (o) => [Q("specific", o.specific, fmtN(o.specific) + " units/mg"), Q("stepFold", o.stepFold, fold(o.stepFold)),
                  Q("finalFold", o.finalFold, fold(o.finalFold)), Q("finalYield", o.finalYield, fmt(o.finalYield, 1) + "%"),
                  Q("best", null, stepName(o.best)), Q("worst", null, stepName(o.worst))],
    read: (s, o) => fmtN(o.specific) + " units/mg" },

  // 2. Chapter 3, Problem 9
  { id: "onetrp",
    controls: [{ key: "pct", min: .1, max: 3, step: .01, text: (v) => fmt(v, 2) + "%" },
               { key: "measuredMr", min: 10000, max: 150000, step: 1000, text: (v) => fmtN(v) },
               { key: "water", values: ["residue", "free"] }],
    presets: [{ pct: .58, measuredMr: 70000, water: "residue" }, { pct: .58, measuredMr: 70000, water: "free" }, { pct: .29, measuredMr: 70000, water: "residue" }],
    tryState: { pct: .58, measuredMr: 70000, water: "free" }, model: onetrpRun,
    outs: (o) => [Q("residueMr", o.residueMr, fmtN(o.residueMr)), Q("minimum", o.minimum, fmtN(o.minimum)),
                  Q("copies", o.copies, fmt(o.copies, 2)), Q("rounded", o.rounded, String(o.rounded))],
    read: (s, o) => "≥ " + fmtN(o.minimum) },

  // 3. Chapter 6, Problems 9 and 12
  { id: "saturate",
    controls: [{ key: "Et", min: .5, max: 50, step: .5, text: (v) => fmt(v, 1) + " nM" },
               { key: "lkcat", min: -1, max: 4, step: .02, text: (v) => sig(10 ** v) + " s⁻¹" },
               { key: "lKm", min: -1, max: 2, step: .02, text: (v) => sig(10 ** v) + " μM" },
               { key: "lS", min: -1, max: 4, step: .02, text: (v) => sig(10 ** v) + " μM" }],
    presets: [{ Et: 24, lkcat: lg10(20 / 60), lKm: lg10(4), lS: lg10(6000) }, { Et: 24, lkcat: lg10(20 / 60), lKm: lg10(4), lS: lg10(4) },
              { Et: 2, lkcat: lg10(600), lKm: 1, lS: lg10(2) }, { Et: 2, lkcat: lg10(600), lKm: 1, lS: lg10(30) }],
    tryState: { Et: 24, lkcat: lg10(20 / 60), lKm: lg10(4), lS: lg10(12000) }, model: saturateRun,
    outs: (o) => [Q("Vmax", o.Vmax, sig(o.Vmax) + " μM s⁻¹"), Q("V0", o.V0, sig(o.V0) + " μM s⁻¹"),
                  Q("fraction", o.fraction, pct(o.fraction)), Q("occupancy", o.occupancy, ratioT(o.occupancy)),
                  Q("kcatOverKm", o.kcatOverKm, sci(o.kcatOverKm) + " M⁻¹ s⁻¹"),
                  Q("perfect", null, o.perfect ? STR.ui.yes : STR.ui.no)],
    read: (s, o) => sig(o.V0) + " μM s⁻¹",
    chart: (s, o) => ({ x: [-1, 4], y: [0, o.Vmax * 1.08 || 1], xt: [-1, 0, 1, 2, 3, 4], yt: [0, .25, .5, .75, 1].map((f) => f * (o.Vmax * 1.08 || 1)),
      xf: (v) => "10" + sup(Math.round(v)), yf: (v) => sig(v),
      series: [{ f: (x) => mm({ kcat: o.kcat, Km: o.Km, Et: o.Et, S: 10 ** x }).V0, cls: "s-free" }],
      dots: [{ x: lg10(o.S), y: o.V0, cls: "now" }], tip: (x) => `[S] ${sig(10 ** x)} μM: ` }) },

  // 4. Chapter 6, Problem 11
  { id: "inhibit",
    controls: [{ key: "alpha", min: 1, max: 10, step: .05, text: (v) => fmt(v, 2) },
               { key: "alphaP", min: 1, max: 10, step: .05, text: (v) => fmt(v, 2) },
               { key: "lS", min: -1, max: 3, step: .02, text: (v) => sig(10 ** v) + " μM" }],
    presets: [{ alpha: 1, alphaP: 1, lS: lg10(30) }, { alpha: 2, alphaP: 3, lS: lg10(30) }, { alpha: 10, alphaP: 1, lS: lg10(30) },
              { alpha: 1, alphaP: 2, lS: lg10(30) }, { alpha: 3, alphaP: 3, lS: lg10(30) }],
    tryState: { alpha: 1, alphaP: 3, lS: lg10(30) }, model: inhibitRun,
    outs: (o) => [Q("appVmax", o.appVmax, sig(o.appVmax) + " μM s⁻¹"), Q("appKm", o.appKm, sig(o.appKm) + " μM"),
                  Q("V0", o.V0, sig(o.V0) + " μM s⁻¹"), Q("share", o.share, pct(o.share)), Q("kind", null, KIND[o.kind])],
    read: (s, o) => KIND[o.kind] + " · " + sig(o.V0) + " μM s⁻¹",
    chart: (s, o) => { const top = HAPPYASE.kcat * HAPPYASE.Et * 1.08; return ({
      x: [-1, 3], y: [0, top], xt: [-1, 0, 1, 2, 3], yt: [0, .25, .5, .75, 1].map((f) => f * top),
      xf: (v) => "10" + sup(Math.round(v)), yf: (v) => sig(v),
      series: [{ f: (x) => mm({ ...HAPPYASE, S: 10 ** x }).V0, cls: "s-free" },
               { f: (x) => mm({ ...HAPPYASE, S: 10 ** x, alpha: s.alpha, alphaP: s.alphaP }).V0, cls: "s-inh" }],
      dots: [{ x: lg10(o.S), y: o.V0, cls: "now" }], tip: (x) => `[S] ${sig(10 ** x)} μM: ` }); } },

  // 5. Chapter 6, Problems 13, 14 and 15
  { id: "plot",
    controls: [{ key: "set", values: ["p14", "p15", "p13"] },
               { key: "n", min: 2, max: 8, step: 1, text: (v) => String(v) },
               { key: "inhibitor", values: ["hide", "show"] }],
    couple: (s, key) => key === "set" ? { n: DATASETS[s.set].free.length, inhibitor: DATASETS[s.set].inhibited ? s.inhibitor : "hide" } : null,
    presets: [{ set: "p14", n: 5, inhibitor: "hide" }, { set: "p14", n: 5, inhibitor: "show" }, { set: "p15", n: 6, inhibitor: "hide" }, { set: "p13", n: 8, inhibitor: "hide" }],
    tryState: { set: "p14", n: 3, inhibitor: "show" }, model: plotRun,
    outs: (o) => [Q("slope", o.slope, sig(o.slope)), Q("intercept", o.intercept, sig(o.intercept)),
                  Q("Vmax", o.Vmax, sig(o.Vmax) + " " + o.data.rate), Q("KmOut", o.KmOut, sig(o.KmOut) + " " + o.data.unit),
                  Q("kind", null, o.kind ? KIND[o.kind] : "–")],
    read: (s, o) => `${STR.ui.vmaxShort} ${sig(o.Vmax)} · ${STR.ui.kmShort} ${sig(o.KmOut)} ${o.data.unit}` },

  // 6. Chapter 6, Problem 17
  { id: "turnover",
    controls: [{ key: "enzymeUg", min: .5, max: 60, step: .5, text: (v) => fmt(v, 1) + " μg" },
               { key: "enzymeMr", min: 10000, max: 100000, step: 1000, text: (v) => fmtN(v) },
               { key: "substrateG", min: .02, max: 1.2, step: .01, text: (v) => fmt(v, 2) + " g" },
               { key: "minutes", min: .25, max: 5, step: .25, text: (v) => fmt(v, 2) + " min" }],
    presets: [{ enzymeUg: 10, enzymeMr: 30000, substrateG: .3, minutes: 1 }, { enzymeUg: 1, enzymeMr: 30000, substrateG: .3, minutes: 1 }, { enzymeUg: 10, enzymeMr: 60000, substrateG: .3, minutes: 1 }],
    tryState: { enzymeUg: 10, enzymeMr: 30000, substrateG: .6, minutes: 1 }, model: turnoverRun,
    outs: (o) => [Q("enzymeMol", o.enzymeMol, sci(o.enzymeMol) + " mol"), Q("substrateMol", o.substrateMol, sci(o.substrateMol) + " mol"),
                  Q("perEnzyme", o.perEnzyme, sci(o.perEnzyme)), Q("kcatOut", o.kcat, sci(o.kcat) + " min⁻¹"), Q("perSecond", o.perSecond, sci(o.perSecond) + " s⁻¹")],
    read: (s, o) => sci(o.kcat) + " min⁻¹" },

  // 7. Chapter 13, Worked Example 13-2
  { id: "atp",
    controls: [{ key: "atp", min: .05, max: 12, step: .01, text: (v) => fmt(v, 2) + " mM" },
               { key: "adp", min: .005, max: 12, step: .005, text: (v) => fmt(v, 3) + " mM" },
               { key: "pi", min: .05, max: 20, step: .05, text: (v) => fmt(v, 2) + " mM" },
               { key: "T", min: 273, max: 323, step: 1, text: (v) => fmt(v, 0) + " K" }],
    presets: [{ ...CELLS.erythrocyte, T: 310 }, { ...CELLS.hepatocyte, T: 310 }, { ...CELLS.myocyte, T: 310 }, { ...CELLS.ecoli, T: 310 }, { atp: 2.25, adp: .025, pi: 1.65, T: 310 }],
    tryState: { atp: .5, adp: 2, pi: 5, T: 310 }, model: atpRun,
    outs: (o) => [Q("Q", o.Q, sci(o.Q)), Q("term", o.term, fmt(o.term, 1) + " kJ/mol"), Q("dGout", o.dG, fmt(o.dG, 1) + " kJ/mol"),
                  Q("synthesis", o.synthesis, fmt(o.synthesis, 1) + " kJ/mol"), Q("ratio", o.ratio, ratioT(o.ratio))],
    read: (s, o) => fmt(o.dG, 1) + " kJ/mol",
    chart: (s, o) => ({ x: [-18, 2], y: [-80, 0], xt: [-18, -14, -10, -6, -2, 2], yt: [-80, -60, -40, -20, 0],
      xf: (v) => fmt(v, 0), yf: (v) => fmt(v, 0), zero: false,
      series: [{ f: (x) => -30.5 + (o.RTkJ * x), cls: "s-free" }],
      dots: [{ x: Math.log(o.Q), y: o.dG, cls: "now" }], tip: (x) => `ln Q ${fmt(x, 1)}: ` }) },

  // 8. Chapter 11, Worked Examples 11-1 and 11-2 and Problems 16 and 17
  { id: "pump",
    controls: [{ key: "lRatio", min: 0, max: 8, step: .05, text: (v) => "10" + sup(fmt(v, 2)) + "-fold" },
               { key: "Z", min: -2, max: 2, step: 1, text: (v) => fmtSigned(v, 0) },
               { key: "dPsi", min: -.15, max: .15, step: .005, text: (v) => fmt(v * 1000, 0) + " mV" },
               { key: "T", min: 273, max: 323, step: 1, text: (v) => fmt(v, 0) + " K" }],
    presets: [PUMP_CASES.uncharged, PUMP_CASES.calcium, PUMP_CASES.gastric, PUMP_CASES.sodium],
    tryState: { ...PUMP_CASES.sodium, dPsi: 0 }, model: pumpRun,
    outs: (o) => [Q("ratio", o.ratio, ratioT(o.ratio)), Q("chemical", o.chemical, fmt(o.chemical, 1) + " kJ/mol"),
                  Q("electrical", o.electrical, fmt(o.electrical, 1) + " kJ/mol"), Q("dGout", o.dG, fmt(o.dG, 1) + " kJ/mol"),
                  Q("atp", o.atp, fmt(o.atp, 2) + " mol")],
    read: (s, o) => fmt(o.dG, 1) + " kJ/mol",
    chart: (s, o) => ({ x: [0, 8], y: [-25, 60], xt: [0, 2, 4, 6, 8], yt: [-20, 0, 20, 40, 60],
      xf: (v) => "10" + sup(Math.round(v)), yf: (v) => fmt(v, 0), zero: true,
      series: [{ f: (x) => transport({ C1: 1, C2: 10 ** x, Z: s.Z, dPsi: s.dPsi, T: s.T, dGatp: -58 }).dG, cls: "s-free" },
               { f: (x) => transport({ C1: 1, C2: 10 ** x, Z: 0, dPsi: 0, T: s.T, dGatp: -58 }).dG, cls: "s-inh" }],
      dots: [{ x: s.lRatio, y: o.dG, cls: "now" }], tip: (x) => `10${sup(Math.round(x))}-fold: ` }) },

  // 9. Chapter 11, Worked Example 11-3
  { id: "symport",
    controls: [{ key: "naOut", min: 20, max: 300, step: 1, text: (v) => fmt(v, 0) + " mM" },
               { key: "naIn", min: 2, max: 60, step: .5, text: (v) => fmt(v, 1) + " mM" },
               { key: "dPsi", min: 0, max: .12, step: .002, text: (v) => fmt(v * 1000, 0) + " mV" },
               { key: "n", min: 1, max: 3, step: 1, text: (v) => fmt(v, 0) }],
    presets: [{ naOut: 145, naIn: 12, dPsi: .05, n: 2 }, { naOut: 145, naIn: 12, dPsi: .05, n: 1 }, { naOut: 145, naIn: 12, dPsi: 0, n: 2 }, { naOut: 60, naIn: 30, dPsi: .02, n: 2 }],
    tryState: { naOut: 145, naIn: 12, dPsi: .05, n: 1 }, model: symportRun,
    outs: (o) => [Q("chemical", o.chemical, fmt(o.chemical, 1) + " kJ/mol"), Q("electrical", o.electrical, fmt(o.electrical, 1) + " kJ/mol"),
                  Q("perIon", o.perIon, fmt(o.perIon, 1) + " kJ/mol"), Q("available", o.available, fmt(o.available, 1) + " kJ/mol"),
                  Q("maxRatio", o.maxRatio, ratioT(o.maxRatio) + "-fold")],
    read: (s, o) => ratioT(o.maxRatio) + "-fold" },

  // 10. Chapter 19, Worked Example 19-2 and Table 19-5
  { id: "cring",
    controls: [{ key: "c", min: 8, max: 15, step: 1, text: (v) => fmt(v, 0) },
               { key: "hNADH", min: 8, max: 12, step: .5, text: (v) => fmt(v, 1) },
               { key: "shuttle", values: ["malate", "glycerol"] },
               { key: "basis", values: ["ring", "book"] }],
    presets: [{ c: 8, hNADH: 10, shuttle: "malate", basis: "ring" }, { c: 10, hNADH: 10, shuttle: "malate", basis: "ring" },
              { c: 15, hNADH: 10, shuttle: "malate", basis: "ring" }, { c: 8, hNADH: 10, shuttle: "malate", basis: "book" }],
    tryState: { c: 15, hNADH: 10, shuttle: "malate", basis: "ring" }, model: cringRun,
    outs: (o) => [Q("protonsPerTurn", o.protonsPerTurn, fmt(o.protonsPerTurn, 0)), Q("perATP", o.perATP, fmt(o.perATP, 1)),
                  Q("pNADH", o.pNADH, fmt(o.pNADH, 1)), Q("pFADH2", o.pFADH2, fmt(o.pFADH2, 1)), Q("total", o.total, fmt(o.total, 1))],
    read: (s, o) => fmt(o.total, 1) + " ATP / glucose" },
];

function chartSvg(c, T) {
  const W = 440, H = 210, L = 50, R = 14, B = 40, Tp = 12;
  const X = (x) => L + (x - c.x[0]) / (c.x[1] - c.x[0]) * (W - L - R), Y = (y) => H - B - (y - c.y[0]) / (c.y[1] - c.y[0]) * (H - B - Tp);
  const yf = c.yf || String, o = [];
  c.yt.forEach((y) => o.push(`<path class="grid${c.zero && Math.abs(y) < 1e-9 ? " zero" : ""}" d="M${L} ${Y(y).toFixed(1)}H${W - R}"/><text x="${L - 7}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${yf(y)}</text>`));
  c.xt.forEach((x) => o.push(`<text x="${X(x).toFixed(1)}" y="${H - B + 17}" text-anchor="middle">${c.xf(x)}</text>`));
  o.push(`<text class="axis" x="${(L + W - R) / 2}" y="${H - 5}" text-anchor="middle">${T.x}</text><text class="axis" transform="translate(11 ${(H - B + Tp) / 2}) rotate(-90)" text-anchor="middle">${T.y}</text>`);
  for (const s of c.series) {
    const a = s.from ?? c.x[0], b = s.to ?? c.x[1];
    o.push(`<path class="series ${s.cls}" d="${Array.from({ length: 141 }, (_, i) => { const x = a + (b - a) * i / 140; const v = s.f(x); return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.min(c.y[1], Math.max(c.y[0], Number.isFinite(v) ? v : c.y[0]))).toFixed(1)}`; }).join("")}"/>`);
  }
  const dy = (y) => Math.min(c.y[1], Math.max(c.y[0], Number.isFinite(y) ? y : c.y[0]));
  c.dots.forEach((d) => o.push(`<circle class="dot ${d.cls}" cx="${X(Math.min(c.x[1], Math.max(c.x[0], d.x))).toFixed(1)}" cy="${Y(dy(d.y)).toFixed(1)}" r="5"/>`));
  o.push(`<g class="cross" hidden><path/></g>`);
  return { svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.y.replace(/<[^>]+>/g, "")} against ${T.x.replace(/<[^>]+>/g, "")}. ${T.note}">${o.join("")}</svg>`, X, Y, L, R, W, H, B, Tp };
}

const still = matchMedia("(prefers-reduced-motion: reduce)");

function build() {
  const U = STR.ui; document.title = U.doc; document.documentElement.lang = LANG;
  const choices = (q, kind) => `<fieldset class="quiz" data-kind="${kind}"><legend>${q.q}</legend>${q.o.map((o, i) => `<button type="button" data-i="${i}">${o[0]}</button>`).join("")}<p class="feedback" role="status"></p></fieldset>`;
  $("#app").innerHTML = `<header class="top"><p class="kicker">${U.kicker}</p><h1>${U.doc}</h1><p class="lead">${U.lead}</p><p class="need">${U.need}</p>
    <nav aria-label="${U.contents}"><ol>${CONF.map((c) => `<li><a href="#${c.id}">${STR.problems[c.id].title}</a></li>`).join("")}</ol></nav></header>`
    + CONF.map((c, i) => {
      const t = STR.problems[c.id], next = CONF[i + 1];
      return `<section class="problem" id="${c.id}" aria-labelledby="${c.id}-h">
        <div class="text"><p class="kicker">${U.problem} ${i + 1} · ${t.ref}</p><h2 id="${c.id}-h">${t.title}</h2>${t.story}<h3>${U.predict}</h3>${choices(t.predict, "predict")}</div>
        <div class="lab"><div class="stage"><div class="plate iso-plate"><div class="cap"><span>${t.figTitle}</span><output class="read"></output></div><div class="fig"></div></div>
          <ul class="keys">${t.keys.map(([m, l]) => `<li data-mark="${m}">${l}</li>`).join("")}<li data-mark="ghost">${t.ghost || U.ghost.replace("{ref}", U.refBook)}</li></ul><p class="figcap">${t.caption}</p></div>
          <div class="panel"><h3>${U.interact}</h3><div class="presets" role="group" aria-label="${U.book}">${t.presets.map((p, k) => `<button type="button" data-p="${k}">${p}</button>`).join("")}</div>
          <div class="controls">${c.controls.map((k) => k.values ? (k.values.length > 3
            ? `<label class="ctl"><span class="name">${t.labels[k.key]}</span><select data-k="${k.key}">${t.opts[k.key].map((o, j) => `<option value="${j}">${o}</option>`).join("")}</select></label>`
            : `<fieldset class="ctl seg"><legend class="name">${t.labels[k.key]}</legend>${t.opts[k.key].map((o, j) => `<label><input type="radio" name="${c.id}-${k.key}" data-k="${k.key}" value="${j}"><span>${o}</span></label>`).join("")}</fieldset>`)
            : `<label class="ctl"><span class="name">${t.labels[k.key]}</span><output data-o="${k.key}"></output><input type="range" data-k="${k.key}" min="${k.min}" max="${k.max}" step="${k.step}"></label>`).join("")}</div>
          <button type="button" class="reset">${U.reset}</button>
          <p class="cause" aria-live="polite">${U.idle}</p>
          <table><thead><tr><th scope="col">${U.quantity}</th><th scope="col">${U.now}</th><th scope="col">${U.book}</th></tr></thead><tbody></tbody></table></div></div>
        <div class="after"><div class="text"><h3>${U.theory}</h3>${t.theory}</div>
          <div class="side"><h3>${U.steps}</h3><p class="small">${U.stepsNote}</p><ol class="steps"></ol>${t.chart ? `<figure class="chart"><div class="plot"></div><p class="tip" aria-hidden="true"></p><figcaption>${t.chart.note}</figcaption></figure>` : ""}</div></div>
        ${t.errata ? `<p class="errata">${t.errata}</p>` : ""}
        <div class="text"><h3>${U.check}</h3>${choices(t.check, "check")}<p class="limits"><b>${U.limits}.</b> ${t.limits}</p>
        ${t.bridge ? `<p class="bridge">${t.bridge} <a href="#${next.id}">${U.next}: ${STR.problems[next.id].title}</a></p>` : ""}</div></section>`;
    }).join("")
    + `<section class="text end"><h2>${STR.recap.title}</h2><ul>${STR.recap.items.map((x) => `<li>${x}</li>`).join("")}</ul><p>${STR.recap.next}</p>
       <h2>${STR.notes.title}</h2><p>${STR.notes.intro}</p><ul>${STR.notes.items.map((x) => `<li>${x}</li>`).join("")}</ul><p class="limits">${STR.notes.use}</p></section>`;
  CONF.forEach(mount);
}

function mount(c) {
  const root = $("#" + c.id), t = STR.problems[c.id], F = FIGS[c.id]();
  let ref = 0, st = { ...c.presets[0] }, prev = null, cur = null, frame = 0, last = 0, seen = false;
  $(".fig", root).innerHTML = figureSvg({ width: FW, height: F.H, label: `${t.figTitle}. ${t.caption.replace(/<[^>]+>/g, "")}`, body: F.layers.map((_, i) => `<g data-l="${i}"></g>`) });
  const groups = $$("[data-l]", root), cache = [];
  const draw = () => { const bk = F.vis(c.presets[ref]); F.layers.forEach((f, i) => { const h = f(cur, st, bk); if (h !== cache[i]) { groups[i].innerHTML = h; cache[i] = h; } }); };
  const tick = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
    const want = F.vis(st); let moving = false;
    for (const k in want) {
      if (typeof want[k] !== "number") { cur[k] = want[k]; continue; }
      const d = want[k] - cur[k];
      if (still.matches || Math.abs(d) < 2e-3) cur[k] = want[k]; else { cur[k] += d * (1 - Math.exp(-dt / .13)); moving = true; }
    }
    draw(); frame = moving && seen ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  const panel = () => {
    const o = c.model(st), b = c.model(c.presets[ref]), now = c.outs(o), book = c.outs(b);
    c.controls.forEach((k) => {
      if (k.values) { const j = k.values.indexOf(st[k.key]); $$(`[data-k="${k.key}"]`, root).forEach((e) => { if (e.tagName === "SELECT") e.value = j; else e.checked = +e.value === j; }); }
      else { const e = $(`[data-k="${k.key}"]`, root); if (+e.value !== st[k.key]) e.value = st[k.key]; e.style.setProperty("--at", (st[k.key] - k.min) / (k.max - k.min) * 100 + "%"); const x = k.text(st[k.key]); $(`[data-o="${k.key}"]`, root).textContent = x; e.setAttribute("aria-valuetext", x); }
    });
    $("tbody", root).innerHTML = now.map((q, i) => {
      const p = prev?.outs[i], d = p && q.text !== p.text && q.v != null && p.v != null ? Math.sign(q.v - p.v) : 0;
      return `<tr><th scope="row">${t.outs[q.id]}</th><td>${q.text}${d ? `<span class="dir" aria-label="${d > 0 ? STR.ui.up : STR.ui.down}">${d > 0 ? "▲" : "▼"}</span>` : ""}</td><td>${book[i].text}</td></tr>`;
    }).join("");
    $(".read", root).textContent = c.read(st, o);
    $(".steps", root).innerHTML = t.steps(st, o).map((x) => `<li>${x}</li>`).join("");
    $$(".presets button", root).forEach((e, i) => e.setAttribute("aria-pressed", String(!!c.presets[i] && Object.keys(c.presets[i]).every((k) => c.presets[i][k] === st[k]))));
    if (c.chart) { const spec = c.chart(st, o), h = chartSvg(spec, t.chart); $(".plot", root).innerHTML = h.svg; root._chart = { ...h, c: spec }; }
    return { outs: now };
  };
  let origin = null, settle = 0;
  const set = (patch, key) => {
    if (!origin || origin.key !== key) origin = { key, st: { ...st }, outs: c.outs(c.model(st)) };
    clearTimeout(settle); settle = setTimeout(() => { origin = null; }, 1500);
    st = { ...st, ...patch };
    if (c.couple && key) { const extra = c.couple(st, key); if (extra) st = { ...st, ...extra }; }
    prev = origin;
    const r = panel(), k = c.controls.find((x) => x.key === key);
    if (key) {
      const up = [], dn = [], eq = [];
      r.outs.forEach((q, i) => { const p = origin.outs[i], n = t.outsPlain[q.id]; if (q.text === p.text) eq.push(n); else if (q.v == null || p.v == null) return; else (q.v > p.v ? up : dn).push(n); });
      const d = k && !k.values ? Math.sign(st[key] - origin.st[key]) : 0;
      if (up.length || dn.length) $(".cause", root).textContent = STR.cause(t.plain[key], d ? (d > 0 ? STR.ui.up : STR.ui.down) : "", up, dn, eq);
    } else $(".cause", root).textContent = STR.ui.idle;
    kick();
  };
  root.addEventListener("input", (e) => { const key = e.target.dataset?.k; if (!key) return; const k = c.controls.find((x) => x.key === key); set({ [key]: k.values ? k.values[+e.target.value] : +e.target.value }, key); });
  $$(".presets button", root).forEach((b, i) => b.addEventListener("click", () => { ref = i; origin = null; set(c.presets[i], ""); prev = null; panel(); draw(); }));
  $(".reset", root).addEventListener("click", () => { origin = null; set(c.presets[ref], ""); prev = null; panel(); });
  $$(".quiz", root).forEach((f) => {
    const q = t[f.dataset.kind], fb = $(".feedback", f);
    f.addEventListener("click", (e) => {
      const b = e.target.closest("button[data-i]");
      if (!b) { if (e.target.closest(".show")) { origin = null; set(c.tryState, ""); $(".lab", root).scrollIntoView({ behavior: still.matches ? "auto" : "smooth", block: "start" }); } return; }
      const o = q.o[+b.dataset.i];
      $$("button[data-i]", f).forEach((x) => { x.removeAttribute("data-r"); x.setAttribute("aria-pressed", String(x === b)); });
      b.dataset.r = o[2] ? "right" : "wrong";
      fb.innerHTML = `<b>${o[2] ? STR.ui.right : STR.ui.wrong}</b> ${o[1]}${f.dataset.kind === "predict" ? ` <button type="button" class="show">${STR.ui.show}</button>` : ""}`;
    });
  });
  const plot = $(".plot", root);
  if (plot) {
    const tip = $(".tip", root);
    plot.addEventListener("pointermove", (e) => {
      const h = root._chart, r = $("svg", plot).getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width * h.W;
      const x = Math.min(h.c.x[1], Math.max(h.c.x[0], h.c.x[0] + (px - h.L) / (h.W - h.L - h.R) * (h.c.x[1] - h.c.x[0])));
      const g = $(".cross", plot); g.removeAttribute("hidden"); $("path", g).setAttribute("d", `M${h.X(x).toFixed(1)} ${h.Tp}V${h.H - h.B}`);
      tip.textContent = h.c.tip(x) + h.c.series.map((s, i) => `${t.chart.series[i]} ${sig(s.f(x))}`).join(" · ");
    });
    plot.addEventListener("pointerleave", () => { $(".cross", plot)?.setAttribute("hidden", ""); tip.textContent = ""; });
  }
  cur = { ...F.vis(st) }; panel(); draw();
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }, { rootMargin: "120px 0px" }).observe(root);
  root._api = { get: () => ({ ...st }), set: (p) => { set(p, ""); }, jump: () => { cur = { ...F.vis(st) }; draw(); } };
}

const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => { const t = document.documentElement.dataset.theme; document.body.dataset.theme = t === "dark" || t === "light" ? t : dark.matches ? "dark" : "light"; };
dark.addEventListener("change", theme);
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
theme(); build();
const hot = self.claude?.hot;
hot?.snapshot?.(() => Object.fromEntries(CONF.map((c) => [c.id, $("#" + c.id)._api.get()])));
hot?.ready?.((d) => { for (const c of CONF) if (d?.[c.id]) { $("#" + c.id)._api.set(d[c.id]); $("#" + c.id)._api.jump(); } });
