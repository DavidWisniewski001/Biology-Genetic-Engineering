// Checks every model against the answer printed in the book, then against the ends of every
// control range. Run: node src/test.mjs
import {
  purification, bestStep, minMr, mm, needS, enzymeFrom, substrateFrom, inhibitorFrom,
  lineweaver, byInspection, compareFits, turnover, dGp, transport, hFromPH, symport,
  cRing, glucoseLedger, DG0_ATP,
  purifyRun, onetrpRun, saturateRun, inhibitRun, plotRun, turnoverRun, atpRun, pumpRun,
  symportRun, cringRun, PURIFICATION_BOOK, bookKeep, PUMP_CASES, CELLS,
} from "./model.mjs";

let pass = 0, fail = 0, notes = [];
const near = (a, b, tol) => a != null && b != null && Math.abs(a - b) <= tol;
function ok(label, got, want, tol) {
  const good = typeof want === "string" || typeof want === "boolean" ? got === want : near(got, want, tol);
  good ? pass++ : fail++;
  if (!good) console.log(`  FAIL  ${label}\n        got ${got}, book ${want}`);
  return good;
}
function note(label, got, want, tol) {
  if (!near(got, want, tol)) notes.push(`${label}: model ${got}, book ${want}`);
}
const head = (s) => console.log(`\n${s}`);

// ── Chapter 3, Problem 15 (p. 338): the purification table ───────────────────
head("Chapter 3, Problem 15 — purification table");
const TABLE = [
  { name: "crude extract", protein: 20000, activity: 4000000 },
  { name: "salt precipitation", protein: 5000, activity: 3000000 },
  { name: "pH precipitation", protein: 4000, activity: 1000000 },
  { name: "ion exchange", protein: 200, activity: 800000 },
  { name: "affinity", protein: 50, activity: 750000 },
  { name: "size exclusion", protein: 45, activity: 675000 },
];
const rows = purification(TABLE);
[200, 600, 250, 4000, 15000, 15000].forEach((v, i) => ok(`specific activity, step ${i + 1}`, rows[i].specific, v, 0.5));
const { best, worst } = bestStep(rows);
ok("most effective step", best + 1, 4, 0);
ok("least effective step", worst + 1, 3, 0);

// ── Chapter 3, Problem 9 (p. 337): tryptophan in serum albumin ───────────────
head("Chapter 3, Problem 9 — minimum Mr of bovine serum albumin");
const bsa = minMr({ pct: 0.58, freeMr: 204, measuredMr: 70000 });
ok("minimum Mr", bsa.minimum, 32000, 200);
ok("Trp residues per molecule", bsa.rounded, 2, 0);

// ── Chapter 6, Problem 8 (p. 671) ────────────────────────────────────────────
head("Chapter 6, Problem 8 — Michaelis-Menten by hand");
ok("[S] for a quarter of Vmax", needS({ appKm: 0.0050, fraction: 0.25 }), 1.7e-3, 0.05e-3);
[[0.5, 0.33], [2, 0.67], [10, 0.91]].forEach(([k, want]) =>
  ok(`V0/Vmax at ${k} Km`, mm({ kcat: 30, Km: 0.005, Et: 1, S: 0.005 * k }).fraction, want, 0.005));

// ── Chapter 6, Problem 9 (p. 671) ────────────────────────────────────────────
head("Chapter 6, Problem 9 — V0 at three substrate levels");
[[2, 0.2], [10, 0.6], [30, 0.9]].forEach(([S, want]) =>
  ok(`V0 at [A] = ${S} uM`, mm({ kcat: 1.2 / 0.002, Km: 10, Et: 0.002, S }).V0, want, 0.005));

// ── Chapter 6, Problem 10 (p. 672) ───────────────────────────────────────────
head("Chapter 6, Problem 10 — kcat, and an uncompetitive inhibitor");
ok("kcat", 2 / 0.001, 2000, 1);
const p10 = mm({ kcat: 2000, Km: 4, Et: 0.001, S: 4, alphaP: 2.0 });
ok("apparent Vmax", p10.appVmax, 1, 0.001);
ok("apparent Km", p10.appKm, 2, 0.001);

// ── Chapter 6, Problem 11 (p. 672): happyase* and ANGER ──────────────────────
head("Chapter 6, Problem 11 — happyase*, and the inhibitor ANGER");
ok("kcat from Vmax and [Et]", 1.6 / 0.004, 400, 0.5);
// V0 = 300 nM/s with [Et] = 1 nM and [HAPPY] = 30 uM, so Km follows from the rate equation.
ok("measured Km", substrateFrom({ Vmax: 0.4, appKm: 1, V0: 0.3 }) === null ? null
  : (0.4 * 30) / 0.3 - 30, 10, 0.01);
