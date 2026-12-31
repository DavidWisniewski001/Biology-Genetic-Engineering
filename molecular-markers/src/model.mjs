/* Models for the Molecular Markers lesson.
   Pure functions: numbers in, numbers out. No drawing, no DOM.
   Every value marked BOOK comes from R. J. Henry (ed.), Molecular Markers in
   Plants, Wiley-Blackwell, 2013, with the page it is on. Values marked ADDED
   were chosen for the lesson and are not in the book. */

/* ---------------- Chapter 3: pooled amplicon sequencing ---------------- */

/* BOOK p.43, Equation 3.1:  c = (o x q) / (p x n x b)
   o  data output of the run, in bases
   q  proportion of bases retained as high quality
   p  ploidy
   n  individuals pooled
   b  bases sequenced (the target the reads must cover) */
export function coverage({ oGb, q, p, n, b }) {
  const o = oGb * 1e9;
  const denom = p * n * b;
  if (!(denom > 0)) return { c: 0, defined: false };
  return { c: (o * q) / denom, defined: true };
}

/* BOOK p.43 (Harismendy et al. 2009, as cited there): the least coverage that
   lets a real polymorphism be told apart from a sequencing error. */
export const MIN_COVERAGE = { r454: 34, solid: 101, illumina: 110 };

/* How many individuals can share one run and still clear the platform's line.
   Rearranged from Equation 3.1; no new numbers. */
export function poolLimit({ oGb, q, p, b, floor }) {
  const d = p * b * floor;
  return d > 0 ? (oGb * 1e9 * q) / d : 0;
}

/* BOOK p.45: share of the run that lands on amplicon ends rather than on the
   middle of the target. Roche 454 5%; ABI SOLiD up to 11% after an end
   depletion protocol; Illumina GA as much as 50% of total bases sequenced. */
export const END_SHARE = { r454: 0.05, solid: 0.11, illumina: 0.5 };

/* BOOK p.47: a 600 bp library gave more uniform coverage than a 200 bp one,
   and 5'-blocked primers helped too (Harismendy and Frazer 2009). The book
   gives no number for either, so the relief below is ADDED for the lesson and
   is shown beside the book's own figure, never in place of it. */
export const RELIEF_ADDED = { insert600: 0.4, blockedPrimers: 0.4 };

export function endBias({ platform, c, insert600 = false, blocked = false }) {
  const share = END_SHARE[platform];
  let kept = 1;
  if (insert600) kept *= 1 - RELIEF_ADDED.insert600;
  if (blocked) kept *= 1 - RELIEF_ADDED.blockedPrimers;
  const shareIfFixed = share * kept;
  return {
    share,
    shareIfFixed,
    internalBook: c * (1 - share),
    internalIfFixed: c * (1 - shareIfFixed),
    fixesApplied: insert600 || blocked,
  };
}

/* ---------------- Chapter 2 and 4: the platforms ---------------- */

/* BOOK Table 2.1, p.25, with the run figures on pp.26-28 and the transcript
   read lengths on p.60 (chapter 4). readMax is the longest read the table
   gives; gbPerRun is the output the text states for the named instrument. */
export const PLATFORMS = {
  sanger: {
    name: "Sanger (AB 3730)", readMax: 800, readLabel: "800 bases/read",
    gbPerRun: null, runLabel: "very low yield for large projects",
    errPct: [0.1, 1], errKind: "substitution", page: "p.25",
  },
  r454: {
    name: "454 (Roche)", readMax: 1000, readLabel: "400-1000 bases/read",
    gbPerRun: null, runLabel: "more than 1 000 000 reads per run (GS FLX Titanium, p.26)",
    errPct: [1, 1], errKind: "indel, from homopolymers", page: "p.25",
  },
  illumina: {
    name: "Illumina HiSeq 2000", readMax: 250, readLabel: "100+100 or 150+150, up to 250",
    gbPerRun: 400, runLabel: "above 400 Gb per run, 7-8 days (p.27)",
    errPct: [0.1, 0.1], errKind: "substitution, in more than 85% of reads",
    page: "p.25, p.27",
  },
  gaiix: {
    name: "Illumina GAIIx", readMax: 150, readLabel: "up to 150 bases/read",
    gbPerRun: 80, runLabel: "80 Gb per run (p.27)",
    errPct: [0.1, 0.1], errKind: "substitution", page: "p.27",
  },
  solid: {
    name: "SOLiD 5500XL", readMax: 110, readLabel: "75+35 bases/read",
    gbPerRun: 300, runLabel: "up to 300 Gb per run at 99.99% accuracy (p.28)",
    errPct: [0.1, 0.1], errKind: "after double or triple sequencing", page: "p.25, p.28",
  },
  pacbio: {
    name: "PacBio SMRT", readMax: 1100, readLabel: "median 860-1100 bases/read",
    gbPerRun: null, runLabel: "fewer reads at high cost per Mb",
    errPct: [16, 16], errKind: "CG deletion, falling below 0.1% on re-reads",
    page: "p.25",
  },
  ion: {
    name: "Ion Torrent", readMax: 100, readLabel: "more than 100 bases/read",
    gbPerRun: null, runLabel: "about 2 hours a run, about $750 in consumables (p.143)",
    errPct: [0.5, 2.5], errKind: "indel", page: "p.25, p.143",
  },
};

