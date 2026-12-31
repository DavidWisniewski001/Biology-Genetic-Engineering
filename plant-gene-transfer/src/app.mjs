import * as M from "./model.mjs";
import * as F from "./figures.mjs";
import { STR, n, sig, sci } from "./strings.mjs";
import { WORK } from "./work.mjs";
const T = STR.en, U = T.ui, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const lg = (v, lo, hi) => clamp((Math.log10(Math.max(v, lo)) - Math.log10(lo)) / (Math.log10(hi) - Math.log10(lo)), 0, 1);
const ease = (o, k, to, dt, sec = 0.22) => { o[k] = calm.matches ? to : o[k] + (to - o[k]) * (1 - Math.exp(-dt / sec)); if (Math.abs(to - o[k]) < 1e-4 * Math.max(1, Math.abs(to))) o[k] = to; return o[k] !== to; };

// ---------------------------------------------------------------- the eight problems
export const DEF = [
  { start: { disks: 80, shootPct: 40, rootPct: 75, silentPct: 40, marker: "kanamycin" }, model: M.leafDisk },
  { start: { goldMgPerMl: 40, aliquotUl: 50, ethanolUl: 85, perShotUl: 5, shots: 10, target: "tritordeumInflor", psi: 1100 }, model: M.bombard },
  { start: { cells: 2000000, volts: 110, plating: 5, absEff5: 5, method: "ep" }, model: (s) => M.protoplast({ ...s, absEff: s.absEff5 * 1e-5 }) },
  { start: { extractUl: 5, proteinUgPerUl: 2, activity: 10, minutes: 30 }, model: M.gusWell },
  { start: { acetylPct: 10, proteinUg: 10, spotUl: 10, hours: 1, countPct: 100 }, model: M.catAssay },
  { start: { loadUg: 8, oneCpg: 17.3, plasmidBp: 3714, bandPg: 1.78 }, model: M.southern },
  { start: { seeds: 200, loci: 1, which: "t2" }, model: M.segregate },
  { start: { stockUgPerMl: 1, aUl: 6.3, aMl: 8.4, uCi: 15, perSampleUl: 20 }, model: (s) => {
      const c = M.nptCurve({ stockUgPerMl: s.stockUgPerMl, aUl: s.aUl, aMl: s.aMl, wellUl: 200 });
      const d = M.nptDose({ uCi: s.uCi, perSampleUl: s.perSampleUl, bufferMl: M.NPT.bufferMl });
      return { curve: c, pgA: c[0].pg, pgB: c[1].pg, pgC: c[2].pg, pgD: c[3].pg, inRange: c.filter((x) => x.inRange).length, ...d };
    } },
];
const state = DEF.map((d) => ({ ...d.start }));
const base = DEF.map((d) => d.model({ ...d.start }));

