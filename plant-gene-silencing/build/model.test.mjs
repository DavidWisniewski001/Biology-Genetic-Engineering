// Tests of model.mjs against the book's own printed answers.
//
// Source: K. S. Mysore and M. Senthil-Kumar (eds.), Plant Gene Silencing:
// Methods and Protocols, Methods in Molecular Biology 1287 (Humana/Springer,
// 2015). Page numbers are the printed book pages.
//
//   node --test model.test.mjs       (or: node model.test.mjs)

import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";

const near = (actual, expected, tolerance, what) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `${what}: got ${actual}, book says ${expected} (tolerance ${tolerance})`,
  );

/* --- 1. Dicer sizes, Ch 1 p. 8, Ch 3 p. 54, Ch 4 pp. 65, 68-69 --------- */

test("DCL4 releases 21-nt small RNAs (pp. 54, 68)", () => {
  assert.equal(M.dice({ length: 420, dicer: "DCL4" }).size, 21);
});

test("DCL2 releases 22-nt and DCL3 24-nt (pp. 8, 65, 69)", () => {
  assert.equal(M.dice({ length: 420, dicer: "DCL2" }).size, 22);
  assert.equal(M.dice({ length: 420, dicer: "DCL3" }).size, 24);
  assert.equal(M.dice({ length: 420, dicer: "DCL1" }).size, 21);
});

test("in dcl4 the 21-nt species is abolished and a 22-nt one appears (p. 68)", () => {
  const out = M.dice({ length: 420, dicer: "DCL4", dcl4Knockout: true });
  assert.equal(out.working, "DCL2");
  assert.equal(out.size, 22);
});

test("DCL3's 24-nt viRNAs do not cleave homologous mRNA (pp. 8, 69)", () => {
  assert.equal(M.dice({ length: 420, dicer: "DCL3" }).cleavesMrna, false);
  assert.equal(M.dice({ length: 420, dicer: "DCL4" }).cleavesMrna, true);
});

test("cleaving at 21-nt intervals: a 405-bp arm gives 19 pieces (p. 54; arm from p. 109)", () => {
  const out = M.dice({ length: 405, dicer: "DCL4" });
  assert.equal(out.pieces, 19); // 19 x 21 = 399
  assert.equal(out.leftover, 6);
  assert.equal(out.windows, 385);
});

/* --- 2. Insert design, Ch 16 pp. 219, 224, 231, 233 -------------------- */

test("the EX1 construct in Fig. 3 is a 466-bp fragment (p. 233)", () => {
  const out = M.insert({ goi: 466, tag: 0 });
  assert.equal(out.total, 466);
  assert.equal(out.guides, 446);
});

test("200-400 bp of homology plus a GFP tag lands in the 500-750 bp window (p. 219)", () => {
  const out = M.insert({ goi: 300, tag: 250 });
  assert.equal(out.total, 550);
  assert.equal(out.inWindow, true);
  assert.equal(out.homologousInWindow, true);
  assert.equal(out.tagReadable, true); // 200 bp silences GFP, p. 231 Note 7
});

test("too much homologous sequence pushes the total past 750 bp (p. 219)", () => {
  const out = M.insert({ goi: 700, tag: 250 });
  assert.equal(out.total, 950);
  assert.equal(out.overLong, true);
  assert.equal(out.homologousInWindow, false);
});

test("a 200-bp GFP fragment is the smallest readable tag (p. 231 Note 7)", () => {
  assert.equal(M.insert({ goi: 300, tag: 200 }).tagReadable, true);
  assert.equal(M.insert({ goi: 300, tag: 199 }).tagReadable, false);
});

test("the recorded vector windows match the pages they are cited from", () => {
  const byChapter = Object.fromEntries(M.INSERT_WINDOWS.map((w) => [w.vector, w]));
  assert.deepEqual(
    [byChapter["BSMV (barley stripe mosaic)"].low, byChapter["BSMV (barley stripe mosaic)"].high],
    [128, 584], // Ch 2 p. 28
  );
  assert.equal(byChapter["PVX (potato virus X)"].low, 33); // Ch 2 p. 28
  assert.deepEqual([byChapter["RTBV (rice)"].low, byChapter["RTBV (rice)"].high], [300, 600]); // Ch 15 p. 216
  assert.deepEqual([byChapter["TRV (N. benthamiana)"].low, byChapter["TRV (N. benthamiana)"].high], [200, 1200]); // Ch 18 p. 249
  assert.deepEqual([byChapter["hpRNAi transgene"].low, byChapter["hpRNAi transgene"].high], [250, 400]); // Ch 7 p. 115
});