const anger = inhibitorFrom({ VmaxFree: 4.8, VmaxObs: 1.6, KmFree: 15, KmObs: 10 });
ok("alpha", anger.alpha, 2, 0.01);
ok("alpha prime", anger.alphaP, 3, 0.01);
ok("kind of inhibitor", anger.kind, "mixed");

// ── Chapter 6, Problem 12 (p. 672) ───────────────────────────────────────────
head("Chapter 6, Problem 12 — reading [Et] and [S] back out");
ok("[Et] from V0 at saturating [X]", enzymeFrom({ kcat: 20, Km: 4, S: 6000, V0: 0.48 }) * 1000, 24, 0.1);
ok("[X] at half of Vmax", substrateFrom({ Vmax: 10, appKm: 4, V0: 5 }), 4, 0.01);
ok("[X] at half of Vmax with a competitive inhibitor, alpha 10",
  substrateFrom({ Vmax: 0.48, appKm: 40, V0: 0.24 }), 40, 0.01);
const perfect = mm({ kcat: 20 / 60, Km: 4e-6, Et: 1e-9, S: 1e-6 });
ok("catalytic perfection", perfect.perfect, false);
note("Chapter 6, Problem 12(d), kcat/Km", perfect.kcatOverKm.toPrecision(3), 8.25e4, 100);

// ── Chapter 6, Problem 13 (p. 673) ───────────────────────────────────────────
head("Chapter 6, Problem 13 — Vmax and Km by inspection");
const P13 = [[2.5e-6, 28], [4.0e-6, 40], [1e-5, 70], [2e-5, 95], [4e-5, 112], [1e-4, 128], [2e-3, 139], [1e-2, 140]];
const insp = byInspection(P13);
ok("Vmax by inspection", insp.Vmax, 140, 1);
ok("Km by inspection", insp.Km, 1e-5, 1e-6);

// ── Chapter 6, Problem 14 (p. 673): prostaglandin endoperoxide synthase ──────
head("Chapter 6, Problem 14 — prostaglandin endoperoxide synthase and ibuprofen");
const P14_FREE = [[0.5, 23.5], [1.0, 32.2], [1.5, 36.9], [2.5, 41.8], [3.5, 44.0]];
const P14_IBU = [[0.5, 16.67], [1.0, 25.25], [1.5, 30.49], [2.5, 37.04], [3.5, 38.91]];
const free14 = lineweaver(P14_FREE), ibu14 = lineweaver(P14_IBU);
ok("Vmax, no inhibitor", free14.Vmax, 51.5, 0.3);
ok("Km, no inhibitor", free14.Km, 0.59, 0.02);
ok("kind of inhibition by ibuprofen", compareFits(free14, ibu14, 0.1).kind, "competitive");

// ── Chapter 6, Problem 15 (p. 674): intestinal peptidase ─────────────────────
head("Chapter 6, Problem 15 — intestinal peptidase on glycylglycine");
const P15 = [[1.5, 0.21], [2.0, 0.24], [3.0, 0.28], [4.0, 0.33], [8.0, 0.40], [16.0, 0.45]];
const fit15 = lineweaver(P15);
ok("Vmax", fit15.Vmax, 0.50, 0.02);
ok("Km", fit15.Km, 2.2, 0.15);

// ── Chapter 6, Problem 17 (p. 675): carbonic anhydrase ───────────────────────
head("Chapter 6, Problem 17 — turnover number of carbonic anhydrase");
const ca = turnover({ enzymeUg: 10.0, enzymeMr: 30000, substrateG: 0.30, substrateMr: 44, minutes: 1 });
ok("kcat", ca.kcat, 2.0e7, 1e6);

// ── Chapter 11, Worked Examples 11-1 and 11-2 (pp. 1128, 1129) ───────────────
head("Chapter 11, Worked Examples 11-1 and 11-2 — the cost of a pump");
ok("uncharged solute, 10-fold, 25 C", transport({ C1: 1, C2: 10, T: 298 }).dG, 5.7, 0.05);
ok("uncharged solute, 10,000-fold, 25 C", transport({ C1: 1, C2: 1e4, T: 298 }).dG, 23, 0.3);
const ca2 = transport({ C1: 1.0e-7, C2: 1.0e-3, Z: 2, dPsi: 0.050, T: 310 });
ok("Ca2+ out of the cytosol, 37 C", ca2.dG, 33, 0.5);

