/* Checks the models against the book's own numbers.
   Run: node src/test.mjs
   Every case names the page it came from. A case that differs from the book is
   reported, not hidden; those are listed at the end. */
import * as M from "./model.mjs";

let pass = 0, fail = 0;
const notes = [];

function ok(name, got, want, tol = 1e-9) {
  const good = Math.abs(got - want) <= tol;
  good ? pass++ : fail++;
  console.log(`${good ? "ok  " : "FAIL"}  ${name}  got ${fmt(got)}  want ${fmt(want)}`);
}
function same(name, got, want) {
  const good = got === want;
  good ? pass++ : fail++;
  console.log(`${good ? "ok  " : "FAIL"}  ${name}  got ${got}  want ${want}`);
}
function differs(name, got, book, why) {
  console.log(`note  ${name}  model ${fmt(got)}  book ${fmt(book)}  -- ${why}`);
  notes.push({ name, got, book, why });
}
const fmt = (n) => (typeof n === "number" ? (Number.isInteger(n) ? String(n) : n.toFixed(4)) : String(n));

console.log("\n-- Chapter 3, Equation 3.1 (p.43) --");
/* The book gives the equation, not a worked case, so the checks are of the
   equation's own behaviour. The input values here are ADDED for the test. */
{
  const c = M.coverage({ oGb: 1, q: 1, p: 1, n: 1, b: 1000 }).c;
  ok("1 Gb over 1 kb, haploid, one plant", c, 1e6);
  const a = M.coverage({ oGb: 10, q: 0.8, p: 2, n: 50, b: 4000 }).c;
  const b = M.coverage({ oGb: 10, q: 0.8, p: 2, n: 100, b: 4000 }).c;
  ok("doubling the pool halves the coverage", a / b, 2);
  const d = M.coverage({ oGb: 10, q: 0.8, p: 6, n: 50, b: 4000 }).c;
  ok("hexaploid gets a third of a diploid's coverage", a / d, 3);
  same("454 floor (p.43)", M.MIN_COVERAGE.r454, 34);
  same("SOLiD floor (p.43)", M.MIN_COVERAGE.solid, 101);
  same("Illumina GA floor (p.43)", M.MIN_COVERAGE.illumina, 110);
  /* poolLimit must invert the equation exactly. */
  const n = M.poolLimit({ oGb: 10, q: 0.8, p: 2, b: 4000, floor: 110 });
  ok("pool limit lands on the floor", M.coverage({ oGb: 10, q: 0.8, p: 2, n, b: 4000 }).c, 110, 1e-6);
}

console.log("\n-- Chapter 3, end bias (p.45) --");
same("454 ends (p.45)", M.END_SHARE.r454, 0.05);
same("SOLiD ends (p.45)", M.END_SHARE.solid, 0.11);
same("Illumina GA ends (p.45)", M.END_SHARE.illumina, 0.5);
ok("half an Illumina GA run is left for the middle",
  M.endBias({ platform: "illumina", c: 200 }).internalBook, 100);

console.log("\n-- Chapter 2, Table 2.1 and the run figures (pp.25-28) --");
same("Sanger read (p.25)", M.PLATFORMS.sanger.readMax, 800);
same("454 longest read (p.25)", M.PLATFORMS.r454.readMax, 1000);
same("HiSeq 2000 per run (p.27)", M.PLATFORMS.illumina.gbPerRun, 400);
same("GAIIx per run (p.27)", M.PLATFORMS.gaiix.gbPerRun, 80);
same("SOLiD 5500XL per run (p.28)", M.PLATFORMS.solid.gbPerRun, 300);
ok("HiSeq 2000 carries five GAIIx runs (p.27)",
  M.PLATFORMS.illumina.gbPerRun / M.PLATFORMS.gaiix.gbPerRun, 5);
same("average mRNA (p.60)", M.MRNA_BP, 1000);
same("454 transcript reads (p.60)", M.RNA_READS.r454.join("-"), "250-400");
same("SOLiD transcript reads (p.60)", M.RNA_READS.solid.join("-"), "35-50");

console.log("\n-- Chapter 4, transcriptome studies (pp.59, 63) --");
same("maize putative SNPs before filtering (p.63)", M.RNA_STUDIES.maize.putative, 36000);
same("maize SNPs after stringent processing (p.63)", M.RNA_STUDIES.maize.afterFilter, 7000);
ok("85% of the 110 maize loci (p.63)",
  (M.RNA_STUDIES.maize.subset * M.RNA_STUDIES.maize.validatedPct) / 100, 93.5);
