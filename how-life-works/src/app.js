const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const SUP = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = (n) => String(n).split("").map((c) => SUP[c]).join("");
const mn = (s) => String(s).replace(/-/g, "−");
const fmt = (v, d = 2) => mn((Math.abs(v) < .5 * 10 ** (-d) ? 0 : v).toFixed(d));
const fmtSigned = (v, d = 1) => { const t = Math.abs(v) < .5 * 10 ** (-d); return t ? (0).toFixed(d) : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(d); };
const fmtN = (v) => { const a = Math.abs(v); return a >= 10000 ? String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u202f") : a >= 1000 ? String(Math.round(v)) : a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2); };
const grp = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, "\u202f");
const pct = (a, d = 1) => { const p = a * 100; return p > 99.95 ? "over 99.9%" : p < .05 ? "under 0.1%" : p.toFixed(d) + "%"; };
const ratioT = (r) => r >= 1e4 ? fmtN(r) : r >= 100 ? r.toFixed(0) : r >= 10 ? r.toFixed(1) : r >= 1 ? r.toFixed(2) : r.toFixed(3);

const Q = (id, v, text) => ({ id, v, text });
const CONF = [
  { id: "coupling", controls: [{ key: "donor", min: -20, max: -0.5, step: .1, text: (v) => fmt(v, 1) + " kcal/mol" }, { key: "acceptor", min: -5, max: 12, step: .1, text: (v) => fmtSigned(v, 1) + " kcal/mol" }],
    presets: [{ donor: -7.3, acceptor: 3.3 }, { donor: -14.8, acceptor: 7.3 }, { donor: -3.3, acceptor: 7.3 }], tryState: { donor: -3.3, acceptor: 7.3 }, model: coupling,
    outs: (o) => [Q("donor", o.donor, fmt(o.donor, 1)), Q("acceptor", o.acceptor, fmtSigned(o.acceptor, 1)), Q("net", o.net, fmtSigned(o.net, 1)), Q("runs", o.runs ? 1 : 0, o.runs ? STR.ui.yes : STR.ui.no), Q("spare", o.spare, fmt(o.spare, 1))],
    read: (s, o) => `net ${fmtSigned(o.net, 1)} kcal/mol` },
  { id: "spont", added: true, controls: [{ key: "dH", min: -16, max: 16, step: .5, text: (v) => fmtSigned(v, 1) + " kcal/mol" }, { key: "dS", min: -60, max: 60, step: 1, text: (v) => fmtSigned(v, 0) + " cal/mol·K" }, { key: "T", min: 200, max: 400, step: 1, text: (v) => fmt(v, 0) + " K" }],
    presets: [{ dH: -6, dS: 20, T: 310 }, { dH: 6, dS: -20, T: 310 }, { dH: 6, dS: 30, T: 310 }], tryState: { dH: 6, dS: 30, T: 400 }, model: freeEnergy,
    outs: (o) => [Q("dH", o.dH, fmtSigned(o.dH, 1)), Q("tds", o.tds, fmtSigned(o.tds, 2)), Q("dG", o.dG, fmtSigned(o.dG, 2)), Q("kind", o.dG < 0 ? 1 : 0, STR.ui[o.kind]), Q("flip", o.flip, o.flip === null ? STR.ui.never2 : fmt(o.flip, 0) + " K")],
    read: (s, o) => `ΔG ${fmtSigned(o.dG, 2)} kcal/mol` },
  { id: "barrier", added: true, controls: [{ key: "EA", min: 4, max: 40, step: .5, text: (v) => fmt(v, 1) + " kcal/mol" }, { key: "drop", min: 0, max: 30, step: .5, text: (v) => fmt(v, 1) + " kcal/mol" }, { key: "dG", min: -14, max: 6, step: .5, text: (v) => fmtSigned(v, 1) + " kcal/mol" }, { key: "T", min: 270, max: 340, step: 1, text: (v) => fmt(v, 0) + " K" }],
    presets: [{ EA: 20, drop: 0, dG: -7.3, T: 310 }, { EA: 20, drop: 8, dG: -7.3, T: 310 }], tryState: { EA: 20, drop: 16, dG: -7.3, T: 310 }, model: barrier,
    outs: (o) => [Q("EA", o.EA, fmt(o.EA, 1)), Q("EAcat", o.EAcat, fmt(o.EAcat, 1)), Q("speedUp", o.speedUp, o.speedUp < 1.01 ? "×1" : "×" + sciT(o.speedUp)), Q("dG", o.dGcat, fmtSigned(o.dGcat, 1)), Q("dir", o.spontaneous ? 1 : 0, o.spontaneous ? STR.ui.downhill : STR.ui.uphill)],
    read: (s, o) => `Eᴀ ${fmt(o.EAcat, 1)} kcal/mol` },
  { id: "ledger", controls: [{ key: "perNADH", min: 1, max: 3, step: .1, text: (v) => fmt(v, 1) + " ATP" }, { key: "perFADH2", min: 1, max: 2, step: .1, text: (v) => fmt(v, 1) + " ATP" }, { key: "oxygen", values: [true, false] }],
    presets: [{ perNADH: 2.5, perFADH2: 1.5, oxygen: true }, { perNADH: 2.5, perFADH2: 1.5, oxygen: false }], tryState: { perNADH: 2.5, perFADH2: 1.5, oxygen: false }, model: ledger,
    outs: (o) => [Q("gly", o.rows[0].total, fmt(o.rows[0].total, 1)), Q("pyr", o.rows[1].total, fmt(o.rows[1].total, 1)), Q("cac", o.rows[2].total, fmt(o.rows[2].total, 1)), Q("substrate", o.substrate, fmt(o.substrate, 1)), Q("oxidative", o.oxidative, fmt(o.oxidative, 1)), Q("total", o.total, fmt(o.total, 1)), Q("share", o.share, pct(o.share, 1))],
    read: (s, o) => `${fmt(o.total, 1)} ATP per glucose` },
  { id: "calvin", controls: [{ key: "co2", min: 1, max: 12, step: 1, text: (v) => fmt(v, 0) + " CO₂" }, { key: "perExport", min: 2, max: 12, step: 1, text: (v) => "1 in " + fmt(v, 0) }],
    presets: [{ co2: 3, perExport: 6 }, { co2: 6, perExport: 6 }], tryState: { co2: 6, perExport: 6 }, model: calvin,
    outs: (o) => [Q("triose", o.triose, fmt(o.triose, 0)), Q("exported", o.exported, fmt(o.exported, 2)), Q("recycled", o.recycled, fmt(o.recycled, 2)), Q("atp", o.atp, fmt(o.atp, 0)), Q("nadph", o.nadph, fmt(o.nadph, 0)), Q("atpPer", o.atpPerExport, fmt(o.atpPerExport, 1))],
    read: (s, o) => `${fmt(o.atp, 0)} ATP · ${fmt(o.nadph, 0)} NADPH` },
  { id: "rubisco", controls: [{ key: "specificity", min: 1, max: 200, step: 1, text: (v) => fmt(v, 0) + " : 1" }, { key: "ratio", min: 1, max: 600, step: 1, text: (v) => fmt(v, 0) + " : 1" }, { key: "rate", min: .5, max: 20, step: .5, text: (v) => fmt(v, 1) + " /s" }],
    presets: [{ specificity: 80, ratio: 1, rate: 3 }, { specificity: 80, ratio: 500, rate: 3 }, { specificity: 80, ratio: 53, rate: 3 }], tryState: { specificity: 80, ratio: 500, rate: 3 }, model: rubisco,
    outs: (o) => [Q("vcvo", o.vcOverVo, ratioT(o.vcOverVo)), Q("oxyShare", o.oxyShare, pct(o.oxyShare, 1)), Q("carb", o.perSecond.carboxyl, fmt(o.perSecond.carboxyl, 2)), Q("lost", o.lostShare, pct(o.lostShare, 1)), Q("net", o.netFixedPerSecond, fmt(o.netFixedPerSecond, 2))],
    read: (s, o) => `${ratioT(o.vcOverVo)} CO₂ per O₂`,
    chart: (s, o) => ({ x: [1, 600], y: [0, 100], xt: [1, 150, 300, 450, 600], yt: [0, 25, 50, 75, 100], xf: (v) => String(Math.round(v)), yf: (v) => v + "%", series: [{ f: (x) => rubisco({ specificity: s.specificity, ratio: Math.max(1, x), rate: s.rate }).lostShare * 100, cls: "s-exact" }, { f: () => 25, cls: "s-ignore" }], dots: [{ x: s.ratio, y: o.lostShare * 100, cls: "now" }], tip: (x) => `${Math.round(x)} O₂ per CO₂: ` }) },
  { id: "budget", controls: [{ key: "invisible", min: 0, max: 90, step: 1, text: (v) => fmt(v, 0) + "%" }, { key: "reflected", min: 0, max: 30, step: 1, text: (v) => fmt(v, 0) + "%" }, { key: "heat", min: 0, max: 30, step: 1, text: (v) => fmt(v, 0) + "%" }, { key: "synthesis", min: 0, max: 40, step: 1, text: (v) => fmt(v, 0) + "%" }],
    presets: [{ invisible: 60, reflected: 8, heat: 8, synthesis: 20 }, { invisible: 60, reflected: 8, heat: 8, synthesis: 22.5 }], tryState: { invisible: 60, reflected: 8, heat: 20, synthesis: 20 }, model: budget,
    outs: (o) => [Q("visible", o.visible, fmt(o.visible, 0) + "%"), Q("absorbed", o.absorbed, fmt(o.absorbed, 0) + "%"), Q("captured", o.captured, fmt(o.captured, 0) + "%"), Q("yield", o.yield, fmt(o.yield, 1) + "%")],
    read: (s, o) => `${fmt(o.yield, 1)}% into sugar` },
  { id: "recapture", controls: [{ key: "M", min: 10, max: 300, step: 5, text: (v) => fmt(v, 0) }, { key: "C", min: 10, max: 300, step: 5, text: (v) => fmt(v, 0) }, { key: "R", min: 1, max: 120, step: 1, text: (v) => fmt(v, 0) }, { key: "area", min: 1, max: 40, step: 1, text: (v) => fmt(v, 0) + " ha" }],
    presets: [{ M: 100, C: 120, R: 30, area: 10 }, { M: 100, C: 120, R: 60, area: 10 }], tryState: { M: 100, C: 120, R: 60, area: 10 }, model: recapture,
    outs: (o) => [Q("ratio", o.C / Math.max(1, o.R), ratioT(o.C / Math.max(1, o.R))), Q("markedShare", o.markedShare, pct(o.markedShare, 1)), Q("N", o.N, o.N === null ? "–" : grp(o.N)), Q("density", o.density, o.density === null ? "–" : fmt(o.density, 1) + "/ha")],
    read: (s, o) => (o.N === null ? STR.ui.noRecap : `N ≈ ${grp(o.N)}`) },
  { id: "growth", controls: [{ key: "mode", values: ["exponential", "logistic"] }, { key: "N1", min: 10, max: 400, step: 10, text: (v) => fmt(v, 0) }, { key: "r", min: 0, max: 1.9, step: .01, text: (v) => fmt(v, 2) + " /yr" }, { key: "t", min: 0, max: 40, step: 1, text: (v) => fmt(v, 0) + " yr" }, { key: "K", min: 200, max: 5000, step: 100, text: (v) => grp(v) }],
    presets: [{ mode: "exponential", N1: 80, r: .25, t: 10, K: 2000 }, { mode: "exponential", N1: 80, r: .25, t: 15, K: 2000 }, { mode: "logistic", N1: 80, r: .25, t: 40, K: 2000 }, { mode: "exponential", N1: 80, r: .82, t: 10, K: 2000 }], tryState: { mode: "logistic", N1: 80, r: .25, t: 40, K: 2000 }, model: growth,
    outs: (o) => [Q("N", o.N, grp(o.N)), Q("added", o.added, fmt(o.added, 1)), Q("perCapita", o.perCapita, fmt(o.perCapita, 3)), Q("room", o.room, o.mode === "logistic" ? pct(o.room, 1) : "100.0%"), Q("doubling", o.doubling, o.doubling === null ? "–" : fmt(o.doubling, 1) + " yr")],
    read: (s, o) => `N = ${grp(o.N)} after ${fmt(s.t, 0)} yr`,
    chart: (s, o) => ({ x: [0, Math.max(10, s.t)], y: [0, Math.max(s.K * 1.1, Math.min(6000, o.series[Math.min(o.series.length - 1, Math.round(s.t))] * 1.2) || 200)], xt: [0, .25, .5, .75, 1].map((f) => Math.round(f * Math.max(10, s.t))), yt: [0, .25, .5, .75, 1].map((f) => Math.round(f * Math.max(s.K * 1.1, Math.min(6000, o.series[Math.min(o.series.length - 1, Math.round(s.t))] * 1.2) || 200))), xf: (v) => String(Math.round(v)), yf: (v) => grp(v), series: [{ f: (x) => growth({ ...s, t: x }).N, cls: "s-exact" }, { f: () => s.K, cls: "s-ignore" }], dots: [{ x: s.t, y: o.N, cls: "now" }], tip: (x) => `year ${fmt(x, 0)}: N ≈ ` }) },
  { id: "lifetable", controls: [{ key: "cohort", min: 50, max: 600, step: 10, text: (v) => fmt(v, 0) + " eggs" }, { key: "s0", min: .05, max: 1, step: .01, text: (v) => pct(v, 0) }, { key: "s1", min: .05, max: 1, step: .01, text: (v) => pct(v, 0) }, { key: "s2", min: .05, max: 1, step: .01, text: (v) => pct(v, 0) }, { key: "d2", min: 2, max: 40, step: 1, text: (v) => fmt(v, 0) + " d" }],
    presets: [{ cohort: 250, s0: .68, s1: .93, s2: .45, d2: 15 }, { cohort: 250, s0: .68, s1: .93, s2: .9, d2: 15 }], tryState: { cohort: 250, s0: .68, s1: .93, s2: .9, d2: 15 },
    fix: (s) => ({ cohort: s.cohort, survive: [s.s0, s.s1, s.s2], days: [5, 18, s.d2, 5] }), model: lifeTable,
    outs: (o) => [Q("larvae", o.alive[1], fmt(o.alive[1], 0)), Q("pupae", o.alive[2], fmt(o.alive[2], 0)), Q("adults", o.adults, fmt(o.adults, 0)), Q("overall", o.overall, pct(o.overall, 1)), Q("eggDay", o.rows[0].perDay, fmt(o.rows[0].perDay, 1)), Q("pupaDay", o.rows[2].perDay, fmt(o.rows[2].perDay, 1)), Q("perFemale", o.perFemale, fmt(o.perFemale, 1))],
    read: (s, o) => `${fmt(o.adults, 0)} adults from ${fmt(o.cohort, 0)} eggs` },
];
const sciT = (v) => { if (v < 1e4) return fmtN(v); const e = Math.floor(lg(v)); return (v / 10 ** e).toFixed(1) + " × 10" + sup(e); };

