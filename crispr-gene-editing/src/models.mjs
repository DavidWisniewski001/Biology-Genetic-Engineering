/* Models for the CRISPR interactive lesson.
   Pure functions: inputs in, all outputs out. No drawing code here.
   Book = Luo Y (ed.) CRISPR Gene Editing: Methods and Protocols,
   Methods in Molecular Biology vol. 1961, Humana Press 2019. */

/* ---------------------------------------------------------------
   1. Nuclease geometry  — Ch. 1, Table 1 and Sects. 2-5, pp. 4-7
   SpCas9: PAM 5'-NGG-3' on the 3' side of the 20 nt protospacer;
           blunt cut 3 nt upstream of the PAM.
   SaCas9: smaller, better packaged in AAV (Ch. 1, p. 5).
   Cpf1  : type V, PAM 5'-TTTN on the 5' side; staggered cut leaving
           a 5 nt 5' overhang, 18-23 nt away from the PAM.
   --------------------------------------------------------------- */
const NUCLEASE = {
  spcas9: { name: 'SpCas9',  pam: 'NGG',  pamSide: 3, ends: 'blunt',    cutFromPam: 3,  overhang: 0, spacer: 20 },
  sacas9: { name: 'SaCas9',  pam: 'NNGRRT', pamSide: 3, ends: 'blunt',  cutFromPam: 3,  overhang: 0, spacer: 21 },
  cpf1:   { name: 'Cpf1',    pam: 'TTTN', pamSide: 5, ends: 'staggered', cutFromPam: 18, overhang: 5, spacer: 23 }
};

const IUPAC = { A:'A', C:'C', G:'G', T:'T', N:'ACGT', R:'AG', Y:'CT' };

function pamMatches(seq, i, pam) {
  if (i + pam.length > seq.length) return false;
  for (let k = 0; k < pam.length; k++) {
    if (!IUPAC[pam[k]].includes(seq[i + k])) return false;
  }
  return true;
}

function findPamSites(seq, nucKey, spacerLen) {
  const nuc = NUCLEASE[nucKey];
  const out = [];
  for (let i = 0; i <= seq.length - nuc.pam.length; i++) {
    if (!pamMatches(seq, i, nuc.pam)) continue;
    let pStart, pEnd; // protospacer, half-open [pStart, pEnd)
    if (nuc.pamSide === 3) { pEnd = i; pStart = i - spacerLen; }
    else { pStart = i + nuc.pam.length; pEnd = pStart + spacerLen; }
    if (pStart < 0 || pEnd > seq.length) continue;
    out.push({ pamIndex: i, protoStart: pStart, protoEnd: pEnd,
               protospacer: seq.slice(pStart, pEnd) });
  }
  return out;
}

function gcPercent(s) {
  if (!s.length) return 0;
  let n = 0; for (const c of s) if (c === 'G' || c === 'C') n++;
  return (100 * n) / s.length;
}

/* Cut positions, expressed as the number of bases from the start of seq
   at which the backbone is broken (break sits before that index). */
function cutGeometry(site, nucKey) {
  const nuc = NUCLEASE[nucKey];
  if (nuc.pamSide === 3) {
    const cut = site.pamIndex - nuc.cutFromPam;     // blunt, 3 nt upstream of PAM
    return { ends: 'blunt', topCut: cut, bottomCut: cut, overhang: 0 };
  }
  const top = site.protoStart + nuc.cutFromPam;      // 18 nt from PAM on the top strand
  return { ends: "staggered, 5' overhang", topCut: top,
           bottomCut: top + nuc.overhang, overhang: nuc.overhang };
}

/* The seed: the 5 bp immediately 5' of the PAM, Ch. 1 Sect. 4, p. 6 ref [23]. */
function seedOf(site, nucKey) {
  const nuc = NUCLEASE[nucKey];
  return nuc.pamSide === 3 ? site.protospacer.slice(-5) : site.protospacer.slice(0, 5);
}

/* The book states design rules, not a score. We report each rule's status,
   and never invent a number the book does not give. Ch. 1 Sect. 4, p. 6. */
function designRules(site, nucKey) {
  const sp = site.protospacer, seed = seedOf(site, nucKey), gc = gcPercent(sp);
  const firstAfterPam = NUCLEASE[nucKey].pamSide === 3 ? sp[sp.length - 1] : sp[0];
  const fifthAfterPam = NUCLEASE[nucKey].pamSide === 3 ? sp[sp.length - 5] : sp[4];
  const uRich = (seed.match(/T/g) || []).length;
  return [
    { id: 'seed',  label: 'U-rich seed',
      detail: `${uRich}/5 T in the seed ${seed}`,
      met: uRich >= 2,
      note: 'Book rule 1: a U-rich seed lowers sgRNA abundance and raises specificity.' },
    { id: 'gc',    label: 'GC content away from mid-range',
      detail: `${gc.toFixed(0)}% GC over ${sp.length} nt`,
      met: gc >= 65 || gc <= 35,
      note: 'Book rule 3: exceptionally high or low GC raises activity.' },
    { id: 'g1',    label: 'G as the first base after the PAM',
      detail: `base 1 after PAM is ${firstAfterPam}`,
      met: firstAfterPam === 'G',
      note: 'Book rule 3: G is preferred at the first position after the PAM.' },
    { id: 'c5',    label: 'C at the fifth position after the PAM',
      detail: `base 5 after PAM is ${fifthAfterPam}`,
      met: fifthAfterPam === 'C',
      note: 'Book rule 3: C is preferred at the fifth position after the PAM.' }
  ];
}

/* Mismatch tolerance, Ch. 1 Sect. 4, p. 6 rule 2 plus ref [24]:
   mismatches are tolerated better at the 5' end of the sgRNA, and
   5'-truncated guides of 17-18 nt stay efficient with less off-target cutting. */
function mismatchVerdict(positionFromPam, spacerLen) {
  const inSeed = positionFromPam <= 5;
  return {
    inSeed,
    zone: inSeed ? 'seed (PAM-proximal)' : "PAM-distal 5' end",
    tolerated: !inSeed,
    truncationOk: spacerLen >= 17,
    text: inSeed
      ? 'A mismatch inside the seed is poorly tolerated, so this off-target is unlikely to be cut.'
      : "A mismatch at the 5' end is tolerated, so this off-target may still be cut."
  };
}

/* ---------------------------------------------------------------
   2. TIDE — Ch. 3 Sects. 3.4-3.5 and Notes 9-12, pp. 37-42.
   The composite Sanger trace is a linear combination of the control
   trace shifted by each indel size. TIDE recovers the coefficients by
   non-negative linear modelling and reports R-squared as goodness of fit.
   We rebuild that pipeline so the learner can drive it.
   --------------------------------------------------------------- */

/* A deterministic pseudo-random generator, so a given seed always
   gives the same trace and the learner can compare runs fairly. */
function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

/* Control trace: one peak-height vector of 4 channels (A,C,G,T) per base. */
function makeControlTrace(nBases, seed) {
  const r = rng(seed), trace = [], bases = [];
  for (let i = 0; i < nBases; i++) {
    const b = Math.floor(r() * 4);
    const col = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) col[k] = k === b ? 0.90 + 0.10 * r() : 0.02 * r();
    trace.push(col); bases.push('ACGT'[b]);
  }
  return { trace, bases };
}

/* Shift the control trace by k bases; k < 0 is a deletion, k > 0 an insertion.
   Outside the known trace we fall back to a flat, uninformative column. */
function shiftTrace(trace, k, start, len) {
  const out = [];
  for (let i = 0; i < len; i++) {
    const j = start + i - k;
    out.push(j >= 0 && j < trace.length ? trace[j] : [0.25, 0.25, 0.25, 0.25]);
  }
  return out;
}

function flatten(cols) {
  const v = new Float64Array(cols.length * 4);
  for (let i = 0; i < cols.length; i++) for (let k = 0; k < 4; k++) v[i * 4 + k] = cols[i][k];
  return v;
}

/* Lawson-Hanson non-negative least squares. A is m x n (column-major array
   of Float64Array columns), b is length m. Returns x >= 0 minimising |Ax-b|. */
