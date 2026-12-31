// Models for the Plant Gene Silencing lesson.
//
// Every function here is pure: numbers in, numbers out, no drawing.
// Each block cites the page of
//   K. S. Mysore and M. Senthil-Kumar (eds.), Plant Gene Silencing: Methods
//   and Protocols, Methods in Molecular Biology 1287 (Humana/Springer, 2015)
// that the rule or the measured value comes from. Printed book pages, not PDF
// pages. Values marked ADDED in the lesson text are not from the book.

const round = (value, places = 3) => {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
};

/* ------------------------------------------------------------------ *
 * 1. Dicing: which Dicer-like enzyme, which small RNA length
 *    Ch 1 p. 8 (DCL3 -> 24 nt), Ch 4 pp. 68-69 (DCL4 -> 21 nt,
 *    DCL2 -> 22 nt, DCL3 -> 24 nt inactive on mRNA, DCL1 both),
 *    Ch 3 p. 54 (DCL4 cuts at 21-nt intervals), Ch 7 pp. 105-106 and
 *    Ch 22 p. 295 (the machinery makes 21, 22 and 24 nt small RNAs).
 * ------------------------------------------------------------------ */

export const DICERS = {
  DCL1: { size: 21, note: "makes both miRNAs and siRNAs; very small role, if any, in antiviral defence (p. 69)" },
  DCL2: { size: 22, note: "takes over when DCL4 is blocked by a viral suppressor (pp. 65, 68)" },
  DCL3: { size: 24, note: "24-nt viRNAs are induced but inactive on homologous mRNA; they act through DNA methylation (pp. 8, 69)" },
  DCL4: { size: 21, note: "predominant in antiviral defence; cuts at 21-nt intervals (pp. 54, 68)" },
};

export function dice({ length, dicer = "DCL4", dcl4Knockout = false }) {
  // Ch 4 p. 68: in dcl4, 21-nt siRNAs are abolished and 22- to 24-nt species appear.
  const working = dcl4Knockout && dicer === "DCL4" ? "DCL2" : dicer;
  const size = DICERS[working].size;
  const pieces = Math.floor(length / size);
  return {
    working,
    size,
    pieces,
    leftover: length - pieces * size,
    windows: Math.max(0, length - size + 1), // distinct guides of that length along the duplex
    cleavesMrna: working !== "DCL3",
  };
}

/* ------------------------------------------------------------------ *
 * 2. Designing the silencing insert for a DNA VIGS vector
 *    Ch 16 p. 219 (total foreign DNA 500-750 bp; extensive silencing
 *    from only 200-400 bp of plant-homologous sequence),
 *    p. 220 (silencing can occur without 21-nt stretches of homology, but
 *    extensive silencing needs a transcript of at least a few hundred bp),
 *    p. 224 (amplify a unique region 500-700 nt long),
 *    p. 231 Note 7 (only 200 bp is needed to silence GFP),
 *    p. 233 Fig. 3 (a 466-bp EX1 fragment; 468 bp of non-homologous DNA).
 * ------------------------------------------------------------------ */

export const INSERT_WINDOWS = [
  { vector: "CLCrV (cotton, DNA virus)", chapter: 16, page: 219, low: 500, high: 750, note: "total foreign DNA; 200-400 bp of it homologous to the plant gene" },
  { vector: "BSMV (barley stripe mosaic)", chapter: 2, page: 28, low: 128, high: 584, note: "comparable efficiency across the range; silencing lasted to the next generation with 80-125 nt inserts" },
  { vector: "PVX (potato virus X)", chapter: 2, page: 28, low: 33, high: 33, note: "fragments as small as 33 nt triggered significant PDS silencing" },
  { vector: "hairpin in a virus vector", chapter: 2, page: 28, low: 40, high: 80, note: "per repeat, for TMV, BSMV and TYMV hairpin constructs" },
  { vector: "RTBV (rice)", chapter: 15, page: 216, low: 300, high: 600, note: "best results; a few reports used 60 to 800 nt" },
  { vector: "TRV (N. benthamiana)", chapter: 18, page: 249, low: 200, high: 1200, note: "do not exceed 1,200 bp total; amplify a 250-350 bp region per gene" },
  { vector: "hpRNAi transgene", chapter: 7, page: 115, low: 250, high: 400, note: "optimum trigger length for hairpin RNAi vectors" },
  { vector: "mismatched inverted repeat", chapter: 22, page: 302, low: 200, high: 350, note: "222 bp was used; a balance of silencing efficiency against off-targets" },
  { vector: "TRV in Arabidopsis (rubbing)", chapter: 17, page: 235, low: 500, high: 500, note: "a partial fragment of about 500 bp" },
];