function chartSvg(c, T) {
  const W = 440, H = 210, L = 52, R = 14, B = 40, Tp = 12;
  const X = (x) => L + (x - c.x[0]) / ((c.x[1] - c.x[0]) || 1) * (W - L - R), Y = (y) => H - B - (y - c.y[0]) / ((c.y[1] - c.y[0]) || 1) * (H - B - Tp);
  const yf = c.yf || String, o = [];
  c.yt.forEach((y) => o.push(`<path class="grid${c.zero && y === 0 ? " zero" : ""}" d="M${L} ${Y(y).toFixed(1)}H${W - R}"/><text x="${L - 7}" y="${(Y(y) + 4).toFixed(1)}" text-anchor="end">${yf(y)}</text>`));
  c.xt.forEach((x) => o.push(`<text x="${X(x).toFixed(1)}" y="${H - B + 17}" text-anchor="middle">${c.xf(x)}</text>`));
  o.push(`<text class="axis" x="${((L + W - R) / 2).toFixed(1)}" y="${H - 5}" text-anchor="middle">${T.x}</text><text class="axis" transform="translate(13 ${((H - B + Tp) / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${T.y}</text>`);
  for (const s of c.series) { const a = s.from ?? c.x[0], b = s.to ?? c.x[1]; o.push(`<path class="series ${s.cls}" d="${Array.from({ length: 121 }, (_, i) => { const x = a + (b - a) * i / 120; return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(Math.min(c.y[1], Math.max(c.y[0], s.f(x)))).toFixed(1)}`; }).join("")}"/>`); }
  const dy = (y) => Math.min(c.y[1], Math.max(c.y[0], y));
  c.dots.forEach((d) => o.push(`<circle class="dot ${d.cls}" cx="${X(d.x).toFixed(1)}" cy="${Y(dy(d.y)).toFixed(1)}" r="5"/>`));
  o.push(`<g class="cross" hidden><path/></g>`);
  return { svg: `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.y} against ${T.x.replace(/<[^>]+>/g, "")}. ${T.note}">${o.join("")}</svg>`, X, Y, L, R, W, H, B, Tp };
}