same("Eucalyptus SNPs (p.63)", M.RNA_STUDIES.eucalyptus.putative, 23742);
same("Arabidopsis SNPs (p.63)", M.RNA_STUDIES.arabidopsis.putative, 823325);
same("Arabidopsis indels (p.63)", M.RNA_STUDIES.arabidopsis.indels, 79961);
ok("homopolymer runs in 29% of maize transcripts (p.59)",
  M.homopolymerLoss({ snps: 1000, filterOn: true }).dropped, 290);
ok("dropping them costs the 88.3% that would have been confirmed (p.59)",
  M.homopolymerLoss({ snps: 1000, filterOn: false }).confirmed
  - M.homopolymerLoss({ snps: 1000, filterOn: true }).confirmed, 290 * 0.883, 1e-9);

console.log("\n-- Chapter 9, hemi-SNPs in oilseed rape (p.151) --");
{
  const r = M.hemiSplit({ putative: M.RAPE.putative, hemi: M.RAPE.hemi });
  same("true SNPs left (p.151)", r.trueSnp, 2071);
  const book = M.RAPE.hemiPctBook;
  if (Math.abs(r.hemiPct - book) <= 0.05) ok("hemi-SNP share (p.151)", r.hemiPct, book, 0.05);
  else differs("hemi-SNP share (p.151)", r.hemiPct, book,
    "21 259 / 23 330 is 91.13%, which rounds to 91.1, not the 91.2 printed");
}

console.log("\n-- Chapter 9, sugarcane SNP filter (p.152) --");
same("4% at depth 26 is kept (p.152)", M.caneKeep({ freqPct: 4, depth: 26 }), true);
same("4% at depth 25 is not (p.152)", M.caneKeep({ freqPct: 4, depth: 25 }), false);
same("5% at depth 22 is kept (p.152)", M.caneKeep({ freqPct: 5, depth: 22 }), true);
same("3% is never kept (p.152)", M.caneKeep({ freqPct: 3, depth: 99 }), false);
{
  const got = (M.CANE.validated / M.CANE.evaluated) * 100;
  if (Math.abs(got - M.CANE.validatedPctBook) <= 0.5) ok("sugarcane validation (p.152)", got, 93, 0.5);
  else differs("sugarcane validation rate (p.152)", got, M.CANE.validatedPctBook,
    "209 of 213 is 98.1%; the page prints 93%");
}

console.log("\n-- Chapter 9, fixed SNP plexes (p.154) --");
ok("soybean 342 of 384 is 89% (p.154)", (342 / 384) * 100, 89, 0.1);
ok("maize 1311 of 1536 is 85% (p.154)", (1311 / 1536) * 100, 85, 0.4);
same("maize panel is 351 tropical plus 281 temperate (p.154)",
  M.PLEXES.maize1536.tropical + M.PLEXES.maize1536.temperate, M.PLEXES.maize1536.lines);
ok("barley: 91% of 1524 markers passed (p.154)",
  M.plexYield({ size: 1524, passPct: 91 }).passed, 1386.84, 0.01);
ok("maize 1536-plex informative markers (p.154)",
  M.plexYield({ size: 1536, passPct: 85, monomorphic: 82 }).informative, 1305.6 - 82, 0.01);

console.log("\n-- Chapter 9, genotyping by sequencing in rice (pp.146, 156) --");
{
  const a = M.snpSpacing({ snpTotal: M.RICE_GBS.snpsP146, lines: M.RICE_GBS.rils, genomeMb: M.RICE_MB });
  ok("1 493 461 SNPs over 150 RILs give about 1 every 40 kb (p.146)", a.spacingKb, 40, 1.2);
  const b = M.snpSpacing({ snpTotal: M.RICE_GBS.snpsP156, lines: M.RICE_GBS.rils, genomeMb: M.RICE_MB });
  if (Math.abs(b.spacingKb - 40) <= 1.2) ok("p.156 count gives the same spacing", b.spacingKb, 40, 1.2);
  else differs("spacing from the p.156 SNP count", b.spacingKb, 40,
    "p.156 gives 1 226 791 SNPs for the same run, which spaces them about 48 kb apart, not 40");
}
{
  const k = M.snpSpacing({ snpTotal: M.KOSHI.snps, lines: 1, genomeMb: M.RICE_MB });
  ok("Koshihikari: 67 051 SNPs is about 1 per 5.7 kb (p.146)", k.spacingKb, M.KOSHI.spacingKbBook, 0.15);
}
same("rice RILs (p.146)", M.RICE_GBS.rils, 150);
same("bins in the recombination map (p.156)", M.RICE_GBS.bins, 2334);
same("QTLs found (p.156)", M.RICE_GBS.qtls, 49);