export function insert({ goi, tag }) {
  const total = goi + tag;
  const window = INSERT_WINDOWS[0];
  return {
    total,
    goi,
    tag,
    inWindow: total >= window.low && total <= window.high,
    homologousInWindow: goi >= 200 && goi <= 400, // Ch 16 p. 219
    tagReadable: tag >= 200, // Ch 16 p. 231 Note 7: 200 bp is enough to silence GFP
    guides: Math.max(0, goi - 21 + 1), // 21-nt windows of perfect homology to the plant gene
    overLong: total > window.high,
    underLong: total < window.low,
  };
}

/* ------------------------------------------------------------------ *
 * 3. The hairpin cassette
 *    Ch 7 p. 109: a 405-bp AtPDS fragment corresponding to nt 128-532;
 *    the third intron of Arabidopsis Actin 11 (U27981.1, nt 1,957-2,111)
 *    as the spacer; p. 110: a 273-bp fragment carrying the whole of
 *    Arabidopsis miR159a; p. 115 Note 4: 250-400 bp is the optimum
 *    trigger; Note 6: the amiRNA itself is 21 nt.
 *    p. 114 Note 13: hydrolyse a probe to an average of 50 nucleotides,
 *    T = (L - 0.05) / (0.11 x L x 0.05) with L the probe length in kb.
 * ------------------------------------------------------------------ */

export function hairpin({ armFrom, armTo, intronFrom, intronTo }) {
  const arm = armTo - armFrom + 1;
  const intron = intronTo - intronFrom + 1;
  return {
    arm,
    intron,
    cassette: arm * 2 + intron,
    duplex: arm, // base pairs of double-stranded stem after the intron is spliced out
    armInOptimum: arm >= 250 && arm <= 400, // Ch 7 p. 115 Note 4
    guides: Math.max(0, arm - 21 + 1),
  };
}

export function probeHydrolysis(kb) {
  // Ch 7 p. 114 Note 13. Minutes at 60 C in 200 mM carbonate buffer.
  if (kb <= 0) return { minutes: NaN, hours: NaN, valid: false };
  const minutes = (kb - 0.05) / (0.11 * kb * 0.05);
  return { minutes: round(minutes, 1), hours: round(minutes / 60, 2), valid: kb > 0.05 };
}

/* ------------------------------------------------------------------ *
 * 4. Off-target prediction, and dsRNA already in food
 *    Ch 3 p. 52: 10,752 genes predicted as off-targets at a 79 % identity
 *    threshold against 347 validated off-targets, only 23 in common,
 *    "about 99 % false-positive and 93 % false-negative prediction rates".
 *    Ch 3 p. 47: the seed region is 2-7/8 nt from the 5' end; a full match
 *    is about 21 nt and a seed match 6-7 nt.
 *    Ch 5 p. 89: of more than eight million long dsRNAs predicted in corn,
 *    soy, rice, lettuce and tomato, 38,682 (0.5 %) had complementarity
 *    with human gene transcripts.
 * ------------------------------------------------------------------ */

export function prediction({ predicted, validated, common }) {
  const falsePositive = predicted > 0 ? ((predicted - common) / predicted) * 100 : NaN;
  const falseNegative = validated > 0 ? ((validated - common) / validated) * 100 : NaN;
  return {
    predicted,
    validated,
    common,
    falsePositive: round(falsePositive, 2),
    falseNegative: round(falseNegative, 2),
    missed: validated - common,
    spurious: predicted - common,
  };
}

export function dietaryShare({ hits, total }) {
  return { percent: round((hits / total) * 100, 3) };
}