/* BOOK p.60: read lengths used for transcript work, and the length of an
   average eukaryotic mRNA that a read has to sit inside. */
export const RNA_READS = { r454: [250, 400], illumina: [50, 100], solid: [35, 50] };
export const MRNA_BP = 1000;

/* How many runs a job needs. Equation 3.1 rearranged for o, then divided by
   the platform's stated output. No new numbers. */
export function runsNeeded({ p, n, b, targetC, q, platform }) {
  const needGb = (p * n * b * targetC) / q / 1e9;
  const per = PLATFORMS[platform]?.gbPerRun;
  return { needGb, gbPerRun: per, runs: per ? needGb / per : null };
}

/* ---------------- Chapter 4: transcriptome discovery and validation ------- */

/* BOOK p.63 unless noted. Each study as the chapter reports it. */
export const RNA_STUDIES = {
  maize: {
    label: "Maize shoot apical meristem, 454 (Barbazuk et al.)",
    reads: "260 000 and 280 000 ESTs from two inbred lines",
    putative: 36000, putativeAtLeast: true, afterFilter: 7000,
    subset: 110, validatedPct: 85, page: "p.63",
  },
  eucalyptus: {
    label: "Eucalyptus grandis, 21 genotypes pooled, 454 (Novaes et al. 2008)",
    reads: "148 Mbp of 454 ESTs assembled",
    putative: 23742, afterFilter: 23742, subset: 337, validatedPct: 83, page: "p.63",
  },
  wheat: {
    label: "Hexaploid wheat, two lines, 454 (Akhunov et al. 2010)",
    reads: "11 700 and 8700 contigs; 2500 assigned to a homeologous genome",
    putative: 1000, afterFilter: 1000, subset: null, validatedPct: null, page: "p.63",
  },
  arabidopsis: {
    label: "Arabidopsis, 15-25 fold depth, Illumina (Ossowski et al. 2008)",
    reads: "reference accession and two divergent accessions",
    putative: 823325, afterFilter: 823325, subset: null, validatedPct: null,
    indels: 79961, page: "p.63",
  },
};

/* BOOK p.59: in maize, 29% of transcripts carry a homopolymer run of 5 or
   more. 454 called homopolymer polymorphisms right 88.3% of the time against
   93.8% for other substitutions and indels (Eveland et al. 2008). */
export const HOMOPOLYMER = { shareOfTranscripts: 0.29, confirmHomo: 0.883, confirmOther: 0.938 };

export function homopolymerLoss({ snps, filterOn }) {
  const homo = snps * HOMOPOLYMER.shareOfTranscripts;
  const other = snps - homo;
  const kept = filterOn ? other : snps;
  const confirmed = filterOn
    ? other * HOMOPOLYMER.confirmOther
    : other * HOMOPOLYMER.confirmOther + homo * HOMOPOLYMER.confirmHomo;
  return { homo, other, kept, confirmed, dropped: filterOn ? homo : 0 };
}

/* ---------------- Chapter 9: hemi-SNPs in a polyploid ---------------- */

/* BOOK p.151, oilseed rape (Trick et al. 2009). A and C genome transcripts
   differ by about 3.5%; reads had to be 8-fold deep in each genotype. */
export const RAPE = {
  putative: 23330, assemblies: 9265, hemi: 21259, hemiPctBook: 91.2,
  trueSnp: 2071, divergencePct: 3.5, minDepth: 8, page: "p.151",
};

export function hemiSplit({ putative, hemi }) {
  const trueSnp = putative - hemi;
  return { trueSnp, hemiPct: (hemi / putative) * 100, truePct: (trueSnp / putative) * 100 };
}

/* BOOK p.152, sugarcane (Bundock et al. 2009): a SNP was kept at a minimum
   frequency of 4% with depth above 25 reads, or 5% with depth above 21. */