/* --- 3. The hairpin cassette, Ch 7 pp. 109, 110, 114, 115 -------------- */

test("nt 128-532 of AtPDS is the book's 405-bp fragment (p. 109)", () => {
  const out = M.hairpin({ armFrom: 128, armTo: 532, intronFrom: 1957, intronTo: 2111 });
  assert.equal(out.arm, 405);
});

test("the Actin 11 third intron, nt 1,957-2,111, is 155 nt (p. 109)", () => {
  assert.equal(M.hairpin({ armFrom: 128, armTo: 532, intronFrom: 1957, intronTo: 2111 }).intron, 155);
});

test("the cassette is both arms plus the spacer, and the stem is one arm long (p. 109)", () => {
  const out = M.hairpin({ armFrom: 128, armTo: 532, intronFrom: 1957, intronTo: 2111 });
  assert.equal(out.cassette, 965); // 405 + 155 + 405
  assert.equal(out.duplex, 405);
});

test("405 bp sits inside the 250-400 bp optimum only just outside it (p. 115 Note 4)", () => {
  assert.equal(M.hairpin({ armFrom: 128, armTo: 532, intronFrom: 1957, intronTo: 2111 }).armInOptimum, false);
  assert.equal(M.hairpin({ armFrom: 1, armTo: 400, intronFrom: 1957, intronTo: 2111 }).armInOptimum, true);
});

test("probe hydrolysis to 50 nt takes 2-3 h for a few hundred bp (p. 114 Note 13)", () => {
  for (const kb of [0.273, 0.405, 0.5, 1.0]) {
    const hours = M.probeHydrolysis(kb).hours;
    assert.ok(hours >= 2 && hours <= 3, `${kb} kb took ${hours} h, book says 2-3 h`);
  }
});

/* --- 4. Off-target prediction, Ch 3 p. 52; food dsRNA, Ch 5 p. 89 ------ */

test("10,752 predicted, 347 validated, 23 shared: about 99 % false positive and 93 % false negative (p. 52)", () => {
  const out = M.prediction({ predicted: 10752, validated: 347, common: 23 });
  near(out.falsePositive, 99, 1, "false-positive rate");
  near(out.falseNegative, 93, 1, "false-negative rate");
  assert.equal(out.missed, 324);
  assert.equal(out.spurious, 10729);
});

test("38,682 of more than eight million plant dsRNAs match human transcripts: 0.5 % (p. 89)", () => {
  near(M.dietaryShare({ hits: 38682, total: 8000000 }).percent, 0.5, 0.05, "share of dsRNAs");
});

/* --- 5. Agroinoculation dose, Ch 11 pp. 151, 153; Ch 13 p. 186;
          Ch 15 pp. 211, 216; Ch 16 p. 227; Ch 19 p. 258 ---------------- */

test("9.521 mg of MgCl2 in 10 mL is the stated 10 mM (p. 151)", () => {
  const r = M.REAGENTS["MgCl2"];
  near(M.molarity(r).mM, r.stated, 0.05, "MgCl2");
});

test("21.32 mg of MES in 10 mL is the stated 10 mM (p. 151)", () => {
  const r = M.REAGENTS["MES"];
  near(M.molarity(r).mM, r.stated, 0.05, "MES");
});

test("192.6 mg of acetosyringone in 10 mL falls short of the stated 100 mM (p. 151)", () => {
  // The book's own recipe. At MW 196.20 this is 98.2 mM, not 100 mM; 196.2 mg
  // would give exactly 100 mM. The lesson reports both numbers.
  const r = M.REAGENTS["acetosyringone"];
  const got = M.molarity(r).mM;
  near(got, 98.17, 0.05, "acetosyringone as weighed");
  assert.ok(Math.abs(got - 100) > 1, "the gap from the stated 100 mM should be visible");
  near(M.molarity({ mg: 196.2, mw: 196.2, ml: 10 }).mM, 100, 0.01, "acetosyringone at 196.2 mg");
});