function nnls(cols, b, maxIter) {
  const n = cols.length, m = b.length;
  const x = new Float64Array(n), P = new Array(n).fill(false);
  const w = new Float64Array(n);
  const resid = new Float64Array(m);
  const iters = maxIter || 3 * n;
  const mul = (xv) => { const r = new Float64Array(m);
    for (let j = 0; j < n; j++) { const xv_j = xv[j]; if (!xv_j) continue;
      const c = cols[j]; for (let i = 0; i < m; i++) r[i] += c[i] * xv_j; } return r; };

  for (let it = 0; it < iters; it++) {
    const Ax = mul(x);
    for (let i = 0; i < m; i++) resid[i] = b[i] - Ax[i];
    let best = -1, bw = 1e-12;
    for (let j = 0; j < n; j++) {
      if (P[j]) { w[j] = 0; continue; }
      let s = 0; const c = cols[j];
      for (let i = 0; i < m; i++) s += c[i] * resid[i];
      w[j] = s; if (s > bw) { bw = s; best = j; }
    }
    if (best < 0) break;
    P[best] = true;
    for (let inner = 0; inner < 60; inner++) {
      const idx = []; for (let j = 0; j < n; j++) if (P[j]) idx.push(j);
      const s = lstsq(idx.map(j => cols[j]), b, m);
      let minv = Infinity, minAt = -1;
      for (let t = 0; t < idx.length; t++) if (s[t] < 1e-12 && s[t] < minv) { minv = s[t]; minAt = t; }
      if (minAt < 0) { const full = new Float64Array(n);
        for (let t = 0; t < idx.length; t++) full[idx[t]] = s[t];
        x.set(full); break; }
      let alpha = Infinity;
      for (let t = 0; t < idx.length; t++) {
        if (s[t] >= 1e-12) continue;
        const j = idx[t], d = x[j] - s[t];
        if (d > 1e-18) alpha = Math.min(alpha, x[j] / d);
      }
      if (!isFinite(alpha)) alpha = 0;
      for (let t = 0; t < idx.length; t++) {
        const j = idx[t];
        x[j] = x[j] + alpha * (s[t] - x[j]);
        if (x[j] < 1e-12) { x[j] = 0; P[j] = false; }
      }
    }
  }
  return x;
}

/* Ordinary least squares on the active set, by normal equations with a
   small ridge for numerical safety. */
function lstsq(cols, b, m) {
  const n = cols.length;
  const G = [], h = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    G.push(new Float64Array(n));
    let s = 0; for (let t = 0; t < m; t++) s += cols[i][t] * b[t];
    h[i] = s;
  }
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    let s = 0; for (let t = 0; t < m; t++) s += cols[i][t] * cols[j][t];
    if (i === j) s += 1e-9;
    G[i][j] = s; G[j][i] = s;
  }
  // Gaussian elimination
  const M = G.map((row, i) => { const r = new Float64Array(n + 1); r.set(row); r[n] = h[i]; return r; });
  for (let c = 0; c < n; c++) {
    let p = c; for (let r2 = c + 1; r2 < n; r2++) if (Math.abs(M[r2][c]) > Math.abs(M[p][c])) p = r2;
    [M[c], M[p]] = [M[p], M[c]];
    if (Math.abs(M[c][c]) < 1e-14) continue;
    for (let r2 = 0; r2 < n; r2++) {
      if (r2 === c) continue;
      const f = M[r2][c] / M[c][c];
      if (!f) continue;
      for (let k = c; k <= n; k++) M[r2][k] -= f * M[c][k];
    }
  }
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = Math.abs(M[i][i]) < 1e-14 ? 0 : M[i][n] / M[i][i];
  return out;
}

/* trueSpectrum: { indelSize: fractionPercent, ... }, 0 means wild type.
   maxIndel  : TIDE's indel size range, default 10 (Ch. 3 Note 10).
   windowBp  : size of the decomposition window (Ch. 3 Note 9).
   noisePct  : aberrant-signal noise, the thing Note 15 warns about. */
function tideFit(opts) {
  const trueSpectrum = opts.trueSpectrum;
  const maxIndel = opts.maxIndel ?? 10;
  const windowBp = opts.windowBp ?? 200;
  const noisePct = opts.noisePct ?? 0;
  const seed     = opts.seed ?? 12345;
  const breakAt  = opts.breakAt ?? 220;

  const traceLen = breakAt + windowBp + 60;
  const { trace } = makeControlTrace(traceLen, seed);
  const start = breakAt, len = windowBp;

  // Build the observed composite trace from the true spectrum.
  const obsCols = [];
  for (let i = 0; i < len; i++) obsCols.push([0, 0, 0, 0]);
  let totalFrac = 0;
  for (const k of Object.keys(trueSpectrum)) totalFrac += trueSpectrum[k];
  for (const kStr of Object.keys(trueSpectrum)) {
    const k = parseInt(kStr, 10), f = trueSpectrum[kStr] / 100;
    const sh = shiftTrace(trace, k, start, len);
    for (let i = 0; i < len; i++) for (let c = 0; c < 4; c++) obsCols[i][c] += f * sh[i][c];
  }
  /* Aberrant-signal noise, the thing Ch. 3 Note 15 warns about. It is
     zero-mean, so it is genuinely random error that averages out over a
     wider decomposition window, which is what Note 9 is about. */
  const r = rng(seed ^ 0x5eed);
  for (let i = 0; i < len; i++) {
    const e = [0, 0, 0, 0];
    let mean = 0;
    for (let c = 0; c < 4; c++) { e[c] = (r() - 0.5) * 2 * (noisePct / 100); mean += e[c]; }
    mean /= 4;
    for (let c = 0; c < 4; c++) obsCols[i][c] += e[c] - mean;
  }
  const b = flatten(obsCols);

  // Models: every indel in {-maxIndel .. +maxIndel}, wild type included as shift 0.
  const sizes = [], cols = [];
  for (let k = -maxIndel; k <= maxIndel; k++) {
    sizes.push(k);
    cols.push(flatten(shiftTrace(trace, k, start, len)));
  }
  const x = nnls(cols, b);

  // Goodness of fit, Ch. 3 Note 10.
  let mean = 0; for (let i = 0; i < b.length; i++) mean += b[i]; mean /= b.length;
  let ssRes = 0, ssTot = 0;
  for (let i = 0; i < b.length; i++) {
    let p = 0; for (let j = 0; j < cols.length; j++) { if (x[j]) p += cols[j][i] * x[j]; }
    ssRes += (b[i] - p) ** 2; ssTot += (b[i] - mean) ** 2;
  }
  const r2 = ssTot > 0 ? Math.max(0, 1 - ssRes / ssTot) : 0;

  const fitted = {};
  let sum = 0; for (let j = 0; j < sizes.length; j++) sum += x[j];
  for (let j = 0; j < sizes.length; j++) {
    const pct = sum > 0 ? (100 * x[j]) / sum : 0;
    if (pct > 0.5) fitted[sizes[j]] = pct;
  }
  const wildType = fitted[0] || 0;
  // Ch. 3 Note 12: overall efficiency is the total fraction of DNA carrying
  // a mutation around the break site, i.e. everything that is not wild type.
  const overallEfficiency = 100 - wildType;
  const unmodelled = Object.keys(trueSpectrum)
    .map(Number).filter(k => Math.abs(k) > maxIndel);

  return { fitted, wildType, overallEfficiency, r2, sizes,
           unmodelled, reliable: r2 > 0.9, totalFracIn: totalFrac };
}

/* ---------------------------------------------------------------
   3. IDAA — Ch. 4, Table 1, p. 50 and Fig. 2, p. 48.
   A frameshift is any indel whose size is not a multiple of 3.
   --------------------------------------------------------------- */
