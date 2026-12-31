// Pure models for the eight problems. No drawing code. Units are in the names.
// Every constant marked "book" is printed in Methods in Molecular Biology vol. 49,
// Plant Gene Transfer and Expression Protocols, ed. H. Jones (Humana Press).
// Constants marked "added" were chosen for this lesson and are labelled on the page.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---------- 1. Leaf disks to expressors (ch. 3, Gallois and Marinho, pp. 39, 43, 44, 45-46)
export const DISK = {
  perConstruct: 80,   // book p. 42, Note 7: "Allow 80 disks per construct"
  perDish: 8,         // book p. 42
  rootPct: 75,        // book p. 43: rooted plantlets are "approx 75% of the initial number of green shoots"
  bleachPct: 10,      // book p. 46, Note 10: "around 10% of the shoots bleach on antibiotic selection in rooting media"
  silentPct: 40,      // book p. 44 and p. 45, Note 7: "up to 40%" of kanamycin-resistant plants do not express the cotransferred gene
  wantExpressors: 10, // book p. 45, Note 7: "at least 10 expressors should be generated for a given construct"
  shootPct: 40,       // ADDED. The book gives no shoot rate per disk.
  seedTest: 100,      // book p. 44: "sow at least 100 of them"
};
export const SELECT = {
  kanamycin: { reg: 100, root: 100, seed: 400, unit: "mg/L" }, // book pp. 39, 44, 46
  hygromycin: { reg: 50, root: 50, seed: null, unit: "mg/L" }, // book p. 39 (pBIB-HYG)
};
export const CEFOTAXIME = 200;  // book p. 41, mg/L, to kill Agrobacterium
export const AUGMENTIN = 200;   // book p. 45, Note 9, mg/L, added to cefotaxime if needed

export function leafDisk({ disks, shootPct, rootPct, silentPct, marker }) {
  const dishes = Math.ceil(disks / DISK.perDish);
  const shoots = (disks * shootPct) / 100;          // one shoot taken per disk (book p. 43)
  const rooted = (shoots * rootPct) / 100;          // true transformants: they root under selection
  const bleached = (shoots * DISK.bleachPct) / 100; // escapes, book p. 46
  const expressors = (rooted * (100 - silentPct)) / 100;
  const perShoot = (rootPct / 100) * ((100 - silentPct) / 100);
  const disksNeeded = perShoot > 0 && shootPct > 0 ? Math.ceil(DISK.wantExpressors / (perShoot * (shootPct / 100))) : Infinity;
  const shootsNeeded = perShoot > 0 ? Math.ceil(DISK.wantExpressors / perShoot) : Infinity;
  return {
    dishes, shoots, rooted, bleached, expressors, perShoot,
    disksNeeded, shootsNeeded,
    enough: expressors >= DISK.wantExpressors - 1e-9,
    unaccounted: shoots - rooted - bleached, // the book's 75% and 10% leave a gap; see the page
    agent: SELECT[marker].reg, seedAgent: SELECT[marker].seed, marker,
  };
}