/* ------------------------------------------------------------------ *
 * 5. Agroinoculation dose
 *    Ch 11 p. 151 (buffer recipe by mass), p. 153 (glycerol stock
 *    700 uL culture + 300 uL of 70 % glycerol), p. 154 (dilute to a final
 *    OD600 of 2.0; leave 3-4 h; mix the two components 1:1).
 *    Ch 13 p. 186 Note 14: 0.5-1.0 is the usual range for the HIGS assay
 *    and 0.6-0.75 was optimal; higher gives a hypersensitive reaction with
 *    necrosis, lower gives too little delivery.
 *    Ch 15 pp. 211, 216: harvest at OD600 0.6-0.8, resuspend to 0.6-1.0,
 *    100 uL per rice plant; ODs above and below that range reduce
 *    silencing efficiency.
 *    Ch 16 p. 227: resuspend to OD600 1.5, mix A and B 1:1, ~0.5 mL per
 *    plant. Ch 17 p. 240: OD600 2, 20 uL per leaf.
 *    Ch 18 p. 246: resuspend a 200 mL culture to OD600 0.5.
 *    Ch 19 p. 258: 2.5 mL of culture and 0.5 mL of resuspension per plant.
 *    Ch 20 p. 275: OD600 1.5, 1:1 with pTRV1.
 * ------------------------------------------------------------------ */

export const OD_TARGETS = [
  { chapter: 11, page: 154, host: "N. benthamiana, MR VIGS", od: [2.0, 2.0] },
  { chapter: 13, page: 186, host: "wheat, HIGS", od: [0.6, 0.75], band: [0.5, 1.0] },
  { chapter: 15, page: 211, host: "rice, RTBV", od: [0.6, 1.0] },
  { chapter: 16, page: 227, host: "cotton cotyledon, CLCrV", od: [1.5, 1.5] },
  { chapter: 17, page: 240, host: "Arabidopsis, rubbing", od: [2.0, 2.0] },
  { chapter: 18, page: 246, host: "N. benthamiana seedling, TRV", od: [0.5, 0.5] },
  { chapter: 20, page: 275, host: "cotton, VIGS library", od: [1.5, 1.5] },
];

export function dose({ cultureMl, odMeasured, odTarget, plants, perPlantMl }) {
  const resuspendMl = odTarget > 0 ? (cultureMl * odMeasured) / odTarget : Infinity;
  const needMl = plants * perPlantMl; // the 1:1 mix each plant receives
  const perComponentMl = needMl / 2; // each of the two Agrobacterium cultures supplies half
  return {
    resuspendMl: round(resuspendMl, 2),
    fold: round(odMeasured / odTarget, 2),
    needMl: round(needMl, 2),
    perComponentMl: round(perComponentMl, 2),
    enough: resuspendMl >= perComponentMl,
    shortMl: round(Math.max(0, perComponentMl - resuspendMl), 2),
    // Ch 13 p. 186 Note 14
    zone: odTarget > 1.0 ? "above the HIGS band" : odTarget >= 0.6 && odTarget <= 0.75 ? "optimal for HIGS" : odTarget >= 0.5 ? "inside the HIGS band" : "below the HIGS band",
  };
}

// Ch 11 p. 151: mg of solid into a volume, read back as mM.
export const REAGENTS = {
  "MgCl2": { mw: 95.21, mg: 9.521, ml: 10, stated: 10, unit: "mM" },
  "MES": { mw: 213.2, mg: 21.32, ml: 10, stated: 10, unit: "mM" },
  "acetosyringone": { mw: 196.2, mg: 192.6, ml: 10, stated: 100, unit: "mM" },
};

export function molarity({ mg, mw, ml }) {
  const mmol = mg / mw;
  return { mM: round((mmol / (ml / 1000)) * 1, 3) };
}

export function glycerolStock({ cultureUl, glycerolUl, glycerolPercent }) {
  // Ch 11 p. 153: 700 uL of overnight culture + 300 uL of sterile 70 % glycerol.
  const total = cultureUl + glycerolUl;
  return { total, finalPercent: round((glycerolUl * glycerolPercent) / total, 2) };
}

/* ------------------------------------------------------------------ *
 * 6. The syringe vacuum
 *    Ch 18 p. 247: fill a stoppered 60 mL syringe with 20 mL of
 *    Agrobacterium, invert, set the air volume to about 10 mL, stopper it,
 *    then pull the plunger to an air volume of 20 mL, "which corresponds
 *    to a vacuum of 50 kPa, for 10 s", then break the vacuum quickly.
 *    p. 251 Note 10: breaking it slowly lets the air back into the leaf;
 *    a rapid break lets Agrobacterium in instead.
 * ------------------------------------------------------------------ */

export const ATMOSPHERE_KPA = 101.325;

export function syringe({ airStartMl, airPulledMl, ambientKpa = ATMOSPHERE_KPA }) {
  // Boyle's law at constant temperature: P0 * V0 = P1 * V1.
  const absolute = (ambientKpa * airStartMl) / airPulledMl;
  return {
    absoluteKpa: round(absolute, 2),
    suctionKpa: round(ambientKpa - absolute, 2),
    ratio: round(airPulledMl / airStartMl, 3),
    // leaf air spaces expand by the same ratio while the vacuum is held
    leafExpansion: round(airPulledMl / airStartMl, 3),
  };
}