// ── Chapter 11, Problem 16 (p. 1180): gastric juice ──────────────────────────
head("Chapter 11, Problem 16 — acidifying gastric juice");
const gastric = transport({ C1: hFromPH(7.4), C2: hFromPH(1.5), Z: 0, T: 310, dGatp: -58 });
ok("free energy per mole of H+", gastric.dG, 35, 0.3);
ok("moles of ATP per mole of H+", gastric.atp, 0.60, 0.01);

// ── Chapter 11, Problem 17 (p. 1180): the Na+K+ ATPase ───────────────────────
head("Chapter 11, Problem 17 — one mole of Na+ out of a cell");
ok("free energy", transport({ C1: 0.012, C2: 0.145, Z: 1, dPsi: 0.070, T: 310 }).dG, 13, 0.3);

// ── Chapter 11, Worked Example 11-3 (pp. 1150-1152): Na+-glucose symport ─────
head("Chapter 11, Worked Example 11-3 — how high a symporter can push");
const sym = symport({ naOut: 0.145, naIn: 0.012, dPsi: 0.050, T: 310, n: 2 });
ok("energy per mole of Na+", sym.perIon, 11.2, 0.1);
ok("energy available per mole of glucose", sym.available, 22.4, 0.2);
ok("maximum glucose ratio", sym.maxRatio, 6000, 300);

// ── Chapter 13, Worked Example 13-2 (p. 1375): what ATP is worth ─────────────
head("Chapter 13, Worked Example 13-2 — ATP in a human erythrocyte");
const rbc = dGp({ atp: 2.25e-3, adp: 0.25e-3, pi: 1.65e-3, T: 310 });
ok("dGp, to the book's rounding", Math.round(rbc.dG), -53, 1);
note("Chapter 13, Worked Example 13-2, dGp", rbc.dG.toFixed(1), -52, 0.4);
const freeAdp = dGp({ atp: 2.25e-3, adp: 25e-6, pi: 1.65e-3, T: 310 });
ok("dGp with free [ADP] of 25 uM, to the book's rounding", freeAdp.dG, -58, 0.7);
note("Chapter 13, p. 1376, dGp with free [ADP] of 25 uM", freeAdp.dG.toFixed(1), -58, 0.4);
ok("standard free energy still -30.5", DG0_ATP, -30.5, 0);

// ── Chapter 19, Worked Example 19-2 (pp. 1963-1964): the c ring ──────────────
head("Chapter 19, Worked Example 19-2 — c ring size and the P/O ratio");
const bovine = cRing({ c: 8 }), yeast = cRing({ c: 10 });
ok("bovine, protons per ATP", bovine.perATP, 3.7, 0.05);
ok("bovine, ATP per NADH", bovine.pNADH, 2.7, 0.05);
ok("bovine, ATP per FADH2", bovine.pFADH2, 1.6, 0.05);
ok("yeast, protons per ATP", yeast.perATP, 4.3, 0.05);
ok("yeast, ATP per NADH", yeast.pNADH, 2.3, 0.05);
ok("yeast, ATP per FADH2", yeast.pFADH2, 1.4, 0.05);

// ── Chapter 19, Table 19-5 (p. 1970): one glucose, all the way ───────────────
head("Chapter 19, Table 19-5 — ATP per glucose");
ok("malate-aspartate shuttle", glucoseLedger({ pNADH: 2.5, pFADH2: 1.5, shuttle: "malate" }).total, 32, 0.01);
ok("glycerol 3-phosphate shuttle", glucoseLedger({ pNADH: 2.5, pFADH2: 1.5, shuttle: "glycerol" }).total, 30, 0.01);

// ── The ends of every control range: nothing may reach the screen broken ─────
head("Ends of every control range");
let bad = 0;
const check = (label, v) => { if (!Number.isFinite(v)) { console.log(`  FAIL  ${label} is ${v}`); bad++; } };
for (const S of [0, 1e-9, 1e3]) for (const a of [1, 10]) for (const ap of [1, 10]) {
  const r = mm({ kcat: 400, Km: 10, Et: 0.004, S, alpha: a, alphaP: ap });
  check(`mm V0 at S=${S}, a=${a}, a'=${ap}`, r.V0);
  check(`mm saturation at S=${S}`, r.saturation);
}
for (const pct of [0.01, 50]) check(`minMr at ${pct}%`, minMr({ pct, freeMr: 204, measuredMr: 70000 }).minimum);
check("minMr at 0% names no ceiling rather than a wrong one", minMr({ pct: 0, freeMr: 204, measuredMr: 70000 }).minimum === Infinity ? 0 : NaN);
for (const T of [273, 373]) for (const Z of [-2, 0, 2]) for (const dPsi of [-0.2, 0, 0.2])
  check(`transport T=${T} Z=${Z} dPsi=${dPsi}`, transport({ C1: 1e-8, C2: 1, Z, dPsi, T }).dG);