// ---------- 2. Gold, DNA and shots (ch. 9, Barcelo and Lazzeri, pp. 114, 116, 118, 121)
export const GUN = {
  goldMgPerMl: 40,     // book p. 116: 40 mg dry gold in 1 mL ethanol
  aliquotUl: 50,       // book p. 118: a 50 uL aliquot holds 2 mg
  dnaUl: 5, dnaUgPerUl: 1, // book p. 118
  ethanolUl: 85,       // book p. 118: redissolve in 85 uL ethanol
  perShotUl: 5,        // book p. 118: 5 uL per bombardment
  bookPerShotUg: 117,  // book p. 118: "117 ug particles per shot"
  bookShots: 16,       // book p. 121, Note 13: "enough DNA-coated particles for 16 bombardments"
  bookUsable: 10,      // book p. 121, Note 13: "a maximum of 10 bombardments usually can be achieved"
  disks: [650, 900, 1100, 1350, 1550], // book p. 121, Note 15, psi
  gapRupture: 2.5, gapScreen: 0.8, gapTarget: 5.5, // book p. 121, Note 15, cm
  g418StockMgPerMl: 10, g418StockMl: 10, mediumL: 1, agaroseL: 1, // book p. 114
  bookG418: 50,        // book p. 116: final 50 mg/L in selection medium
};
// book p. 113-114 yields, transgenic plants per bombardment
export const TARGET = {
  tritordeumInflor: { lo: 0.5, hi: 0.5, explants: [3, 6], what: "inflorescence pieces" },
  barleyScutellum: { lo: 1, hi: 1, explants: [20, 30], what: "immature embryos" },
  wheatScutellum: { lo: 0.2, hi: 0.3, explants: [20, 25], what: "immature embryos" },
};
export function bombard({ goldMgPerMl, aliquotUl, ethanolUl, perShotUl, shots, target, psi }) {
  const goldUg = goldMgPerMl * aliquotUl;          // mg/mL x uL = ug
  const dnaUg = GUN.dnaUl * GUN.dnaUgPerUl;
  const perShotUg = (goldUg * perShotUl) / ethanolUl;
  const dnaPerShotUg = (dnaUg * perShotUl) / ethanolUl;
  const shotsInTube = Math.floor(ethanolUl / perShotUl);
  const t = TARGET[target];
  const plantsLo = shots * t.lo, plantsHi = shots * t.hi;
  const g418 = (GUN.g418StockMgPerMl * GUN.g418StockMl) / (GUN.mediumL + GUN.agaroseL);
  return {
    goldUg, dnaUg, perShotUg, dnaPerShotUg, shotsInTube,
    goldUsedUg: perShotUg * shots, dnaUsedUg: dnaPerShotUg * shots,
    enoughGold: shots <= shotsInTube,
    plantsLo, plantsHi, explants: t.explants, what: t.what,
    explantsLo: shots * t.explants[0], explantsHi: shots * t.explants[1],
    g418, psi, inDiskRange: GUN.disks.includes(psi),
    gap: GUN.gapRupture + GUN.gapScreen + GUN.gapTarget,
  };
}

// ---------- 3. Protoplasts: the pulse and the two efficiencies (ch. 7, Lazzeri, pp. 96, 101, 103-104)
export const PROTO = {
  gapCm: 0.4,           // book p. 101: 4 mm electrode spacing = 0.4 cm
  farad: 960,           // book p. 101: 960 uF
  transientV: 150, stableV: [90, 110], // book p. 101
  bookTransientVcm: 375, bookStableVcm: [225, 275], // book p. 101
  absLo: 2.5e-5, absHi: 10e-5,  // book p. 96, absolute efficiency, per cell treated
  relLo: 5e-4, relHi: 20e-4,    // book p. 96, relative efficiency, per dividing cell
  pegPct: 25,           // book p. 103, Note 8: final PEG concentration ca. 25%
  g418Ul: 180, g418StockMgPerMl: 1, totalMl: 7.5, bookG418: 25, // book p. 101
  cellsLo: 1e6, cellsHi: 4e6, // book p. 97: 1-4 x 10^6 protoplasts per tube
  dnaUlPeg: 50, dnaUlEp: 25, dnaUgPerUl: 1, // book pp. 97, 100
  densityLo: 0.25e6, densityHi: 1e6, // book p. 101: plating density per mL
};
// plating efficiency implied by the book's own pair of efficiencies
export const PLATING_PCT = (PROTO.absLo / PROTO.relLo) * 100; // = 5
export function protoplast({ cells, volts, method, plating, absEff }) {
  const field = volts / PROTO.gapCm;
  const dividing = (cells * plating) / 100;
  const transformants = cells * absEff;
  const relEff = dividing > 0 ? transformants / dividing : 0;
  const dnaUg = (method === "peg" ? PROTO.dnaUlPeg : PROTO.dnaUlEp) * PROTO.dnaUgPerUl;
  const g418 = (PROTO.g418Ul * 1e-3 * PROTO.g418StockMgPerMl) / (PROTO.totalMl * 1e-3); // mg/L
  const g418Mg = PROTO.g418Ul * 1e-3 * PROTO.g418StockMgPerMl;
  const zone = method === "peg" ? "peg"
    : field >= PROTO.bookStableVcm[0] - 1e-9 && field <= PROTO.bookStableVcm[1] + 1e-9 ? "stable"
    : Math.abs(field - PROTO.bookTransientVcm) < 1e-9 ? "transient" : "off";
  const pulseMs = zone === "transient" ? [80, 90] : zone === "stable" ? [150, 200] : null; // book p. 101
  return {
    field, dividing, transformants, relEff, dnaUg, g418, g418Mg, zone, pulseMs,
    dnaPerMillion: dnaUg / (cells / 1e6),
    inBookAbs: absEff >= PROTO.absLo - 1e-12 && absEff <= PROTO.absHi + 1e-12,
    inBookRel: relEff >= PROTO.relLo - 1e-12 && relEff <= PROTO.relHi + 1e-12,
  };
}