// what each table row shows: [sort key for the arrow, text]
const OUTS = [
  (r) => ({ dishes: [r.dishes, n(r.dishes)], shoots: [r.shoots, n(r.shoots, 1)], rooted: [r.rooted, n(r.rooted, 1)], bleached: [r.bleached, n(r.bleached, 1)], expressors: [r.expressors, n(r.expressors, 1) + (r.enough ? " &check;" : " &mdash; need " + n(M.DISK.wantExpressors))] }),
  (r) => ({ perShotUg: [r.perShotUg, n(r.perShotUg, 1) + " &micro;g"], dnaPerShotUg: [r.dnaPerShotUg, n(r.dnaPerShotUg, 3) + " &micro;g"], shotsInTube: [r.shotsInTube, n(r.shotsInTube) + (r.enoughGold ? "" : " &mdash; too few")], explantsHi: [r.explantsHi, n(r.explantsHi)], plantsHi: [r.plantsHi, n(r.plantsHi, 1)] }),
  (r) => ({ field: [r.field, n(r.field) + " V/cm"], dividing: [r.dividing, sci(r.dividing)], transformants: [r.transformants, n(r.transformants, 1)], relEff: [r.relEff, sci(r.relEff) + (r.inBookRel ? " &check;" : "")], g418: [r.g418, n(r.g418, 1) + " mg/L"] }),
  (r) => ({ proteinUg: [r.proteinUg, n(r.proteinUg, 1) + " &micro;g" + (r.crowded ? " &mdash; may inhibit" : "")], ratePmolMin: [r.ratePmolMin, n(r.ratePmolMin, 1) + " pmol/min"], madePmol: [r.madePmol, r.madePmol >= 1000 ? n(r.madePmol / 1000, 2) + " nmol" : n(r.madePmol, 1) + " pmol"], pctCeil: [r.pctCeil, n(Math.min(r.pctCeil, 9999), 1) + "%" + (r.zone === "over" ? " &mdash; off scale" : r.zone === "under" ? " &mdash; below the floor" : "")], tToCeil: [r.tToCeil, Number.isFinite(r.tToCeil) ? n(r.tToCeil, 1) + " min" : "never"] }),
  (r) => ({ N: [r.N, sci(r.N)], R: [r.R, sci(r.R)], acetylNmol: [r.acetylNmol, n(r.acetylNmol, 3) + " nmol"], pmolPerUgH: [r.pmolPerUgH, n(r.pmolPerUgH, 1) + " pmol/&micro;g/h"], muPerUg: [r.muPerUg, n(r.muPerUg, 2) + " mU/&micro;g"] }),
  (r) => ({ genomes: [r.genomes, sci(r.genomes)], pgPerCopy: [r.pgPerCopy, n(r.pgPerCopy, 2) + " pg"], enzymeU: [r.enzymeU, n(r.enzymeU) + " U"], copies: [r.copies, n(r.copies, 1) + " copies" + (r.inLadder ? "" : " &mdash; off the ladder")] }),
  (r) => ({ dead: [r.dead, n(r.dead, 1)], kanR: [r.kanR, n(r.kanR, 1) + " (" + n(r.kanRPct, 1) + "%)"], kanS: [r.kanS, n(r.kanS, 1) + " (" + n(r.kanSPct, 1) + "%)"], ratio: [r.ratio, Number.isFinite(r.ratio) ? n(r.ratio, 2) + " : 1" : "all resistant"], mutant: [r.mutant, n(r.mutant, 1)] }),
  (r) => ({ pgA: [r.pgA, n(r.pgA, 1) + " pg"], pgB: [r.pgB, n(r.pgB, 1) + " pg"], pgD: [r.pgD, n(r.pgD, 1) + " pg"], inRange: [r.inRange, n(r.inRange) + " of 4"], dose: [r.dose, n(r.dose, 3) + " &micro;Ci"] }),
];

