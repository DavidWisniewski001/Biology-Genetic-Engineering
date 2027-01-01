// Pure models for the ten problems. Inputs in, every output out. No drawing code here.
// Page numbers are the book's printed pages: Morris et al., Biology: How Life Works, 2nd ed.

export const lg = Math.log10;
export const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

// ── 1. Energetic coupling (Ch. 6, Figs. 6.11 and 6.12, pp. 123-124) ─────────
// Two reactions share a phosphate group. The pair runs only when the sum of their
// free-energy changes is negative. Everything is kcal per mole.
export const LADDER = { pep: -14.8, atp: -7.3, g6p: -3.3 }; // Fig. 6.12, p. 124
export function coupling({ donor, acceptor }) {
  const net = donor + acceptor;
  const runs = net < 0;
  // How much of the donor's drop the acceptor's climb uses up, and what is left over.
  const used = acceptor > 0 ? Math.min(acceptor, -donor) : 0;
  const spare = runs ? -net : 0;
  const shortfall = runs ? 0 : net;
  return { donor, acceptor, net, runs, used, spare, shortfall, efficiency: donor < 0 ? clampN(used / -donor, 0, 1) : 0 };
}

// ── 2. Free energy from heat and disorder (Ch. 6, Fig. 6.9 and Quick Check 2, p. 122)
// dG = dH - T dS. dH in kcal/mol, dS in cal/(mol K), T in kelvin.
export function freeEnergy({ dH, dS, T }) {
  const tds = (T * dS) / 1000; // cal to kcal
  const dG = dH - tds;
  const kind = dG < 0 ? "exergonic" : dG > 0 ? "endergonic" : "balanced";
  // The four sign cases the chapter names on p. 122.
  const fixed = dH <= 0 && dS >= 0 ? "always" : dH >= 0 && dS <= 0 ? "never" : "depends";
  // Where the sign flips, when it flips at all.
  const flip = fixed === "depends" && dS !== 0 ? (dH / dS) * 1000 : null;
  return { dH, dS, T, tds, dG, kind, fixed, flip, spontaneous: dG < 0 };
}

// ── 3. The activation-energy hill (Ch. 6, Fig. 6.13 and Quick Check 3, p. 125)
// The enzyme lowers EA and nothing else. The rate ratio is an added relation
// (Arrhenius), not in the book; the book gives only "lower barrier, faster".
export const R_KCAL = 0.0019872; // gas constant, kcal/(mol K)
export function barrier({ EA, drop, T, dG }) {
  const EAcat = Math.max(0.5, EA - drop);
  const speedUp = Math.exp((EA - EAcat) / (R_KCAL * T));
  return {
    EA, EAcat, drop: EA - EAcat, T,
    dGuncat: dG, dGcat: dG, // the point of the problem: these two are equal
    peakUncat: dG + EA, peakCat: dG + EAcat, // transition-state height above the reactant
    speedUp, spontaneous: dG < 0,
  };
}

// ── 4. The ATP ledger (Ch. 7, Table 7.1, p. 144; Fig. 7.5, p. 136; p. 139) ──
// Counts per molecule of glucose. perNADH and perFADH2 are the book's 2.5 and 1.5 (p. 144).
export const STAGES = [
  { id: "glycolysis", atp: 2, nadh: 2, fadh: 0, aerobic: false },
  { id: "pyruvate", atp: 0, nadh: 2, fadh: 0, aerobic: true },
  { id: "citric", atp: 2, nadh: 6, fadh: 2, aerobic: true },
];
export function ledger({ perNADH, perFADH2, oxygen }) {
  const rows = STAGES.map((s) => {
    const live = oxygen || !s.aerobic;
    const nadh = live ? s.nadh : 0, fadh = live ? s.fadh : 0;
    // Without oxygen the carriers cannot be unloaded, so they earn nothing.
    const oxid = oxygen ? nadh * perNADH + fadh * perFADH2 : 0;
    return { id: s.id, atp: live ? s.atp : 0, nadh, fadh, oxid, total: (live ? s.atp : 0) + oxid };
  });
  const substrate = rows.reduce((a, r) => a + r.atp, 0);
  const oxidative = rows.reduce((a, r) => a + r.oxid, 0);
  const total = substrate + oxidative;
  return {
    rows, substrate, oxidative, total,
    share: total ? substrate / total : 0,
    nadh: rows.reduce((a, r) => a + r.nadh, 0),
    fadh: rows.reduce((a, r) => a + r.fadh, 0),
    carriersIdle: !oxygen,
  };
}