test("700 uL of culture with 300 uL of 70 % glycerol stores at 21 % glycerol (p. 153)", () => {
  near(M.glycerolStock({ cultureUl: 700, glycerolUl: 300, glycerolPercent: 70 }).finalPercent, 21, 0.01, "final glycerol");
});

test("concentrating 2.5 mL of culture into 0.5 mL per plant is a fivefold step (p. 258)", () => {
  const out = M.dose({ cultureMl: 2.5, odMeasured: 1.35, odTarget: 0.27, plants: 1, perPlantMl: 1 });
  near(out.resuspendMl, 12.5, 0.01, "resuspension volume");
  // Read the other way: 2.5 mL into 0.5 mL raises the density five times.
  near(2.5 / 0.5, 5, 0, "concentration factor");
});

test("a 200 mL culture harvested at OD 0.2 gives 80 mL at the book's OD 0.5 (p. 246)", () => {
  near(M.dose({ cultureMl: 200, odMeasured: 0.2, odTarget: 0.5, plants: 5, perPlantMl: 0.5 }).resuspendMl, 80, 0.01, "resuspension volume");
});

test("OD 0.6-0.75 is flagged optimal and OD 1.5 as above the HIGS band (p. 186 Note 14)", () => {
  assert.equal(M.dose({ cultureMl: 50, odMeasured: 1, odTarget: 0.7, plants: 1, perPlantMl: 1 }).zone, "optimal for HIGS");
  assert.equal(M.dose({ cultureMl: 50, odMeasured: 1, odTarget: 1.5, plants: 1, perPlantMl: 1 }).zone, "above the HIGS band");
  assert.equal(M.dose({ cultureMl: 50, odMeasured: 1, odTarget: 0.3, plants: 1, perPlantMl: 1 }).zone, "below the HIGS band");
});

test("100 uL per rice plant: 40 plants need 4 mL of mix, 2 mL from each culture (p. 212)", () => {
  const out = M.dose({ cultureMl: 100, odMeasured: 0.7, odTarget: 0.8, plants: 40, perPlantMl: 0.1 });
  near(out.needMl, 4, 0.001, "mix needed");
  near(out.perComponentMl, 2, 0.001, "per component");
  assert.equal(out.enough, true);
});

/* --- 6. The syringe vacuum, Ch 18 p. 247 ------------------------------ */

test("pulling 10 mL of trapped air out to 20 mL reads as a 50 kPa vacuum (p. 247)", () => {
  const out = M.syringe({ airStartMl: 10, airPulledMl: 20 });
  near(out.absoluteKpa, 50, 1, "absolute pressure in the barrel");
});

test("the leaf's air spaces expand by the same ratio the plunger pulls (p. 247, p. 251 Note 10)", () => {
  assert.equal(M.syringe({ airStartMl: 10, airPulledMl: 20 }).leafExpansion, 2);
  assert.equal(M.syringe({ airStartMl: 10, airPulledMl: 10 }).leafExpansion, 1);
});

test("no pull means no vacuum, and the ends of the range stay finite", () => {
  near(M.syringe({ airStartMl: 10, airPulledMl: 10 }).suctionKpa, 0, 0.01, "suction with no pull");
  const hard = M.syringe({ airStartMl: 5, airPulledMl: 60 });
  assert.ok(Number.isFinite(hard.absoluteKpa) && hard.absoluteKpa > 0, "absolute pressure stays positive");
});

/* --- 7. Reading the knockdown, Ch 16 pp. 229, 233; Ch 15 p. 215;
          Ch 12 p. 173 ------------------------------------------------- */

test("X+1, X+2 and X+3 cycles are two-, four- and eightfold reductions (p. 229)", () => {
  assert.equal(M.cycleShift({ shift: 1 }).fold, 2);
  assert.equal(M.cycleShift({ shift: 2 }).fold, 4);
  assert.equal(M.cycleShift({ shift: 3 }).fold, 8);
  near(M.cycleShift({ shift: 3 }).remainingPercent, 12.5, 0.001, "message left after three cycles");
});

test("relative expression 0.654 is 65 % of the message, so 35 % silenced (p. 233 Note 20)", () => {
  const out = M.densitometry({ goiSilenced: 0.654, refSilenced: 1, goiControl: 1, refControl: 1 });
  near(out.remainingPercent, 65, 0.5, "message present at 6 DPA");
  near(out.silencedPercent, 35, 0.5, "silenced at 6 DPA");
});