export const CANE = {
  amplicons: 307, q165: 1632, ij76: 1013,
  rules: [{ freqPct: 4, depth: 25 }, { freqPct: 5, depth: 21 }],
  validated: 209, evaluated: 213, validatedPctBook: 93, page: "p.152",
};

export function caneKeep({ freqPct, depth }) {
  return CANE.rules.some((r) => freqPct >= r.freqPct && depth > r.depth);
}

/* ---------------- Chapter 9: fixed SNP plexes (GoldenGate) ---------------- */

/* BOOK pp.153-154. Each row is a study as the chapter reports it. */
export const PLEXES = {
  barley: {
    label: "Barley, 102 genotypes (Rostoks et al. 2006)", size: 1524,
    passPct: 91, mapped: 1029, callFloorPct: null, monomorphic: null, page: "p.154",
  },
  soybean: {
    label: "Soybean, three RIL populations (Hyten et al. 2008)", size: 384,
    passed: 342, passPct: 89, callFloorPct: null, monomorphic: null, page: "p.154",
  },
  maize768: {
    label: "Maize 3'-UTR plex (Jones et al. 2009)", size: 768,
    passPct: 93.2, callFloorPct: 70, monomorphic: null, page: "p.154",
  },
  maize1536: {
    label: "Maize drought candidate plex, 632 accessions (Yan et al. 2009)",
    size: 1536, passed: 1311, passPct: 85, callFloorPct: 80, monomorphic: 82,
    lines: 632, tropical: 351, temperate: 281, haplotypes: 1749, coreLines: 212,
    page: "p.154",
  },
};

export function plexYield({ size, passPct, monomorphic = 0 }) {
  const passed = (size * passPct) / 100;
  return { passed, informative: Math.max(0, passed - monomorphic), failed: size - passed };
}

/* ---------------- Chapter 9 and 10: genotyping by sequencing ------------- */

/* BOOK p.22: the rice genome is 389 Mb. */
export const RICE_MB = 389;

/* BOOK p.145-146, rice (Huang et al. 2009): 150 RILs, a 3 bp index and 33 bp
   mapped, 1 493 461 SNPs, an average density of 1 SNP every 40 Kbp.
   BOOK p.156 reports the same experiment as 1 226 791 SNPs "separated by an
   average of 40 Kbp", a 2334-bin recombination map and 49 QTLs. */
export const RICE_GBS = {
  rils: 150, snpsP146: 1493461, snpsP156: 1226791, spacingKbBook: 40,
  coverage: 0.02, bins: 2334, qtls: 49, indexBp: 3, mappedBp: 33,
};

/* Density per line: the SNP total is summed over every line in the family, so
   one line carries total / lines of them, spread over the genome. */
export function snpSpacing({ snpTotal, lines, genomeMb }) {
  const perLine = snpTotal / lines;
  return { perLine, spacingKb: (genomeMb * 1e6) / perLine / 1000 };
}

/* BOOK p.146, Yamamoto et al. 2010: 67 051 SNPs in one rice line, an average
   density of 1 per 5.7 Kbp. One line, so lines = 1. */
export const KOSHI = { snps: 67051, spacingKbBook: 5.7, arraySnps: 1917, cultivars: 151 };

/* BOOK Table 10.1, p.177: DNA each method asks for. */
export const DNA_NEED = {
  crops: { label: "CRoPS", ng: 300, per: "sample" },
  rrl: { label: "RRLs", ng: 25000, per: "pool" },
  rad: { label: "RAD-seq", ng: 300, per: "sample" },
  gbs: { label: "GBS", ng: 100, per: "sample" },
  msg: { label: "MSG", ng: 10, per: "sample" },
};

export function dnaNeeded({ method, samples }) {
  const m = DNA_NEED[method];
  const ng = m.per === "pool" ? m.ng : m.ng * samples;
  return { ng, ug: ng / 1000, perSample: m.ng, pooled: m.per === "pool" };
}

/* BOOK p.157, Elshire et al. 2011. */
export const ELSHIRE = {
  maize: { kept: 809651, biallelic: 25185, dominant: 584119, placed: 167494, unique: 133129, collinearPct: 91 },
  barley: { reads: 2.1e6, refMarkers: 2382, biallelic: 436, mapped: 24186, agreePct: 99, inOneLine: 4596 },
  minTimes: 5, inRilsPct: 20,
};

/* ---------------- Chapters 5 and 10: mapping and selection -------------- */

/* BOOK p.181: markers a genome-wide association study needs. */
export const GWAS_MARKERS = {
  arabidopsis: { label: "Arabidopsis", markers: 140000, note: "Kim et al. 2007" },
  grape: { label: "Grapevine", markers: 2e6, atLeast: true, note: "Myles et al. 2009" },
  maize: { label: "Diverse maize", markers: 1e7, upTo: 1.5e7, note: "Myles et al. 2009" },
};
/* BOOK pp.180-181: linkage mapping places a major gene in a 10-20 cM window
   with as few as 200 SSR markers. */