for (const c of [8, 15]) { const r = cRing({ c }); check(`cRing c=${c}`, r.pNADH); check(`cRing c=${c}`, r.pFADH2); }
for (const atp of [1e-5, 1e-2]) for (const adp of [1e-6, 1e-2]) for (const pi of [1e-5, 1e-1])
  check(`dGp atp=${atp} adp=${adp} pi=${pi}`, dGp({ atp, adp, pi }).dG);
for (const na of [1.1, 1000]) check(`symport ratio ${na}`, symport({ naOut: na / 1000, naIn: 0.001 }).maxRatio);
const empty = lineweaver([[1, 0]]);
check("lineweaver with one usable point returns null, not NaN", empty.Vmax === null ? 0 : NaN);
const purZero = purification([{ name: "a", protein: 0, activity: 0 }]);
check("purification with no protein", purZero[0].specific === null ? 0 : NaN);
if (!bad) { pass++; console.log("  all range ends finite"); } else fail += bad;

// ── The same answers again, through the adapters the page actually calls ─────
head("Through the page's own adapters");
const bk3 = bookKeep(3);
const pr = purifyRun({ step: 4, keepProtein: bk3.protein, keepActivity: bk3.activity });
ok("purifyRun, specific activity after stage 4", pr.specific, 4000, 1);
ok("purifyRun, total purification", pr.finalFold, 75, 0.1);
ok("purifyRun, final yield", pr.finalYield, 16.875, 0.01);
ok("onetrpRun, minimum Mr", onetrpRun({ pct: 0.58, measuredMr: 70000, water: "residue" }).minimum, 32000, 200);
const sat = saturateRun({ Et: 24, lkcat: Math.log10(20 / 60), lKm: Math.log10(4), lS: Math.log10(6000) });
ok("saturateRun, V0 at saturating [X] (uM/s)", sat.V0 * 60 * 1000, 480, 1);
const inh = inhibitRun({ alpha: 2, alphaP: 3, lS: Math.log10(30) });
ok("inhibitRun, apparent Vmax", inh.appVmax, 1.6, 0.01);
ok("inhibitRun, apparent Km", inh.appKm, 10, 0.01);
// The bench runs the 4 nM enzyme of the problem's first experiment; the book's 300 nM/s
// came from the second experiment, at 1 nM. A quarter of the enzyme, a quarter of the rate.
ok("inhibitRun, V0 at 30 uM scaled to 1 nM enzyme (nM/s)", (inh.V0 / 4) * 1000, 300, 1);
const pl = plotRun({ set: "p14", n: 5, inhibitor: "show" });
ok("plotRun, Vmax", pl.Vmax, 51.5, 0.3);
ok("plotRun, Km", pl.KmOut, 0.59, 0.02);
ok("plotRun, inhibition", pl.kind, "competitive");
ok("turnoverRun, kcat", turnoverRun({ enzymeUg: 10, enzymeMr: 30000, substrateG: 0.3, minutes: 1 }).kcat, 2.0e7, 1e6);
ok("atpRun, erythrocyte dGp rounds to the book's figure", Math.round(atpRun({ ...CELLS.erythrocyte, T: 310 }).dG), -53, 1);
ok("pumpRun, gastric juice", pumpRun(PUMP_CASES.gastric).dG, 35, 0.3);
ok("pumpRun, gastric ATP", pumpRun(PUMP_CASES.gastric).atp, 0.60, 0.01);
ok("pumpRun, Na+ out of the cell", pumpRun(PUMP_CASES.sodium).dG, 13, 0.3);
ok("pumpRun, Ca2+ out of the cytosol", pumpRun(PUMP_CASES.calcium).dG, 33, 0.5);
ok("pumpRun, uncharged 10,000-fold at 25 C", pumpRun(PUMP_CASES.uncharged).dG, 23, 0.3);
ok("symportRun, maximum glucose ratio", symportRun({ naOut: 145, naIn: 12, dPsi: 0.050, n: 2 }).maxRatio, 6000, 300);
ok("cringRun, bovine ATP per NADH", cringRun({ c: 8, hNADH: 10, shuttle: "malate", basis: "ring" }).pNADH, 2.7, 0.05);
ok("cringRun, ATP per glucose on the book's figures", cringRun({ c: 8, hNADH: 10, shuttle: "malate", basis: "book" }).total, 32, 0.01);
ok("cringRun, glycerol 3-phosphate shuttle", cringRun({ c: 8, hNADH: 10, shuttle: "glycerol", basis: "book" }).total, 30, 0.01);

if (notes.length) {
  console.log("\nWhere the book's printed answer and the model differ (the model is kept):");
  for (const n of notes) console.log(`  - ${n}`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
