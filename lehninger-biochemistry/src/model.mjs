// Pure models for the ten problems. Inputs in, every output out. No drawing code here.
// Constants are the ones the book uses, so the arithmetic matches its printed answers.

export const R_J = 8.315;            // J/mol·K, the value Lehninger uses
export const F_J = 96500;            // J/V·mol, the value used in Chapter 11's worked examples
export const WATER = 18.02;          // g/mol lost when a residue joins a chain
export const lg = Math.log10;
export const RT = (T) => R_J * T;    // J/mol

// ── 1. Purification table ────────────────────────────────────────────────────
// Chapter 3, Problem 15. steps: [{ name, protein (mg), activity (units) }].
export function purification(steps) {
  const rows = steps.map((s) => ({
    ...s,
    specific: s.protein > 0 ? s.activity / s.protein : null,
  }));
  const first = rows[0];
  return rows.map((r, i) => {
    const prev = i ? rows[i - 1] : null;
    return {
      ...r,
      fold: first.specific ? r.specific / first.specific : null,       // against the crude extract
      stepFold: prev && prev.specific ? r.specific / prev.specific : null, // against the step before
      yield: first.activity ? (r.activity / first.activity) * 100 : null,
      lost: prev ? prev.activity - r.activity : 0,
    };
  });
}
// The most and least effective steps, judged on the relative gain in purity (the book's rule).
export function bestStep(rows) {
  const scored = rows.map((r, i) => ({ i, v: r.stepFold })).filter((s) => s.v != null);
  if (!scored.length) return { best: null, worst: null };
  const best = scored.reduce((a, b) => (b.v > a.v ? b : a));
  const worst = scored.reduce((a, b) => (b.v < a.v ? b : a));
  return { best: best.i, worst: worst.i };
}

// ── 2. Minimum Mr from one rare residue ──────────────────────────────────────
// Chapter 3, Problem 9. A residue weighs the free amino acid less the water lost in the bond.
export function minMr({ pct, freeMr, measuredMr }) {
  const residueMr = freeMr - WATER;
  const fraction = pct / 100;
  const minimum = fraction > 0 ? residueMr / fraction : Infinity;
  const copies = measuredMr / minimum;
  return { residueMr, minimum, copies, rounded: Math.round(copies), naive: fraction > 0 ? freeMr / fraction : Infinity };
}

// ── 3. Michaelis-Menten, with a reversible inhibitor ─────────────────────────
// Chapter 6. Equation 6-30: V0 = Vmax[S] / (aKm + a'[S]); a = 1 + [I]/KI, a' = 1 + [I]/K'I.
export const DIFFUSION_LIMIT = 1e8; // M^-1 s^-1, the lower edge of the book's 10^8–10^9 range
export function mm({ kcat, Km, Et, S, alpha = 1, alphaP = 1 }) {
  const Vmax = kcat * Et;
  const appVmax = Vmax / alphaP;
  const appKm = (alpha * Km) / alphaP;
  const V0 = S + appKm === 0 ? 0 : (appVmax * S) / (appKm + S);
  const saturation = appKm + S === 0 ? 0 : S / (appKm + S);
  const kcatOverKm = Km > 0 ? kcat / Km : Infinity;
  return {
    Vmax, appVmax, appKm, V0, saturation,
    fraction: Vmax ? V0 / Vmax : 0,
    kcatOverKm,
    perfect: kcatOverKm >= DIFFUSION_LIMIT,
    kind: inhibitorKind(alpha, alphaP),
  };
}
export function inhibitorKind(alpha, alphaP, tol = 0.05) {
  const a = Math.abs(alpha - 1) > tol, b = Math.abs(alphaP - 1) > tol;
  if (!a && !b) return "none";
  if (a && !b) return "competitive";
  if (!a && b) return "uncompetitive";
  return Math.abs(alpha - alphaP) <= tol ? "noncompetitive" : "mixed";
}
// [S] that gives a chosen fraction of the apparent Vmax.
export function needS({ appKm, fraction }) {
  if (fraction <= 0 || fraction >= 1) return null;
  return (appKm * fraction) / (1 - fraction);
}
// [Et] that explains a measured V0, and [S] that explains a measured V0.
export function enzymeFrom({ kcat, Km, S, V0 }) {
  const occupancy = S / (Km + S);
  return occupancy > 0 ? V0 / (kcat * occupancy) : null;
}
export function substrateFrom({ Vmax, appKm, V0 }) {
  if (V0 <= 0 || V0 >= Vmax) return null;
  return (appKm * V0) / (Vmax - V0);
}

