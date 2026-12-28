// Pure models. No drawing code. Each takes a state and returns every output.
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// 1. Gene segment recombination (atlas p. 30; joint variants borrowed from the T-cell table, p. 15)
export function repertoire({ V, D, J, Vk, Jk, N }) {
  const heavy = V * D * J, light = Vk * Jk, joints = 10 ** N;
  return { heavy, light, genes: V + D + J + Vk + Jk, pairs: heavy * light, total: heavy * light * joints * joints };
}

// 2. Thymic selection (atlas p. 12-13). 100 sample cells, 20 bins of bond strength from 0 to 10.
export const BINS = [5, 7, 9, 10, 9, 8, 7, 7, 6, 6, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0];
const MID_SELF = [4, 3, 3, 3];
export const CELLS = (() => {
  const out = []; let mid = 0;
  BINS.forEach((n, b) => {
    for (let j = 0; j < n; j++) {
      const inMid = b >= 8 && b <= 11;
      const self = inMid ? j < MID_SELF[b - 8] : (j * 3 + b) % 5 < 2;
      const rank = !self ? 0 : inMid ? ((mid++ * 5) % 13 + 0.5) / 13 : ((j * 7 + b * 3) % 11 + 0.5) / 11;
      out.push({ bin: b, row: j, strength: (b + 0.5) / 2, self, rank });
    }
  });
  return out;
})();
export function selection({ lo, hi, shown }) {
  const r = { weak: 0, strong: 0, self: 0, escaped: 0, alive: 0, fate: [] };
  for (const c of CELLS) {
    let f;
    if (c.strength < lo) { f = "weak"; r.weak++; }
    else if (c.strength > hi) { f = "strong"; r.strong++; }
    else if (c.self && c.rank <= shown / 100) { f = "self"; r.self++; }
    else { f = c.self ? "escaped" : "alive"; r.alive++; if (c.self) r.escaped++; }
    r.fate.push(f);
  }
  r.dead = CELLS.length - r.alive;
  return r;
}

// 3. Two signals (atlas p. 36-37). The straight ramp between 24 and 48 h is this lesson's simplification.
export function twoSignals({ s1, s2, h, block }) {
  const status = s1 && s2 ? "active" : s1 ? "anergic" : "resting";
  const ctla = status === "active" ? clamp((h - 24) / 24, 0, 1) : 0;
  const drive = status === "active" ? (block ? 1 : 1 - ctla) : 0;
  return { status, ctla, drive };
}

// 4. Affinity maturation (atlas p. 24-25). Antigen in units of the starting K_D; one good mutation = tenfold.
export const NEED = 0.5;
export function maturation({ n, logA, help, h }) {
  const K = 10 ** -n, A = 10 ** logA, held = A / (A + K);
  return { K, A, held, enough: held >= NEED - 1e-9, survives: held >= NEED - 1e-9 && help, doublings: h / 7, copies: 2 ** (h / 7) };
}

// 5. Antibody half-lives (atlas p. 29), days
export const HALF = { IgG: 23, IgA: 6, IgM: 5, IgD: 3, IgE: 2.5 };
export const SHARE = { IgG: 80, IgA: 13, IgM: 6, IgD: 0.1, IgE: 0.002 };
export function decay({ cls, day, line }) {
  const left = {}, to = {};
  for (const c in HALF) { left[c] = 0.5 ** (day / HALF[c]); to[c] = HALF[c] * Math.log2(100 / line); }
  return { left, to, now: left[cls], until: to[cls], halves: day / HALF[cls] };
}

// 6. Complement (atlas p. 58-61). Regulators act as on/off switches here.
export const RING = 14;
export function complement({ trigger, c1inh, daf, cd59, c9 }) {
  const c1 = trigger === "antibody" && !c1inh;
  const start = trigger === "surface" || c1;
  const c3 = start && !daf, c5 = c3, column = c5;
  const staves = column && !cd59 ? c9 : 0;
  const alarm = c5 ? 100 : c1 ? 0.1 : 0;        // strongest fragment released, C3a = 1
  return { c1, start, c3, c5, column, staves, whole: staves === RING, alarm };
}

// 7. MHC class I presentation (atlas pp. 54-57). Protein from the atlas's own panel C.
export const PROTEIN = ("MAPPQVLAFGLLLAAATATFAAAQEECVCENYKLAVNCFVNNNRQCQCTSVGAQNTVICSKL" +
  "AAKCLVMKAEMNGSKLGRRAKPEGALQNNDGLYDPDCDESGLFKAKQCNGTSMCWCVNTA" +
  "GVRRTDKDTEITCSERVRTYWIIIELKHKAREKPYDSKSLRTALQKEITTRYGLDPKFITSILYENN" +
  "VITIDLVQNSQQKTQNDVDIADVAYYVEKDVKGESLFSHKKMDLTVNGEQLDLDPGQTLIYY" +
  "VDEKAPEFSMQGLKAGVIAVIVVVVIAVVAGIVVLVISRKKRMAKIEKAEIKEMGEMHRELNA");