test("relative expression 0.096 is 10 % of the message, so 90 % silenced (p. 233 Note 20)", () => {
  const out = M.densitometry({ goiSilenced: 0.096, refSilenced: 1, goiControl: 1, refControl: 1 });
  near(out.remainingPercent, 10, 0.5, "message present at 15 DPA");
  near(out.silencedPercent, 90, 0.5, "silenced at 15 DPA");
});

test("normalising to EIF5 before dividing gives the same 0.654 (p. 233 Note 20)", () => {
  const out = M.densitometry({ goiSilenced: 654, refSilenced: 1000, goiControl: 900, refControl: 900 });
  near(out.relative, 0.654, 0.001, "relative expression");
});

test("ChlI at cycle 27 against GAPDH at cycle 22 is five cycles, 32-fold (p. 233 Note 18)", () => {
  // The book gives the two cycle numbers; the 32-fold reading is the
  // X+n rule from p. 229 applied to them, and is ADDED in the lesson.
  assert.equal(M.cycleShift({ shift: 27 - 22 }).fold, 32);
});

test("2^-ddCt agrees with the cycle-shift rule (p. 215, p. 229)", () => {
  const out = M.deltaDeltaCt({ ctTargetSilenced: 24, ctRefSilenced: 20, ctTargetControl: 22, ctRefControl: 20 });
  assert.equal(out.ddct, 2);
  assert.equal(out.fold, 0.25);
  near(out.remainingPercent, 25, 0.001, "percent of the calibrator");
  near(out.silencedPercent, 75, 0.001, "percent knocked down");
});

test("control-transformed tissue is the calibrator at 100 % (p. 173)", () => {
  const out = M.deltaDeltaCt({ ctTargetSilenced: 22, ctRefSilenced: 20, ctTargetControl: 22, ctRefControl: 20 });
  assert.equal(out.ddct, 0);
  near(out.remainingPercent, 100, 0.001, "calibrator");
  near(out.silencedPercent, 0, 0.001, "no knockdown");
});

/* --- 8. Drought readouts, Ch 18 pp. 245, 248, 249 --------------------- */

test("RWC is (fresh - dry) / (turgid - dry) x 100 (p. 249)", () => {
  // ADDED masses; the formula is the book's.
  const out = M.relativeWaterContent({ fresh: 0.82, turgid: 1.0, dry: 0.12 });
  near(out.rwc, 79.5, 0.1, "relative water content");
  assert.equal(out.valid, true);
});

test("a fully turgid leaf reads 100 % and an oven-dry one 0 % (p. 249)", () => {
  near(M.relativeWaterContent({ fresh: 1.0, turgid: 1.0, dry: 0.12 }).rwc, 100, 0.001, "turgid leaf");
  near(M.relativeWaterContent({ fresh: 0.12, turgid: 1.0, dry: 0.12 }).rwc, 0, 0.001, "dry leaf");
});

test("RWC refuses to divide by zero when turgid equals dry (p. 249)", () => {
  const out = M.relativeWaterContent({ fresh: 0.5, turgid: 0.12, dry: 0.12 });
  assert.equal(out.valid, false);
  assert.ok(Number.isNaN(out.rwc));
});

test("the gravimetric rate is water lost per leaf area per second (p. 248)", () => {
  // ADDED numbers. 0.18 g over 60 min from 40 cm2 of leaf.
  const out = M.transpiration({ lossG: 0.18, minutes: 60, leafAreaCm2: 40 });
  near(out.rate, 0.694, 0.01, "transpiration rate");
});

test("5-40 % (w/v) PEG-6000 is 50-400 g/L, 2.5-20 g in a 50 mL dose (pp. 245, 250)", () => {
  assert.equal(M.pegStrength({ percentWv: 5 }).gPerL, 50);
  assert.equal(M.pegStrength({ percentWv: 40 }).gPerL, 400);
  near(M.pegStrength({ percentWv: 5 }).gramsInPot, 2.5, 0.001, "grams at 5 %");
  near(M.pegStrength({ percentWv: 40 }).gramsInPot, 20, 0.001, "grams at 40 %");
  assert.equal(M.pegStrength({ percentWv: 45 }).inBookRange, false);
});

