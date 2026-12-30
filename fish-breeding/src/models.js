// Pure models. Inputs in, all outputs out. Nothing here touches the page.
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

// 1. Mixing two waters (the "Pearson square", p. 21)
const HARD_CLASSES = [[3, "soft"], [6, "moderatelySoft"], [12, "slightlyHard"], [18, "moderatelyHard"], [25, "hard"], [Infinity, "veryHard"]];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
function mixModel({ tap, soft, target, volume }) {
  const possible = tap > soft && target >= soft && target <= tap;
  const hardParts = possible ? target - soft : 0, softParts = possible ? tap - target : 0;
  const total = tap - soft;
  const g = possible ? gcd(Math.round(hardParts * 2), Math.round(softParts * 2)) || 1 : 1;
  const tapL = possible ? volume * hardParts / total : 0, softL = possible ? volume * softParts / total : 0;
  return { possible, hardParts, softParts, ratio: [hardParts * 2 / g, softParts * 2 / g], tapL, softL,
    result: possible ? (tapL * tap + softL * soft) / volume : null,
    mgL: target * 17.85, cls: HARD_CLASSES.find(([m]) => target <= m)[1] };
}

// 2. pH is a tenfold scale (p. 18)
function phModel({ from, to, days }) {
  const delta = Math.round((to - from) * 10) / 10;
  const factor = 10 ** Math.abs(delta);
  return { delta, factor, more: delta < 0 ? "acid" : delta > 0 ? "alkaline" : "same", perDay: 10 ** (Math.abs(delta) / days), stepPerDay: Math.abs(delta) / days };
}

// 3. New tank cycle (pp. 22-23). A simplified growth model, tuned to the weeks in the book's graph.
function bacteriaPace({ temp, ph, hours }) {
  const t = 2 ** ((temp - 25) / 10) * (temp < 15 ? 0.6 + 0.4 * (temp - 8) / 7 : 1);
  const p = ph >= 7 ? 1 : 1 - 0.45 * (7 - ph);
  return clampN(t * p * Math.min(1, hours / 20), 0.02, 1.5);
}
function cycleModel({ load, temp, ph, hours, change }, days = 84) {
  const pace = bacteriaPace({ temp, ph, hours }), waste = 0.42 * load, dt = 0.05;
  let a = 0, n = 0, o = 0, x = 0.003, y = 0.0012;
  const rows = [{ a, n, o, x }];
  for (let d = 1; d <= days; d++) {
    for (let i = 0; i < 1 / dt; i++) {
      const fa = a / (a + 0.35), fn = n / (n + 0.35);
      const eatA = Math.min(x * fa, a / dt), eatN = Math.min(y * fn, n / dt);
      x = Math.min(6, x + dt * 0.36 * pace * x * fa * (1 - x / 6)); y = Math.min(6, y + dt * 0.33 * pace * y * fn * (1 - y / 6));
      a += dt * (waste - eatA); n += dt * (eatA - eatN); o += dt * eatN;
    }
    if (d % 7 === 0) { const k = 1 - change / 100; a *= k; n *= k; o *= k; }
    rows.push({ a, n, o, x });
  }
  const top = (key) => rows.reduce((b, r, i) => (r[key] > rows[b][key] ? i : b), 0);
  let safe = rows.length;
  while (safe > 0 && rows[safe - 1].a < 0.2 && rows[safe - 1].n < 0.2) safe--;
  return { rows, pace, peakA: top("a"), peakN: top("n"), safeDay: safe < rows.length ? safe : null };
}

// 4. First food on time. Days are after spawning; ranges in the book are taken at their middle.
const BROODS = {
  angelfish: { hatch: 2.5, feed: 6, shrimp: 6, page: "45, 64" },
  krib: { hatch: 3.5, feed: 7, shrimp: 7, page: "61, 64" },
  tigerBarb: { hatch: 1.5, feed: 3.5, shrimp: 3.5, page: "86, 90" },
  corydoras: { hatch: 4, feed: 5, shrimp: 5, page: "94-95" },
  neon: { hatch: 1, feed: 4.5, shrimp: 8, page: "81, 82" },
  dwarfGourami: { hatch: 1, feed: 4.5, shrimp: 11.5, page: "67-69" },
  discus: { hatch: 2, feed: 6, shrimp: 13, page: "46-48" },
};
const shrimpHatchDays = (temp) => clampN((48 - (temp - 20) * 4.8) / 24, 1, 3);
function foodModel({ species, first, gap, bottles, temp }) {
  const b = BROODS[species], hatchTime = shrimpHatchDays(temp), LASTS = 2, NEED = 7;
  const list = Array.from({ length: bottles }, (_, i) => { const set = first + i * gap; return { set, from: set + hatchTime, to: set + hatchTime + LASTS }; });
  const from = b.shrimp, to = b.shrimp + NEED;
  let hungry = 0; const step = 1 / 48, gaps = [];
  for (let k = 0; k < NEED / step; k++) { const t = from + (k + 0.5) * step; if (!list.some((c) => t >= c.from && t < c.to)) { hungry += step; const g = gaps[gaps.length - 1]; if (g && Math.abs(g[1] - (t - step / 2)) < 1e-6) g[1] = t + step / 2; else gaps.push([t - step / 2, t + step / 2]); } }
  const maxGap = LASTS;
  return { ...b, hatchTime, list, from, to, hungry, gaps, latestFirst: from - hatchTime, bottlesNeeded: Math.ceil(NEED / Math.min(gap, maxGap)) };
}