const IDAA_TABLE = [
  { id: '2c',       figure: 'Fig. 2c', cells: 'K562, in vitro transcribed gRNA #1',
    wtBp: 339, total: 62.2, outOfFrame: 59.6,
    indels: [{ size: 1, pct: 32.0 }, { size: -4, pct: 10.6 }, { size: -8, pct: 4.3 },
             { size: -11, pct: 2.9 }, { size: -1, pct: 2.1 }] },
  { id: '3a-lower', figure: 'Fig. 3a (lower)', cells: 'K562, gRNA #1 RNP',
    wtBp: 431, total: 38.3, outOfFrame: 34.6,
    indels: [{ size: 1, pct: 29.3 }, { size: -13, pct: 2.5 }, { size: -279, pct: 2.1 },
             { size: -21, pct: 1.6 }, { size: -16, pct: 1.4 }] },
  { id: '3b-upper', figure: 'Fig. 3b (upper)', cells: 'PBMC donor A, synCCR5 gRNA #1',
    wtBp: 431, total: 76.5, outOfFrame: 67.2,
    indels: [{ size: 1, pct: 44.5 }, { size: -1, pct: 5.0 }, { size: 2, pct: 4.3 },
             { size: -279, pct: 3.9 }, { size: -16, pct: 3.8 }] },
  { id: '3b-lower', figure: 'Fig. 3b (lower)', cells: 'PBMC donor B, synCCR5 gRNA #1',
    wtBp: 431, total: 66.7, outOfFrame: 54.5,
    indels: [{ size: 1, pct: 25.1 }, { size: -1, pct: 7.6 }, { size: -16, pct: 6.7 },
             { size: -32, pct: 6.1 }, { size: -21, pct: 5.5 }] },
  { id: '3c-upper', figure: 'Fig. 3c (upper)', cells: 'PBMC donor A, synCCR5 gRNA #2',
    wtBp: 431, total: 66.3, outOfFrame: 34.5,
    indels: [{ size: -15, pct: 13.1 }, { size: -5, pct: 6.9 }, { size: 1, pct: 5.2 },
             { size: -1, pct: 5.0 }, { size: -12, pct: 4.2 }] },
  { id: '3c-lower', figure: 'Fig. 3c (lower)', cells: 'CD34+ donor A, synCCR5 gRNA #2',
    wtBp: 431, total: 89.0, outOfFrame: 42.3,
    indels: [{ size: -5, pct: 27.9 }, { size: -15, pct: 22.0 }, { size: -3, pct: 7.0 },
             { size: -6, pct: 5.4 }, { size: -12, pct: 5.1 }] }
];

function isFrameshift(size) { return size % 3 !== 0; }

function idaaAnalyse(row) {
  const listed = row.indels.map(d => ({
    ...d,
    ampliconBp: row.wtBp + d.size,
    frameshift: isFrameshift(d.size),
    frame: ((d.size % 3) + 3) % 3
  }));
  const listedOof = listed.filter(d => d.frameshift).reduce((s, d) => s + d.pct, 0);
  const listedInFrame = listed.filter(d => !d.frameshift).reduce((s, d) => s + d.pct, 0);
  const bookInFrame = +(row.total - row.outOfFrame).toFixed(10);
  return {
    listed,
    listedOutOfFrame: +listedOof.toFixed(1),
    listedInFrame: +listedInFrame.toFixed(1),
    bookTotal: row.total,
    bookOutOfFrame: row.outOfFrame,
    bookInFrame: +bookInFrame.toFixed(1),
    oofShareOfEdits: +((100 * row.outOfFrame) / row.total).toFixed(1),
    wtRemaining: +(100 - row.total).toFixed(1),
    // The five listed indels are the top five only, so listed sums must not
    // exceed the book totals; they match exactly when the five are all there is.
    consistentOof: listedOof <= row.outOfFrame + 0.05,
    consistentInFrame: listedInFrame <= bookInFrame + 0.05,
    exactInFrame: Math.abs(listedInFrame - bookInFrame) < 0.05
  };
}

/* ---------------------------------------------------------------
   4. RNP stoichiometry — Ch. 4 Sect. 3.5 step 4, p. 56.
   gRNA : Cas9 = 5 : 1 by moles; for 1e6 cells, 100 pmol gRNA + 20 pmol Cas9.
   --------------------------------------------------------------- */
const RNP_CAS9_PMOL_PER_1E6 = 20;

function rnpMix(cellsMillions, ratio) {
  const cas9 = RNP_CAS9_PMOL_PER_1E6 * cellsMillions;
  const grna = ratio * cas9;
  return {
    cells: cellsMillions * 1e6,
    cas9Pmol: +cas9.toFixed(2),
    grnaPmol: +grna.toFixed(2),
    ratio,
    matchesBook: Math.abs(cellsMillions - 1) < 1e-9 && Math.abs(ratio - 5) < 1e-9
      && Math.abs(grna - 100) < 1e-9 && Math.abs(cas9 - 20) < 1e-9
  };
}

/* ---------------------------------------------------------------
   5. Lentiviral titre — Ch. 7 Sect. 3.4 steps 12-13 and Sect. 3.5,
   pp. 100-101. The book gives the formulas without worked numbers.
   --------------------------------------------------------------- */
function vectorCopyNumber(wpreQuantity, albuminQuantity) {
  if (albuminQuantity <= 0) return { vcn: null, note: 'Albumin signal is zero, so there is nothing to normalise to.' };
  return { vcn: (wpreQuantity / albuminQuantity) * 2, note: null };
}

function transductionTitre(cellsDay2, vcn, virusVolumeMl) {
  if (virusVolumeMl <= 0) return { titre: null, note: 'Virus volume must be above zero.' };
  return { titre: (cellsDay2 * vcn) / virusVolumeMl, note: null };
}

function cfuPerMl(colonies, virusVolumeMl) {
  if (virusVolumeMl <= 0) return { cfu: null, note: 'Virus volume must be above zero.' };
  return { cfu: colonies / virusVolumeMl, note: null };
}

/* Ch. 7 Sect. 3.8: SpCas9 lines are made at MOI 0.1-0.3 so that most
   transduced cells carry a single integration. */
function moiPlan(titre, cells, targetMoi) {
  if (!titre || titre <= 0) return { volumeMl: null, note: 'A titre above zero is needed.' };
  const volumeMl = (targetMoi * cells) / titre;
  return {
    volumeMl,
    inBookRange: targetMoi >= 0.1 && targetMoi <= 0.3,
    // Poisson: at low MOI most transduced cells take exactly one particle.
    pUntransduced: Math.exp(-targetMoi),
    pSingle: targetMoi * Math.exp(-targetMoi),
    pMultiple: 1 - Math.exp(-targetMoi) - targetMoi * Math.exp(-targetMoi),
    note: null
  };
}

/* Standard-curve arithmetic stated in Ch. 7 Sect. 3.4 steps 2-4, p. 99. */
function standardCurveCheck() {
  return {
    topPointPerUl: 1e8 / 8,            // book: 1.25e7 molecules per uL
    gdnaLowPerUl: 50 / 8,              // book: 6.25 ng/uL
    gdnaHighPerUl: 100 / 8             // book: 12.5 ng/uL
  };
}

/* ---------------------------------------------------------------
   6. C-Check — Ch. 5 Sects. 3.5-3.6 and Fig. 3, pp. 73-75.
   AsRED marks transfected cells; EGFP+AsRED+ marks cells that repaired
   the split EGFP by single-strand annealing after a Cas9 cut.
   --------------------------------------------------------------- */
function cCheckActivity(egfpAsredPct, asredPct) {
  if (asredPct <= 0) return { activity: null, note: 'No AsRED+ cells, so nothing was transfected and there is nothing to normalise to.' };
  return { activity: (egfpAsredPct / asredPct) * 100, note: null };
}

function cCheckPlate(wellsPerCondition) {
  return { cellsPerWell: 50000, format: '24-well', wells: wellsPerCondition,
           molarRatio: 'Cas9 : gRNA : C-Check = 1 : 1 : 1', readAtHours: 48 };
}