// ---------- 4. The GUS well (ch. 10, Hull and Devic, pp. 128, 130-132, 138-139)
export const GUSA = {
  wellUl: 200, substrateUl: 100, substrateMm: 2, // book p. 130-131
  bookFinalMm: 1,                 // book p. 130: final 4-MUG 1 mM
  ceilFlu: 2500, ceilUm: 200, ceilNmol: 40,  // book p. 131: linear to ~2500 fl.u = 200 uM = 40 nmol/200 uL
  floorNm: 200, floorPmol: 40,    // book p. 131: lower limit 200 nM = 40 pmol/200 uL
  proteinLo: 1, proteinHi: 30,    // book p. 139, Note 9: 5 uL of extract holds 1-30 ug protein
  inhibitUg: 50, inhibitUl: 250,  // book p. 139, Note 9: over 50 ug in 250 uL may inhibit
  exNm: 365, emNm: 455,           // book p. 129
  seedsMg: [2, 5], bufferUl: 300, // book p. 130: 2-5 mg seed ground in 150 + 150 uL
};
export function gusWell({ extractUl, proteinUgPerUl, activity, minutes }) {
  const bufferUl = GUSA.wellUl - GUSA.substrateUl - extractUl;
  const finalMm = (GUSA.substrateMm * GUSA.substrateUl) / GUSA.wellUl;
  const proteinUg = extractUl * proteinUgPerUl;
  const ratePmolMin = proteinUg * activity;       // pmol 4-MU per minute in the well
  const madePmol = ratePmolMin * minutes;
  const ceilPmol = GUSA.ceilNmol * 1000;
  const pctCeil = (madePmol / ceilPmol) * 100;
  const tToCeil = ratePmolMin > 0 ? ceilPmol / ratePmolMin : Infinity;
  const tToFloor = ratePmolMin > 0 ? GUSA.floorPmol / ratePmolMin : Infinity;
  const concUm = madePmol / GUSA.wellUl;  // 1 pmol/uL is 1 umol/L
  const flu = Math.min(GUSA.ceilFlu, (concUm / GUSA.ceilUm) * GUSA.ceilFlu);
  const zone = madePmol < GUSA.floorPmol ? "under" : madePmol > ceilPmol ? "over" : "ok";
  return {
    bufferUl, finalMm, proteinUg, ratePmolMin, madePmol, madeNmol: madePmol / 1000,
    pctCeil, tToCeil, tToFloor, concUm, flu, zone,
    standard: proteinUg > 0 ? ratePmolMin / proteinUg : 0, // pmol 4-MU / ug protein / min
    bookProtein: proteinUg >= GUSA.proteinLo - 1e-9 && proteinUg <= GUSA.proteinHi + 1e-9,
    crowded: proteinUg > GUSA.inhibitUg,
    fits: bufferUl >= 0,
  };
}

// ---------- 5. CAT specific activity (ch. 11, Davey, Blackhall and Power, pp. 144-147)
export const CAT = {
  AVOGADRO: 6.02e23,            // book p. 147
  gbqPerMmol: 1.85, kbqPerMl: 925, // book p. 145, Amersham CFA754
  labelUl: 0.5, coldUl: 9.5, coldMm: 1, // book p. 146, step 8
  extractUl: 180, acCoAUl: 10, acCoAMm: 10, // book p. 146
  proteinLo: 4, proteinHi: 20,  // book p. 146, step 7: 4.0-20 ug protein
  minUgPerMl: 25,               // book p. 146, Note 2
  hours: 1,                     // book p. 146, step 9
  spotUl: 10, dissolveUl: 20,   // book p. 146, steps 13-14
  detectMu: 10,                 // book p. 144: detection limit 10 mU CAT for both methods
  catUnitNmolPerMin: 1,         // ADDED: Sigma's definition, 1 U = 1 nmol/min. The chapter does not define its unit.
};
// concentration of the labelled stock implied by its own catalogue figures
export const LABEL_MM = (CAT.kbqPerMl * 1e3) / (CAT.gbqPerMmol * 1e9) * 1e3; // = 0.5 mM
export function catAssay({ acetylPct, proteinUg, spotUl, hours, countPct }) {
  const labelNmol = CAT.labelUl * LABEL_MM;          // nmol of labelled chloramphenicol
  const coldNmol = CAT.coldUl * CAT.coldMm;          // nmol of unlabelled
  const totalNmol = labelNmol + coldNmol;
  const volUl = CAT.extractUl + CAT.labelUl + CAT.coldUl + CAT.acCoAUl;
  const totalUm = (totalNmol / volUl) * 1000;
  const bqAdded = CAT.labelUl * CAT.kbqPerMl;        // kBq/mL x uL = Bq
  const dpm10 = bqAdded * 600;                       // disintegrations in 10 min from the whole label
  const counted10 = dpm10 * (countPct / 100);
  const coldMolecules = coldNmol * 1e-9 * CAT.AVOGADRO;
  const R = counted10 > 0 ? coldMolecules / counted10 : 0;
  const spotFrac = spotUl / CAT.dissolveUl;
  const N = counted10 * (acetylPct / 100) * spotFrac; // disintegrations counted in the product spots
  const M = proteinUg * spotFrac;                     // book p. 147: M is corrected for the fraction spotted
  const pmolPerUgH = M > 0 && hours > 0 ? ((N * R) / (CAT.AVOGADRO * M * hours)) * 1e12 : 0;
  // with 1 U = 1 nmol/min, 1 mU = 1 pmol/min = 60 pmol/h
  const muPerUg = pmolPerUgH / (60 * CAT.catUnitNmolPerMin);
  return {
    labelNmol, coldNmol, totalNmol, totalUm, volUl, bqAdded, dpm10, counted10,
    coldMolecules, R, N, M, spotFrac,
    acetylNmol: totalNmol * (acetylPct / 100),
    pmolPerUgH, muPerUg,
    bookProtein: proteinUg >= CAT.proteinLo - 1e-9 && proteinUg <= CAT.proteinHi + 1e-9,
  };
}

