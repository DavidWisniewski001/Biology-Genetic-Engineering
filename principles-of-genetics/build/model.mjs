// Models for the Principles of Genetics lesson.
// Pure functions: inputs in, every output out. No drawing, no DOM.
// Every function here is checked against a printed answer in
// D. P. Snustad and M. J. Simmons, Principles of Genetics, 6th ed. (Wiley),
// by tests/model.test.mjs. Page numbers in the comments are the book's own
// printed page numbers.

/* ---------------------------------------------------------------- 1. Crosses */

// Gametes from a genotype written as space-separated loci, e.g. "Cc Bb".
export function gametes(genotype) {
  let out = new Map([["", 1]]);
  for (const locus of genotype.trim().split(/\s+/)) {
    const alleles = [...new Set(locus.split(""))].sort(byAllele);
    const next = new Map();
    for (const [key, value] of out) {
      for (const allele of alleles) {
        next.set(key + allele, (next.get(key + allele) ?? 0) + value / alleles.length);
      }
    }
    out = next;
  }
  return out;
}

const byAllele = (a, b) =>
  a.toLowerCase() === b.toLowerCase() ? (a === a.toUpperCase() ? -1 : 1) : a.toLowerCase() < b.toLowerCase() ? -1 : 1;

const pair = (a, b) => [a, b].sort(byAllele).join("");

// All offspring genotypes and their frequencies from one cross.
export function cross(parentA, parentB) {
  const a = gametes(parentA);
  const b = gametes(parentB);
  const out = new Map();
  for (const [ga, fa] of a) {
    for (const [gb, fb] of b) {
      const geno = [...ga].map((allele, i) => pair(allele, gb[i])).join(" ");
      out.set(geno, (out.get(geno) ?? 0) + fa * fb);
    }
  }
  return out;
}

// Collapse genotypes to phenotype classes with a classifier.
export function phenotypes(genoFreq, classify) {
  const out = new Map();
  for (const [geno, freq] of genoFreq) {
    const name = classify(geno);
    out.set(name, (out.get(name) ?? 0) + freq);
  }
  return out;
}

// Is this locus showing the dominant phenotype? "Cc" and "CC" yes, "cc" no.
export const dominant = (locus) => locus[0] === locus[0].toUpperCase();

// The counts a cross predicts for a sample of n offspring.
export const expectedCounts = (freqs, n) => freqs.map((f) => f * n);

/* ------------------------------------------------------- 2. The chi-square test */

// Table 3.2, p. 52. Five percent critical values.
export const CHI_CRITICAL = {
  1: 3.841, 2: 5.991, 3: 7.815, 4: 9.488, 5: 11.07,
  6: 12.592, 7: 14.067, 8: 15.507, 9: 16.919, 10: 18.307,
};

// chi-square = sum (observed - expected)^2 / expected, p. 52.
// bookExpected lets a test reproduce the book's own rounded expected numbers.
export function chiSquare(observed, ratio, bookExpected = null) {
  const n = observed.reduce((a, b) => a + b, 0);
  const total = ratio.reduce((a, b) => a + b, 0);
  const expected = bookExpected ?? ratio.map((r) => (n * r) / total);
  // With nothing counted every expected number is zero and the statistic is not
  // defined. Report that rather than letting 0/0 reach the screen.
  const terms = observed.map((o, i) => (expected[i] > 0 ? ((o - expected[i]) ** 2) / expected[i] : 0));
  const chi2 = terms.reduce((a, b) => a + b, 0);
  const df = observed.length - 1;
  const critical = CHI_CRITICAL[df] ?? null;
  const empty = n === 0;
  return { n, expected, terms, chi2, df, critical, empty,
    reject: !empty && critical !== null && chi2 > critical };
}

/* ------------------------------------------- 3. Linkage and chromosome mapping */