/* ------------------------------------------------------------------ *
 * 7. Reading the knockdown
 *    (a) Ch 16 p. 229: once the control band first shows at cycle X, a
 *        silenced product that appears at X+1 is a twofold reduction in
 *        mRNA, X+2 fourfold, X+3 eightfold.
 *        p. 233 Note 18: ChlI becomes clearly visible at cycle 27 and
 *        GAPDH at cycle 22.
 *    (b) Ch 16 p. 233 Note 20: normalise the gene of interest to EIF5 and
 *        divide silenced by non-silenced. Relative expression of EX1 was
 *        0.654 at 6 DPA and 0.096 at 15 DPA, so 65 % and 10 % of the
 *        message was present; the tissue was silenced by 35 % and 90 %.
 *    (c) Ch 15 p. 215: analyse real-time data with the comparative Ct
 *        (2^-ddCt) method. Ch 12 p. 173: expression in control-transformed
 *        roots is the calibrator and is taken as 100 %.
 * ------------------------------------------------------------------ */

export function cycleShift({ shift }) {
  const fold = 2 ** shift;
  return {
    fold,
    remainingPercent: round(100 / fold, 3),
    silencedPercent: round(100 - 100 / fold, 3),
  };
}

export function densitometry({ goiSilenced, refSilenced, goiControl, refControl }) {
  const normSilenced = goiSilenced / refSilenced;
  const normControl = goiControl / refControl;
  const relative = normSilenced / normControl;
  return {
    normSilenced: round(normSilenced, 4),
    normControl: round(normControl, 4),
    relative: round(relative, 4),
    remainingPercent: round(relative * 100, 1),
    silencedPercent: round((1 - relative) * 100, 1),
  };
}

export function deltaDeltaCt({ ctTargetSilenced, ctRefSilenced, ctTargetControl, ctRefControl }) {
  const dSilenced = ctTargetSilenced - ctRefSilenced;
  const dControl = ctTargetControl - ctRefControl;
  const ddct = dSilenced - dControl;
  const fold = 2 ** -ddct;
  return {
    dSilenced: round(dSilenced, 3),
    dControl: round(dControl, 3),
    ddct: round(ddct, 3),
    fold: round(fold, 4),
    remainingPercent: round(fold * 100, 2), // control-transformed roots = 100 %, Ch 12 p. 173
    silencedPercent: round((1 - fold) * 100, 2),
  };
}

/* ------------------------------------------------------------------ *
 * 8. Drought readouts
 *    Ch 18 p. 249: RWC = (Mass1 - Mass3) / (Mass2 - Mass3) x 100, where
 *    Mass1 is the leaf weighed straight off the plant, Mass2 after 24 h
 *    with the petiole in deionised water, Mass3 after drying at 65 C.
 *    p. 248: transpiration by the gravimetric method, the pot sealed and
 *    the plant weighed every 5 min for at least an hour, with leaf area
 *    from a photograph, giving water loss per area over time.
 *    p. 245 and p. 250 Note 5: drought is applied as 5-40 % (w/v)
 *    PEG-6000, 50 mL per 5 cm pot, measured over 1-12 h; Fig. 3 on p. 248
 *    plots PEG-6000 in g/L against osmotic pressure in bar.
 * ------------------------------------------------------------------ */

export const WATER_G_PER_MOL = 18.015;

export function relativeWaterContent({ fresh, turgid, dry }) {
  const span = turgid - dry;
  if (!(span > 0)) return { rwc: NaN, valid: false, reason: "turgid mass must exceed dry mass" };
  const rwc = ((fresh - dry) / span) * 100;
  return {
    rwc: round(rwc, 1),
    valid: fresh >= dry && fresh <= turgid,
    waterG: round(fresh - dry, 3),
    capacityG: round(span, 3),
    deficit: round(100 - rwc, 1),
  };
}

export function transpiration({ lossG, minutes, leafAreaCm2 }) {
  const seconds = minutes * 60;
  const areaM2 = leafAreaCm2 / 10000;
  if (!(seconds > 0) || !(areaM2 > 0)) return { rate: NaN, valid: false };
  const mmol = (lossG / WATER_G_PER_MOL) * 1000;
  return { rate: round(mmol / (areaM2 * seconds), 3), mmol: round(mmol, 2), valid: true };
}