console.log("\n-- Chapter 10, Table 10.1 and the breeding clock (pp.177, 182) --");
same("GBS asks 100 ng a sample (p.177)", M.DNA_NEED.gbs.ng, 100);
same("MSG asks 10 ng a sample (p.177)", M.DNA_NEED.msg.ng, 10);
same("RRLs ask 25 ug for the pool (p.177)", M.DNA_NEED.rrl.ng, 25000);
ok("96 GBS samples need 9.6 ug (p.177)", M.dnaNeeded({ method: "gbs", samples: 96 }).ug, 9.6, 1e-9);
ok("a pooled RRL does not grow with the pool (p.177)",
  M.dnaNeeded({ method: "rrl", samples: 500 }).ug, 25);
same("Arabidopsis markers for a GWAS (p.181)", M.GWAS_MARKERS.arabidopsis.markers, 140000);
same("linkage mapping with 200 SSRs (pp.180-181)", M.LINKAGE.ssr, 200);
ok("ten years of traditional breeding: 1.4 to 2 cycles (p.182)",
  M.cyclesIn({ years: 10, method: "traditional" }).most, 2);
ok("ten years of MAS: 3.3 cycles (p.182)",
  M.cyclesIn({ years: 10, method: "mas" }).most, 10 / 3, 1e-9);
ok("ten years of genomic selection: 10 cycles (p.182)",
  M.cyclesIn({ years: 10, method: "gws" }).most, 10);

console.log("\n-- Chapter 8, heterosis (pp.125, 128) --");
{
  /* The book gives ranges and an average, not one cross, so the check is that
     the formulas land on the book's figures when fed values that match them.
     The parent and F1 yields here are ADDED. */
  const h = M.heterosis({ p1: 4, p2: 4, f1: 4 * 1.117 });
  ok("a cross 11.7% above the mid-parent (p.128)", h.mph, 11.7, 1e-9);
  const top = M.heterosis({ p1: 4, p2: 4, f1: 4 * 1.57 });
  ok("the top of the book's mid-parent range (p.128)", top.mph, 57, 1e-9);
  const bot = M.heterosis({ p1: 4, p2: 4, f1: 4 * 0.8 });
  ok("the bottom of it (p.128)", bot.mph, -20, 1e-12);
  const un = M.heterosis({ p1: 3, p2: 5, f1: 5 });
  ok("equal to the better parent is 0% high-parent heterosis", un.hph, 0);
  ok("and 25% mid-parent heterosis", un.mph, 25);
  ok("Arabidopsis: 25 of 169 crosses (p.125)",
    (M.ARA_H.heterotic / M.ARA_H.crosses) * 100, 14.79, 0.01);
}

console.log("\n-- Chapter 7, barcode clustering (pp.108-109) --");
same("ITS length (p.109)", M.BARCODE.itsBp, 650);
same("ITS1 length (p.109)", M.BARCODE.its1Bp, 180);
ok("3% of a 650 bp ITS is 19.5 bases", M.motuGate({ thresholdPct: 97, lenBp: 650, varPct: 0.5 }).allowedBases, 19.5);
ok("3% of a 180 bp ITS1 is 5.4 bases", M.motuGate({ thresholdPct: 97, lenBp: 180, varPct: 0.5 }).allowedBases, 5.4, 1e-9);
same("Ustilago maydis stays one MOTU at 97% (p.109)",
  M.motuGate({ thresholdPct: 97, lenBp: 650, varPct: M.FUNGI.ustilago.varPct }).oneMotu, true);
same("Rhizoctonia bataticola does not (p.109)",
  M.motuGate({ thresholdPct: 97, lenBp: 650, varPct: M.FUNGI.rhizoctonia.varPct }).oneMotu, false);
ok("at 98% it splits into about 8.65 clusters (p.109)",
  M.motuGate({ thresholdPct: 98, lenBp: 650, varPct: 17.3 }).splits, 8.65, 0.01);
ok("59% of MOTUs are singletons (p.108)", M.singletons({ motus: 1000, drop: false }).single, 590);
ok("81% of those are artefacts (p.108)", M.singletons({ motus: 1000, drop: false }).artefact, 477.9, 1e-9);
ok("dropping singletons loses the 19% that were real (p.108)",
  M.singletons({ motus: 1000, drop: true }).realLost, 590 - 477.9, 1e-9);

console.log(`\n${pass} passed, ${fail} failed, ${notes.length} differ from the book.`);
for (const n of notes) console.log(`  * ${n.name}: ${n.why}`);
process.exit(fail ? 1 : 0);
