// Every assertion marked BOOK checks a number printed in Methods in Molecular Biology
// vol. 49, Plant Gene Transfer and Expression Protocols (ed. H. Jones, Humana Press).
// Page numbers are the book's own printed folios.
import * as M from "./model.mjs";
import assert from "node:assert/strict";

const near = (a, b, e, why = "") => assert.ok(Math.abs(a - b) <= e, `${why}: got ${a}, expected ${b}`);
let book = 0;
const BOOK = (a, b, e, why) => { book++; near(a, b, e, why); };

// ---- 1. Leaf disks (ch. 3, pp. 42-46)
{
  const r = M.leafDisk({ disks: 80, shootPct: 100, rootPct: 75, silentPct: 40, marker: "kanamycin" });
  BOOK(r.dishes, 10, 0, "p.42: 80 disks at 8 per dish");
  BOOK(r.rooted, 60, 1e-9, "p.43: rooted plantlets are 75% of the green shoots");
  BOOK(r.bleached, 8, 1e-9, "p.46: about 10% of shoots bleach on selection");
  BOOK(r.expressors, 36, 1e-9, "pp.44-45: 40% of resistant plants do not express the cotransferred gene");
  BOOK(r.shootsNeeded, 23, 0, "p.45: at least 10 expressors per construct");
  BOOK(M.SELECT.kanamycin.reg, 100, 0, "p.39: kanamycin 100 mg/L");
  BOOK(M.SELECT.hygromycin.reg, 50, 0, "p.39: hygromycin 50 mg/L");
  BOOK(M.CEFOTAXIME, 200, 0, "p.41: cefotaxime 200 mg/L");
  BOOK(M.SELECT.kanamycin.seed, 400, 0, "p.44: 400 mg/L kanamycin for the seed test");
}

// ---- 2. The gun (ch. 9, pp. 114-121)
{
  const r = M.bombard({ goldMgPerMl: 40, aliquotUl: 50, ethanolUl: 85, perShotUl: 5, shots: 10, target: "tritordeumInflor", psi: 1100 });
  BOOK(r.goldUg, 2000, 1e-9, "p.118: a 50 uL aliquot of gold holds 2 mg");
  BOOK(Math.floor(r.perShotUg), M.GUN.bookPerShotUg, 0, "p.118: 117 ug particles per shot");
  BOOK(r.g418, 50, 1e-9, "p.116: G418 at a final 50 mg/L in selection medium");
  BOOK(r.gap, 8.8, 1e-9, "p.121: 2.5 + 0.8 + 5.5 cm between gun parts");
  BOOK(r.plantsLo, 5, 1e-9, "p.114: 0.5 transgenic tritordeum plants per bombardment");
  BOOK(M.bombard({ goldMgPerMl: 40, aliquotUl: 50, ethanolUl: 85, perShotUl: 5, shots: 10, target: "wheatScutellum", psi: 1100 }).plantsHi, 3, 1e-9, "p.114: 0.2-0.3 wheat plants per bombardment");
  // where the lesson and the book differ: 85 / 5 is 17 shots, the book says 16
  assert.equal(r.shotsInTube, 17);
  assert.equal(M.GUN.bookShots, 16);
}

// ---- 3. Protoplasts (ch. 7, pp. 96-104)
{
  BOOK(M.protoplast({ cells: 2e6, volts: 150, method: "ep", plating: 5, absEff: 5e-5 }).field, 375, 1e-9, "p.101: 150 V over 0.4 cm");
  BOOK(M.protoplast({ cells: 2e6, volts: 90, method: "ep", plating: 5, absEff: 5e-5 }).field, 225, 1e-9, "p.101: 90 V over 0.4 cm");
  BOOK(M.protoplast({ cells: 2e6, volts: 110, method: "ep", plating: 5, absEff: 5e-5 }).field, 275, 1e-9, "p.101: 110 V over 0.4 cm");
  BOOK(M.PLATING_PCT, 5, 1e-9, "p.96: the two efficiencies imply a 5% plating efficiency");
  near((M.PROTO.absHi / M.PROTO.relHi) * 100, 5, 1e-9, "the top of both ranges gives the same 5%");
  const g = M.protoplast({ cells: 2e6, volts: 110, method: "ep", plating: 5, absEff: 5e-5 });
  near(g.g418Mg, 0.18, 1e-9, "p.101: 0.18 mg of G418 in the dish");
  near(g.g418, 24, 1e-9, "the book's own figures give 24 mg/L; it prints 25 mg/L");
  // the book's two efficiencies agree only through the plating efficiency
  const p = M.protoplast({ cells: 1e6, volts: 110, method: "ep", plating: M.PLATING_PCT, absEff: M.PROTO.absLo });
  BOOK(p.relEff, M.PROTO.relLo, 1e-12, "p.96: absolute 2.5e-5 goes with relative 5e-4");
}