// 5. Dose the water that is there (p. 36)
function doseModel({ length, width, depth, per10, change }) {
  const gross = length * width * depth / 1000, net = gross * 0.9, dose = net / 10 * per10;
  const full = length * width * 38 / 1000, overdose = full / net;
  return { gross, net, dose, full, wrongDose: full / 10 * per10, overdose, left: 1 - change / 100, afterTwo: (1 - change / 100) ** 2 };
}

// 6. Egg safety: rules from the book, one per species
const EGGS = {
  danio: { moves: "sink", ideal: 10, page: "86-87", needs: "marbles" },
  dwarfGourami: { moves: "sinkCollected", ideal: 15, page: "67-70", needs: "nest" },
  paradisefish: { moves: "float", ideal: 15, page: "76-78", needs: "nest" },
};
function eggModel({ species, depth, marbles, cover, air }) {
  const nest = species !== "danio", strong = air === "strong";
  const checks = nest
    ? { nest: !strong, warmAir: cover, shallow: depth <= 15, floor: true }
    : { floor: marbles, shallow: depth <= 10 };
  const nestStands = nest && !strong;
  return { moves: EGGS[species].moves, nest, nestStands, checks, safe: Object.values(checks).every(Boolean),
    where: nest ? (nestStands ? "nest" : species === "paradisefish" ? "surface" : "floor") : marbles ? "gaps" : "bare", fall: depth };
}

// 7. One mating, several broods (pp. 97-103). Warmer water means the shorter end of the book's range.
const LIVE = {
  guppy: { t: [20, 25], days: [21, 35], brood: [20, 200], page: "97-100, 102" },
  platy: { t: [23, 26], days: [28, 42], brood: [10, 80], page: "99-100, 102" },
  swordtail: { t: [23, 26], days: [28, 42], brood: [20, 100], page: "99-100, 102" },
  blackMolly: { t: [23, 26], days: [40, 70], brood: [20, 60], page: "99-100, 102" },
};
function broodModel({ species, temp, brood, broods, perTank }) {
  const s = LIVE[species], t = clampN(temp, s.t[0], s.t[1]), n = clampN(brood, s.brood[0], s.brood[1]);
  const gestation = s.days[1] - (s.days[1] - s.days[0]) * (t - s.t[0]) / (s.t[1] - s.t[0]);
  const births = Array.from({ length: broods }, (_, i) => ({ day: gestation * (i + 1), total: n * (i + 1) }));
  const total = n * broods;
  return { ...s, temp: t, broodSize: n, gestation, births, total, tanks: Math.ceil(total / perTank), lastDay: gestation * broods };
}

// 8. A cold winter, then a spring rise (pp. 104-112). Day 0 is 1 January.
const COLD = {
  goldfish: { winterMax: null, start: 15, hatch: [3, 4], page: "104-107, 112" },
  bitterling: { winterMax: 10, start: 15, hatch: [14, 21], page: "108-109, 112", mussel: true },
  pumpkinseed: { winterMax: 10, start: 15, hatch: [3, 5], page: "109-110, 112" },
};
const tempOn = (day, low, high) => (low + high) / 2 - (high - low) / 2 * Math.cos((day - 20) / 365 * 2 * Math.PI);
function seasonModel({ species, low, high, mussel, day }) {
  const s = COLD[species], hi = Math.max(high, low), rows = Array.from({ length: 366 }, (_, d) => tempOn(d, low, hi));
  const chilled = s.winterMax === null || low <= s.winterMax;
  let rise = null;
  for (let d = 21; d <= 202; d++) if (rows[d - 1] < s.start && rows[d] >= s.start) { rise = d; break; }
  const hasMussel = !s.mussel || mussel;
  const spawns = chilled && rise !== null && hasMussel;
  const why = spawns ? "yes" : !chilled ? "noChill" : rise === null ? (low >= s.start ? "noRise" : "tooCold") : "noMussel";
  return { ...s, rows, temp: rows[clampN(Math.round(day), 0, 365)], chilled, rise, spawns, why, spawning: spawns && day >= rise && day <= 235, hatchFrom: spawns ? rise + s.hatch[0] : null, hatchTo: spawns ? rise + s.hatch[1] : null };
}