// A three-point testcross. counts maps a three-bit key (1 = recessive mutant
// allele present at that locus, in the order of `names`) to the number seen.
// Returns the gene order, the two interval distances in cM, and interference.
// Procedure: pp. 142-145.
export function threePoint(counts, names) {
  const keys = Object.keys(counts);
  const n = keys.reduce((a, k) => a + counts[k], 0);
  if (n === 0) return null;
  const ranked = [...keys].sort((a, b) => counts[b] - counts[a]);
  const parentals = [ranked[0], ranked[1]];
  const doubles = [ranked[ranked.length - 1], ranked[ranked.length - 2]];

  // The middle gene is the one a double crossover switches with respect to
  // the two outside markers.
  let mid = 1;
  for (let i = 0; i < 3; i++) {
    const flank = [0, 1, 2].filter((j) => j !== i);
    const found = doubles.some((d) =>
      parentals.some((p) => flank.every((j) => d[j] === p[j]) && d[i] !== p[i]));
    if (found) mid = i;
  }
  const outer = [0, 1, 2].filter((j) => j !== mid);
  const order = [outer[0], mid, outer[1]];

  const recombinantsIn = (i, j) => {
    let total = 0;
    const ref = parentals[0];
    for (const key of keys) {
      if (parentals.includes(key)) continue;
      if ((key[i] === ref[i]) !== (key[j] === ref[j])) total += counts[key];
    }
    return total;
  };
  const r1 = recombinantsIn(order[0], order[1]);
  const r2 = recombinantsIn(order[1], order[2]);
  const dcoCount = counts[doubles[0]] + counts[doubles[1]];
  const dcoObserved = dcoCount / n;
  const dcoExpected = (r1 / n) * (r2 / n);
  const c = dcoExpected > 0 ? dcoObserved / dcoExpected : null;
  return {
    n,
    order: order.map((i) => names[i]),
    orderIndex: order,
    parentals,
    doubles,
    d1: (100 * r1) / n,
    d2: (100 * r2) / n,
    total: (100 * (r1 + r2)) / n,
    recombinants1: r1,
    recombinants2: r2,
    dcoCount,
    dcoObserved,
    dcoExpected,
    c,
    interference: c === null ? null : 1 - c,
  };
}

// The reverse: class frequencies predicted by a map, pp. 145, 160.
// c is the coefficient of coincidence: 1 = no interference, 0 = complete.
export function mapToClasses(d1, d2, c = 1) {
  const r1 = d1 / 100;
  const r2 = d2 / 100;
  const dco = c * r1 * r2;
  const sco1 = Math.max(0, r1 - dco);
  const sco2 = Math.max(0, r2 - dco);
  const parental = Math.max(0, 1 - sco1 - sco2 - dco);
  return {
    parentalEach: parental / 2, sco1Each: sco1 / 2, sco2Each: sco2 / 2, dcoEach: dco / 2,
    parental, sco1, sco2, dco,
  };
}

// A two-point testcross, p. 142.
export function twoPoint(parentalA, parentalB, recombA, recombB) {
  const n = parentalA + parentalB + recombA + recombB;
  const recombinants = recombA + recombB;
  return { n, recombinants, frequency: n ? recombinants / n : 0, cM: n ? (100 * recombinants) / n : 0 };
}

/* -------------------------------------------------- 4. The Hardy-Weinberg principle */

// p^2 : 2pq : q^2, p. 636. With consanguineous mating, p. 639:
// AA = p^2 + pqF, Aa = 2pq - 2pqF, aa = q^2 + pqF.
export function hardyWeinberg(p, F = 0) {
  const q = 1 - p;
  return { p, q, AA: p * p + p * q * F, Aa: 2 * p * q * (1 - F), aa: q * q + p * q * F };
}

// Allele frequencies counted from genotype numbers, p. 635.
export function alleleFrequency(nAA, nAa, naa) {
  const n = nAA + nAa + naa;
  if (n === 0) return { p: 0, q: 0, n: 0 };
  const p = (2 * nAA + nAa) / (2 * n);
  return { p, q: 1 - p, n };
}

// Observed genotype numbers against Hardy-Weinberg, p. 637. One degree of
// freedom: the sample size fixes the total and p was estimated from the data.
export function hardyWeinbergChi(nAA, nAa, naa) {
  const { p, q, n } = alleleFrequency(nAA, nAa, naa);
  const expected = [n * p * p, n * 2 * p * q, n * q * q];
  const observed = [nAA, nAa, naa];
  const terms = observed.map((o, i) => (expected[i] > 0 ? ((o - expected[i]) ** 2) / expected[i] : 0));
  const chi2 = terms.reduce((a, b) => a + b, 0);
  return { p, q, n, observed, expected, terms, chi2, df: 1, critical: 3.841, reject: chi2 > 3.841 };
}