// The four stretches the atlas shades as HLA-A2 binding, found by their own letters.
export const SHADED_TEXT = ["QVLAFGLLL", "YGLDPKFITSILYENNVIT", "GLKAGVIAV", "VVAGIVVL"];
export const SHADED = SHADED_TEXT.map((t) => [PROTEIN.indexOf(t) + 1, t.length]);
export const ALLELES = {
  "HLA-A2": { p2: "LM", pc: "VLY" }, "HLA-A3": { p2: "LVM", pc: "KR" }, "HLA-B7": { p2: "P", pc: "LFVIMA" },
};
export function epitopes({ allele, len, tap, escape }) {
  const a = ALLELES[allele], hits = [];
  for (let i = 0; i + len <= PROTEIN.length; i++) {
    const p = PROTEIN.slice(i, i + len);
    if (a.p2.includes(p[1]) && a.pc.includes(p[len - 1])) hits.push({ at: i + 1, seq: p });
  }
  const windows = PROTEIN.length - len + 1;
  const inShaded = hits.filter((h) => SHADED.some(([s, n]) => h.at >= s && h.at + len - 1 <= s + n - 1)).length;
  const moved = tap ? hits : [], shown = escape ? [] : moved;
  return { hits, windows, inShaded, carried: moved.length, shown: shown.length, list: shown, seen: shown.length > 0 };
}

// 8. Dendritic cell maturation (atlas pp. 44-47). Grades in the atlas, numbers are this lesson's.
export const RAW_HOURS = 0.2;
export function dendritic({ danger, cd40, hours }) {
  const m = clamp(danger, 0, 1), hold = RAW_HOURS * 10 ** (2 * m);
  const eat = 1 - 0.95 * m, co = 0.05 + 0.95 * m;
  const il12 = m < 0.15 ? 0 : (cd40 ? 1 : 0.35) * m;
  const left = 2 ** (-hours / hold);
  const fate = m < 0.15 ? "tolerance" : il12 >= 0.5 ? "th1" : "th2";
  return { hold, eat, co, il12, left, fate, mature: m };
}

// 9. Leukocyte rolling and arrest (atlas pp. 64-65). The speeds are this lesson's.
export const FREE = 1500; // um/s in the vessel centre
export function rolling({ selectin, chemokine, integrin, flow }) {
  const free = FREE * flow, grip = selectin * (1 + 0.8 * integrin);
  const v = free / (1 + 60 * grip);
  const hold = integrin * chemokine, stick = hold >= 0.35 && selectin > 0.05;
  const speed = stick ? 0 : v, bonds = Math.round(28 * grip);
  const through = stick ? Math.round(40 * selectin * hold / flow) : 0;
  return { v: speed, bonds, stick, through, rollingOk: selectin > 0.05 && v < 150, free };
}

// 10. HLA and disease risk (atlas p. 73, table D). Frequencies are percentages.
export const RISK = [
  ["Ankylosing spondylitis", "B27", 90, 9, 87.4], ["Reiter's syndrome", "B27", 79, 9, 37.0],
  ["Acute anterior uveitis", "B27", 52, 9, 10.4], ["Behçet's disease", "B5", 41, 10, 6.3],
  ["Subacute thyroiditis", "B35", 70, 15, 13.7], ["Psoriasis vulgaris", "Cw6", 87, 33, 13.3],
  ["Dermatitis herpetiformis", "DR3", 85, 26, 15.4], ["Coeliac sprue", "DR3", 79, 26, 10.8],
  ["Idiopathic membranous nephropathy", "DR3", 75, 26, 12.0], ["Systemic lupus erythematosus", "DR3", 70, 26, 5.8],
  ["Graves' disease", "DR3", 56, 26, 3.7], ["Myasthenia gravis", "DR3", 50, 26, 2.5],
  ["Type 1 diabetes", "DR3 and/or DR4", 91, 57, 7.9], ["Multiple sclerosis", "DR2", 59, 25, 4.1],
  ["Narcolepsy", "DR2", 100, 25, null], ["Rheumatoid arthritis", "DR4", 50, 19, 4.2],
  ["Hashimoto's thyroiditis", "DR5", 19, 6, 3.2], ["Pernicious anaemia", "DR5", 25, 6, 5.4],
  ["Juvenile chronic arthritis", "DRw8", 23, 8, 3.6],
];
export function risk({ row, patients, controls }) {
  const r = RISK[row], p = patients / 100, c = controls / 100;
  const denom = (1 - p) * c;
  const rr = denom <= 0 ? Infinity : (p * (1 - c)) / denom;
  return { name: r[0], allele: r[1], book: r[4], p, c, rr, defined: Number.isFinite(rr), off: r[2] !== patients || r[3] !== controls };
}