const still = matchMedia("(prefers-reduced-motion: reduce)");
function build() {
  const U = STR.ui; document.title = U.doc; document.documentElement.lang = LANG;
  const choices = (q, kind) => `<fieldset class="quiz" data-kind="${kind}"><legend>${q.q}</legend>${q.o.map((o, i) => `<button type="button" data-i="${i}">${o[0]}</button>`).join("")}<p class="feedback" role="status"></p></fieldset>`;
  $("#app").innerHTML = `<header class="top"><p class="kicker">${U.kicker}</p><h1>${U.doc}</h1><p class="lead">${U.lead}</p><p class="need">${U.need}</p><p class="notice">${U.notMedical}</p>
    <nav aria-label="${U.contents}"><ol>${CONF.map((c) => `<li><a href="#${c.id}">${STR.problems[c.id].title}</a></li>`).join("")}</ol></nav></header>`
    + CONF.map((c, i) => {
      const t = STR.problems[c.id];
      return `<section class="problem" id="${c.id}" aria-labelledby="${c.id}-h">${t.part ? `<p class="part">${t.part}</p>` : ""}<div class="text"><p class="kicker">${U.problem} ${i + 1} · ${t.ref}${c.added ? ` · ${U.added}` : ""}</p><h2 id="${c.id}-h">${t.title}</h2>${t.story}<h3>${U.predict}</h3>${choices(t.predict, "predict")}</div>
      <div class="lab"><div class="stage"><div class="plate iso-plate"><div class="cap"><span>${t.figTitle}</span><output class="read" aria-live="off"></output></div><div class="fig"></div></div>
        <ul class="keys">${t.keys.map(([m, l]) => `<li data-mark="${m}">${l}</li>`).join("")}<li data-mark="dashed">${t.ghost || U.ghost.replace("{ref}", c.added ? U.refStart : U.refBook)}</li></ul><p class="figcap">${t.caption}</p></div>
        <div class="panel"><h3>${U.interact}</h3><div class="presets" role="group" aria-label="${U.book}">${t.presets.map((p, k) => `<button type="button" data-p="${k}">${p}</button>`).join("")}</div>
        <div class="controls">${c.controls.map((k) => k.values ? `<fieldset class="ctl seg"><legend class="name">${t.labels[k.key]}</legend>${t.opts[k.key].map((o, j) => `<label><input type="radio" name="${c.id}-${k.key}" data-k="${k.key}" value="${j}"><span>${o}</span></label>`).join("")}</fieldset>`
          : `<label class="ctl"><span class="name">${t.labels[k.key]}</span><output data-o="${k.key}"></output><input type="range" data-k="${k.key}" min="${k.min}" max="${k.max}" step="${k.step}"></label>`).join("")}</div>
        <button type="button" class="reset">${c.added ? U.resetAdded : U.reset}</button>
        <p class="cause" aria-live="polite">${U.idle}</p>
        <table><thead><tr><th scope="col">${U.quantity}</th><th scope="col">${U.now}</th><th scope="col">${c.added ? U.start : U.book}</th></tr></thead><tbody></tbody></table></div></div>
      <div class="after"><div class="text"><h3>${U.theory}</h3>${t.theory}</div><div class="side"><h3>${U.steps}</h3><p class="small">${U.stepsNote}</p><ol class="steps"></ol>${t.chart ? `<figure class="chart"><div class="plot"></div><p class="tip" aria-hidden="true"></p><figcaption>${t.chart.note}</figcaption></figure>` : ""}</div></div>
      ${t.errata ? `<p class="errata">${t.errata}</p>` : ""}
      <div class="text"><h3>${U.check}</h3>${choices(t.check, "check")}<p class="limits"><b>${U.limits}.</b> ${t.limits}</p>${t.bridge ? `<p class="bridge">${t.bridge}${CONF[i + 1] ? ` <a href="#${CONF[i + 1].id}">${U.next}: ${STR.problems[CONF[i + 1].id].title}</a>` : ""}</p>` : ""}</div></section>`;
    }).join("")
    + `<section class="text end"><h2>${STR.recap.title}</h2><ul>${STR.recap.items.map((x) => `<li>${x}</li>`).join("")}</ul><p>${STR.recap.next}</p>
      <h2>${STR.notes.title}</h2><p>${STR.notes.intro}</p><ul>${STR.notes.items.map((x) => `<li>${x}</li>`).join("")}</ul>
      <h2>${STR.left.title}</h2><p>${STR.left.intro}</p><ol>${STR.left.items.map((x) => `<li>${x}</li>`).join("")}</ol>
      <p class="limits">${STR.notes.use}</p></section>`;
  CONF.forEach(mount);
}