export { NUCLEASE, findPamSites, gcPercent, cutGeometry, seedOf, designRules, mismatchVerdict, tideFit, IDAA_TABLE, isFrameshift, idaaAnalyse, rnpMix, vectorCopyNumber, transductionTitre, cfuPerMl, moiPlan, standardCurveCheck, cCheckActivity, cCheckPlate,
  DETECTION_METHODS, methodReport, methodFits,
  RRPHC_STAGES, RRPHC_TYPICAL, rrphcMix, rrphcVerdict,
  AAV_LIMIT_KB, SCAAV_LIMIT_KB, CAS9_KB, cargoFit, t7e1Bands, T7E1_EXAMPLES, AAV_YIELD,
  CELLS_PER_EP, epPlan,
  IPSC_WORKFLOW, IPSC_RATES, coloniesNeeded, chanceFrom,
  SSODN_LEN, RNP_CLONE_RATE, RNP_SNV_RATE, recutRisk, plateYield,
  OPTIKO_PCRS, optikoVerdict, OPTIKO_ON_TARGET };

/* ---------------------------------------------------------------
   7. Choosing a detection method — Ch. 2, Sects. 2-8, pp. 17-20.
   The chapter reviews seven ways to read CRISPR's footprints and
   states what each one can and cannot resolve. Run one real sample
   through all of them and the differences stop being abstract.
   --------------------------------------------------------------- */
const DETECTION_METHODS = [
  { id: 'mse', name: 'Mismatch endonuclease', full: 'Surveyor nuclease / T7E1',
    kind: 'overall', profile: false, floorPct: 5, blindTo1bp: false, clones: false, enriches: false,
    says: 'Overall indel frequency only.',
    limit: 'Ch. 2 calls these the gold standard for overall activity, but they give no indel profile. ' +
           'Ch. 4 (p. 45) puts their sensitivity at 5-10%.',
    ref: 'Ch. 2, Sect. 2' },
  { id: 'tide', name: 'TIDE / TIDER', full: 'Sanger trace decomposition',
    kind: 'spectrum', profile: true, floorPct: 0, blindTo1bp: false, clones: false, enriches: false,
    says: 'Frequency of each indel size, and the base composition of a +1 insertion.',
    limit: 'Ch. 2 calls it the most convenient, cost-effective and fastest of these. Needs two PCRs and ' +
           'two Sanger reads, and a good R-squared (Ch. 3).',
    ref: 'Ch. 2, Sect. 3' },
  { id: 'idaa', name: 'IDAA', full: 'Indel detection by amplicon analysis',
    kind: 'spectrum', profile: true, floorPct: 0, blindTo1bp: false, clones: false, enriches: false,
    says: 'Frequency of each indel size, to single-base resolution.',
    limit: 'Ch. 2 rates it similar to TIDE in sensitivity, reproducibility and cost, but notes TIDE ' +
           'provides more: IDAA gives the size, not the sequence.',
    ref: 'Ch. 2, Sect. 4' },
  { id: 'hrm', name: 'High-resolution melting', full: 'HRM curve',
    kind: 'presence', profile: false, floorPct: 0, blindTo1bp: false, clones: false, enriches: false,
    says: 'That something changed. No frequency per indel type.',
    limit: 'Ch. 2 states plainly that HRM cannot quantify the frequency of different types of indels.',
    ref: 'Ch. 2, Sect. 5' },
  { id: 'dropoff', name: 'Drop-Off assay', full: 'Droplet digital PCR',
    kind: 'overall', profile: false, floorPct: 0.6, blindTo1bp: true, clones: true, enriches: false,
    says: 'Overall indel frequency, and whether a clone is mono- or bi-allelic.',
    limit: 'Because it reads a hybridising probe, Ch. 2 warns it may not distinguish a 1 bp indel from ' +
           'wild type — and 1 bp indels are the commonest event, so it under-reports.',
    ref: 'Ch. 2, Sect. 6' },
  { id: 'surrogate', name: 'Surrogate reporter', full: 'C-Check and similar',
    kind: 'activity', profile: false, floorPct: 0, blindTo1bp: false, clones: false, enriches: true,
    says: 'A guide activity reading that tracks indel frequency. No profile at all.',
    limit: 'Ch. 2 notes surrogate vectors cannot distinguish indel profiles, but calls them extremely ' +
           'useful for enriching edited cells.',
    ref: 'Ch. 2, Sect. 7; Ch. 5' },
  { id: 'tangs', name: 'Targeted amplicon NGS', full: 'TA-NGS',
    kind: 'spectrum', profile: true, floorPct: 0, blindTo1bp: false, clones: false, enriches: false,
    says: 'Frequency and sequence of every indel.',
    limit: 'Ch. 2 calls it straightforward for both activity and profile, at the cost of library ' +
           'preparation and sequencing.',
    ref: 'Ch. 2, Sect. 8' }
];

/* How much of a sample's editing a given method actually reports.
   Returns null for a method the chapter says gives no percentage. */
function methodReport(row, methodId) {
  const m = DETECTION_METHODS.find((x) => x.id === methodId);
  const a = idaaAnalyse(row);
  const oneBp = a.listed.filter((d) => Math.abs(d.size) === 1).reduce((s, d) => s + d.pct, 0);
  let reported = row.total, missed = 0, note = null;
  if (m.blindTo1bp) { missed = oneBp; reported = row.total - oneBp;
    note = oneBp > 0 ? 'A ' + fmtPct(oneBp) + ' of 1 bp events is not separated from wild type.' : null; }
  if (m.floorPct && reported < m.floorPct) { reported = 0; missed = row.total;
    note = 'Below this method\'s stated sensitivity of ' + m.floorPct + '%, so nothing is called.'; }
  const pct = m.kind === 'presence' || m.kind === 'activity' ? null : reported;
  return {
    method: m, pct, missed: +missed.toFixed(1), truth: row.total,
    shortfall: pct === null ? null : +(row.total - pct).toFixed(1),
    detected: m.kind === 'presence' ? row.total > 0 : null,
    note,
    profile: m.profile ? a.listed.map((d) => ({ size: d.size, pct: d.pct, frameshift: d.frameshift })) : null
  };
}
const fmtPct = (v) => (Math.round(v * 10) / 10) + '%';

/* How well a method suits a stated need, from the chapter's own claims. */
function methodFits(methodId, need) {
  const m = DETECTION_METHODS.find((x) => x.id === methodId);
  if (need === 'profile') return m.profile;
  if (need === 'oneBp') return !m.blindTo1bp && m.kind !== 'presence' && m.kind !== 'activity';
  if (need === 'clones') return m.clones;
  if (need === 'enrich') return m.enriches;
  if (need === 'sequence') return m.id === 'tangs';
  if (need === 'cheap') return m.id === 'tide' || m.id === 'idaa' || m.id === 'mse' || m.id === 'hrm';
  return false;
}

/* ---------------------------------------------------------------
   8. The artificial virus — Ch. 6, Sects. 3.3-3.4, pp. 85-88.
   A CRISPR-Cas9 plasmid is over 10 kb, which the chapter names as the
   barrier. RRPHC answers it by wrapping the plasmid twice: first in a
   fluorinated branched polyethylenimine, then in an RRPH coat. The
   chapter measured both stages, and the second flips the charge.
   --------------------------------------------------------------- */
const RRPHC_STAGES = [
  { id: 'plasmid', label: 'Plasmid alone', minutes: 0, diameter: null, zeta: null,
    what: 'A CRISPR-Cas9 plasmid on its own.',
    note: 'Ch. 6 names the size as the barrier: the plasmid is over 10 kb, and conventional transfection ' +
          'carries it badly.' },
  { id: 'core', label: 'PF33 core', minutes: 25, diameter: 77.5, diameterSd: 3.6, zeta: 21.3, zetaSd: 2.3,
    what: 'Plasmid condensed by PF33, the fluorinated polyethylenimine grafted to 33%.',
    note: 'Measured by dynamic light scattering: 77.5 ± 3.6 nm, and a zeta potential of +21.3 ± 2.3 mV. ' +
          'The particle is small and positively charged.' },
  { id: 'coated', label: 'RRPH coat', minutes: 40, diameter: 131.3, diameterSd: 4.2, zeta: -21.8, zetaSd: 1.8,
    what: 'The core wrapped in RRPH.',
    note: 'The diameter escalates to 131.3 ± 4.2 nm and the zeta potential overhauls to −21.8 ± 1.8 mV. ' +
          'The sign change is the evidence that the negative RRPH wrapped the particle.' }
];
/* The chapter's general expectation for a finished particle. */
const RRPHC_TYPICAL = { diameterLo: 100, diameterHi: 200, zetaAbout: -20 };