// ── 5. The Calvin cycle ledger (Ch. 8, Fig. 8.5 and the text on p. 158) ─────
// Per CO2: 3 ATP and 2 NADPH. One triose phosphate leaves per six made.
export const PER_CO2 = { atp: 3, nadph: 2 }; // p. 158
export function calvin({ co2, perExport }) {
  // Each CO2 adds one net carbon: 3 CO2 make 6 triose, of which 1 leaves (p. 158).
  const triose = co2 * 2;
  const exported = triose / perExport;
  const recycled = triose - exported;
  const rubp = recycled / (5 / 3); // five triose rebuild three RuBP
  return {
    co2, triose, exported, recycled, rubp,
    atp: co2 * PER_CO2.atp, nadph: co2 * PER_CO2.nadph,
    atpPerExport: exported ? (co2 * PER_CO2.atp) / exported : 0,
    nadphPerExport: exported ? (co2 * PER_CO2.nadph) / exported : 0,
    carbonIn: co2, carbonOut: exported * 3, balanced: Math.abs(co2 - exported * 3) < 1e-9,
  };
}

// ── 6. Rubisco: carboxylase against oxygenase (Ch. 8, p. 169) ──────────────
// The book gives 80:1 at equal concentrations, O2 about 500 times more abundant
// than CO2 in air, and 3 reactions per second. Two oxygenations release one CO2.
export const RUBISCO = { specificity: 80, airRatio: 500, rate: 3, leafProtein: 0.5 }; // p. 169
export function rubisco({ specificity, ratio, rate }) {
  const vcOverVo = specificity / ratio; // carboxylations per oxygenation
  const perSecond = { carboxyl: (rate * vcOverVo) / (1 + vcOverVo), oxygen: rate / (1 + vcOverVo) };
  // Each pair of oxygenations loses one carbon from the cycle; each carboxylation gains one.
  const lostPerFixed = 0.5 / vcOverVo;
  return {
    specificity, ratio, rate, vcOverVo,
    oxyShare: 1 / (1 + vcOverVo),
    perSecond,
    lostPerFixed,
    lostShare: lostPerFixed / (1 + lostPerFixed), // share of carbon taken in that is given back
    netFixedPerSecond: perSecond.carboxyl - perSecond.oxygen / 2,
  };
}

// ── 7. The leaf's energy budget (Ch. 8, Fig. 8.18, pp. 169-170) ────────────
// 100 units of sunlight, four losses, what is left is carbohydrate.
export const BUDGET = { invisible: 60, reflected: 8, heat: 8, synthesis: 20 }; // Fig. 8.18
export function budget({ invisible, reflected, heat, synthesis }) {
  const visible = 100 - invisible;
  const absorbed = visible - reflected;
  const captured = absorbed - heat;
  const yieldPct = Math.max(0, captured - synthesis);
  return {
    invisible, reflected, heat, synthesis,
    visible, absorbed, captured, yield: yieldPct,
    spent: captured <= 0,
    steps: [
      { id: "invisible", take: invisible, left: visible },
      { id: "reflected", take: reflected, left: absorbed },
      { id: "heat", take: heat, left: captured },
      { id: "synthesis", take: Math.min(synthesis, Math.max(0, captured)), left: yieldPct },
    ],
  };
}