// ---------------------------------------------------------------- figure state
const FIGSTATE = [
  (s, r) => ({ dishes: Math.min(12, r.dishes), selected: Math.min(12, r.dishes), litDisks: Math.round((8 * s.shootPct) / 100),
    plantlets: r.shoots > 0 ? Math.round((9 * r.rooted) / r.shoots) : 0,
    bars: [1, r.shoots / s.disks, r.rooted / s.disks, r.expressors / s.disks].map((v) => clamp(v, 0, 1)) }),
  (s, r) => ({ psiClass: s.psi >= 1350 ? "c-hot" : s.psi >= 900 ? "c-gold" : "c-cool", psiFrac: (M.GUN.disks.indexOf(+s.psi) + 0.5) / 5,
    explants: clamp(Math.round(r.explants[1]), 1, 14),
    bars: [r.perShotUg / 250, r.dnaPerShotUg / 0.6, r.shotsInTube / 25, r.plantsHi / 12].map((v) => clamp(v, 0, 1)) }),
  (s, r) => ({ voltFrac: clamp(s.volts / 200, 0, 1), zone: [225 / 500, 275 / 500], hot: [0.735, 0.765],
    platingFrac: clamp(s.plating / 100, 0, 1),
    bars: [r.field / 500, s.plating / 100, clamp(r.transformants / 400, 0, 1), r.g418 / 50].map((v) => clamp(v, 0, 1)) }),
  (s, r) => ({ substrate: 0.5, buffer: clamp(r.bufferUl / 200, 0, 1), extract: clamp(s.extractUl / 200, 0, 1),
    made: lg(r.madePmol, 1, 1e6), floorFrac: lg(40, 1, 1e6), ceilFrac: lg(40000, 1, 1e6),
    meter: clamp(r.flu / 2500, 0, 1), floorMeter: 0.045, clock: clamp(s.minutes / 180, 0, 1),
    bars: [r.proteinUg / 50, clamp(r.ratePmolMin / 1000, 0, 1), lg(r.madePmol, 1, 1e6), clamp(r.pctCeil / 100, 0, 1)] }),
  (s, r) => ({ spots: [1 - s.acetylPct / 100, (s.acetylPct / 100) * 0.6, (s.acetylPct / 100) * 0.3, (s.acetylPct / 100) * 0.1], front: 0.82,
    doseFrac: lg(r.bqAdded, 1, 1e5),
    bars: [lg(r.N, 1, 1e6), lg(r.R, 1, 1e12), clamp(r.pmolPerUgH / 400, 0, 1), clamp(r.muPerUg / 7, 0, 1)] }),
  (s, r) => ({ bands: [[[0.14, 5], [0.42, 15], [0.68, 2]], [[0.2, 9], [0.52, 3], [0.84, 1]], [[0.3, 12], [0.6, 4]]],
    ladder: M.SOUTH.ladder.map((c) => clamp((c * r.pgPerCopy) / (10 * 1.78), 0, 1)),
    loadFrac: clamp(s.loadUg / 20, 0, 1), okFrom: 2 / 20, okTo: 10 / 20,
    bars: [clamp(r.genomes / 2e6, 0, 1), clamp(r.pgPerCopy / 4, 0, 1), clamp(r.copies / 15, 0, 1), clamp(r.enzymeU / 120, 0, 1)] }),
  (s, r) => ({ inHopper: Math.round(clamp(s.seeds / 5, 0, 60)), gate1: 1 - r.deadPct / 100, gate2: clamp(r.kanRPct / 100, 0, 1),
    bins: [r.dead / s.seeds, r.kanS / s.seeds, r.kanR / s.seeds].map((v) => clamp(v, 0, 1)),
    plateKan: clamp(r.kanRPct / 100, 0, 1), plateMut: 1 - clamp(r.mutant / s.seeds, 0, 1),
    bars: [r.dead / s.seeds, r.kanS / s.seeds, r.kanR / s.seeds, r.mutant / s.seeds].map((v) => clamp(v, 0, 1)) }),
  (s, r) => ({ levels: r.curve.map((x) => clamp(0.22 + (0.6 * x.pg) / 150, 0, 1)), wells: r.curve.map((x) => clamp(x.pg / 150, 0, 1)),
    inRange: r.curve.map((x) => x.inRange), dose: lg(r.dose, 0.01, 100),
    doseMarks: [{ at: lg(0.045, 0.01, 100), cls: "c-bookmark" }, { at: lg(0.18, 0.01, 100), cls: "c-mark" }, { at: lg(45, 0.01, 100), cls: "c-hot" }],
    bars: [r.pgA / 160, r.pgB / 160, r.pgD / 160, clamp(r.dose / 0.2, 0, 1)] }),
];
// the parts of the figure state that move smoothly
const MOTION = [
  { punch: 0, turn: 0 }, { burst: 0, fly: 0, turn: 0.2 }, { fire: 0 }, {}, {}, {}, { flow: 0 }, { carriage: 0, dip: 0, drop: 0 },
];
const anim = MOTION.map((m) => ({ ...m, run: false, t: 0, held: false }));
const REST = MOTION.map((m) => ({ ...m }));
// where each figure sits when it has run: used in place of motion when the reader asks for less of it
const POSE = [{ punch: 1, turn: 0.5 }, { burst: 1, fly: 0.96, turn: 0.2 }, { fire: 1 }, {}, {}, {}, { flow: 1 }, { carriage: 1, dip: 0.9, drop: 0.7 }];
const STEP = [
  (v, dt) => { if (!v.run) return false; v.t += dt; v.punch = clamp(Math.sin(clamp(v.t, 0, 1.2) * 2.6), 0, 1); v.turn += dt * 0.25; if (v.t > 1.3) { v.run = false; v.t = 0; v.punch = 0; } return true; },
  (v, dt) => { if (!v.run) { v.burst = 0; v.fly = 0; return false; } v.t += dt; v.burst = clamp((v.t - 0.3) * 6, 0, 1); v.fly = clamp((v.t - 0.5) * 0.85, 0, 1); if (v.t > 2.6) { v.run = false; v.t = 0; v.burst = 0; v.fly = 0; } return true; },
  (v, dt) => { if (!v.run) { v.fire = 0; return false; } v.t += dt; v.fire = v.t < 1 ? clamp(v.t * 4, 0, 1) : clamp(1 - (v.t - 1) * 2, 0, 1); if (v.t > 1.6) { v.run = false; v.t = 0; v.fire = 0; } return true; },
  () => false, () => false, () => false,
  (v, dt) => { if (!v.run) { v.flow = 0; return false; } v.t += dt; v.flow = v.t < 1.4 ? 1 : 0; if (v.t > 1.8) { v.run = false; v.t = 0; v.flow = 0; } return true; },
  (v, dt) => { if (!v.run) { v.carriage = 0; v.dip = 0; v.drop = 0; return false; } v.t += dt; const k = clamp(v.t / 2.4, 0, 1), seg = k * 3; v.carriage = clamp(seg, 0, 3) / 3; const f = seg % 1; v.dip = Math.sin(Math.PI * clamp(f, 0, 1)); v.drop = v.dip > 0.7 ? (v.dip - 0.7) / 0.3 : 0; if (v.t > 2.7) { v.run = false; v.t = 0; v.carriage = 0; v.dip = 0; v.drop = 0; } return true; },
];