function rrphcMix(plasmidUg) {
  const scale = plasmidUg / 5;                 // the protocol is written for 5 µg
  const rrphUl = 30 * scale;
  return {
    plasmidUg, pbsUl: 50 * scale,
    pfUg: 50 * scale, mediaUl: 50 * scale,
    rrphUl, rrphUg: rrphUl * 5,                // the stock is 5 µg/µL
    totalUl: (50 + 50 + 30) * scale,
    pfPerPlasmid: 10, rrphPerPlasmid: 30,      // by mass, fixed by the protocol
    matchesBook: Math.abs(plasmidUg - 5) < 1e-9
  };
}

/* Does a finished particle sit where the chapter expects one to? */
function rrphcVerdict(stage) {
  const s = RRPHC_STAGES.find((x) => x.id === stage);
  if (s.diameter === null) return { inRange: null, note: s.note };
  return {
    inRange: s.diameter >= RRPHC_TYPICAL.diameterLo && s.diameter <= RRPHC_TYPICAL.diameterHi,
    negative: s.zeta < 0,
    note: s.note
  };
}

/* ---------------------------------------------------------------
   9. Fitting CRISPR into AAV — Ch. 8, Sect. 1 and Figs. 2-3, pp. 111-115.
   --------------------------------------------------------------- */
const AAV_LIMIT_KB = 4.8;        // single-stranded AAV, foreign DNA
const SCAAV_LIMIT_KB = 2.4;      // self-complementary AAV
const CAS9_KB = { spcas9: 4.1, sacas9: 3.1, none: 0 };

function cargoFit(parts, selfComplementary) {
  const limit = selfComplementary ? SCAAV_LIMIT_KB : AAV_LIMIT_KB;
  const total = parts.reduce((s, p) => s + p.kb, 0);
  return {
    total: +total.toFixed(3), limit,
    fits: total <= limit + 1e-9,
    headroom: +(limit - total).toFixed(3),
    over: +Math.max(0, total - limit).toFixed(3),
    vector: selfComplementary ? 'self-complementary AAV' : 'single-stranded AAV'
  };
}

/* A T7E1 digest of an amplicon cut once: two fragments that sum to the
   amplicon. The chapter prints three real pairs, which this must match. */
function t7e1Bands(ampliconBp, cutFromStart) {
  if (cutFromStart <= 0 || cutFromStart >= ampliconBp) {
    return { bands: null, note: 'The cut has to fall inside the amplicon.' };
  }
  const a = Math.round(cutFromStart), b = Math.round(ampliconBp - cutFromStart);
  return {
    bands: [Math.max(a, b), Math.min(a, b)],
    sum: a + b,
    resolvable: Math.abs(a - b) >= 30,
    note: Math.abs(a - b) < 30
      ? 'The two fragments are within 30 bp of each other, so they will not separate cleanly on a gel.'
      : null
  };
}
const T7E1_EXAMPLES = [
  { id: 'ltr1', name: 'HIV-1 5′ LTR, gRNA LTR1', cells: 'HeLaP4-NLtr', nuclease: 'SpCas9',
    amplicon: 778, bands: [446, 332] },
  { id: 'ltr2', name: 'HIV-1 5′ LTR, gRNA LTR2', cells: 'HeLaP4-NLtr', nuclease: 'SpCas9',
    amplicon: 778, bands: [467, 311] },
  { id: 'mir122', name: 'miR-122 locus', cells: 'Hepa1-6', nuclease: 'SaCas9',
    amplicon: 1014, bands: [697, 317] }
];
/* Fig. 3b: vector particles per 150 cm² dish, by serotype, estimated by qPCR. */
const AAV_YIELD = [
  { serotype: 'AAV2', particles: 1.8e11 }, { serotype: 'AAV6', particles: 4.9e10 },
  { serotype: 'AAV8', particles: 1.2e11 }, { serotype: 'AAV9', particles: 1.0e11 }
];

/* ---------------------------------------------------------------
   10. Planning an electroporation screen — Ch. 9, Note 2, p. 133.
   200,000 cells per electroporation, plus one un-electroporated
   reference per buffer for viability and GFP expression.
   --------------------------------------------------------------- */
const CELLS_PER_EP = 200000;

function epPlan(buffers, programs) {
  const perTube = (programs + 1) * CELLS_PER_EP;   // the +1 is the reference
  return {
    buffers, programs, tubes: buffers,
    conditions: buffers * programs,
    perTube, total: buffers * perTube,
    cellsPerEp: CELLS_PER_EP,
    matchesBook: buffers === 4 && programs === 5 && perTube === 1200000 && buffers * perTube === 4800000
  };
}

/* ---------------------------------------------------------------
   11. Picking clones — Ch. 10, Fig. 1 and Sect. 1, pp. 137-152.
   The workflow runs 28 days and the chapter gives the frequencies it
   routinely gets, so the question "how many colonies?" has an answer.
   --------------------------------------------------------------- */
const IPSC_WORKFLOW = [
  { day: 0,  title: 'Cloning of required vectors', body: 'Design the guide in silico and clone the expression vectors.' },
  { day: 7,  title: 'Transfection of vectors into cells', body: 'The vectors go into the iPSCs.' },
  { day: 9,  title: 'Enrichment of transfected cells', body: 'FACS pulls out the cells that took the vectors.' },
  { day: 9,  title: 'Single cell-derived colonies', body: 'Singularisation, so every colony that grows comes from one cell.' },
  { day: 16, title: 'Picking colonies; individual expansion', body: 'After 7-10 days colonies are large enough to pick by hand. Neighbouring colonies are circled first so fused ones are not mistaken for clones.' },
  { day: 21, title: 'Genotyping and validation of clones', body: 'Each picked clone is genotyped.' },
  { day: 28, title: 'Establishment of cell line', body: 'The validated clone becomes a line.' }
];
/* The chapter's routine yields, as clone-level frequencies. */
const IPSC_RATES = { indelLo: 40, indelHi: 85, hdrLo: 30, hdrHi: 70 };

/* How many colonies must be picked for a given chance of at least one hit? */
function coloniesNeeded(percentPerClone, confidencePct) {
  const p = percentPerClone / 100, c = confidencePct / 100;
  if (p <= 0) return { n: null, note: 'At zero frequency no number of colonies is enough.' };
  if (p >= 1) return { n: 1, note: 'Every clone carries it, so one colony is enough.' };
  const n = Math.ceil(Math.log(1 - c) / Math.log(1 - p));
  return { n, note: null, chanceWithN: 1 - Math.pow(1 - p, n) };
}
/* And the other way: what are the odds from a plate you have already picked? */
function chanceFrom(percentPerClone, colonies) {
  const p = percentPerClone / 100;
  return { chance: 1 - Math.pow(1 - p, colonies), expected: p * colonies };
}

/* ---------------------------------------------------------------
   12. Designing an ssODN that is not cut again — Ch. 11, pp. 153-184.
   The repair template has to carry the change you want and also stop
   Cas9 cutting the repaired allele. The chapter says where a change
   has to sit to do that by itself, and names one trap.
   --------------------------------------------------------------- */
const SSODN_LEN = 100;             // the chapter's ~100 nt template
const RNP_CLONE_RATE = 98;         // mutations in up to 98% of single cell clones
const RNP_SNV_RATE = 40;           // single nucleotide changes at up to 40%

/* positionFromPamEnd: 0,1,2 are the PAM bases themselves; higher numbers
   run back along the protospacer from its 3' end. */