export const LINKAGE = { ssr: 200, windowCm: [10, 20] };

/* BOOK p.182: length of one breeding cycle. */
export const CYCLE_YEARS = {
  traditional: { label: "Traditional breeding", lo: 5, hi: 7 },
  mas: { label: "Marker-assisted selection", lo: 3, hi: 3 },
  gws: { label: "Genome-wide (genomic) selection", lo: 1, hi: 1 },
};

export function cyclesIn({ years, method }) {
  const c = CYCLE_YEARS[method];
  return { most: years / c.lo, least: years / c.hi, lo: c.lo, hi: c.hi };
}

/* BOOK p.76, rice association study (Huang et al. 2010). */
export const RICE_GWAS = { landraces: 517, snps: 3.5e6, traits: 14, variancePct: 36, knownLoci: 6 };

/* BOOK p.74, the submergence story. */
export const SUB1 = {
  days: 17, mostCultivars: "a few days", affectedMha: 16, costMusd: 600,
  yearsToSwarna: 2, yieldFactor: 2, page: "p.74",
};

/* ---------------- Chapter 8: heterosis ---------------- */

/* Mid-parent and high-parent heterosis, as percentages. */
export function heterosis({ p1, p2, f1 }) {
  const mid = (p1 + p2) / 2;
  const high = Math.max(p1, p2);
  return {
    mid, high,
    mph: mid > 0 ? ((f1 - mid) / mid) * 100 : 0,
    hph: high > 0 ? ((f1 - high) / high) * 100 : 0,
  };
}

/* BOOK p.128, bread wheat (BarbosaNeto, Sorrells and Cisar 1996). */
export const WHEAT_H = {
  lines: 112, clones: 41, fragments: 273, hybrids: 722, retested: 189,
  mphRange: [-20, 57], hphRange: [-22, 47], averagePct: 11.7,
  fragmentsSharedPct: 88, page: "p.128",
};
/* BOOK p.125, Arabidopsis (Meyer et al. 2004): 25 of 169 crosses showed
   significant mid-parent heterosis for shoot biomass, and heterosis did not
   track genetic distance. */
export const ARA_H = { crosses: 169, heterotic: 25, page: "p.125" };

/* ---------------- Chapter 7: barcodes and MOTUs ---------------- */

/* BOOK pp.108-109. ITS is about 650 bp; ITS1 about 180 bp; most studies
   cluster at 97-98% identity; Ustilago maydis varies by 0.5% within the
   species and Rhizoctonia bataticola by 17.3%. */
export const BARCODE = {
  itsBp: 650, its1Bp: 180, thresholdPct: [97, 98],
  singletonShare: 0.59, singletonArtefact: 0.81,
  dbWrongPct: [10, 21], unidentifiablePct: [32, 85],
  isolatesWanted: 10, page: "pp.108-109",
};
export const FUNGI = {
  ustilago: { label: "Ustilago maydis", varPct: 0.5 },
  rhizoctonia: { label: "Rhizoctonia bataticola", varPct: 17.3 },
};
/* BOOK p.108: 3.1-5.1 million fungal species, 2840-4170 years to describe
   them at the conventional rate. */
export const FUNGI_COUNT = { speciesM: [3.1, 5.1], years: [2840, 4170] };

export function motuGate({ thresholdPct, lenBp, varPct }) {
  const allowedPct = 100 - thresholdPct;
  const allowedBases = (allowedPct / 100) * lenBp;
  const varBases = (varPct / 100) * lenBp;
  /* At a 100% threshold the model breaks down: no mismatch is allowed, so
     the ratio below divides by zero. Report it as a limit, not a number. */
  if (allowedPct <= 0)
    return { allowedPct, allowedBases, varBases, oneMotu: varPct === 0, splits: null, atLimit: true };
  return {
    allowedPct, allowedBases, varBases,
    oneMotu: varPct <= allowedPct,
    splits: varPct <= allowedPct ? 1 : varPct / allowedPct,
    atLimit: false,
  };
}

export function singletons({ motus, drop }) {
  const single = motus * BARCODE.singletonShare;
  const artefact = single * BARCODE.singletonArtefact;
  return {
    single, artefact, real: single - artefact,
    kept: drop ? motus - single : motus,
    falseTaxaKept: drop ? 0 : artefact,
    realLost: drop ? single - artefact : 0,
  };
}