// ── 4. Reading a and a' off two experiments ──────────────────────────────────
// Chapter 6, Problem 11. Clean enzyme gives Vmax and Km; the contaminated one gives the apparent pair.
export function inhibitorFrom({ VmaxFree, VmaxObs, KmFree, KmObs }) {
  const alphaP = VmaxObs > 0 ? VmaxFree / VmaxObs : null;
  const alpha = KmFree > 0 && alphaP != null ? (KmObs * alphaP) / KmFree : null;
  return { alpha, alphaP, kind: inhibitorKind(alpha ?? 1, alphaP ?? 1) };
}

// ── 5. Lineweaver-Burk ───────────────────────────────────────────────────────
// Chapter 6, Box 6-1. Least squares on 1/[S] against 1/V0, then Vmax and Km from the fit.
export function lineweaver(points) {
  const pts = points.filter(([s, v]) => s > 0 && v > 0).map(([s, v]) => [1 / s, 1 / v]);
  const n = pts.length;
  if (n < 2) return { slope: null, intercept: null, Vmax: null, Km: null, points: pts, n };
  const sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0);
  const sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0);
  const den = n * sxx - sx * sx;
  if (!den) return { slope: null, intercept: null, Vmax: null, Km: null, points: pts, n };
  const slope = (n * sxy - sx * sy) / den;
  const intercept = (sy - slope * sx) / n;
  const Vmax = intercept > 0 ? 1 / intercept : null;
  const Km = Vmax != null ? slope * Vmax : null;
  return { slope, intercept, Vmax, Km, xIntercept: slope ? -intercept / slope : null, points: pts, n };
}
// Chapter 6, Problem 13: the same two numbers read straight off the table. Vmax is the plateau
// the rates stop climbing towards; Km is the [S] that reaches half of it.
export function byInspection(points) {
  const sorted = [...points].sort((a, b) => a[0] - b[0]);
  const Vmax = Math.max(...sorted.map((p) => p[1]));
  const half = Vmax / 2;
  let Km = null;
  for (let i = 1; i < sorted.length; i++) {
    const [s0, v0] = sorted[i - 1], [s1, v1] = sorted[i];
    if ((v0 - half) * (v1 - half) <= 0 && v1 !== v0) {
      const t = (half - v0) / (v1 - v0);
      Km = Math.exp(Math.log(s0) + t * (Math.log(s1) - Math.log(s0))); // the [S] axis is logarithmic
      break;
    }
  }
  return { Vmax, half, Km };
}

// Compare an uninhibited fit with an inhibited one and name the inhibition.
export function compareFits(free, withI, tol = 0.1) {
  if (!free.Vmax || !withI.Vmax) return { kind: "unknown", alpha: null, alphaP: null };
  const alphaP = free.Vmax / withI.Vmax;
  const alpha = (withI.Km / free.Km) * alphaP;
  return { kind: inhibitorKind(alpha, alphaP, tol), alpha, alphaP, dVmax: withI.Vmax / free.Vmax, dKm: withI.Km / free.Km };
}

// ── 6. Turnover number ───────────────────────────────────────────────────────
// Chapter 6, Problem 17. Molecules of product per molecule of enzyme per minute.
export function turnover({ enzymeUg, enzymeMr, substrateG, substrateMr, minutes }) {
  const enzymeMol = (enzymeUg * 1e-6) / enzymeMr;
  const substrateMol = substrateG / substrateMr;
  const kcat = enzymeMol > 0 && minutes > 0 ? substrateMol / enzymeMol / minutes : null;
  return { enzymeMol, substrateMol, kcat, perSecond: kcat == null ? null : kcat / 60 };
}