function recutRisk(positionFromPamEnd, pamMutatedTo, extraSilent) {
  const inPam = positionFromPamEnd <= 2;
  const nearThreePrime = !inPam && positionFromPamEnd <= 7;   // within 5 bases of the 3' end
  const blocksByItself = inPam || nearThreePrime;
  const nagTrap = inPam && pamMutatedTo === 'NAG';
  return {
    inPam, nearThreePrime, blocksByItself, nagTrap,
    blocked: nagTrap ? false : (blocksByItself || extraSilent),
    advice: nagTrap
      ? 'Cas9 still has activity at NAG, lower than at NGG but real, so mutating the PAM to NAG does not ' +
        'reliably stop re-cutting. The chapter warns about this one by name.'
      : blocksByItself
        ? (inPam
            ? 'A change inside the PAM blocks re-cutting on its own.'
            : 'A change within 5 bases of the 3′ end of the guide blocks re-cutting on its own.')
        : extraSilent
          ? 'Too far from the PAM to block re-cutting by itself, so silent mutations have been added — ' +
            'ideally in the PAM or the PAM-adjacent region, as the chapter advises.'
          : 'This change is too far from the PAM to stop Cas9 cutting the repaired allele, and nothing has ' +
            'been added to stop it. The edit will be made and then cut again.'
  };
}

/* What a 96-well plate of clones should yield. */
function plateYield(wells, mutantRate, snvRate) {
  return {
    wells,
    mutant: Math.round(wells * mutantRate / 100),
    snv: Math.round(wells * snvRate / 100),
    mutantRate, snvRate
  };
}

/* ---------------------------------------------------------------
   13. Reading an OPTiKO genotype — Ch. 12, Figs. 3-4 and Table 2, pp. 185-212.
   Five PCRs per targeting plasmid tell three different things.
   --------------------------------------------------------------- */
const OPTIKO_PCRS = [
  { id: 'locus', name: 'Locus PCR', means: 'Amplifies a wild-type AAVS1 allele. It fails on a targeted ' +
      'allele because of the size and GC content, so a band here means an allele is still untargeted.' },
  { id: 'int5', name: "5′-INT PCR", means: 'The 5′ end of the transgene integration region: the expected ' +
      'targeting worked at this end.' },
  { id: 'int3', name: "3′-INT PCR", means: 'The same at the 3′ end.' },
  { id: 'bb5', name: "5′-BB PCR", means: 'Vector backbone at the 5′ end, which indicates nonspecific ' +
      'off-target plasmid integration.' },
  { id: 'bb3', name: "3′-BB PCR", means: 'The same at the 3′ end.' }
];

function optikoVerdict({ locus, cas9Int, sgrnaInt, backbone }) {
  const bothTargeted = cas9Int && sgrnaInt && !locus;
  if (!cas9Int && !sgrnaInt) {
    return { klass: 'untargeted', usable: false,
      text: 'Neither transgene integrated at AAVS1. This is not an OPTiKO clone.' };
  }
  if (!bothTargeted && locus) {
    return { klass: 'partial', usable: false,
      text: 'A locus band means an AAVS1 allele is still wild type, so the pair of transgenes is not ' +
            'complete. OPTiKO needs both alleles targeted, one with Cas9 and one with the inducible guide.' };
  }
  if (!bothTargeted) {
    return { klass: 'partial', usable: false,
      text: 'Only one of the two transgenes shows integration bands, so this clone carries half the system.' };
  }
  if (backbone) {
    return { klass: 'targeted-plus-random', usable: true,
      text: 'Both alleles are correctly targeted, and backbone bands show the plasmid also went in somewhere ' +
            'else at random. The chapter\'s own Fig. 4b has two clones like this and says all of its clones ' +
            'could be used for further experiments.' };
  }
  return { klass: 'clean', usable: true,
    text: 'Both AAVS1 alleles correctly targeted, no locus band, no backbone. A clean OPTiKO clone.' };
}
const OPTIKO_ON_TARGET = 90;        // the chapter's optimised recombination efficiency, in percent

/* ============================================================
   Part IV — chapters 13 to 17
   ============================================================ */

/* --- Ch 13, targeted integration in CHO cells ---------------- */

// A pmol of double-stranded DNA weighs about 650 Da per base pair.
const DA_PER_BP = 650;

export const HA_BP = 750;                 // Ch. 13, Subheading 3.3: ~750 bp each side
export const DONOR_BRICKS = [
  { id: "backbone", label: "Donor plasmid backbone", bp: 3200, note: "carries the FACS counter-selection marker" },
  { id: "ha5", label: "5′ homology arm", bp: HA_BP, note: "~750 bp upstream of the cut" },
  { id: "cassette", label: "Expression cassette with the GOI", bp: 2400, note: "the gene you are putting in" },
  { id: "resistance", label: "Drug resistance cassette", bp: 1700, note: "e.g. NeoR, for G418 selection" },
  { id: "ha3", label: "3′ homology arm", bp: HA_BP, note: "~750 bp downstream of the cut" }
];
export const SGRNA_BACKBONE_KB = 4.2;     // the band to cut out of the gel
export const TRANSFECT_UG = 3.75;         // total DNA per well, 1:1:1 Cas9 : sgRNA : donor
export const SELECTION_UG_ML = { g418: 500, hygromycin: 600 };
export const CHO_SEED = { dayBefore: 7e5, onDay: 1e6, passage: 3e5, afterSelection: [5e5, 10e5] };

// Mass of DNA needed for a given molar amount of a fragment of this length.
export function brickMass(bp, pmol) { return pmol * bp * DA_PER_BP / 1000; }   // ng

// Equimolar USER assembly: every brick at the same pmol, so longer bricks take more ng.
export function userMix(bricks, pmol, concNgPerUl) {
  const rows = bricks.map((b) => {
    const ng = brickMass(b.bp, pmol);
    return { ...b, pmol, ng, ul: concNgPerUl > 0 ? ng / concNgPerUl : Infinity };
  });
  const ng = rows.reduce((s, r) => s + r.ng, 0);
  const ul = rows.reduce((s, r) => s + r.ul, 0);
  return { rows, ng, ul, bp: rows.reduce((s, r) => s + r.bp, 0) };
}

// The donor's two arms decide where it can recombine; the amplicon spans both.
export function armSpan(armBp) {
  return { armBp, upstream: -armBp, downstream: armBp, ampliconBp: armBp * 2 };
}

// 3.75 µg split 1:1:1, then turned into microlitres at the measured concentration.
export function transfectionSplit(totalUg, parts, concNgPerUl) {
  const sum = parts.reduce((s, p) => s + p.share, 0);
  const rows = parts.map((p) => {
    const ug = totalUg * p.share / sum;
    return { ...p, ug, ng: ug * 1000, ul: concNgPerUl > 0 ? ug * 1000 / concNgPerUl : Infinity };
  });
  return { rows, totalUg, ul: rows.reduce((s, r) => s + r.ul, 0) };
}

/* --- Ch 14, gene deletion with a pair of guides -------------- */

export const PUROMYCIN_UG_ML = 1;         // Note 12: 1 µg/mL suits most cell types
export const GOLDEN_GATE = { cycles: 10, positiveRate: 95 };   // Note 8
export const ADDGENE_PMA = { first: 80784, last: 80793, guides: 10 };   // Table 1
export const BRCA2_EXAMPLE = { gene: "BRCA2 exon 20", deletedBp: 441, deletedProductBp: 183 };

export function addgeneId(guideNumber) {
  if (guideNumber < 1 || guideNumber > ADDGENE_PMA.guides) return null;
  return ADDGENE_PMA.first + guideNumber - 1;
}

// Two cuts take out the piece between them; the screening PCR shrinks by that much.
export function deletionBands(wtProductBp, deletedBp) {
  const deleted = wtProductBp - deletedBp;
  return {
    wt: wtProductBp,
    deleted,
    deletedBp,
    gap: deletedBp,
    resolvable: deletedBp >= 20 && deleted >= 80,
    viable: deleted > 0,
    note: deleted <= 0 ? "the deletion is larger than the product, so pick primers further out"
      : deletedBp < 20 ? "under 20 bp the two bands run too close to call on a gel"
      : deleted < 80 ? "the deleted product is too short to amplify and size reliably" : ""
  };
}

// A deletion needs both guides to cut in the same cell.
export function pairedCutChance(a, b) { return a / 100 * (b / 100) * 100; }

/* --- Ch 15, genome editing in mice --------------------------- */