// ---------- 6. Copy number from a Southern blot (ch. 13, Sabelli and Shewry, pp. 167-169)
export const SOUTH = {
  bpPg: 1.036e-9,     // book p. 168 (c): mass of one base pair, in pg
  wheat1C: 17.3,      // book p. 168 (a): 1C DNA complement of bread wheat cv. Chinese Spring
  loadUg: 8,          // book p. 168 (b): 8 ug DNA per lane
  plasmidBp: 3714,    // book p. 168 (d): pKAP1a in its vector
  bookGenomes: 4.62e5, // book p. 168 (b)
  bookPgPerCopy: 1.77, // book p. 169 (e)
  ladder: [0.5, 2, 5, 10], // book p. 168, Fig. 1: reference lanes, copies per haploid genome
  bandLo: 1, bandHi: 15,   // book p. 168, Fig. 1 caption: bands read as 1 to 15 copies
  digestUgLo: 2, digestUgHi: 10, enzymeUPerUg: 6, digestUl: 50, // book p. 164
  gelPct: 0.8, etBrUgMl: 0.5, voltsPerCm: [2, 5],               // book p. 164
  probeDpmMl: 5e5, reuse: [6, 8],                               // book pp. 165, 167
};
export function southern({ loadUg, oneCpg, plasmidBp, bandPg }) {
  const genomes = (loadUg * 1e6) / oneCpg;             // ug -> pg, divided by the 1C mass
  const pgPerCopy = genomes * SOUTH.bpPg * plasmidBp;
  const ladder = SOUTH.ladder.map((c) => ({ copies: c, pg: c * pgPerCopy }));
  const copies = pgPerCopy > 0 ? bandPg / pgPerCopy : 0;
  return {
    genomes, pgPerCopy, ladder, copies,
    inLadder: copies >= SOUTH.ladder[0] - 1e-9 && copies <= SOUTH.ladder[3] + 1e-9,
    enzymeU: loadUg * SOUTH.enzymeUPerUg,
    inProtocol: loadUg >= SOUTH.digestUgLo - 1e-9 && loadUg <= SOUTH.digestUgHi + 1e-9,
  };
}