export function pegStrength({ percentWv, potMl = 50 }) {
  // 5-40 % (w/v) is the book's range (Ch 18 p. 245); % (w/v) is g per 100 mL.
  const gPerL = percentWv * 10;
  return { gPerL, gramsInPot: round((percentWv / 100) * potMl, 2), inBookRange: percentWv >= 5 && percentWv <= 40 };
}

/* ------------------------------------------------------------------ *
 * 9. The VIGS library coverage ledger
 *    Ch 20 p. 277 Note 13: each ligation gave 4,000-8,000 colonies,
 *    an average of about 6,000; 300 ligations gave about 1.9 x 10^6
 *    transformants; the cotton genome has about 41,000 protein-coding
 *    genes, so the library is about 46x coverage.
 *    Note 15: 57 pools were saved - 11 of about 2.4 x 10^3 colonies,
 *    40 of 4 x 10^4 and 6 of 5 x 10^4 - averaging about 3 x 10^4 a pool.
 *    p. 273: at least 2 x 10^6 colonies (about 66 pools) are needed.
 *    p. 267 (abstract): "about 50x coverage".
 * ------------------------------------------------------------------ */

export const POOL_LEDGER = [
  { pools: 11, each: 2400 },
  { pools: 40, each: 40000 },
  { pools: 6, each: 50000 },
];

export function library({ ligations, perLigation, genes, perPool }) {
  const transformants = ligations * perLigation;
  return {
    transformants,
    coverage: round(transformants / genes, 1),
    pools: Math.round(transformants / perPool),
    poolsCeil: Math.ceil(transformants / perPool),
  };
}

export function poolLedger(rows = POOL_LEDGER) {
  const pools = rows.reduce((sum, row) => sum + row.pools, 0);
  const colonies = rows.reduce((sum, row) => sum + row.pools * row.each, 0);
  return { pools, colonies, average: Math.round(colonies / pools) };
}

/* ------------------------------------------------------------------ *
 * 10. Hairy-root transformation yield
 *     Ch 12 p. 175 Note 13: 50-100 seedlings for a detailed phenotypic
 *     analysis. Note 17: cotransformation in Medicago at 20 C is twice as
 *     efficient as at 25 C. Note 18: with acetosyringone the efficiency is
 *     40-50 % transformed roots per plant, without it only 10-20 %.
 * ------------------------------------------------------------------ */

export function hairyRoots({ seedlings, acetosyringone, celsius }) {
  const band = acetosyringone ? [40, 50] : [10, 20];
  const factor = celsius <= 20 ? 1 : 0.5; // 20 C is twice as efficient as 25 C
  const low = band[0] * factor;
  const high = band[1] * factor;
  return {
    band,
    factor,
    lowPercent: round(low, 1),
    highPercent: round(high, 1),
    rootsLow: Math.round((seedlings * low) / 100),
    rootsHigh: Math.round((seedlings * high) / 100),
    note: celsius <= 20 ? "20 C: the book's figure" : "25 C: half as efficient (p. 175 Note 17)",
  };
}

/* ------------------------------------------------------------------ *
 * 11. Bisulfite mismatching of the sense arm
 *     Ch 22 p. 302 Note 2: the trigger used was 222 bp; 200-350 bp is the
 *     working range. Note 5: choose clones with 40-60 % C-to-T mutations;
 *     optimise by pulling samples off the 64 C step at 5, 10, 15 and
 *     30 min. p. 299: 120-360 ng of fragment in 20 uL into 130 uL of
 *     conversion reagent, 98 C then 64 C for 2.5 h.
 * ------------------------------------------------------------------ */

export function mismatchArm({ lengthBp, cytosineFraction, convertedPercent }) {
  const cytosines = Math.round(lengthBp * cytosineFraction);
  const converted = Math.round((cytosines * convertedPercent) / 100);
  return {
    cytosines,
    converted,
    mismatchesPer100bp: round((converted / lengthBp) * 100, 2),
    inRecommended: convertedPercent >= 40 && convertedPercent <= 60,
    lengthInRange: lengthBp >= 200 && lengthBp <= 350,
  };
}

export function bisulfiteDilution({ dnaNg, dnaUl, reagentUl }) {
  const total = dnaUl + reagentUl;
  return { total, ngPerUl: round(dnaNg / total, 3), fold: round(total / dnaUl, 2) };
}