export const MOUSE = {
  oligoUM: 100,                   // crRNA and tracrRNA are both dissolved to 100 µM
  cas9UM: 61,                     // IDT Cas9 protein
  pulses: 2, volts: 30, pulseMs: 3, intervalMs: 100,   // Subheading 3.3, step 9
  gapUm: 500,                     // Fig. 1: the electrode gap is 500 µm
  donor: {
    ssOligoInjection: [5, 20],    // ng/µL, Note 9
    plasmidInjection: 50,         // ng/µL supercoiled, Note 9
    ssOligoEp: [500, 1000],       // ng/µL (0.5–1 µg/µL), Note 11
    longSsEp: [5, 20]             // ng/µL, Note 11
  },
  microhomologyBases: 50          // Note 4
};

// Step 1: anneal the two oligos into a duplex. Mixing dilutes them.
export function duplexMix(crUl, tracrUl, bufferUl, oligoUM = MOUSE.oligoUM) {
  const total = crUl + tracrUl + bufferUl;
  return { total, uM: total > 0 ? crUl * oligoUM / total : 0, crUl, tracrUl, bufferUl };
}

// Step 3: load the duplex onto Cas9. Both come down by the same dilution.
export function rnpMixMouse(duplexUl, duplexUM, bufferUl, cas9Ul, cas9UM = MOUSE.cas9UM) {
  const total = duplexUl + bufferUl + cas9Ul;
  const duplex = total > 0 ? duplexUl * duplexUM / total : 0;
  const cas9 = total > 0 ? cas9Ul * cas9UM / total : 0;
  return { total, duplexUM: duplex, cas9UM: cas9, ratio: cas9 > 0 ? duplex / cas9 : Infinity };
}

// Step 4: the injection mix is the RNP diluted into pronucleus buffer, with room for donor.
export function injectionMix(rnpUl, rnpUM, donorUl, totalUl = 100) {
  const buffer = totalUl - rnpUl - donorUl;
  return {
    totalUl, rnpUl, donorUl, bufferUl: buffer,
    uM: totalUl > 0 ? rnpUl * rnpUM / totalUl : 0,
    ok: buffer >= 0
  };
}

// The electroporation route mixes straight into OptiMEM, so it skips a dilution step.
export function epMixMouse(duplexUl, duplexUM, cas9Ul, donorUl, totalUl = 16, cas9UM = MOUSE.cas9UM) {
  const optimem = totalUl - duplexUl - cas9Ul - donorUl;
  return {
    totalUl, optimemUl: optimem, donorUl,
    duplexUM: totalUl > 0 ? duplexUl * duplexUM / totalUl : 0,
    cas9UM: totalUl > 0 ? cas9Ul * cas9UM / totalUl : 0,
    ok: optimem >= 0
  };
}

// Field strength is what the embryo feels, not the voltage on the dial.
export function fieldStrength(volts, gapUm) {
  const gapCm = gapUm / 10000;
  return { vPerCm: gapCm > 0 ? volts / gapCm : Infinity, gapUm, volts };
}

/* --- Ch 16, gene tagging by fusion PCR ----------------------- */

export const TAG = {
  leftHaBp: 1097, rightHaBp: 1022, insertBp: 804,
  fusedBookBp: 2923,                 // the length the chapter prints
  junctionBp: 50,                    // 50 bp of shared sequence at each junction
  activityAmpliconBp: 821,
  colonyAmpliconBp: 287,
  haRangeKb: [0.5, 1], haIdealKb: [1, 2],
  g418UgMl: 800,                     // for PK15 cells
  neoRatio: 4,                       // donor : neo plasmid is usually 4:1
  seedPerDish: 1000, dishes: [3, 5],
  dieDays: [6, 8], pickDays: [12, 14],
  confluence: [50, 70]
};

// Three fragments with shared junctions. Count the shared bases once, not twice.
export function fusionPcr(parts, junctionBp) {
  const sum = parts.reduce((s, p) => s + p.bp, 0);
  const junctions = Math.max(0, parts.length - 1);
  return {
    parts, sum, junctions, junctionBp,
    overlapped: sum - junctions * junctionBp,
    shared: junctions * junctionBp
  };
}

// The chapter's own transfection table, as a ratio you can change.
export function tagTransfection(donorNg, neoRatio) {
  const neoNg = neoRatio > 0 ? donorNg / neoRatio : 0;
  return { donorNg, guideNg: donorNg, neoNg, totalNg: donorNg * 2 + neoNg, ratio: neoRatio };
}

// Whether the PAM in the arm has to be mutated, as in chapter 11's rule.
export function tagPamCheck(pamInArm, silent) {
  return { mustMutate: pamInArm, done: silent, risk: pamInArm && !silent };
}

/* --- Ch 17, LOWA in cattle and pig primary cells ------------- */

export const LIVESTOCK = {
  nucleofection: [80, 90],        // % efficiency, Note 3
  gRnaEfficacy: [1, 40],          // %, Note 12 — "between <1 and 40%"
  seedPerCm2: [1.5e4, 2.0e4],
  perDish100mm: 1e6,
  perNucleofection: 5e5,
  clones: 40, standardFloor: 40,  // 40 clones; standard curve down to 40 copies/µL
  sdMultiple: 2,                  // exclusion limit = mean + 2 × SD
  plates: 3                       // one target qPCR, two reference qPCRs
};

export const meanOf = (a) => a.reduce((s, x) => s + x, 0) / a.length;
export const sdOf = (a) => {
  if (a.length < 2) return 0;
  const m = meanOf(a);
  return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
};

/* The chapter's iterative loss-of-wild-type-allele call.
   Clones with too few copies, or an infinite ratio, go out first. Then the limit is
   mean + 2 SD of what is left, anything above it goes out, and the limit is recomputed
   until a round removes nobody. What was removed by the limit is the answer. */
export function lowa(clones, opts = {}) {
  const floor = opts.minCopies ?? LIVESTOCK.standardFloor;
  const k = opts.sdMultiple ?? LIVESTOCK.sdMultiple;
  const maxRounds = opts.maxRounds ?? 20;

  const lowCopy = [], biallelic = [], pool = [];
  for (const c of clones) {
    if (c.copies !== undefined && c.copies < floor) lowCopy.push(c);
    else if (!Number.isFinite(c.ratio)) biallelic.push(c);
    else pool.push(c);
  }

  let live = pool.slice();
  const rounds = [];
  let flagged = [];
  for (let i = 0; i < maxRounds; i++) {
    if (live.length < 2) break;
    const vals = live.map((c) => c.ratio);
    const m = meanOf(vals), s = sdOf(vals), limit = m + k * s;
    const above = live.filter((c) => c.ratio > limit);
    rounds.push({ round: i + 1, n: live.length, mean: m, sd: s, limit, removed: above.length });
    if (above.length === 0) break;
    flagged = flagged.concat(above);
    live = live.filter((c) => c.ratio <= limit);
  }

  return {
    rounds,
    limit: rounds.length ? rounds[rounds.length - 1].limit : NaN,
    biallelic, lowCopy,
    monoallelic: flagged,
    wildType: live,
    converged: rounds.length > 0 && rounds[rounds.length - 1].removed === 0
  };
}

// A clone only counts as mono-allelic when BOTH reference qPCRs put it over the limit.
export function lowaBoth(ref1, ref2) {
  const a = new Set(lowa(ref1).monoallelic.map((c) => c.id));
  const b = new Set(lowa(ref2).monoallelic.map((c) => c.id));
  const both = [...a].filter((id) => b.has(id));
  return { ref1: [...a], ref2: [...b], both, oneOnly: [...a, ...b].filter((id) => !both.includes(id)) };
}

/* ============================================================
   Part V — chapters 18 to 21
   ============================================================ */

/* --- Ch 18, what in vivo editing has actually achieved -------- */

/* Rates reported in the chapter's survey of published work. The point of the
   list is that the measured editing rate and the therapeutic result are two
   different numbers, and neither predicts the other on its own. */