// ── 7. What ATP is actually worth in a cell ──────────────────────────────────
// Chapter 13, Worked Example 13-2. dGp = dG'o + RT ln([ADP][Pi]/[ATP]).
export const DG0_ATP = -30.5; // kJ/mol, Table 13-6
export function dGp({ dG0 = DG0_ATP, atp, adp, pi, T = 310 }) {
  const Q = (adp * pi) / atp;              // all three in mol/L
  const term = (RT(T) * Math.log(Q)) / 1000; // kJ/mol
  return { Q, term, dG: dG0 + term, synthesis: -(dG0 + term), ratio: atp / adp, RTkJ: RT(T) / 1000 };
}

// ── 8. The cost of a pump ────────────────────────────────────────────────────
// Chapter 11, Equations 11-3 and 11-4. Moving one mole from C1 (source) to C2 (destination).
export function transport({ C1, C2, Z = 0, dPsi = 0, T = 310, dGatp = -58 }) {
  const chemical = (RT(T) * Math.log(C2 / C1)) / 1000; // kJ/mol
  const electrical = (Z * F_J * dPsi) / 1000;          // kJ/mol
  const dG = chemical + electrical;
  return {
    chemical, electrical, dG,
    ratio: C2 / C1,
    atp: dG / Math.abs(dGatp),   // moles of ATP per mole pumped
    uphill: dG > 0,
  };
}
// pH difference expressed as the two proton concentrations.
export const hFromPH = (pH) => 10 ** -pH;

// ── 9. How high a symporter can push ─────────────────────────────────────────
// Chapter 11, Worked Example 11-3.
export function symport({ naOut, naIn, dPsi = 0.050, T = 310, n = 2 }) {
  const perIon = (RT(T) * Math.log(naOut / naIn)) / 1000 + (F_J * dPsi) / 1000; // kJ/mol, cost of pumping out
  const available = n * perIon;                                                  // kJ per mol of cargo
  const maxRatio = Math.exp((available * 1000) / RT(T));
  return { perIon, available, maxRatio, chemical: (RT(T) * Math.log(naOut / naIn)) / 1000, electrical: (F_J * dPsi) / 1000 };
}

// ── 10. The c ring, the P/O ratio and the ledger for one glucose ─────────────
// Chapter 19, Worked Example 19-2 and Table 19-5.
export const H_PER_NADH = 10, H_PER_FADH2 = 6, PI_COST = 1;
export function cRing({ c, hNADH = H_PER_NADH, hFADH2 = H_PER_FADH2 }) {
  const atpPerTurn = 3;                               // three catalytic beta subunits
  const perATP = (c + atpPerTurn * PI_COST) / atpPerTurn; // protons per ATP, Pi carried in with a proton
  const pNADH = hNADH / perATP;
  const pFADH2 = hFADH2 / perATP;
  return { atpPerTurn, protonsPerTurn: c, perATP, pNADH, pFADH2 };
}
// Table 19-5: what one glucose yields, given a P/O ratio and a choice of NADH shuttle.
export function glucoseLedger({ pNADH, pFADH2, shuttle = "malate" }) {
  const cytosolic = shuttle === "malate" ? 2 * pNADH : 2 * pFADH2; // glycerol 3-phosphate feeds in at Q
  const rows = [
    { what: "glycolysis", carrier: "2 NADH (cytosolic)", atp: cytosolic },
    { what: "glycolysis", carrier: "2 ATP (substrate level)", atp: 2 },
    { what: "pyruvate oxidation", carrier: "2 NADH (matrix)", atp: 2 * pNADH },
    { what: "citric acid cycle", carrier: "6 NADH (matrix)", atp: 6 * pNADH },
    { what: "citric acid cycle", carrier: "2 FADH2", atp: 2 * pFADH2 },
    { what: "citric acid cycle", carrier: "2 ATP or GTP", atp: 2 },
  ];
  return { rows, total: rows.reduce((a, r) => a + r.atp, 0) };
}

// ─────────────────────────────────────────────────────────────────────────────
// Adapters. Each one takes exactly the state its controls produce and returns
// every number the page shows. The maths above stays free of interface shapes.
// ─────────────────────────────────────────────────────────────────────────────