// ---------------------------------------------------------------- plots
function plot(el, { x, y, xl, yl, series = [], bands = [], marks = [], dots = [], logY = false }) {
  const w = Math.max(280, el.clientWidth), h = 206, m = { l: 52, r: 14, t: 24, b: 38 };
  const ty = (v) => (logY ? Math.log10(Math.max(v, y[0])) : v), Y0 = ty(y[0]), Y1 = ty(y[1]);
  const X = (v) => m.l + ((v - x[0]) / (x[1] - x[0])) * (w - m.l - m.r);
  const Y = (v) => h - m.b - ((clamp(ty(v), Y0, Y1) - Y0) / (Y1 - Y0)) * (h - m.t - m.b);
  const o = [`<text class="ax" x="4" y="14">${yl}</text><text class="ax" x="${w - m.r}" y="${h - 5}" text-anchor="end">${xl}</text>`];
  for (const b of bands) o.push(`<rect class="${b.c}" x="${m.l}" width="${w - m.l - m.r}" y="${Y(b.to).toFixed(1)}" height="${Math.max(0, Y(b.from) - Y(b.to)).toFixed(1)}"/>`);
  for (const t of x[2]) o.push(`<text class="tk" x="${X(t).toFixed(1)}" y="${h - m.b + 16}" text-anchor="middle">${t}</text>`);
  for (const t of y[2]) o.push(`<path class="gr" d="M${m.l} ${Y(t).toFixed(1)}H${w - m.r}"/><text class="tk" x="${m.l - 7}" y="${(Y(t) + 4).toFixed(1)}" text-anchor="end">${axTick(t)}</text>`);
  for (const k of marks) o.push(`<path class="mk" d="M${m.l} ${Y(k.y).toFixed(1)}H${w - m.r}"/><text class="mt" x="${k.left ? m.l + 6 : w - m.r}" y="${(Y(k.y) - 5).toFixed(1)}"${k.left ? "" : ' text-anchor="end"'}>${k.t}</text>`);
  for (const s of series) o.push(`<path class="ln ${s.c || ""}" d="M${s.p.map(([a, b]) => X(a).toFixed(1) + " " + Y(b).toFixed(1)).join("L")}"/>`);
  for (const d of dots) o.push(`<circle class="dt ${d.c || ""}" cx="${X(d.x).toFixed(1)}" cy="${Y(d.y).toFixed(1)}" r="5"/>` + (d.t ? `<text class="lb" x="${clamp(X(d.x) + (d.dx ?? 9), m.l, w - m.r).toFixed(1)}" y="${(Y(d.y) + (d.dy ?? -9)).toFixed(1)}" text-anchor="${d.a || "start"}">${d.t}</text>` : ""));
  el.setAttribute("viewBox", `0 0 ${w} ${h}`); el.setAttribute("height", h); el.innerHTML = o.join("");
}
const SUP = "\u2070\u00b9\u00b2\u00b3\u2074\u2075\u2076\u2077\u2078\u2079";
const axTick = (t) => {
  if (typeof t !== "number" || t < 1000) return t;
  const e = Math.round(Math.log10(t));
  return Math.abs(10 ** e - t) < t * 1e-9 ? "10" + String(e).split("").map((d) => SUP[+d]).join("") : t.toExponential(0);
};
const range = (a, b, steps, f) => Array.from({ length: steps + 1 }, (_, i) => { const v = a + ((b - a) * i) / steps; return [v, f(v)]; });
const PLOT = [
  (el, s, r) => plot(el, { x: [0, 200, [0, 50, 100, 150, 200]], y: [0, 40, [0, 10, 20, 30, 40]], xl: "leaf disks cut", yl: "expressors",
    marks: [{ y: M.DISK.wantExpressors, t: "the ten the chapter asks for", left: true }],
    series: [{ p: range(0, 200, 50, (v) => M.leafDisk({ ...s, disks: v }).expressors) }],
    dots: [{ x: s.disks, y: r.expressors, t: n(r.expressors, 1), a: s.disks > 150 ? "end" : "start", dx: s.disks > 150 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [20, 200, [20, 60, 100, 140, 180]], y: [0, 500, [0, 100, 200, 300, 400, 500]], xl: "ethanol the pellet is redissolved in, \u00b5L", yl: "gold per shot, \u00b5g",
    marks: [{ y: M.GUN.bookPerShotUg, t: "the chapter\u2019s 117 \u00b5g" }],
    series: [{ p: range(20, 200, 60, (v) => M.bombard({ ...s, ethanolUl: v }).perShotUg) }],
    dots: [{ x: s.ethanolUl, y: r.perShotUg, t: n(r.perShotUg, 0) + " \u00b5g", a: s.ethanolUl > 150 ? "end" : "start", dx: s.ethanolUl > 150 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [0, 200, [0, 50, 100, 150, 200]], y: [0, 500, [0, 125, 250, 375, 500]], xl: "pulse voltage, V", yl: "field across 4 mm, V/cm",
    bands: [{ c: "bk", from: 225, to: 275 }], marks: [{ y: 375, t: "transient work", left: true }],
    series: [{ p: range(0, 200, 20, (v) => v / M.PROTO.gapCm) }],
    dots: [{ x: s.volts, y: r.field, t: n(r.field) + " V/cm", a: s.volts > 150 ? "end" : "start", dx: s.volts > 150 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [0, 180, [0, 45, 90, 135, 180]], y: [1, 1e6, [1, 100, 10000, 1000000]], logY: true, xl: "minutes at 37 \u00b0C", yl: "4-MU in the well, pmol",
    bands: [{ c: "bk", from: 40, to: 40000 }], marks: [{ y: 40000, t: "top of the scale" }, { y: 40, t: "floor", left: true }],
    series: [{ p: range(0, 180, 60, (v) => Math.max(1e-6, M.gusWell({ ...s, minutes: v }).madePmol)) }],
    dots: [{ x: s.minutes, y: Math.max(1, r.madePmol), t: r.zone === "ok" ? "readable" : r.zone === "over" ? "off scale" : "too dim", a: s.minutes > 130 ? "end" : "start", dx: s.minutes > 130 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [0, 100, [0, 25, 50, 75, 100]], y: [0, 400, [0, 100, 200, 300, 400]], xl: "chloramphenicol acetylated, %", yl: "pmol per \u00b5g per hour",
    series: [{ p: range(0, 100, 40, (v) => M.catAssay({ ...s, acetylPct: v }).pmolPerUgH) }],
    dots: [{ x: s.acetylPct, y: r.pmolPerUgH, t: n(r.pmolPerUgH, 0), a: s.acetylPct > 75 ? "end" : "start", dx: s.acetylPct > 75 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [0.5, 20, [0.5, 5, 10, 15, 20]], y: [0, 5, [0, 1, 2, 3, 4, 5]], xl: "genomic DNA per lane, \u00b5g", yl: "plasmid for one copy, pg",
    marks: [{ y: M.SOUTH.bookPgPerCopy, t: "the chapter\u2019s 1.77 pg", left: true }],
    series: [{ p: range(0.5, 20, 40, (v) => M.southern({ ...s, loadUg: v }).pgPerCopy) }],
    dots: [{ x: s.loadUg, y: r.pgPerCopy, t: n(r.pgPerCopy, 2) + " pg", a: s.loadUg > 15 ? "end" : "start", dx: s.loadUg > 15 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [1, 4, [1, 2, 3, 4]], y: [0, 100, [0, 25, 50, 75, 100]], xl: "active T-DNA loci", yl: "kanamycin resistant, %",
    marks: [{ y: 75, t: "the chapter\u2019s single locus", left: true }],
    series: [{ p: range(1, 4, 3, (v) => (1 - 0.25 ** v) * 100) }],
    dots: [{ x: clamp(s.loci, 1, 4), y: (1 - 0.25 ** clamp(s.loci, 1, 4)) * 100, t: n((1 - 0.25 ** clamp(s.loci, 1, 4)) * 100, 1) + "%", a: s.loci > 3 ? "end" : "start", dx: s.loci > 3 ? -9 : 9 }] }),
  (el, s, r) => plot(el, { x: [1, 4, [1, 2, 3, 4]], y: [0, 180, [0, 45, 90, 135, 180]], xl: "standard (A, B, C, D)", yl: "NPTII per 200 \u00b5L well, pg",
    bands: [{ c: "bk", from: 20, to: 150 }], marks: [{ y: 150, t: "top of the linear range" }],
    series: [{ p: r.curve.map((x, i) => [i + 1, Math.min(x.pg, 180)]) }],
    dots: r.curve.map((x, i) => ({ x: i + 1, y: Math.min(x.pg, 180), c: x.inRange ? "" : "st", t: n(x.pg, 0), dx: i === 3 ? -9 : 9, a: i === 3 ? "end" : "start" })) }),
];

// ---------------------------------------------------------------- render
const nodes = [];
function render(i, why = null) {
  const s = state[i], d = DEF[i], node = nodes[i];
  const r = d.model({ ...s });
  const now = OUTS[i](r), was = OUTS[i](base[i]);
  // the table
  node.rows.forEach((row, j) => {
    const key = row.dataset.key, [v, text] = now[key] || [0, ""], [v0, t0] = was[key] || [0, ""];
    row.cells[1].innerHTML = text; row.cells[2].innerHTML = t0;
    const up = typeof v === "number" && typeof v0 === "number" && Math.abs(v - v0) > Math.max(1e-12, Math.abs(v0) * 1e-6);
    row.cells[3].innerHTML = up ? (v > v0 ? "&uarr;" : "&darr;") : "";
    row.classList.toggle("moved", why !== null && up);
  });
  // the cause line
  if (why) {
    const moved = Object.keys(now).filter((k) => typeof now[k][0] === "number" && typeof was[k][0] === "number" && Math.abs(now[k][0] - was[k][0]) > Math.max(1e-12, Math.abs(was[k][0]) * 1e-6));
    const labels = moved.map((k) => node.labels[k]).filter(Boolean);
    const rest = node.rows.length - labels.length;
    node.cause.innerHTML = `<b>${why}</b>. ` + (labels.length
      ? `${labels.length} of ${node.rows.length} readings ${labels.length === 1 ? "moves" : "move"}: ${labels.join(", ")}.` + (rest ? ` <span>The other ${rest === 1 ? "one stays" : rest + " stay"} where ${rest === 1 ? "it was" : "they were"}.</span>` : "")
      : "<span>Nothing on the bench moves.</span>");
  }
  // the worked steps
  node.work.innerHTML = WORK[i](s, r, M).map((x) => `<li>${x}</li>`).join("");
  // the figure
  const fs = { ...FIGSTATE[i](s, r), ...anim[i] };
  node.dyn.innerHTML = F.FIGS[i].draw(fs);
  node.pins.innerHTML = F.FIGS[i].pins(fs);
  if (node.plot && PLOT[i]) PLOT[i](node.plot, s, r);
  node.r = r;
}

// ---------------------------------------------------------------- wiring
function build(i) {
  const sec = $("#" + T.p[i].id);
  const node = {
    sec, dyn: $("[data-dyn]", sec), pins: $("[data-pins]", sec), cause: $("[data-cause]", sec),
    work: $("[data-work]", sec), plot: $("[data-plot]", sec), rows: $$("tbody tr", sec), labels: {},
  };
  node.rows.forEach((row) => { node.labels[row.dataset.key] = row.cells[0].textContent.trim(); });
  nodes[i] = node;
  const sync = () => {
    $$("input[type=range]", sec).forEach((el) => {
      const v = state[i][el.dataset.c];
      el.value = v;
      const f = ((v - +el.min) / (+el.max - +el.min)) * 100;
      el.style.setProperty("--f", f + "%");
      const out = $(`output[for="${el.id}"]`, sec);
      const unit = el.dataset.unit || "";
      const dec = +el.dataset.dec || 0;
      if (out) out.innerHTML = n(+v, dec) + (unit ? " " + unit : "");
    });
    $$("input[type=radio]", sec).forEach((el) => { el.checked = String(state[i][el.dataset.c]) === el.value; });
  };
  $$("input[type=range]", sec).forEach((el) => el.addEventListener("input", () => {
    const key = el.dataset.c; state[i][key] = +el.value; sync();
    const lab = $(`label[for="${el.id}"]`, sec).cloneNode(true);
    lab.querySelectorAll("var, b").forEach((x) => x.remove());
    render(i, `${lab.textContent.replace(/\s*&mdash;.*$/, "").replace(/\s*\u2014.*$/, "").trim()} set to ${el.value}${el.dataset.unit ? " " + el.dataset.unit.replace(/<[^>]+>/g, "") : ""}`);
  }));
  $$("input[type=radio]", sec).forEach((el) => el.addEventListener("change", () => {
    const key = el.dataset.c; const v = el.value;
    state[i][key] = isNaN(+v) || key === "marker" || key === "target" || key === "method" || key === "which" ? v : +v;
    if (key === "psi") state[i][key] = +v;
    sync(); render(i, el.nextElementSibling.textContent.trim());
  }));
  $$("[data-act=reset]", sec).forEach((b) => b.addEventListener("click", () => { state[i] = { ...DEF[i].start }; sync(); render(i, U.reset.replace("&rsquo;", "\u2019")); }));
  $$("[data-act=play]", sec).forEach((b) => b.addEventListener("click", () => {
    if (calm.matches) { // reduced motion: hold the pose instead of animating to it
      const held = anim[i].held = !anim[i].held;
      Object.assign(anim[i], held ? POSE[i] : REST[i]);
      render(i, held ? b.textContent.trim() : U.reset.replace("&rsquo;", "\u2019"));
      return;
    }
    anim[i].run = true; anim[i].t = 0; tick();
  }));
  // the two quizzes
  $$(".quiz", sec).forEach((q) => {
    const which = q.dataset.quiz, spec = which === "pre" ? T.p[i].pre : T.p[i].chk, say = $("[data-say]", q);
    $$("button", q).forEach((b) => b.addEventListener("click", () => {
      const a = +b.dataset.a, right = a === spec.a;
      $$("button", q).forEach((o) => o.removeAttribute("data-r"));
      b.dataset.r = right ? "y" : "n";
      say.innerHTML = right ? `<b>${U.right}</b> ${which === "pre" ? spec.y : spec.why}` : `<b>${U.wrong}</b> ${which === "pre" ? spec.x : spec.why}`;
    }));
  });
  sync(); render(i);
}

let last = 0, running = false;
function tick(now) {
  if (now === undefined) { if (!running) { running = true; requestAnimationFrame(tick); } return; }
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
  let more = false;
  anim.forEach((v, i) => { if (STEP[i](v, dt)) { more = true; render(i); } });
  if (more) requestAnimationFrame(tick); else running = false;
}

T.p.forEach((_, i) => build(i));

// the hero: a leaf that loses a disk each time you press
const hero = $("#hero svg [data-dyn]");
if (hero) {
  let step = 0;
  const paint = () => { hero.innerHTML = F.FIGS[0].draw({ ...FIGSTATE[0](DEF[0].start, base[0]), punch: step === 1 ? 1 : 0, turn: step * 0.4, burst: 0, fly: 0 }); };
  paint();
  $("#tap").addEventListener("click", () => { step = (step + 1) % 3; paint(); $("#say").innerHTML = T.tapped[step]; });
}