test("20 % PEG-6000 is the strength used on the cotton library (Ch 20 p. 276 Note 5)", () => {
  assert.equal(M.pegStrength({ percentWv: 20 }).gPerL, 200);
});

/* --- 9. Library coverage, Ch 20 pp. 267, 273, 277 --------------------- */

test("the stated 1.9 million transformants over 41,000 cotton genes is 46x coverage (p. 277 Note 13)", () => {
  // The book's own stated total, read straight off the page.
  near(M.library({ ligations: 1, perLigation: 1.9e6, genes: 41000, perPool: 30000 }).coverage, 46, 0.5, "coverage");
});

test("the book's three library figures do not all close on 46x (p. 277 Note 13)", () => {
  // 300 ligations x the stated 6,000 average is 1.8 x 10^6, which is 43.9x.
  // The pool ledger of Note 15 sums to 1,926,400, which is 47.0x.
  // The stated total of about 1.9 x 10^6 is 46.3x. The lesson shows all three.
  near(M.library({ ligations: 300, perLigation: 6000, genes: 41000, perPool: 30000 }).coverage, 43.9, 0.1, "from 300 x 6,000");
  near(M.library({ ligations: 1, perLigation: M.poolLedger().colonies, genes: 41000, perPool: 30000 }).coverage, 47.0, 0.1, "from the pool ledger");
  near(M.library({ ligations: 1, perLigation: 1.9e6, genes: 41000, perPool: 30000 }).coverage, 46.3, 0.1, "from the stated total");
});

test("300 ligations at the stated average of 6,000 fall a little short of 1.9 million (p. 277)", () => {
  // The book's own numbers do not quite close: 300 x 6,000 is 1.8 x 10^6,
  // while the stated total is about 1.9 x 10^6, which needs about 6,420 a
  // ligation. The pool ledger below shows 1.9 x 10^6 is the right total.
  const out = M.library({ ligations: 300, perLigation: 6000, genes: 41000, perPool: 30000 });
  assert.equal(out.transformants, 1800000);
  near(out.coverage, 43.9, 0.1, "coverage from the stated average");
});

test("the 57 pools add up to about 1.9 million and average about 3 x 10^4 (p. 277 Note 15)", () => {
  const out = M.poolLedger();
  assert.equal(out.pools, 57);
  assert.equal(out.colonies, 1926400);
  near(out.colonies, 1.9e6, 3e4, "total colonies");
  near(out.average, 30000, 4000, "colonies a pool");
});

test("2 x 10^6 colonies at 3 x 10^4 a pool is about 66 pools (p. 273)", () => {
  assert.equal(M.library({ ligations: 1, perLigation: 2000000, genes: 41000, perPool: 30000 }).pools, 67);
  assert.equal(Math.floor(2000000 / 30000), 66); // the book's "about 66 pools"
});

test("each ligation's 4,000-8,000 colonies bracket the 46x figure (p. 277 Note 13)", () => {
  near(M.library({ ligations: 300, perLigation: 4000, genes: 41000, perPool: 30000 }).coverage, 29.3, 0.1, "coverage at 4,000");
  near(M.library({ ligations: 300, perLigation: 8000, genes: 41000, perPool: 30000 }).coverage, 58.5, 0.1, "coverage at 8,000");
});

/* --- 10. Hairy-root yield, Ch 12 p. 175 ------------------------------- */

test("acetosyringone lifts transformed roots from 10-20 % to 40-50 % at 20 C (p. 175 Note 18)", () => {
  const withAs = M.hairyRoots({ seedlings: 100, acetosyringone: true, celsius: 20 });
  assert.deepEqual([withAs.lowPercent, withAs.highPercent], [40, 50]);
  const without = M.hairyRoots({ seedlings: 100, acetosyringone: false, celsius: 20 });
  assert.deepEqual([without.lowPercent, without.highPercent], [10, 20]);
});

test("25 C is half as efficient as 20 C (p. 175 Note 17)", () => {
  const warm = M.hairyRoots({ seedlings: 100, acetosyringone: true, celsius: 25 });
  assert.deepEqual([warm.lowPercent, warm.highPercent], [20, 25]);
});

test("50-100 seedlings is the book's number for a detailed analysis (p. 175 Note 13)", () => {
  const out = M.hairyRoots({ seedlings: 50, acetosyringone: true, celsius: 20 });
  assert.deepEqual([out.rootsLow, out.rootsHigh], [20, 25]);
});