export const IN_VIVO_STUDIES = [
  { id: "fah", organ: "Liver", target: "Fah", route: "hydrodynamic plasmid", edited: 0.4,
    outcome: "corrected hepatocytes repopulated the liver", advantage: true },
  { id: "mir122", organ: "Liver", target: "miR-122 locus", route: "AAV, SpCas9", edited: 0.5,
    outcome: "an early, low-efficiency result", advantage: false },
  { id: "pten", organ: "Liver", target: "Pten", route: "adenovirus", edited: 20,
    outcome: "phenotypes typical of Pten deletion, within 3 days", advantage: false },
  { id: "pcsk9", organ: "Liver", target: "Pcsk9", route: "AAV-8, SaCas9", edited: 40,
    outcome: "serum PCSK9 and blood cholesterol both fell sharply", advantage: false },
  { id: "ldlr", organ: "Liver", target: "LDL receptor", route: "base editing", edited: 54,
    outcome: "alleles altered, up to 54%", advantage: false },
  { id: "piz", organ: "Liver", target: "A1AT (PiZ mice)", route: "AAV", edited: 20,
    outcome: "14% of hepatocytes stained for corrected A1AT protein", advantage: true },
  { id: "dmd", organ: "Muscle", target: "dystrophin exon 23", route: "AAV, mdx mouse", edited: 2,
    outcome: "a marked increase in dystrophin and restored muscle function", advantage: false },
  { id: "nrl", organ: "Retina", target: "Nrl", route: "AAV, subretinal", edited: 98,
    outcome: "indels in up to 98% of transduced rods", advantage: false },
  { id: "vegfa", organ: "Retina", target: "Vegfa / Hif1a", route: "intravitreal", edited: 26,
    outcome: "a 20–24% reduction in the target", advantage: false }
];

/* Where corrected cells grow better than their neighbours, a tiny starting
   fraction does not stay tiny. Logistic growth on the corrected fraction. */
export function repopulate(startPercent, advantagePerWeek, weeks) {
  const f0 = Math.max(1e-9, Math.min(1, startPercent / 100));
  const g = Math.exp(advantagePerWeek * weeks);
  const f = f0 * g / (1 - f0 + f0 * g);
  return { percent: f * 100, weeks, fold: f / f0, startPercent };
}

/* How long until the corrected fraction reaches a target, if it ever does. */
export function weeksTo(startPercent, advantagePerWeek, targetPercent) {
  if (advantagePerWeek <= 0) return Infinity;
  const f0 = startPercent / 100, ft = targetPercent / 100;
  if (f0 <= 0 || ft >= 1) return Infinity;
  if (f0 >= ft) return 0;
  return Math.log((ft / (1 - ft)) / (f0 / (1 - f0))) / advantagePerWeek;
}

/* --- Ch 19, the Surveyor assay and where it fails ------------- */

export const VEGFA = {
  sgRNA1: { surveyor: 15, dominantIndel: 87, note: "a single +1 A insertion in most edited alleles" },
  sgRNA2: { surveyor: 65, dominantIndel: 25, note: "several different indels" },
  packaging: [
    { id: "rev", label: "pRSV-REV", ug: 7.26 },
    { id: "vsvg", label: "pMD-2G", ug: 9.07 },
    { id: "gagpol", label: "pMDlg/pRRE", ug: 31.46 },
    { id: "transfer", label: "the cloned transfer vector", ug: 31.46 }
  ],
  caCl2Ul: 121, subretinalUl: 2, weeksToAssay: 5
};

/* The chapter's own equation: indel% = 100 × (1 − √(1 − fcut)). */
export function surveyorFromFcut(fCut) {
  const f = Math.max(0, Math.min(1, fCut));
  return 100 * (1 - Math.sqrt(1 - f));
}

/* Where that equation comes from, and where it breaks.
   Amplicons are denatured and reanneal at random. Two strands carrying the same
   sequence make a homoduplex, which the nuclease leaves alone; anything else is a
   heteroduplex and gets cut. So the uncut fraction is the chance two random strands
   match, and the assay only sees diversity — not editing. */
export function reanneal({ edited, dominant, otherSpecies = 6, spikeWt = 0 }) {
  const w = Math.max(0, Math.min(0.95, spikeWt / 100));     // wild-type amplicon spiked in
  const e = Math.max(0, Math.min(1, edited / 100)) * (1 - w);
  const d = Math.max(0, Math.min(1, dominant / 100));
  const wt = (1 - Math.max(0, Math.min(1, edited / 100))) * (1 - w) + w;

  const alleles = [{ id: "wt", f: wt }];
  if (e > 0) {
    alleles.push({ id: "dominant", f: e * d });
    const rest = e * (1 - d);
    for (let i = 0; i < otherSpecies; i++) alleles.push({ id: "other" + i, f: rest / otherSpecies });
  }
  const homo = alleles.reduce((s, a) => s + a.f * a.f, 0);
  const fCut = 1 - homo;
  const estimate = surveyorFromFcut(fCut);
  // the spike dilutes the sample, so undo it to get back to the sample's own rate
  const corrected = w < 1 ? estimate / (1 - w) : NaN;
  return {
    alleles, homoduplex: homo, fCut, estimate, corrected,
    truth: edited, spikeWt: w * 100,
    underestimate: edited - estimate,
    falseNegative: edited > 25 && estimate < edited / 2
  };
}

/* --- Ch 20, hydrodynamic tail vein injection ----------------- */

export const HTV = {
  percentOfWeight: 9,          // Note 6: the chapter uses 9%, most protocols 10%
  minPercent: 9,
  seconds: [4, 7],
  plasmidUgPerMl: [15, 60],    // Note 7
  hepatocytes: [5, 40],        // % transfected
  necrotic: 5,                 // % of hepatocytes
  indelRange: [2, 4],          // % at a targeted allele, Note 7
  spare: 1.5,                  // make 1.5× the average volume per mouse
  needleGauge: 23,
  cohortPerHours: [40, 2, 3]   // 40 mice in 2–3 h with a trained team
};

export function htvDose({ grams, percent = HTV.percentOfWeight, concUgPerMl = 30 }) {
  const ml = grams * percent / 100;
  const ug = ml * concUgPerMl;
  return {
    grams, percent, ml, ug, concUgPerMl,
    syringeMl: grams > 30 ? 4 : 3,
    fits: ml <= (grams > 30 ? 4 : 3),
    tooLow: percent < HTV.minPercent,
    concOk: concUgPerMl >= HTV.plasmidUgPerMl[0] && concUgPerMl <= HTV.plasmidUgPerMl[1]
  };
}

export function htvCohort(avgGrams, n, percent = HTV.percentOfWeight) {
  const per = avgGrams * percent / 100;
  return { per, n, prepareMl: per * HTV.spare * n, spare: HTV.spare };
}

/* --- Ch 21, pooled library screening ------------------------- */

export const LIBRARY = {
  coverage: 500,               // the chapter's baseline: 500 copies of each sgRNA
  moi: 0.5,
  cellsPerReplicate: 8.0e7,
  totalCells: 1.6e8,
  replicates: 2,
  brunelloGuides: 77441,
  gecko2Guides: 123411
};

/* MOI is a Poisson mean, so the share of cells that take up at least one vector is
   1 − e^(−MOI), and some of those take up more than one. A cell with two guides
   reports a phenotype that belongs to neither of them on its own. */
export function transduction(moi, { functional = false } = {}) {
  if (functional) return { any: Math.min(1, moi), multiple: 0, multipleOfTransduced: 0, moi };
  const none = Math.exp(-moi);
  const one = moi * Math.exp(-moi);
  const any = 1 - none;
  const multiple = Math.max(0, any - one);
  return { any, one, multiple, multipleOfTransduced: any > 0 ? multiple / any : 0, moi };
}

export function screenCoverage({ cellsPerReplicate, moi, guides, functional = false }) {
  const t = transduction(moi, { functional });
  const transduced = cellsPerReplicate * t.any;
  const coverage = guides > 0 ? transduced / guides : 0;
  return {
    transduced, coverage, guides, cellsPerReplicate,
    meetsBaseline: coverage >= LIBRARY.coverage,
    shortfall: Math.max(0, LIBRARY.coverage - coverage),
    multipleOfTransduced: t.multipleOfTransduced,
    cellsNeeded: guides * LIBRARY.coverage / Math.max(1e-9, t.any)
  };
}