// ---- 4. The GUS well (ch. 10, pp. 130-139)
{
  const r = M.gusWell({ extractUl: 5, proteinUgPerUl: 2, activity: 10, minutes: 30 });
  BOOK(r.bufferUl, 95, 1e-9, "p.130: 100 uL substrate + 95 uL buffer + 5 uL extract");
  BOOK(r.finalMm, 1, 1e-9, "p.130: a final 4-MUG concentration of 1 mM");
  BOOK(M.GUSA.ceilNmol * 1000, 40000, 0, "p.131: linear to 40 nmol of 4-MU in 200 uL");
  BOOK(M.GUSA.floorPmol, 40, 0, "p.131: the floor is 40 pmol in 200 uL");
  // the book's own ceiling, read back as a concentration
  BOOK((M.GUSA.ceilNmol * 1000) / M.GUSA.wellUl, M.GUSA.ceilUm, 1e-9, "p.131: 40 nmol in 200 uL is 200 uM");
  BOOK((M.GUSA.floorPmol / M.GUSA.wellUl) * 1000, M.GUSA.floorNm, 1e-9, "p.131: 40 pmol in 200 uL is 200 nM");
  near(r.standard, 10, 1e-9, "the standardised rate comes back as the activity put in");
  assert.equal(M.gusWell({ extractUl: 5, proteinUgPerUl: 2, activity: 1000, minutes: 30 }).zone, "over");
  assert.equal(M.gusWell({ extractUl: 5, proteinUgPerUl: 2, activity: 0.01, minutes: 2 }).zone, "under");
}

// ---- 5. CAT (ch. 11, pp. 145-147)
{
  BOOK(M.LABEL_MM, 0.5, 1e-9, "p.145: 925 kBq/mL at 1.85 GBq/mmol is 0.5 mM, not the 1 mM of step 8");
  const r = M.catAssay({ acetylPct: 10, proteinUg: 10, spotUl: 10, hours: 1, countPct: 100 });
  near(r.totalNmol, 9.75, 1e-9, "0.25 nmol labelled + 9.5 nmol cold");
  near(r.volUl, 200, 1e-9, "p.146: 180 + 0.5 + 9.5 + 10 uL");
  near(r.bqAdded, 462.5, 1e-9, "0.5 uL of 925 kBq/mL");
  near(r.dpm10, 277500, 1e-6, "disintegrations in ten minutes");
  // the formula must return the acetylated amount per ug per hour
  // The book's R counts non-radioactive molecules, so the formula returns the unlabelled
  // chloramphenicol acetylated: picomoles per ug of protein per hour.
  near(r.pmolPerUgH, (r.coldNmol * 1000 * 0.10) / 10 / 1, 1e-6, "p.147: N.R/(A.M.t) x 1e12 is pmol per ug per hour");
  near(r.muPerUg, r.pmolPerUgH / 60, 1e-9, "1 mU = 1 pmol/min with 1 U = 1 nmol/min");
  // doubling the protein halves the specific activity
  near(M.catAssay({ acetylPct: 10, proteinUg: 20, spotUl: 10, hours: 1, countPct: 100 }).pmolPerUgH, r.pmolPerUgH / 2, 1e-6);
  // the spotted fraction cancels out of the specific activity, as the book's correction intends
  near(M.catAssay({ acetylPct: 10, proteinUg: 10, spotUl: 20, hours: 1, countPct: 100 }).pmolPerUgH, r.pmolPerUgH, 1e-6);
}

// ---- 6. Copy number (ch. 13, pp. 168-169)
{
  const r = M.southern({ loadUg: 8, oneCpg: 17.3, plasmidBp: 3714, bandPg: 1.77 });
  BOOK(r.genomes, 4.62e5, 500, "p.168 (b): 8 ug per lane is 4.62 x 10^5 haploid genomes");
  // the book prints 1.77 pg; its own figures give 1.78
  near(r.pgPerCopy, 1.7793, 1e-3, "the lesson's value");
  assert.ok(Math.abs(r.pgPerCopy - M.SOUTH.bookPgPerCopy) < 0.01, "within a hundredth of the book's 1.77 pg");
  // the ladder of Fig. 1
  near(r.ladder[0].pg, r.pgPerCopy * 0.5, 1e-9);
  near(r.ladder[3].pg, r.pgPerCopy * 10, 1e-9);
  BOOK(M.southern({ loadUg: 8, oneCpg: 17.3, plasmidBp: 3714, bandPg: 10 * r.pgPerCopy }).copies, 10, 1e-9, "p.168, Fig. 1: the top reference lane is 10 copies");
  BOOK(r.enzymeU, 48, 1e-9, "p.164: 6 U of enzyme per ug of DNA");
}