// ── 8. Mark and recapture (Ch. 46, Fig. 46.3, p. 1006) ─────────────────────
// N = (C / R) x M. Also the quadrat estimate on pp. 1005-1006.
export function recapture({ M, C, R, area }) {
  const valid = R > 0 && R <= Math.min(M, C);
  const N = valid ? (C / R) * M : null;
  return {
    M, C, R, valid, N,
    markedShare: C ? R / C : 0,
    density: N !== null && area > 0 ? N / area : null,
    unmarked: C - R,
  };
}
export function quadrat({ counts, area }) {
  const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
  return { mean, total: mean * area, counts, area };
}

// ── 9. Exponential and logistic growth (Ch. 46, pp. 1007-1009) ─────────────
// Nt = N1 (1 + r)^t for exponential growth (p. 1008).
// The book's logistic form is one step: Nt = N1 + r N1 [(K - N1) / K] (p. 1009),
// so the curve is that step applied year by year.
// The step form is only a model while it stays on the way up. Above r = 2 one step can
// overshoot K far enough to drive N negative, and the arithmetic stops meaning anything.
export const LOGISTIC_LIMIT = 2;
export function growth({ N1, r, t, K, mode }) {
  const series = [N1];
  let n = N1, broke = false;
  if (mode === "exponential") {
    for (let i = 1; i <= Math.ceil(t); i++) series.push(N1 * (1 + r) ** i);
    n = N1 * (1 + r) ** t;
  } else {
    for (let i = 1; i <= Math.ceil(t); i++) {
      const next = n + r * n * ((K - n) / K);
      if (!(next > 0)) { broke = true; series.push(0); n = 0; break; }
      n = next; series.push(n);
    }
    n = series[Math.min(series.length - 1, Math.round(t))];
  }
  const room = mode === "logistic" ? (K - n) / K : 1;
  const at = Math.min(series.length - 1, Math.round(t));
  const prev = at > 0 ? series[at - 1] : N1;
  return {
    N1, r, t, K, mode, N: n, series, broke,
    added: n - prev, room: clampN(room, 0, 1),
    doubling: r > 0 ? Math.log(2) / Math.log(1 + r) : null,
    perCapita: mode === "logistic" ? r * clampN(room, 0, 1) : r,
    atCeiling: mode === "logistic" && !broke && room < 0.005,
    overshoots: mode === "logistic" && r > LOGISTIC_LIMIT,
  };
}
// The chessboard on p. 1008: doubling 64 times.
export const CHESSBOARD = 2n ** 64n - 1n;

// ── 10. Life table and survivorship (Ch. 46, Fig. 46.11, p. 1012) ──────────
// Four stages. Survivorship is the share of the stage's own intake that moves on.
export const SWALLOWTAIL = { // Fig. 46.11a
  cohort: 250,
  stages: [
    { id: "egg", days: 5, survive: 170 / 250 },
    { id: "larva", days: 18, survive: 158 / 170 },
    { id: "pupa", days: 15, survive: 71 / 158 },
    { id: "adult", days: 5, survive: null },
  ],
};
export function lifeTable({ cohort, survive, days }) {
  const alive = [cohort];
  survive.forEach((s, i) => alive.push(alive[i] * s));
  const rows = survive.map((s, i) => ({
    id: SWALLOWTAIL.stages[i].id,
    start: alive[i], end: alive[i + 1], lost: alive[i] - alive[i + 1],
    survive: s, removed: 1 - s, days: days[i],
    perDay: days[i] > 0 ? (alive[i] - alive[i + 1]) / days[i] : 0,
    fromCohort: alive[i + 1] / cohort,
  }));
  const worst = rows.reduce((a, b, i) => (b.perDay > rows[a].perDay ? i : a), 0);
  const steepest = rows.reduce((a, b, i) => (b.removed > rows[a].removed ? i : a), 0);
  return {
    cohort, alive, rows, adults: alive[alive.length - 1],
    overall: alive[alive.length - 1] / cohort,
    totalDays: days.reduce((a, b) => a + b, 0),
    worst, steepest,
    // 30 eggs per female (p. 1012): how many adults one female's clutch yields.
    perFemale: 30 * (alive[alive.length - 1] / cohort),
  };
}