// ---------- 7. Does the T-DNA travel with the mutation? (ch. 5, Topping et al., pp. 71-72)
// Each case is the book's own expectation for one active T-DNA locus.
export const CASES = {
  t2: { kanR: 3 / 4, kanS: 1 / 4, dead: 0, mutant: 0 },                  // book p. 71, step 1
  t2mut: { kanR: 3 / 4, kanS: 1 / 4, dead: 0, mutant: 1 / 4 },           // book p. 71, step 1, non-selective plate
  t3linked: { kanR: 1, kanS: 0, dead: 0, mutant: 1 },                    // book p. 71, step 2, homozygous parent
  t3self: { kanR: 3 / 4, kanS: 1 / 4, dead: 0, mutant: 1 / 4 },          // book p. 71, step 2, kanR wild-type parent selfed
  lethal: { kanR: 1 / 2, kanS: 1 / 4, dead: 1 / 4, mutant: 0 },          // book p. 71, step 3
  f1: { kanR: 3 / 4, kanS: 1 / 4, dead: 0, mutant: 1 / 4 },              // book p. 72, step 5
};
export const TDNA = { seeds: 200, flowerPct: 80, viabilityPct: 70, transformants: 2500, rootsPerPlate: 300, seedlings: 40 };
export function segregate({ seeds, which, loci }) {
  const c = CASES[which];
  const dead = seeds * c.dead;
  const alive = seeds - dead;
  // Of the seeds that come up, what share carries at least one working nptII copy?
  // One active locus in a selfed heterozygote: 3 in 4. With `loci` independent loci
  // (ADDED, to show what a second insert does), the share with none is (1/4)^loci.
  let kanSFrac;
  if (which === "t3linked") kanSFrac = 0;                       // homozygous parent: every seedling resistant
  else if (which === "lethal") kanSFrac = 1 / 3;                 // of the 3 that germinate, 1 lacks the T-DNA
  else kanSFrac = Math.pow(1 / 4, loci);
  const kanS = alive * kanSFrac, kanR = alive - kanS;
  const mutant = seeds * c.mutant;
  return {
    dead, alive, kanR, kanS, mutant,
    kanRPct: alive > 0 ? (kanR / alive) * 100 : 0,
    kanSPct: alive > 0 ? (kanS / alive) * 100 : 0,
    deadPct: c.dead * 100,
    ratio: kanS > 0 ? kanR / kanS : Infinity,
    loci: which === "t2" || which === "t2mut" ? loci : 1,
  };
}

// ---------- 8. The NPTII standard curve and the 32-P dose (ch. 12, Curtis, Power and Davey, pp. 150-155)
export const NPT = {
  stockUgPerMl: 1,    // book p. 155: 1 ug NPTII/mL
  aUl: 6.3, aMl: 8.4, // book p. 155: 6.3 uL into 8.4 mL of 1X dilution buffer
  steps: [[1.6, 0.8], [1.0, 1.0], [0.4, 0.6]], // book p. 155: mL carried over, mL of buffer added
  wellUl: 200,        // book p. 155, read per 200 uL
  bookPg: [150, 100, 50, 20], // book p. 155
  linearLo: 20, linearHi: 150, // book p. 157, Note 13
  proteinUgPerMl: 400, dilutions: [10, 25, 50, 100], // book p. 155, step 4 and step 7
  // the 32-P dot blot
  bufferMl: 4.936, atpUl: 5, neoUl: 7, nafUl: 50, labelUl: 1.5, uCi: 15, // book p. 152
  perSampleUl: 20, proteinUg: 5,  // book p. 154, steps 5 and 7
  bookDose: 0.045,  // book p. 150: the improved dot blot needs 0.045 uCi/sample
  peiDose: 0.18,    // book p. 151
  gelDose: 45,      // book p. 150
};
export function nptCurve({ stockUgPerMl, aUl, aMl, wellUl }) {
  const ng = aUl * 1e-3 * stockUgPerMl * 1e3;       // ng of NPTII taken from the stock
  const volMl = aMl + aUl * 1e-3;
  let perMl = ng / volMl;                            // ng/mL
  const out = [{ name: "A", perMl, pg: perMl * (wellUl * 1e-3) * 1000 }];
  for (const [carry, add] of NPT.steps) {
    perMl = (perMl * carry) / (carry + add);
    out.push({ name: String.fromCharCode(65 + out.length), perMl, pg: perMl * (wellUl * 1e-3) * 1000 });
  }
  // The book's own chain lands at 149.9 and 20.0 pg, so it brushes both ends of its
  // stated 20-150 pg range. Half a picogram of slack keeps that from reading as a fault.
  const slack = 0.5;
  return out.map((s) => ({ ...s, inRange: s.pg >= NPT.linearLo - slack && s.pg <= NPT.linearHi + slack }));
}
export function nptDose({ uCi, perSampleUl, bufferMl }) {
  const mixUl = bufferMl * 1000 + NPT.atpUl + NPT.neoUl + NPT.nafUl + NPT.labelUl;
  const perUl = uCi / mixUl;
  const dose = perUl * perSampleUl;
  return {
    mixUl, mixMl: mixUl / 1000, dose,
    samples: Math.floor(mixUl / perSampleUl),
    vsGel: dose > 0 ? NPT.gelDose / dose : Infinity,
    vsPei: dose > 0 ? NPT.peiDose / dose : Infinity,
    vsBook: dose / NPT.bookDose,
  };
}