// ---- 7. Segregation (ch. 5, pp. 71-72)
{
  const a = M.segregate({ seeds: 200, which: "t2", loci: 1 });
  BOOK(a.ratio, 3, 1e-9, "p.71: one active locus segregates 3 kanR : 1 kanS");
  BOOK(a.kanR, 150, 1e-9, "150 of 200 seedlings resistant");
  const b = M.segregate({ seeds: 200, which: "t2mut", loci: 1 });
  BOOK(b.mutant / 200 * 100, 25, 1e-9, "p.71: a single recessive mutation shows in 25% of seedlings");
  const c = M.segregate({ seeds: 200, which: "t3self", loci: 1 });
  BOOK(c.kanRPct, 75, 1e-9, "p.71: 25% kanR mutant + 50% kanR wild type");
  BOOK(c.kanSPct, 25, 1e-9, "p.71: 25% kanamycin sensitive wild type");
  const d = M.segregate({ seeds: 200, which: "lethal", loci: 1 });
  BOOK(d.deadPct, 25, 1e-9, "p.71: 25% of seeds fail to germinate");
  // the book prints 66% and 33%; two thirds and one third are 66.7 and 33.3
  near(d.kanRPct, 200 / 3, 1e-9);
  near(d.kanSPct, 100 / 3, 1e-9);
  assert.ok(Math.abs(d.kanRPct - 66) < 1 && Math.abs(d.kanSPct - 34) < 1);
  const e = M.segregate({ seeds: 200, which: "t3linked", loci: 1 });
  BOOK(e.kanRPct, 100, 1e-9, "p.71: a linked homozygous parent gives 100% resistant");
  // two independent loci: 15 : 1 (added, to show what the ratio is for)
  near(M.segregate({ seeds: 1600, which: "t2", loci: 2 }).ratio, 15, 1e-9);
}

// ---- 8. NPTII (ch. 12, pp. 150-155)
{
  const s = M.nptCurve({ stockUgPerMl: 1, aUl: 6.3, aMl: 8.4, wellUl: 200 });
  M.NPT.bookPg.forEach((pg, i) => BOOK(s[i].pg, pg, 0.5, `p.155: standard ${s[i].name} is ${pg} pg per 200 uL`));
  s.forEach((x) => assert.equal(x.inRange, true, "p.157: 20-150 pg is the linear range"));
  const d = M.nptDose({ uCi: 15, perSampleUl: 20, bufferMl: 4.936 });
  near(d.mixMl, 4.9995, 1e-9, "p.152: the assay mixture comes to about 5 mL");
  near(d.dose, 0.0600, 1e-4, "15 uCi in 5 mL, 20 uL per sample");
  // the book states 0.045 uCi/sample on p.150; its materials give 0.060
  assert.ok(Math.abs(d.dose - M.NPT.bookDose) > 0.01, "the lesson reports this difference");
  near(d.vsGel, M.NPT.gelDose / d.dose, 1e-9);
}

// ---- every control to both ends: nothing may reach the screen as NaN or infinity
const R = {
  leafDisk: { disks: [20, 200], shootPct: [0, 100], rootPct: [0, 100], silentPct: [0, 100], marker: ["kanamycin", "hygromycin"] },
  bombard: { goldMgPerMl: [10, 80], aliquotUl: [10, 100], ethanolUl: [20, 200], perShotUl: [1, 20], shots: [0, 40], target: Object.keys(M.TARGET), psi: M.GUN.disks },
  protoplast: { cells: [1e5, 1e7], volts: [0, 200], method: ["peg", "ep"], plating: [0, 100], absEff: [0, 2e-4] },
  gusWell: { extractUl: [0, 100], proteinUgPerUl: [0, 10], activity: [0, 500], minutes: [0, 180] },
  catAssay: { acetylPct: [0, 100], proteinUg: [0, 40], spotUl: [1, 20], hours: [0.25, 6], countPct: [1, 100] },
  southern: { loadUg: [0.5, 20], oneCpg: [0.1, 30], plasmidBp: [500, 20000], bandPg: [0, 40] },
  segregate: { seeds: [0, 400], which: Object.keys(M.CASES), loci: [1, 3] },
  nptDose: { uCi: [0, 60], perSampleUl: [1, 100], bufferMl: [0.5, 20] },
};
let n = 0;
for (const [fn, ranges] of Object.entries(R)) {
  let cases = [{}];
  for (const [p, vals] of Object.entries(ranges)) cases = cases.flatMap((o) => vals.map((v) => ({ ...o, [p]: v })));
  for (const s of cases) {
    n++;
    const out = M[fn](s);
    for (const [key, v] of Object.entries(out)) {
      for (const x of [v].flat()) {
        if (typeof x === "number") assert.ok(!Number.isNaN(x), `${fn}.${key} is NaN at ${JSON.stringify(s)}`);
        if (typeof x === "number" && !Number.isFinite(x)) assert.ok(["ratio", "tToCeil", "tToFloor", "disksNeeded", "shootsNeeded", "vsGel", "vsPei", "vsBook"].includes(key), `${fn}.${key} is infinite at ${JSON.stringify(s)}`);
        if (x && typeof x === "object") for (const y of Object.values(x)) assert.ok(typeof y !== "number" || Number.isFinite(y), `${fn}.${key} holds a bad number`);
      }
    }
  }
}
// the ladder of a zero-size plasmid is zero, not a divide by zero
assert.equal(M.southern({ loadUg: 8, oneCpg: 17.3, plasmidBp: 0, bandPg: 1 }).copies, 0);
console.log(`ok: ${book} checks against the book's printed answers, ${n} corner cases`);