function mount(c) {
  const root = $("#" + c.id), t = STR.problems[c.id], F = FIGS[c.id](), fix = c.fix || ((s) => s);
  let ref = 0, st = { ...c.presets[0] }, prev = null, cur = null, frame = 0, last = 0, seen = false;
  $(".fig", root).innerHTML = figureSvg({ width: FW, height: F.H, label: `${t.figTitle}. ${t.caption}`, body: F.layers.map((_, i) => `<g data-l="${i}"></g>`).join("") });
  const groups = $$("[data-l]", root), cache = [];
  const draw = () => { const s = fix(st), bk = F.vis(fix(c.presets[ref])); F.layers.forEach((f, i) => { const h = f(cur, s, bk); if (h !== cache[i]) { groups[i].innerHTML = h; cache[i] = h; } }); };
  const tick = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
    const want = F.vis(fix(st)); let moving = false;
    for (const k in want) {
      if (typeof want[k] !== "number") { cur[k] = want[k]; continue; }
      const d = want[k] - cur[k];
      if (still.matches || Math.abs(d) < 2e-3) cur[k] = want[k]; else { cur[k] += d * (1 - Math.exp(-dt / .13)); moving = true; }
    }
    draw(); frame = moving && seen ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  const panel = () => {
    const s = fix(st), o = c.model(s), b = c.model(fix(c.presets[ref])), now = c.outs(o), book = c.outs(b);
    c.controls.forEach((k) => {
      if (k.values) { const j = k.values.indexOf(st[k.key]); $$(`[data-k="${k.key}"]`, root).forEach((e) => { e.checked = +e.value === j; }); }
      else { const e = $(`[data-k="${k.key}"]`, root); if (+e.value !== st[k.key]) e.value = st[k.key]; e.style.setProperty("--at", (st[k.key] - k.min) / (k.max - k.min) * 100 + "%"); const x = k.text(st[k.key]); $(`[data-o="${k.key}"]`, root).innerHTML = x; e.setAttribute("aria-valuetext", String(x).replace(/<[^>]+>/g, "")); }
    });
    $("tbody", root).innerHTML = now.map((q, i) => { const p = prev?.outs[i], d = p && q.text !== p.text && q.v !== null && p.v !== null ? Math.sign(q.v - p.v) : 0; return `<tr><th scope="row">${t.outs[q.id]}</th><td>${q.text}${d ? `<span class="dir" aria-label="${d > 0 ? STR.ui.up : STR.ui.down}">${d > 0 ? "▲" : "▼"}</span>` : ""}</td><td>${book[i].text}</td></tr>`; }).join("");
    $(".read", root).textContent = c.read(s, o);
    $(".steps", root).innerHTML = t.steps(s, o).map((x) => `<li>${x}</li>`).join("");
    const note = t.note?.(o, s); if (note) $(".cause", root).innerHTML = note;
    $$(".presets button", root).forEach((e, i) => e.setAttribute("aria-pressed", String(c.presets[i] && Object.keys(c.presets[i]).every((k) => c.presets[i][k] === st[k]))));
    if (c.chart) { const cc = c.chart(s, o), h = chartSvg(cc, t.chart); $(".plot", root).innerHTML = h.svg; root._chart = { ...h, c: cc }; }
    return { outs: now, note: !!note };
  };
  let origin = null, settle = 0;
  const set = (patch, key) => {
    if (!origin || origin.key !== key) origin = { key, st: { ...st }, outs: c.outs(c.model(fix(st))) };
    clearTimeout(settle); settle = setTimeout(() => { origin = null; }, 1500);
    st = { ...st, ...patch }; prev = origin;
    const r = panel(), k = c.controls.find((x) => x.key === key);
    if (!r.note && key) {
      const up = [], dn = [], eq = [];
      r.outs.forEach((q, i) => { const p = origin.outs[i], n = t.outsPlain[q.id]; if (!n) return; if (q.text === p.text) eq.push(n); else if (q.v === null || p.v === null) return; else (q.v > p.v ? up : dn).push(n); });
      const d = k && !k.values ? Math.sign(st[key] - origin.st[key]) : 0;
      if (up.length || dn.length) $(".cause", root).textContent = STR.cause(t.plain[key], d ? (d > 0 ? STR.ui.up : STR.ui.down) : "", up, dn, eq);
    } else if (!r.note) $(".cause", root).textContent = STR.ui.idle;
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
      const h = root._chart, sv = $("svg", plot); if (!h || !sv) return;
      const r = sv.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * h.W;
      const x = Math.min(h.c.x[1], Math.max(h.c.x[0], h.c.x[0] + (px - h.L) / (h.W - h.L - h.R) * (h.c.x[1] - h.c.x[0])));
      const g = $(".cross", plot); g.removeAttribute("hidden"); $("path", g).setAttribute("d", `M${h.X(x).toFixed(1)} ${h.Tp}V${h.H - h.B}`);
      tip.textContent = h.c.tip(x) + fmtN(h.c.series[0].f(x));
    });
    plot.addEventListener("pointerleave", () => { $(".cross", plot)?.setAttribute("hidden", ""); tip.textContent = ""; });
  }
  cur = { ...F.vis(fix(st)) }; panel(); draw();
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }, { rootMargin: "120px 0px" }).observe(root);
  root._api = { get: () => ({ ...st }), set: (p) => { set(p, ""); }, jump: () => { cur = { ...F.vis(fix(st)) }; draw(); } };
}
const dark = matchMedia("(prefers-color-scheme: dark)");
const theme = () => { const t = document.documentElement.dataset.theme; document.body.dataset.theme = t === "dark" || t === "light" ? t : dark.matches ? "dark" : "light"; };
dark.addEventListener("change", theme);
new MutationObserver(theme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
theme(); build();
const hot = self.claude?.hot;
hot?.snapshot?.(() => Object.fromEntries(CONF.map((c) => [c.id, $("#" + c.id)._api.get()])));
hot?.ready?.((d) => { for (const c of CONF) if (d?.[c.id]) { $("#" + c.id)._api.set(d[c.id]); $("#" + c.id)._api.jump(); } });