// 1. Chapter 3, Problem 15. The crude extract is fixed; each later stage keeps a
// share of the protein and a share of the activity that reached it.
export const PURIFICATION_BOOK = [
  { key: "crude", protein: 20000, activity: 4000000 },
  { key: "salt", protein: 5000, activity: 3000000 },
  { key: "ph", protein: 4000, activity: 1000000 },
  { key: "ion", protein: 200, activity: 800000 },
  { key: "affinity", protein: 50, activity: 750000 },
  { key: "size", protein: 45, activity: 675000 },
];
export const bookKeep = (i) => ({
  protein: (PURIFICATION_BOOK[i].protein / PURIFICATION_BOOK[i - 1].protein) * 100,
  activity: (PURIFICATION_BOOK[i].activity / PURIFICATION_BOOK[i - 1].activity) * 100,
});
export function purifyRun({ step, keepProtein, keepActivity }) {
  const at = step - 1;
  const chain = [{ ...PURIFICATION_BOOK[0] }];
  for (let i = 1; i < PURIFICATION_BOOK.length; i++) {
    const b = bookKeep(i), prev = chain[i - 1];
    const kp = (i === at ? keepProtein : b.protein) / 100;
    const ka = (i === at ? keepActivity : b.activity) / 100;
    chain.push({ key: PURIFICATION_BOOK[i].key, protein: prev.protein * kp, activity: prev.activity * ka });
  }
  const rows = purification(chain);
  const { best, worst } = bestStep(rows);
  const here = rows[at], prev = rows[at - 1], last = rows[rows.length - 1];
  return {
    rows, best, worst, here: at,
    protein: here.protein, activity: here.activity, specific: here.specific, stepFold: here.stepFold,
    prevProtein: prev.protein, prevActivity: prev.activity, prevSpecific: prev.specific,
    finalFold: last.fold, finalYield: last.yield,
    flat: last.stepFold != null && Math.abs(last.stepFold - 1) < 0.005,
  };
}

// 2. Chapter 3, Problem 9.
export function onetrpRun({ pct, measuredMr, water }) {
  return minMr({ pct, freeMr: water === "residue" ? 204 : 204 + WATER, measuredMr });
}

// 3. Chapter 6, Problems 9 and 12. Log sliders, so the exponents arrive, not the values.
export function saturateRun({ Et, lkcat, lKm, lS }) {
  const kcat = 10 ** lkcat, Km = 10 ** lKm, S = 10 ** lS, EtuM = Et / 1000;
  const r = mm({ kcat, Km, Et: EtuM, S });
  return { ...r, kcat, Km, S, Et: EtuM, occupancy: S / Km };
}

// 4. Chapter 6, Problem 11. happyase* with ANGER removed: kcat 1200 s^-1, Km 15 uM, 4 nM enzyme.
export const HAPPYASE = { kcat: 1200, Km: 15, Et: 0.004 };
export function inhibitRun({ alpha, alphaP, lS }) {
  const S = 10 ** lS;
  const r = mm({ ...HAPPYASE, S, alpha, alphaP });
  const clean = mm({ ...HAPPYASE, S });
  return { ...r, S, Km: HAPPYASE.Km, share: clean.V0 > 0 ? r.V0 / clean.V0 : 1, cleanV0: clean.V0 };
}

