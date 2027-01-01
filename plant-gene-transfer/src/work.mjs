// "Work it through": the arithmetic for each bench, written out with the current control values.
import { n, sig, sci } from "./strings.mjs";

export const WORK = [
  // 1. leaf disks
  (s, r, M) => [
    `${n(s.disks)} disks at ${n(M.DISK.perDish)} to a dish is <b>${n(r.dishes)} dishes</b> of co-cultivation medium.`,
    `Of those disks, ${n(s.shootPct)}% give a green shoot, and the chapter says to take only one shoot per disk, so that is ${n(s.disks)} &times; ${n(s.shootPct / 100, 2)} = <b>${n(r.shoots, 1)} shoots</b>.`,
    `${n(s.rootPct)}% of them form roots on ${s.marker === "kanamycin" ? "kanamycin at 100 mg/L" : "hygromycin at 50 mg/L"}: ${n(r.shoots, 1)} &times; ${n(s.rootPct / 100, 2)} = <b>${n(r.rooted, 1)} true transformants</b>. About ${n(M.DISK.bleachPct)}% of the shoots bleach instead, ${n(r.bleached, 1)} of them; those are escapes.`,
    `${n(s.silentPct)}% of the rooted plants carry the marker but not a working copy of your gene, so ${n(r.rooted, 1)} &times; ${n(1 - s.silentPct / 100, 2)} = <b>${n(r.expressors, 1)} expressors</b>.`,
    r.enough
      ? `That clears the chapter&rsquo;s ten. In one line: ${n(s.disks)} &times; ${n(s.shootPct / 100, 2)} &times; ${n(s.rootPct / 100, 2)} &times; ${n(1 - s.silentPct / 100, 2)} = ${n(r.expressors, 1)}.`
      : `That is short of ten. At these rates you would need ${Number.isFinite(r.disksNeeded) ? n(r.disksNeeded) + " disks" : "a different vector"}, or ${Number.isFinite(r.shootsNeeded) ? n(r.shootsNeeded) + " green shoots" : "a change in one of the rates"}.`,
    `Every shoot still has to be checked: only a Southern blot or a PCR shows whether the DNA is there, and only an assay shows whether it works.`,
  ],
  // 2. the gun
  (s, r, M) => [
    `The aliquot holds ${n(s.goldMgPerMl)} mg/mL &times; ${n(s.aliquotUl)} &micro;L = <b>${n(r.goldUg / 1000, 2)} mg</b> of gold, and takes ${n(r.dnaUg, 1)} &micro;g of plasmid DNA.`,
    `After the wash it all goes into ${n(s.ethanolUl)} &micro;L of ethanol, so each microlitre carries ${n(r.goldUg / s.ethanolUl, 1)} &micro;g of gold.`,
    `A ${n(s.perShotUl)} &micro;L load is therefore ${n(r.goldUg, 0)} &times; ${n(s.perShotUl)}/${n(s.ethanolUl)} = <b>${n(r.perShotUg, 1)} &micro;g of gold</b> and ${n(r.dnaPerShotUg, 3)} &micro;g of DNA on the macrocarrier.${Math.abs(r.perShotUg - M.GUN.bookPerShotUg) < 1 ? " The chapter prints 117 &micro;g." : ""}`,
    `${n(s.ethanolUl)} &micro;L at ${n(s.perShotUl)} &micro;L a shot is ${n(r.shotsInTube)} loads; the chapter allows 16 and says ten is the usual maximum, because ethanol evaporates while you work and the later shots get heavier.`,
    `Helium bursts the ${n(s.psi)} psi disk and drives the macrocarrier 2.5 cm onto the stopping screen; the gold goes on alone for the last 5.5 cm, through 0.8 cm of screen gap.`,
    `${n(s.shots)} bombardments of ${r.what} use ${n(r.explantsLo)} to ${n(r.explantsHi)} explants and should give ${n(r.plantsLo, 1)}${r.plantsLo === r.plantsHi ? "" : " to " + n(r.plantsHi, 1)} transgenic plants, which then go onto G418 at ${n(r.g418)} mg/L.`,
  ],
  // 3. protoplasts
  (s, r, M) => [
    `${n(s.volts)} V across a 4 mm gap is ${n(s.volts)} / ${n(M.PROTO.gapCm, 1)} cm = <b>${n(r.field)} V/cm</b>.${r.zone === "stable" ? " That is inside the 225 to 275 V/cm the chapter uses for stable transformation, with a 150 to 200 ms pulse." : r.zone === "transient" ? " That is the 375 V/cm the chapter uses for transient expression, with an 80 to 90 ms pulse." : r.zone === "peg" ? " With PEG the field does not apply: the final PEG concentration of about 25% does the work." : " That is outside both of the chapter&rsquo;s windows."}`,
    `Of ${sci(s.cells)} protoplasts treated, ${n(s.plating)}% go on to form a microcallus: ${sci(r.dividing)} dividing cells.`,
    `At an absolute efficiency of ${sci(s.absEff5 * 1e-5)}, ${sci(s.cells)} &times; ${sci(s.absEff5 * 1e-5)} = <b>${n(r.transformants, 1)} transformed colonies</b>.`,
    `Counted against the dividing cells instead, that is ${n(r.transformants, 1)} / ${sci(r.dividing)} = <b>${sci(r.relEff)}</b>.${r.inBookRel ? " Inside the chapter&rsquo;s 5 to 20 &times; 10<sup>&minus;4</sup>." : ""} The two efficiencies differ by exactly the plating efficiency.`,
    `Selection: ${n(M.PROTO.g418Ul)} &micro;L of a 1 mg/mL G418 stock is ${n(r.g418Mg, 2)} mg, and in ${n(M.PROTO.totalMl, 1)} mL of agarose and medium that is <b>${n(r.g418, 1)} mg/L</b>. The chapter calls it 25 mg/L.`,
    `${s.method === "peg" ? `The PEG route puts in ${n(r.dnaUg)} &micro;g of plasmid` : `The electroporation route puts in ${n(r.dnaUg)} &micro;g of plasmid`}, ${n(r.dnaPerMillion, 1)} &micro;g per million protoplasts; the chapter says both transient and stable efficiency improve with a high DNA-to-protoplast ratio.`,
  ],
  // 4. the GUS well
  (s, r, M) => [
    `The well is ${n(M.GUSA.substrateUl)} &micro;L of 2 mM 4-MUG + ${n(r.bufferUl)} &micro;L of buffer + ${n(s.extractUl)} &micro;L of extract = ${n(M.GUSA.wellUl)} &micro;L, so the substrate ends at ${n(r.finalMm, 2)} mM.`,
    `That extract carries ${n(s.extractUl)} &times; ${n(s.proteinUgPerUl, 1)} = <b>${n(r.proteinUg, 1)} &micro;g of protein</b>.${r.bookProtein ? " Inside the 1 to 30 &micro;g the chapter quotes for 5 &micro;L of seed extract." : r.crowded ? " Above the 50 &micro;g in 250 &micro;L that the chapter says may inhibit GUS itself." : " Outside the range the chapter quotes for 5 &micro;L of seed extract."}`,
    `At ${n(s.activity)} pmol per &micro;g per minute, the well makes ${n(r.proteinUg, 1)} &times; ${n(s.activity)} = <b>${n(r.ratePmolMin, 1)} pmol of 4-MU a minute</b>.`,
    `After ${n(s.minutes)} minutes that is ${n(r.madePmol, 1)} pmol, ${n(r.pctCeil, 2)}% of the 40 nmol at the top of the scale.`,
    r.zone === "over" ? `The reading saturated after about ${n(r.tToCeil, 1)} minutes, so the number means only &ldquo;more than 40 nmol&rdquo;. Use less extract or read earlier.`
      : r.zone === "under" ? `That is below the 40 pmol floor; the instrument would need about ${n(r.tToFloor, 1)} minutes to see anything at all.`
      : `Between the floor and the ceiling, so the reading means something. It would hit the top at about ${n(r.tToCeil, 1)} minutes.`,
    `Divide the rate by the protein and you have the chapter&rsquo;s unit: <b>${n(r.standard, 1)} pmol 4-MU per &micro;g protein per minute</b>.`,
  ],
  // 5. CAT
  (s, r, M) => [
    `The label is 925 kBq/mL at 1.85 GBq/mmol, so the stock is ${n(M.LABEL_MM, 2)} mM. ${n(M.CAT.labelUl, 1)} &micro;L of it is ${n(r.labelNmol, 2)} nmol, beside ${n(r.coldNmol, 1)} nmol of unlabelled chloramphenicol: ${n(r.totalNmol, 2)} nmol in ${n(r.volUl)} &micro;L, or ${n(r.totalUm, 1)} &micro;M.`,
    `That label puts out ${n(r.bqAdded, 0)} disintegrations a second, ${sci(r.dpm10)} in ten minutes. At ${n(s.countPct)}% counting efficiency, ${sci(r.counted10)} of them are seen.`,
    `<var>R</var> is the unlabelled molecules divided by those counts: ${sci(r.coldMolecules)} / ${sci(r.counted10)} = <b>${sci(r.R)}</b>.`,
    `${n(s.acetylPct)}% of the chloramphenicol is acetylated and you spot ${n(s.spotUl)} &micro;L of ${n(M.CAT.dissolveUl)}, so the product spots hold <var>N</var> = ${sci(r.N)} counts and the protein behind them is <var>M</var> = ${n(r.M, 1)} &micro;g.`,
    `<var>N</var> &middot; <var>R</var> / (<var>A</var> &middot; <var>M</var> &middot; <var>t</var>) &times; 10<sup>12</sup> = ${sci(r.N)} &times; ${sig(r.R, 3)} / (6.02 &times; 10<sup>23</sup> &times; ${n(r.M, 1)} &times; ${n(s.hours, 2)}) &times; 10<sup>12</sup> = <b>${n(r.pmolPerUgH, 1)} pmol per &micro;g per hour</b>.`,
    `With 1 U = 1 nmol/min, which is a definition from outside the chapter, that is ${n(r.muPerUg, 2)} mU per &micro;g of protein.${r.bookProtein ? "" : " The chapter&rsquo;s reaction takes 4 to 20 &micro;g of protein, so this is outside it."}`,
  ],
  // 6. copy number
  (s, r, M) => [
    `${n(s.loadUg, 1)} &micro;g is ${sci(s.loadUg * 1e6)} pg. Divided by a 1C content of ${n(s.oneCpg, 1)} pg, the lane holds <b>${sci(r.genomes)} haploid genomes</b>.${Math.abs(s.loadUg - 8) < 0.01 && Math.abs(s.oneCpg - 17.3) < 0.01 ? " The chapter writes 4.62 &times; 10<sup>5</sup>." : ""}`,
    `One base pair weighs 1.036 &times; 10<sup>&minus;9</sup> pg, so a ${n(s.plasmidBp)} bp plasmid molecule weighs ${sci(M.SOUTH.bpPg * s.plasmidBp)} pg.`,
    `To match one copy in every one of those genomes you load ${sci(r.genomes)} &times; ${sci(M.SOUTH.bpPg * s.plasmidBp)} = <b>${n(r.pgPerCopy, 2)} pg</b>.${Math.abs(s.loadUg - 8) < 0.01 && Math.abs(s.oneCpg - 17.3) < 0.01 && Math.abs(s.plasmidBp - 3714) < 1 ? " The chapter prints 1.77 pg; its own figures give 1.78." : ""}`,
    `The ladder of the chapter&rsquo;s figure follows from that one number: ${M.SOUTH.ladder.map((c, i) => `${c} ${c === 1 ? "copy" : "copies"} = ${n(r.ladder[i].pg, 2)} pg`).join(", ")}.`,
    `A band of ${n(s.bandPg, 2)} pg therefore reads as <b>${n(r.copies, 1)} copies</b> per haploid genome${r.inLadder ? "" : ", which is off the ends of the ladder &mdash; add a reference lane rather than extrapolate"}.`,
    `The digest itself: ${n(s.loadUg, 1)} &micro;g at 6 U/&micro;g is ${n(r.enzymeU)} units overnight in 50 &micro;L.${r.inProtocol ? "" : " The chapter&rsquo;s protocol digests 2 to 10 &micro;g, so this load is outside it."}`,
  ],
  // 7. segregation
  (s, r, M) => {
    const name = { t2: "T2 seeds on kanamycin", t2mut: "T2 seeds on medium without kanamycin", t3self: "T3 seeds from a resistant wild-type parent", t3linked: "T3 seeds from a homozygous mutant parent", lethal: "T3 seeds from a parent heterozygous for both" }[s.which];
    return [
      `You plate ${n(s.seeds)} ${name}.`,
      r.dead > 0 ? `A quarter of them, ${n(r.dead, 1)} seeds, are homozygous for the embryo-lethal mutation and never germinate. You cannot see them; you can only notice that ${n(r.alive, 1)} came up.` : `All ${n(r.alive, 1)} germinate: nothing here is lethal before the seedling stage.`,
      s.which === "t3linked" ? `The parent is homozygous for both the T-DNA and the mutation, so every seedling carries both: <b>100% resistant</b> and 100% mutant.`
        : s.which === "lethal" ? `Of the three survivors in four, two carry one copy of the insert and one carries none: <b>${n(r.kanRPct, 1)}% resistant, ${n(r.kanSPct, 1)}% sensitive</b>. The chapter writes 66% and 33%. That is a 2 : 1 ratio, not 3 : 1, and the missing class is the one you cannot count.`
        : `With ${n(r.loci)} active ${r.loci === 1 ? "locus" : "loci"}, the share inheriting none is (1/4)<sup>${n(r.loci)}</sup> = ${n(0.25 ** r.loci, 4)}: <b>${n(r.kanR, 1)} resistant to ${n(r.kanS, 1)} sensitive</b>, a ratio of ${Number.isFinite(r.ratio) ? n(r.ratio, 2) : "\u221e"} : 1.`,
      r.mutant > 0 ? `On the plate without kanamycin, a single recessive mutation shows in a quarter of the seedlings: ${n(r.mutant, 1)} of ${n(s.seeds)}.` : `This cross is scored on kanamycin, so the mutant phenotype is not what you are counting here.`,
      `${r.loci === 1 ? "A clean 3 : 1 is the evidence for one active insert." : "Above one locus the resistance ratio stops telling you about any single insert, because either one confers resistance."} Southern blots should confirm whatever the ratios suggest.`,
      `${n(s.seeds)} seeds is a small sample. Treat these as expectations to compare counts against, not as the counts themselves.`,
    ];
  },
  // 8. standards and dose
  (s, r, M) => [
    `${n(s.aUl, 1)} &micro;L of a ${n(s.stockUgPerMl, 1)} &micro;g/mL stock is ${n(s.aUl * s.stockUgPerMl, 2)} ng of NPTII. In ${n(s.aMl, 2)} mL of buffer that is ${n(r.curve[0].perMl, 3)} ng/mL, so a 200 &micro;L well holds <b>${n(r.pgA, 1)} pg</b>: standard A.`,
    `B takes 1.6 mL of A into 0.8 mL of buffer, two thirds: ${n(r.pgB, 1)} pg. C halves B: ${n(r.pgC, 1)} pg. D takes 0.4 mL of C into 0.6 mL, two fifths: <b>${n(r.pgD, 1)} pg</b>.`,
    `${n(r.inRange)} of the four fall in the assay&rsquo;s linear range of 20 to 150 pg per well. The chapter&rsquo;s own chain lands at 149.9 and 20.0, so it just brushes both ends.`,
    `Plant extracts go in beside them, undiluted and at 1:10, 1:25, 1:50 and 1:100, so that at least one dilution lands on the curve.`,
    `The companion dot blot: ${n(s.uCi)} &micro;Ci of [<sup>32</sup>P]-ATP in an assay mixture of ${n(r.mixMl, 3)} mL, with ${n(s.perSampleUl)} &micro;L to each sample, is <b>${n(r.dose, 3)} &micro;Ci a sample</b>.`,
    `That is about ${n(r.vsGel, 0)} times less than the 45 &micro;Ci a sample of the old gel assays. The chapter gives the dot blot as 0.045 &micro;Ci, which would make the chromatographic method&rsquo;s 0.18 &micro;Ci exactly four times higher; its own materials give ${n(r.dose, 3)}, which makes it ${n(r.vsPei, 1)} times. Both figures are in the chapter.`,
  ],
];