// X-linked genes, p. 638. Allele frequencies come from the males.
export function xLinked(q) {
  const p = 1 - q;
  return { males: { normal: p, affected: q }, females: { CC: p * p, Cc: 2 * p * q, cc: q * q } };
}

/* ---------------------------------------------- 5. Selection, drift, equilibria */

// One generation of selection, p. 643.
export function selectOneGeneration(p, wAA, wAa, waa) {
  const q = 1 - p;
  const cAA = p * p * wAA;
  const cAa = 2 * p * q * wAa;
  const caa = q * q * waa;
  const wbar = cAA + cAa + caa;
  if (wbar === 0) return { p, q, wbar: 0, shares: [0, 0, 0] };
  const pNext = (cAA + 0.5 * cAa) / wbar;
  return { p: pNext, q: 1 - pNext, wbar, shares: [cAA / wbar, cAa / wbar, caa / wbar] };
}

export function selectionPath(p, wAA, wAa, waa, generations) {
  const out = [p];
  let current = p;
  for (let i = 0; i < generations; i++) {
    current = selectOneGeneration(current, wAA, wAa, waa).p;
    out.push(current);
  }
  return out;
}

// Balancing selection: fitnesses 1-s : 1 : 1-t, equilibrium at p = t/(s+t). p. 648.
export const balancingEquilibrium = (s, t) => (s + t === 0 ? null : { p: t / (s + t), q: s / (s + t) });

// Mutation-selection balance for a deleterious recessive: u = sq^2, p. 650.
export const mutationSelectionEquilibrium = (u, s) => (s > 0 ? Math.sqrt(u / s) : null);

// Random genetic drift: heterozygosity falls by 1/(2N) a generation, p. 646.
export const heterozygosityPath = (H0, N, generations) =>
  Array.from({ length: generations + 1 }, (_, g) => H0 * (1 - 1 / (2 * N)) ** g);

/* ------------------------------------------------- 6. Quantitative genetics */

// VT = Vg + Ve, pp. 614-615.
export function partitionVariance(VT, Ve) {
  // Environmental variance cannot exceed the total. A measured Ve above VT means
  // the uniform populations and the mixed one are not comparable, so hold the
  // genetic part at zero and say so rather than report a negative variance.
  const overEnvironment = Ve > VT;
  const used = overEnvironment ? VT : Ve;
  const Vg = VT - used;
  return { VT, Ve: used, Vg, H2: VT > 0 ? Vg / VT : 0, overEnvironment };
}

// Ve from genetically uniform populations: the average of their variances, p. 615.
export const environmentalVariance = (variances) =>
  variances.reduce((a, b) => a + b, 0) / variances.length;

// Predicting an offspring's phenotype from the midparent value, p. 617.
export function predictOffspring(mean, h2, parents) {
  const midparent = parents.reduce((a, b) => a + b, 0) / parents.length;
  return { midparent, deviation: midparent - mean, predicted: mean + h2 * (midparent - mean) };
}

// Artificial selection: R = h2 * S, p. 619.
export function respondToSelection(mean, h2, selectedMean, generations = 1) {
  const S = selectedMean - mean;
  const R = h2 * S;
  return { S, R, offspringMean: mean + R, afterGenerations: mean + R * generations };
}

// The inbreeding coefficient F, pp. 79-81. One (1/2)^n term per inbreeding
// loop, where n counts the individuals in the loop, not the inbred one.
// A common ancestor that is itself inbred multiplies its term by (1 + F).
export function inbreedingCoefficient(loops) {
  return loops.reduce((sum, { n, ancestorF = 0 }) => sum + 0.5 ** n * (1 + ancestorF), 0);
}

// Inbreeding depression as a straight line in F, from answer 4.33.
export const inbreedingDepression = (meanAtZero, slope, F) => meanAtZero - slope * F;