// 5. Chapter 6, Problems 13, 14 and 15. The three data sets, exactly as printed.
export const DATASETS = {
  p14: {
    unit: "mM", rate: "mM min⁻¹",
    free: [[0.5, 23.5], [1.0, 32.2], [1.5, 36.9], [2.5, 41.8], [3.5, 44.0]],
    inhibited: [[0.5, 16.67], [1.0, 25.25], [1.5, 30.49], [2.5, 37.04], [3.5, 38.91]],
  },
  p15: {
    unit: "mM", rate: "μmol min⁻¹",
    free: [[1.5, 0.21], [2.0, 0.24], [3.0, 0.28], [4.0, 0.33], [8.0, 0.40], [16.0, 0.45]],
    inhibited: null,
  },
  p13: {
    unit: "M", rate: "μM min⁻¹",
    free: [[2.5e-6, 28], [4.0e-6, 40], [1e-5, 70], [2e-5, 95], [4e-5, 112], [1e-4, 128], [2e-3, 139], [1e-2, 140]],
    inhibited: null,
  },
};
export function plotRun({ set, n, inhibitor }) {
  const d = DATASETS[set];
  const take = (pts) => (pts ? [...pts].sort((a, b) => b[0] - a[0]).slice(0, Math.min(n, pts.length)).sort((a, b) => a[0] - b[0]) : null);
  const free = take(d.free), inh = inhibitor === "show" ? take(d.inhibited) : null;
  const fit = lineweaver(free), fitI = inh ? lineweaver(inh) : null;
  const cmp = fitI ? compareFits(fit, fitI, 0.1) : null;
  const insp = byInspection(free);
  return {
    data: d, free, inh, fit, fitI, cmp, insp,
    used: free.length, available: d.free.length,
    slope: fit.slope, intercept: fit.intercept, Vmax: fit.Vmax, KmOut: fit.Km,
    kind: cmp ? cmp.kind : null, alpha: cmp ? cmp.alpha : null,
  };
}

// 6. Chapter 6, Problem 17. CO2 is 44 g/mol.
export const CO2_MR = 44;
export function turnoverRun({ enzymeUg, enzymeMr, substrateG, minutes }) {
  const r = turnover({ enzymeUg, enzymeMr, substrateG, substrateMr: CO2_MR, minutes });
  return { ...r, perEnzyme: r.enzymeMol > 0 ? r.substrateMol / r.enzymeMol : null, kcatOut: r.kcat };
}

// 7. Chapter 13, Worked Example 13-2. Controls are in mM; the equation wants mol/L.
export const CELLS = {
  erythrocyte: { atp: 2.25, adp: 0.25, pi: 1.65 },
  hepatocyte: { atp: 3.38, adp: 1.32, pi: 4.8 },
  myocyte: { atp: 8.05, adp: 0.93, pi: 8.05 },
  neuron: { atp: 2.59, adp: 0.73, pi: 2.72 },
  ecoli: { atp: 7.90, adp: 1.04, pi: 7.9 },
};
export function atpRun({ atp, adp, pi, T }) {
  const r = dGp({ atp: atp / 1000, adp: adp / 1000, pi: pi / 1000, T });
  return { ...r, dGout: r.dG, atpmM: atp, adpmM: adp, pimM: pi };
}

// 8. Chapter 11. The energy depends only on the ratio, so the source side is held at 1.
export const PUMP_CASES = {
  uncharged: { lRatio: 4, Z: 0, dPsi: 0.050, T: 298 },
  calcium: { lRatio: 4, Z: 2, dPsi: 0.050, T: 310 },
  gastric: { lRatio: 5.9, Z: 0, dPsi: 0.050, T: 310 },
  sodium: { lRatio: Math.log10(145 / 12), Z: 1, dPsi: 0.070, T: 310 },
};
export function pumpRun({ lRatio, Z, dPsi, T }) {
  const r = transport({ C1: 1, C2: 10 ** lRatio, Z, dPsi, T, dGatp: -58 });
  return { ...r, dGout: r.dG };
}

// 9. Chapter 11, Worked Example 11-3. Controls in mM.
export function symportRun({ naOut, naIn, dPsi, n }) {
  return symport({ naOut: naOut / 1000, naIn: naIn / 1000, dPsi, T: 310, n });
}

// 10. Chapter 19, Worked Example 19-2 and Table 19-5.
export const BOOK_PO = { pNADH: 2.5, pFADH2: 1.5 };
export function cringRun({ c, hNADH, shuttle, basis }) {
  const ring = cRing({ c, hNADH });
  const use = basis === "book" ? BOOK_PO : { pNADH: ring.pNADH, pFADH2: ring.pFADH2 };
  const ledger = glucoseLedger({ ...use, shuttle });
  return { ...ring, ledger, rows: ledger.rows, total: ledger.total, usedPO: use };
}