/* --- 11. Bisulfite mismatching, Ch 22 pp. 299, 302 -------------------- */

test("222 bp is the trigger used and sits in the 200-350 bp range (p. 302 Note 2)", () => {
  assert.equal(M.mismatchArm({ lengthBp: 222, cytosineFraction: 0.25, convertedPercent: 50 }).lengthInRange, true);
  assert.equal(M.mismatchArm({ lengthBp: 400, cytosineFraction: 0.25, convertedPercent: 50 }).lengthInRange, false);
});

test("40-60 % C-to-T conversion is the recommended band (p. 302 Note 5)", () => {
  assert.equal(M.mismatchArm({ lengthBp: 222, cytosineFraction: 0.25, convertedPercent: 50 }).inRecommended, true);
  assert.equal(M.mismatchArm({ lengthBp: 222, cytosineFraction: 0.25, convertedPercent: 70 }).inRecommended, false);
  assert.equal(M.mismatchArm({ lengthBp: 222, cytosineFraction: 0.25, convertedPercent: 20 }).inRecommended, false);
});

test("120-360 ng in 20 uL into 130 uL of reagent is a 7.5-fold dilution (p. 299)", () => {
  const out = M.bisulfiteDilution({ dnaNg: 360, dnaUl: 20, reagentUl: 130 });
  assert.equal(out.total, 150);
  near(out.fold, 7.5, 0.001, "dilution factor");
  near(out.ngPerUl, 2.4, 0.001, "concentration in the reaction");
});

/* --- Range ends: nothing impossible may reach the screen -------------- */

test("every model survives both ends of every input range", () => {
  const checks = [
    () => M.dice({ length: 20, dicer: "DCL3" }),
    () => M.dice({ length: 3000, dicer: "DCL1" }),
    () => M.insert({ goi: 0, tag: 0 }),
    () => M.insert({ goi: 1200, tag: 600 }),
    () => M.hairpin({ armFrom: 1, armTo: 1, intronFrom: 1, intronTo: 1 }),
    () => M.probeHydrolysis(0.05),
    () => M.probeHydrolysis(3),
    () => M.prediction({ predicted: 1, validated: 1, common: 0 }),
    () => M.dose({ cultureMl: 1, odMeasured: 0.01, odTarget: 0.01, plants: 1, perPlantMl: 0.02 }),
    () => M.dose({ cultureMl: 500, odMeasured: 3, odTarget: 3, plants: 200, perPlantMl: 1 }),
    () => M.syringe({ airStartMl: 1, airPulledMl: 60 }),
    () => M.cycleShift({ shift: 0 }),
    () => M.cycleShift({ shift: 10 }),
    () => M.deltaDeltaCt({ ctTargetSilenced: 15, ctRefSilenced: 35, ctTargetControl: 35, ctRefControl: 15 }),
    () => M.relativeWaterContent({ fresh: 0, turgid: 1, dry: 0 }),
    () => M.transpiration({ lossG: 0, minutes: 5, leafAreaCm2: 1 }),
    () => M.pegStrength({ percentWv: 0 }),
    () => M.library({ ligations: 1, perLigation: 1, genes: 41000, perPool: 1 }),
    () => M.hairyRoots({ seedlings: 1, acetosyringone: false, celsius: 30 }),
    () => M.mismatchArm({ lengthBp: 200, cytosineFraction: 0.1, convertedPercent: 0 }),
    () => M.bisulfiteDilution({ dnaNg: 120, dnaUl: 20, reagentUl: 130 }),
  ];
  for (const run of checks) {
    const out = run();
    for (const [key, value] of Object.entries(out)) {
      if (typeof value !== "number") continue;
      assert.ok(Number.isFinite(value) || key === "rwc", `${key} came out as ${value}`);
    }
  }
});

test("divide-by-zero cases are reported, not rendered", () => {
  assert.equal(M.relativeWaterContent({ fresh: 1, turgid: 1, dry: 1 }).valid, false);
  assert.equal(M.transpiration({ lossG: 1, minutes: 0, leafAreaCm2: 40 }).valid, false);
  assert.equal(M.transpiration({ lossG: 1, minutes: 60, leafAreaCm2: 0 }).valid, false);
  assert.equal(M.probeHydrolysis(0).valid, false);
});
