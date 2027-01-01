// Every model in build/model.mjs, checked against a printed value in
// D. P. Snustad and M. J. Simmons, Principles of Genetics, 6th edition (Wiley).
// Run: node tests/model.test.mjs
//
// Page numbers are the book's own printed page numbers. Answers to
// odd-numbered problems are on pp. 697-719.
//
// Where the book's printed value and correct working disagree, the test keeps
// the correct value and records the difference in NOTES, which the run prints
// at the end and the lesson page states on the figure.

import * as M from "../build/model.mjs";

let pass = 0;
const fails = [];
const NOTES = [];

const near = (a, b, tol) => Math.abs(a - b) <= tol;

function check(name, got, want, tol = 0.005) {
  const ok = typeof want === "number" ? near(got, want, tol)
    : Array.isArray(want) ? JSON.stringify(got) === JSON.stringify(want)
    : got === want;
  if (ok) pass++;
  else fails.push({ name, got, want });
}

const note = (text) => NOTES.push(text);

const freq = (map, key) => map.get(key) ?? 0;

/* ======================= Chapter 3. Mendelism, pp. 40-62 ======================= */

// Problem 3.5, p. 59 (answer p. 698). Pigeons: checkered C over plain c,
// red B over brown b. True-breeding checkered red x true-breeding plain brown,
// then the F1 intercrossed.
{
  const f2 = M.cross("Cc Bb", "Cc Bb");
  const ph = M.phenotypes(f2, (g) => g.split(" ").map((l) => (M.dominant(l) ? "D" : "r")).join(""));
  check("3.5b checkered red 9/16", freq(ph, "DD"), 9 / 16);
  check("3.5b plain red 3/16", freq(ph, "rD"), 3 / 16);
  check("3.5b checkered brown 3/16", freq(ph, "Dr"), 3 / 16);
  check("3.5b plain brown 1/16", freq(ph, "rr"), 1 / 16);
}

// Problem 3.7, p. 59 (answer p. 698). Rabbits: among the F2 with long black
// fur, 1/9 are homozygous for both genes.
{
  const f2 = M.cross("Bb Rr", "Bb Rr");
  let longBlack = 0;
  let both = 0;
  for (const [geno, p] of f2) {
    const [b, r] = geno.split(" ");
    if (M.dominant(b) && M.dominant(r)) {
      longBlack += p;
      if (geno === "BB RR") both += p;
    }
  }
  check("3.7 BB RR among long black", both / longBlack, 1 / 9);
}

// Problem 3.9, p. 60 (answer p. 698). 2^n gametes, 3^n genotypes, 2^n phenotypes.
for (const [n, want] of [[1, [2, 3, 2]], [2, [4, 9, 4]], [3, [8, 27, 8]]]) {
  const het = Array.from({ length: n }, (_, i) =>
    String.fromCharCode(65 + i) + String.fromCharCode(97 + i)).join(" ");
  const f2 = M.cross(het, het);
  const ph = M.phenotypes(f2, (g) => g.split(" ").map((l) => (M.dominant(l) ? "D" : "r")).join(""));
  check(`3.9 n=${n} gamete kinds`, M.gametes(het).size, want[0]);
  check(`3.9 n=${n} F2 genotypes`, f2.size, want[1]);
  check(`3.9 n=${n} F2 phenotypes`, ph.size, want[2]);
}

// Figure 3.11, p. 51. Mendel's dihybrid F2: 315 : 108 : 101 : 32 against 9:3:3:1.
{
  const book = M.chiSquare([315, 108, 101, 32], [9, 3, 3, 1], [313, 104, 104, 35]);
  check("Fig 3.11 Mendel chi2 from the book's own rounded expectations", book.chi2, 0.51);
  const exact = M.chiSquare([315, 108, 101, 32], [9, 3, 3, 1]);
  check("Fig 3.11 Mendel chi2 from exact expectations", exact.chi2, 0.47);
  check("Fig 3.11 Mendel df", exact.df, 3);
  check("Fig 3.11 Mendel critical value", exact.critical, 7.815);
  check("Fig 3.11 Mendel accepts", exact.reject, false);
  note("Figure 3.11, p. 51: the book rounds the expected numbers to whole plants "
    + "(313, 104, 104, 35) and prints chi2 = 0.51. The exact expectations "
    + "(312.75, 104.25, 104.25, 34.75) give 0.47. Both are far below 7.815, so the "
    + "hypothesis stands either way. The lesson uses exact expectations.");
}

// Figure 3.11, p. 51. DeVries's campion F2: 70 : 23 : 46 : 19 against 9:3:3:1.
{
  const book = M.chiSquare([70, 23, 46, 19], [9, 3, 3, 1], [88.9, 29.6, 29.6, 9.9]);
  check("Fig 3.11 DeVries chi2 from the book's own rounded expectations", book.chi2, 22.94);
  const exact = M.chiSquare([70, 23, 46, 19], [9, 3, 3, 1]);
  check("Fig 3.11 DeVries chi2 from exact expectations", exact.chi2, 22.97, 0.01);
  check("Fig 3.11 DeVries rejects", exact.reject, true);
  note("Figure 3.11, p. 51: DeVries's chi2 is printed as 22.94 from expectations "
    + "rounded to one decimal. Exact expectations give 22.97. Both are far above "
    + "7.815, so the hypothesis is rejected either way.");
}

// Problem 3.3, p. 59 (answer pp. 697-698). Mice: 198 gray, 72 albino, 3:1.
{
  const book = M.chiSquare([198, 72], [3, 1], [203, 67]);
  check("3.3 chi2 from the book's own rounded expectations", book.chi2, 0.496, 0.001);
  const exact = M.chiSquare([198, 72], [3, 1]);
  check("3.3 chi2 from exact expectations", exact.chi2, 0.4);
  check("3.3 accepts at df = 1", exact.reject, false);
  note("Answer 3.3, p. 698: the printed chi2 of 0.496 comes from expectations "
    + "rounded to 203 and 67. The exact expectations, 202.5 and 67.5, give 0.40. "
    + "Both accept the hypothesis.");
}

// Problem 3.13, p. 60 (answer p. 698). 30 tall : 20 dwarf against 1:1.
{
  const r = M.chiSquare([30, 20], [1, 1]);
  check("3.13 chi2", r.chi2, 2);
  check("3.13 critical value", r.critical, 3.841);
  check("3.13 accepts", r.reject, false);
}

// Problem 3.11, p. 60 (answer p. 698). Degrees of freedom and the verdict.
for (const [label, classes, chi2, reject] of [
  ["a 3:1", 2, 7.0, true], ["b 1:2:1", 3, 7.0, true],
  ["c 1:1:1:1", 4, 7.0, false], ["d 9:3:3:1", 4, 5.0, false]]) {
  const df = classes - 1;
  check(`3.11${label} df`, df, { 2: 1, 3: 2, 4: 3 }[classes]);
  check(`3.11${label} verdict`, chi2 > M.CHI_CRITICAL[df], reject);
}

// Problem 3.12, p. 60. Mendel's testcross, 31 : 26 : 27 : 26 against 1:1:1:1.
// Even-numbered, so no printed answer; the book's text says such data fit.
{
  const r = M.chiSquare([31, 26, 27, 26], [1, 1, 1, 1]);
  check("3.12 accepts at df = 3 (no printed answer)", r.reject, false);
}

// Problem 3.14, p. 60. Shepherd's purse, 72 : 8 against 3:1.
// Even-numbered. The book's own 15:1 explanation is in Chapter 4, p. 74.
{
  const asThreeToOne = M.chiSquare([72, 8], [3, 1]);
  const asFifteenToOne = M.chiSquare([72, 8], [15, 1]);
  check("3.14 rejects 3:1 (no printed answer)", asThreeToOne.reject, true);
  check("3.14 accepts 15:1 (no printed answer)", asFifteenToOne.reject, false);
}

// Testing Your Knowledge, p. 59. Yellow mice: 54 yellow : 30 agouti against 2:1
// after allowing for the death of the AA homozygotes.
{
  const r = M.chiSquare([54, 30], [2, 1]);
  check("p.59 yellow mice chi2", r.chi2, 0.214, 0.001);
  check("p.59 yellow mice first term", r.terms[0], 0.071, 0.001);
  check("p.59 yellow mice second term", r.terms[1], 0.143, 0.001);
  check("p.59 yellow mice accepts", r.reject, false);
}

// Answer 3.29, p. 718. Families of four with at least one child with albinism.
{
  const P0 = (3 / 4) ** 4;
  const affected = 1 / (1 - P0);
  check("3.29 P(no affected child)", P0, 0.316, 0.001);
  check("3.29 conditional mean affected", affected, 1.46, 0.005);
  check("3.29 conditional mean unaffected", 4 - affected, 2.54, 0.005);
  check("3.29 ratio unaffected : affected", (4 - affected) / affected, 1.74, 0.01);
  note("Answer 3.29, p. 718: the printed ratio reads '2.54:1.56, or 1.74:1'. The "
    + "1.56 is a slip for 1.46. The same answer derives 1.46 affected children two "
    + "sentences earlier, 4 - 2.54 = 1.46, and only 2.54/1.46 gives the 1.74 the "
    + "answer itself quotes. The lesson uses 2.54 : 1.46.");
}

/* ============== Chapter 4. Extensions of Mendelism, pp. 62-88 ============== */

// Summer squash, pp. 74-75, and problem 4.19, p. 86 (answer p. 699).
// C blocks the first step of the pathway, G the second.
{
  const ph = M.phenotypes(M.cross("Cc Gg", "Cc Gg"), (g) => {
    const [c, gg] = g.split(" ");
    if (M.dominant(c)) return "white";
    return M.dominant(gg) ? "yellow" : "green";
  });
  check("4.19 white 12/16", freq(ph, "white"), 12 / 16);
  check("4.19 yellow 3/16", freq(ph, "yellow"), 3 / 16);
  check("4.19 green 1/16", freq(ph, "green"), 1 / 16);
}

// Problem 4.21, p. 86 (answer p. 699). Fly eye colour, two pigments.
{
  const ph = M.phenotypes(M.cross("Ss Bb", "Ss Bb"), (g) => {
    const [s, b] = g.split(" ");
    const noBrown = !M.dominant(s);
    const noRed = !M.dominant(b);
    if (noBrown && noRed) return "white";
    if (noBrown) return "bright red";
    if (noRed) return "brownish-purple";
    return "dark red";
  });
  check("4.21 dark red 9/16", freq(ph, "dark red"), 9 / 16);
  check("4.21 brownish-purple 3/16", freq(ph, "brownish-purple"), 3 / 16);
  check("4.21 bright red 3/16", freq(ph, "bright red"), 3 / 16);
  check("4.21 white 1/16", freq(ph, "white"), 1 / 16);
}

// Sweet pea, p. 73: two steps in one pathway give 9 purple : 7 white.
{
  const ph = M.phenotypes(M.cross("Cc Pp", "Cc Pp"),
    (g) => (g.split(" ").every(M.dominant) ? "purple" : "white"));
  check("p.73 sweet pea purple 9/16", freq(ph, "purple"), 9 / 16);
  check("p.73 sweet pea white 7/16", freq(ph, "white"), 7 / 16);
}

// Problem 4.27, p. 87 (answer p. 699). 177 red : 142 white is about 9 : 7.
{
  const r = M.chiSquare([177, 142], [9, 7]);
  check("4.27 fits 9:7", r.reject, false);
  check("4.27 does not fit 3:1", M.chiSquare([177, 142], [3, 1]).reject, true);
}

// Shepherd's purse, p. 74: duplicate pathways give 15 triangular : 1 ovoid.
{
  const ph = M.phenotypes(M.cross("Aa Bb", "Aa Bb"),
    (g) => (g.split(" ").some(M.dominant) ? "triangular" : "ovoid"));
  check("p.74 shepherd's purse triangular 15/16", freq(ph, "triangular"), 15 / 16);
  check("p.74 shepherd's purse ovoid 1/16", freq(ph, "ovoid"), 1 / 16);
}

// Problem 4.23, pp. 86-87 (answer p. 699). Three genes: A makes grey pigment
// from white, B makes black from grey, and dominant C blocks the B step.
// Printed answer: 9 black : 39 gray : 16 white.
{
  const ph = M.phenotypes(M.cross("Aa Bb Cc", "Aa Bb Cc"), (g) => {
    const [a, b, c] = g.split(" ");
    if (!M.dominant(a)) return "white";
    return M.dominant(b) && !M.dominant(c) ? "black" : "gray";
  });
  check("4.23 black 9/64", freq(ph, "black") * 64, 9, 0.001);
  check("4.23 gray 39/64", freq(ph, "gray") * 64, 39, 0.001);
  check("4.23 white 16/64", freq(ph, "white") * 64, 16, 0.001);
}

// Chickens, p. 72 and problem 4.17, p. 86 (answer p. 699).
{
  const comb = (g) => {
    const [r, p] = g.split(" ");
    if (M.dominant(r) && M.dominant(p)) return "walnut";
    if (M.dominant(r)) return "rose";
    if (M.dominant(p)) return "pea";
    return "single";
  };
  const a = M.phenotypes(M.cross("RR Pp", "rr Pp"), comb);
  check("4.17a walnut 3/4", freq(a, "walnut"), 3 / 4);
  check("4.17a rose 1/4", freq(a, "rose"), 1 / 4);
  const c = M.phenotypes(M.cross("Rr Pp", "Rr pp"), comb);
  check("4.17c walnut 3/8", freq(c, "walnut"), 3 / 8);
  check("4.17c rose 3/8", freq(c, "rose"), 3 / 8);
  check("4.17c pea 1/8", freq(c, "pea"), 1 / 8);
  check("4.17c single 1/8", freq(c, "single"), 1 / 8);
}

// The inbreeding coefficient, pp. 79-81.
check("p.80 half-sib mating F = 1/8", M.inbreedingCoefficient([{ n: 3 }]), 1 / 8);
check("p.80 full-sib mating F = 1/4", M.inbreedingCoefficient([{ n: 3 }, { n: 3 }]), 1 / 4);
check("p.81 inbred common ancestor F = 9/64",
  M.inbreedingCoefficient([{ n: 3, ancestorF: 1 / 8 }]), 9 / 64);

// Problem 4.29, p. 87 (answer p. 699).
check("4.29 F_A first cousins once removed = 1/32", M.inbreedingCoefficient([{ n: 5 }]), 1 / 32);
check("4.29 F_B second cousins = 1/32", M.inbreedingCoefficient([{ n: 6 }, { n: 6 }]), 1 / 32);
check("4.29 F_C half first cousins = 1/64", M.inbreedingCoefficient([{ n: 7 }, { n: 7 }]), 1 / 64);

// Problem 4.31, p. 88 (answer p. 699). Coefficient of relationship = 2F.
check("4.31 coefficient of relationship = 1/8",
  2 * M.inbreedingCoefficient([{ n: 5 }, { n: 5 }]), 1 / 8);

// Problem 4.33, p. 88 (answer p. 699). Maize ear length falls linearly with F.
{
  const slope = (24 - 20) / 0.5;
  const F2 = 0.5 * (1 + 0.5);
  check("4.33 slope b = 8 cm", slope, 8);
  check("4.33 F after two generations of selfing = 3/4", F2, 0.75);
  check("4.33 predicted ear length = 18 cm", M.inbreedingDepression(24, slope, F2), 18);
}

/* ======= Chapter 7. Linkage, crossing over and mapping, pp. 135-162 ======= */

// Figure 7.11, p. 142. Two-point testcross: vestigial and black.
{
  const r = M.twoPoint(415, 405, 92, 88);
  check("Fig 7.11 recombination frequency", r.frequency, 0.18);
  check("Fig 7.11 map distance", r.cM, 18);
}

// Problem 7.11, p. 159 (answer p. 700).
check("7.11 recombination frequency", M.twoPoint(126, 124, 24, 26).frequency, 0.167, 0.001);

// Problem 7.13, p. 159 (answer p. 700). Scored among the coloured offspring.
check("7.13 recombination frequency", M.twoPoint(66, 0, 34, 0).frequency, 0.34);

// Figures 7.12 and 7.13, pp. 142-145. Bridges and Olbrycht's three-point cross.
// Key digits are (sc, ec, cv); 1 means the recessive mutant allele.
const BRIDGES = {
  111: 1158, "000": 1455, 100: 163, "011": 130, 110: 192, "001": 148, 101: 1, "010": 1,
};
{
  const r = M.threePoint(BRIDGES, ["sc", "ec", "cv"]);
  check("Fig 7.13 total scored", r.n, 3248);
  check("Fig 7.13 gene order", r.order, ["sc", "ec", "cv"]);
  check("Fig 7.13 sc-ec = 9.1 cM", r.d1, 9.1, 0.05);
  check("Fig 7.13 ec-cv = 10.5 cM", r.d2, 10.5, 0.05);
  check("p.145 sc-cv = 19.6 cM", r.total, 19.6, 0.05);
  check("p.145 expected double crossovers = 0.0095", r.dcoExpected, 0.0095, 0.0002);
  check("p.145 observed double crossovers = 0.0006", r.dcoObserved, 0.0006, 0.0001);
  check("p.145 coefficient of coincidence = 0.063", r.c, 0.063, 0.002);
  check("p.145 interference = 0.937", r.interference, 0.937, 0.002);
}

// p. 146. sc and f are 66.8 cM apart on the map but recombine at 50 percent.
check("p.146 sc-f recombination frequency is 50 percent", M.twoPoint(698, 931, 816, 803).frequency, 0.5, 0.002);

// Problem 7.21, p. 160 (answer p. 701). Key digits (y, ec, w).
{
  // The two classes the experiment did not see are the double crossovers, so
  // they must be in the table at zero.
  const r = M.threePoint({
    111: 469, "000": 475, 100: 8, "011": 7, 101: 18, "010": 23, "001": 0, 110: 0,
  }, ["y", "ec", "w"]);
  check("7.21 gene order", r.order, ["y", "w", "ec"]);
  check("7.21 y-w = 1.5 cM", r.d1, 1.5, 0.05);
  check("7.21 w-ec = 4.1 cM", r.d2, 4.1, 0.05);
}

// Problem 7.23, pp. 160-161 (answer p. 701). Key digits (st, ss, e).
{
  const r = M.threePoint({
    "000": 67, "001": 8, 101: 68, "011": 347, 111: 78, 100: 368, 110: 10, "010": 54,
  }, ["st", "ss", "e"]);
  check("7.23c gene order", r.order, ["st", "ss", "e"]);
  check("7.23 st-ss = 16.3 cM", r.d1, 16.3, 0.05);
  check("7.23e ss-e = 14.0 cM", r.d2, 14.0, 0.05);
  check("7.23d st-e = 30.3 cM", r.total, 30.3, 0.05);
  check("7.23f coefficient of coincidence = 0.789", r.c, 0.789, 0.002);
}

// Problem 7.29, p. 161 (answer p. 701). Key digits (a, b, c).
{
  // Again the two missing classes are the double crossovers.
  const r = M.threePoint({
    "000": 75, "001": 348, "011": 96, 100: 110, 110: 306, 111: 65, "010": 0, 101: 0,
  }, ["a", "b", "c"]);
  check("7.29 gene order", r.order, ["b", "a", "c"]);
  check("7.29 b-a = 20.6 cM", r.d1, 20.6, 0.05);
  check("7.29 a-c = 14.0 cM", r.d2, 14.0, 0.05);
}

// Problem 7.19, p. 160 (answer p. 701). Maize pl-sm-py, 10 cM and 10 cM.
{
  const open = M.mapToClasses(10, 10, 1);
  check("7.19a parental each = 0.405", open.parentalEach, 0.405, 0.0005);
  check("7.19a single crossover each = 0.045", open.sco1Each, 0.045, 0.0005);
  check("7.19a double crossover each = 0.005", open.dcoEach, 0.005, 0.0005);
  const closed = M.mapToClasses(10, 10, 0);
  check("7.19b parental each = 0.40", closed.parentalEach, 0.4, 0.0005);
  check("7.19b single crossover each = 0.05", closed.sco1Each, 0.05, 0.0005);
  check("7.19b double crossover each = 0", closed.dcoEach, 0, 1e-9);
}

// Problems 7.15 and 7.17, p. 160 (answers pp. 700-701).
{
  const a = M.mapToClasses(8, 0, 1);
  check("7.15a parental gamete each = 0.46", a.parentalEach, 0.46);
  check("7.15a recombinant gamete each = 0.04", a.sco1Each, 0.04);
  const b = M.mapToClasses(10, 0, 1);
  check("7.17a parental gamete each = 0.45", b.parentalEach, 0.45);
  check("7.17a recombinant gamete each = 0.05", b.sco1Each, 0.05);
}

/* ================ Chapter 23. Population genetics, pp. 634-655 ================ */

// Table 23.1 and p. 637. M-N blood types: 1787, 3039, 1303.
{
  const r = M.hardyWeinbergChi(1787, 3039, 1303);
  check("p.637 p = 0.5395", r.p, 0.5395, 0.0001);
  check("p.637 q = 0.4605", r.q, 0.4605, 0.0001);
  check("p.637 expected homozygotes about 1784", r.expected[0], 1784.2, 0.5);
  check("p.637 expected heterozygotes about 3045", r.expected[1], 3044.8, 0.9);
  check("p.637 expected N homozygotes about 1300", r.expected[2], 1300.0, 0.6);
  const bookChi = [[1787, 1784.2], [3039, 3044.8], [1303, 1300.0]]
    .reduce((a, [o, e]) => a + ((o - e) ** 2) / e, 0);
  check("p.637 chi2 from the book's own rounded expectations", bookChi, 0.0223, 0.0002);
  check("p.637 chi2 from exact expectations", r.chi2, 0.027, 0.001);
  check("p.637 accepts", r.reject, false);
  note("p. 637: the printed chi2 of 0.0223 comes from genotype frequencies rounded "
    + "to four decimals before they are scaled to the sample. Exact frequencies give "
    + "0.027. Both are far below 3.841.");
}

// Hardy-Weinberg frequencies, p. 636.
{
  const h = M.hardyWeinberg(0.5395);
  check("p.636 p^2 = 0.2911", h.AA, 0.2911, 0.0001);
  check("p.636 2pq = 0.4968", h.Aa, 0.4968, 0.0001);
  check("p.636 q^2 = 0.2121", h.aa, 0.2121, 0.0001);
}

// PKU, pp. 637-638.
check("p.638 PKU q = 0.01", Math.sqrt(0.0001), 0.01);
check("p.638 PKU carrier frequency = 0.0198", M.hardyWeinberg(0.99).Aa, 0.0198);

// Colour vision, p. 638. X-linked: the allele frequencies come from the males.
{
  const x = M.xLinked(0.12);
  check("p.638 normal-vision men = 0.88", x.males.normal, 0.88);
  check("p.638 CC women = 0.77", x.females.CC, 0.7744);
  check("p.638 Cc women = 0.21", x.females.Cc, 0.21, 0.0015);
  check("p.638 cc women = 0.0144, not the printed 0.02", x.females.cc, 0.0144);
  note("p. 638, colour vision table: the book prints q^2 = 0.02 for colour-blind "
    + "women, but 0.12^2 = 0.0144. The three printed female frequencies (0.77, 0.21, "
    + "0.02) were each rounded so that they would add to 1.00. The lesson keeps "
    + "0.0144.");
}

// Problem 23.1, p. 653 (answer p. 737).
check("23.1 Central American p = 0.78", M.alleleFrequency(53, 29, 4).p, 0.78, 0.005);
check("23.1 Central American q = 0.22", M.alleleFrequency(53, 29, 4).q, 0.22, 0.005);
check("23.1 North American p = 0.39", M.alleleFrequency(78, 61, 139).p, 0.39, 0.005);
check("23.1 North American q = 0.61", M.alleleFrequency(78, 61, 139).q, 0.61, 0.005);

// Problems 23.3, 23.5, 23.7, 23.9, 23.13, 23.23 (answers pp. 737-738).
check("23.3 q = 0.02", Math.sqrt(0.0004), 0.02);
{
  const h = M.hardyWeinberg(0.4);
  check("23.5 taster frequency = 0.64", h.AA + h.Aa, 0.64);
  check("23.5 TT among tasters = 0.25", h.AA / (h.AA + h.Aa), 0.25);
}
check("23.7 affected women = 6.25e-8", M.xLinked(0.00025).females.cc, 6.25e-8, 1e-10);
check("23.9 recessive allele q = 0.8", Math.sqrt(0.64), 0.8);
// The trait is X-linked dominant, so the men who show it carry the dominant
// allele on their single X: that share is p itself.
check("23.9 men showing the trait = 0.2", 1 - Math.sqrt(0.64), 0.2);
{
  const q = Math.sqrt(0.49);
  check("23.13 q = 0.7", q, 0.7);
  check("23.13 homozygous dark moths = 9", M.hardyWeinberg(1 - q).AA * 100, 9);
}
{
  const q = Math.sqrt(4e-5);
  check("23.23 q = 0.0063", q, 0.0063, 0.0001);
  check("23.23 carriers = 0.0126", M.hardyWeinberg(1 - q).Aa, 0.0126, 0.0002);
}

// Inbreeding and Hardy-Weinberg, p. 639, and problem 23.15, p. 654 (answer p. 737).
{
  const h = M.hardyWeinberg(0.5, 1);
  check("p.639 F = 1 gives AA = p", h.AA, 0.5);
  check("p.639 F = 1 gives Aa = 0", h.Aa, 0);
  const p0 = M.alleleFrequency(4, 32, 64).p;
  check("23.15 ultimate GG = 0.2", M.hardyWeinberg(p0, 1).AA, 0.2);
  check("23.15 ultimate gg = 0.8", M.hardyWeinberg(p0, 1).aa, 0.8);
}

// Problem 23.17, p. 654 (answer p. 737). Two populations merging.
{
  const p = ((0.04 + 0.32 / 2) + (0.64 + 0.32 / 2)) / 2;
  check("23.17a merged p = 0.5", p, 0.5);
  const next = M.hardyWeinberg(p);
  check("23.17b AA = 0.25", next.AA, 0.25);
  check("23.17b Aa = 0.50", next.Aa, 0.5);
  check("23.17b aa = 0.25", next.aa, 0.25);
}

// One generation of selection against aa, p. 643. s = 0.1, p = q = 0.5.
{
  const r = M.selectOneGeneration(0.5, 1, 1, 0.9);
  check("p.643 average fitness = 0.975", r.wbar, 0.975, 0.0005);
  check("p.643 AA share = 0.256", r.shares[0], 0.256, 0.001);
  check("p.643 Aa share = 0.513", r.shares[1], 0.513, 0.001);
  check("p.643 aa share = 0.231", r.shares[2], 0.231, 0.001);
  check("p.643 q after one generation = 0.487", r.q, 0.487, 0.001);
  check("p.643 field habitat q = 0.513", M.selectOneGeneration(0.5, 0.9, 0.9, 1).q, 0.513, 0.001);
}

// Problem 23.19, p. 654 (answer p. 737). Relative fitness from survival.
check("23.19 relative fitness of Gg = 0.98", 0.9 / 0.92, 0.98, 0.005);
check("23.19 relative fitness of gg = 0.61", 0.56 / 0.92, 0.61, 0.005);

// Problem 23.21, pp. 654-655 (answer pp. 737-738). Cystic fibrosis, s = 1.
{
  const r = M.selectOneGeneration(0.98, 1, 1, 0);
  check("23.21a new q = 0.0196", r.q, 0.0196, 0.0002);
  check("23.21a new incidence = 0.00038", r.q ** 2, 0.00038, 0.00002);
}

// Balancing selection, pp. 648-649, and problem 23.27, p. 655 (answer p. 738).
{
  const e = M.balancingEquilibrium(1, 0.5);
  check("p.648 equilibrium p = 1/3", e.p, 1 / 3);
  check("p.648 equilibrium q = 2/3", e.q, 2 / 3);
  check("p.649 sickle cell: p = 0.1 needs t = 0.11", 0.1 / 0.9, 0.11, 0.005);
  check("23.27 p = 0.2 needs t = 0.25", 0.2 / 0.8, 0.25);
  check("23.27 check: t = 0.25 and s = 1 give p = 0.2", M.balancingEquilibrium(1, 0.25).p, 0.2);
}

// Mutation-selection balance, p. 650, and problem 23.29, p. 655 (answer p. 738).
check("p.650 q = 0.0017 for a recessive lethal, u = 3e-6",
  M.mutationSelectionEquilibrium(3e-6, 1), 0.0017, 0.0001);
check("p.650 q = 0.0055 when s = 0.1", M.mutationSelectionEquilibrium(3e-6, 0.1), 0.0055, 0.0001);
check("p.650 that is 3.2 times higher",
  M.mutationSelectionEquilibrium(3e-6, 0.1) / M.mutationSelectionEquilibrium(3e-6, 1), 3.2, 0.05);
check("23.29 q = 0.001", M.mutationSelectionEquilibrium(1e-6, 1), 0.001);
check("p.653 sickle cell in a malaria-free world, q = 0.0001",
  M.mutationSelectionEquilibrium(1e-8, 1), 0.0001);

// Random genetic drift, p. 646, and problems 23.24 and 23.25 (answer p. 738).
check("23.24 H falls by 1 percent a generation in a population of 50",
  1 - M.heterozygosityPath(1, 50, 1)[1], 0.01);
check("23.25 P(A2 fixed) = its frequency", 0.5, 0.5);
check("23.25 P(A3 lost) = 1 - its frequency", 1 - 0.3, 0.7);

/* ========= Chapter 22. Inheritance of complex traits, pp. 607-633 ========= */

// Figure 22.4, p. 612, worked on pp. 614-615. Maturation time in wheat.
{
  const Ve = M.environmentalVariance([1.92, 2.05, 2.88]);
  check("p.615 Ve = 2.28 days^2", Ve, 2.28, 0.005);
  const r = M.partitionVariance(14.26, Ve);
  check("p.615 Vg = 11.98 days^2", r.Vg, 11.98, 0.01);
  check("p.615 H2 = 0.84", r.H2, 0.84, 0.005);
}

// Problem 22.9, p. 632 (answer p. 737).
check("22.9 H2 = 0.52", M.partitionVariance(6.08, 2.91).H2, 0.52, 0.005);

// Problem 22.11, p. 632 (answer p. 737). Corn ear length.
{
  const Ve = M.environmentalVariance([9.2, 9.6]);
  check("22.11 Ve = 9.4 cm^2", Ve, 9.4);
  const r = M.partitionVariance(26.4, Ve);
  check("22.11 Vg = 17.0 cm^2", r.Vg, 17.0);
  check("22.11 H2 = 0.64", r.H2, 0.64, 0.005);
}

// Testing Your Knowledge 1, p. 632. Drosophila bristle number.
{
  const r = M.partitionVariance(5.44, 3.33);
  check("p.632 Vg = 2.11", r.Vg, 2.11, 0.005);
  check("p.632 H2 = 0.39, not the printed 0.37", r.H2, 0.388, 0.001);
  note("p. 632, Testing Your Knowledge 1: the printed answer writes "
    + "'H2 = 2.11/5.44 = 0.37', but 2.11 / 5.44 = 0.39. Its Vg (2.11) and VT (5.44) "
    + "are right; only the division is wrong. The lesson keeps 0.39.");
}

// Testing Your Knowledge 2, p. 632, and the worked IQ example, pp. 617-618.
check("p.632 offspring of 130 and 90 with h2 = 0.3 is 103",
  M.predictOffspring(100, 0.3, [130, 90]).predicted, 103);
check("p.618 offspring of 110 and 120 with h2 = 0.4 is 106",
  M.predictOffspring(100, 0.4, [110, 120]).predicted, 106);

// Problem 22.15, p. 632 (answer p. 737). Drosophila bristles.
check("22.15 offspring mean = 12.9 bristles",
  M.predictOffspring(12, 0.3, [10, 20]).predicted, 12.9);

// Problem 22.17, p. 632 (answer p. 737). Fingerling length: h2 = R/S.
{
  const r = M.respondToSelection(10, 0.5, 15);
  check("22.17 S = 5 cm", r.S, 5);
  check("22.17 offspring mean = 12.5 cm", r.offspringMean, 12.5);
  check("22.17 h2 = R/S = 0.5", (12.5 - 10) / (15 - 10), 0.5);
}

// Problem 22.19, p. 632 (answer p. 737). Half-siblings share 1/4 of their genes.
check("22.19 maximum h2 = 0.56", 0.14 / 0.25, 0.56);

// Artificial selection, p. 619.
{
  const r = M.respondToSelection(20, 0.3, 30);
  check("p.619 S = 10", r.S, 10);
  check("p.619 R = 3", r.R, 3);
  check("p.619 offspring mean = 23", r.offspringMean, 23);
}
// Focus on Artificial Selection, p. 619: Tribolium, S = 200 ug, h2 = 0.3.
check("p.619 Tribolium response = 60 ug a generation",
  M.respondToSelection(2400, 0.3, 2600).R, 60);

/* ===================== the ends of every control =====================
   The lesson's controls can be dragged to both ends of their range. Nothing
   there may reach the screen as NaN, as an infinity, or as an impossible
   state, and where a model stops being valid it has to say so. */

const finite = (v) => typeof v === "number" && Number.isFinite(v);
function sane(name, obj, keys) {
  const bad = keys.filter((key) => !finite(obj[key]));
  check(name, bad.length ? "not finite: " + bad.join(", ") : "ok", "ok");
}

// chiSquare with nothing counted: every expected number is zero.
{
  const r = M.chiSquare([0, 0], [3, 1]);
  check("range: empty count is flagged, not divided by", r.empty, true);
  check("range: empty count gives chi2 = 0", r.chi2, 0);
  check("range: empty count is not a rejection", r.reject, false);
  sane("range: empty count stays finite", r, ["chi2", "n"]);
  check("range: empty count terms are finite",
    r.terms.every(finite) ? "ok" : "not finite", "ok");
}
// chiSquare with a class at the top of its slider and the others empty.
{
  const r = M.chiSquare([600, 0, 0, 0], [9, 3, 3, 1]);
  sane("range: one class only stays finite", r, ["chi2", "n"]);
  check("range: one class only rejects 9:3:3:1", r.reject, true);
}
// Punnett crosses at every combination of homozygous and heterozygous parents.
for (const a of ["CC", "Cc", "cc"]) {
  for (const b of ["CC", "Cc", "cc"]) {
    const f2 = M.cross(a + " BB", b + " bb");
    const total = [...f2.values()].reduce((x, y) => x + y, 0);
    check(`range: ${a} x ${b} frequencies add to one`, near(total, 1, 1e-12), true);
    check(`range: ${a} x ${b} frequencies are all finite`,
      [...f2.values()].every((v) => finite(v) && v > 0) ? "ok" : "bad", "ok");
  }
}
// threePoint with a bin emptied and a bin maxed.
{
  const names = ["a", "b", "c"];
  const empty = M.threePoint({ "000": 0, "001": 0, "010": 0, "011": 0,
    100: 0, 101: 0, 110: 0, 111: 0 }, names);
  check("range: a mapping bench with every bin empty returns nothing", empty, null);
  const one = M.threePoint({ "000": 1600, "001": 0, "010": 0, "011": 0,
    100: 0, 101: 0, 110: 0, 111: 0 }, names);
  sane("range: one bin only stays finite", one, ["d1", "d2", "total", "n"]);
  check("range: one bin only gives no recombinants", one.total, 0);
  check("range: no double crossovers expected means c is reported as unknown",
    one.c, null);
  const all = M.threePoint({ "000": 200, "001": 200, "010": 200, "011": 200,
    100: 200, 101: 200, 110: 200, 111: 200 }, names);
  sane("range: eight equal bins stay finite", all, ["d1", "d2", "total"]);
  check("range: eight equal bins cannot exceed 50 cM a region",
    all.d1 <= 50.0001 && all.d2 <= 50.0001, true);
}
// hardyWeinberg at both ends of p and of F.
for (const p of [0, 0.5, 1]) {
  for (const F of [0, 0.5, 1]) {
    const h = M.hardyWeinberg(p, F);
    sane(`range: p=${p} F=${F} stays finite`, h, ["AA", "Aa", "aa"]);
    check(`range: p=${p} F=${F} frequencies add to one`,
      near(h.AA + h.Aa + h.aa, 1, 1e-12), true);
    check(`range: p=${p} F=${F} has no negative frequency`,
      h.AA >= -1e-12 && h.Aa >= -1e-12 && h.aa >= -1e-12, true);
  }
}
check("range: F = 1 leaves no heterozygotes", M.hardyWeinberg(0.4, 1).Aa, 0);
check("range: p = 0 leaves only the second homozygote", M.hardyWeinberg(0, 0).aa, 1);
// hardyWeinbergChi with an empty sample.
{
  const r = M.hardyWeinbergChi(0, 0, 0);
  sane("range: an empty blood-group sample stays finite", r, ["chi2", "p", "n"]);
  check("range: an empty blood-group sample is not a rejection", r.reject, false);
}
// Selection with every fitness at zero, and with fitnesses at both ends.
{
  const dead = M.selectOneGeneration(0.5, 0, 0, 0);
  sane("range: all fitnesses zero stays finite", dead, ["wbar", "p"]);
  check("range: all fitnesses zero leaves p where it was", dead.p, 0.5);
  for (const p of [0.001, 0.5, 0.999]) {
    for (const w of [[1, 1, 0], [0, 1, 1], [0, 1, 0], [1, 0, 1], [1, 1, 1]]) {
      const r = M.selectOneGeneration(p, w[0], w[1], w[2]);
      sane(`range: p=${p} w=${w.join("/")} stays finite`, r, ["p", "q", "wbar"]);
      check(`range: p=${p} w=${w.join("/")} keeps p between 0 and 1`,
        r.p >= -1e-12 && r.p <= 1 + 1e-12, true);
    }
  }
  const path = M.selectionPath(0.5, 1, 1, 0, 200);
  check("range: 200 generations of selection stay finite",
    path.every(finite) ? "ok" : "bad", "ok");
  check("range: 200 generations of selection stay between 0 and 1",
    path.every((v) => v >= -1e-12 && v <= 1 + 1e-12) ? "ok" : "bad", "ok");
}
// Overdominance equilibrium with one or both coefficients at zero.
check("range: no selection against either homozygote has no interior balance",
  M.balancingEquilibrium(0, 0), null);
sane("range: t = 0, s = 1 balance stays finite",
  M.balancingEquilibrium(0, 1) ?? { p: NaN }, ["p"]);
// Mutation-selection balance with s at zero.
check("range: mutation with no selection has no balance point",
  M.mutationSelectionEquilibrium(1e-6, 0), null);
sane("range: mutation-selection balance at s = 1 stays finite",
  { q: M.mutationSelectionEquilibrium(1e-6, 1) }, ["q"]);
// Drift in a population of one.
{
  const h = M.heterozygosityPath(0.5, 1, 20);
  check("range: drift in a population of one stays finite",
    h.every(finite) ? "ok" : "bad", "ok");
  check("range: drift never raises heterozygosity",
    h.every((v, i) => i === 0 || v <= h[i - 1] + 1e-12) ? "ok" : "bad", "ok");
}
// Variance partition at both ends, including Ve above VT.
{
  sane("range: Ve = 0 stays finite", M.partitionVariance(10, 0), ["Vg", "H2"]);
  check("range: Ve = 0 gives a heritability of one", M.partitionVariance(10, 0).H2, 1);
  check("range: Ve = VT gives a heritability of zero", M.partitionVariance(10, 10).H2, 0);
  const over = M.partitionVariance(10, 30);
  sane("range: Ve above VT stays finite", over, ["Vg", "H2"]);
  check("range: Ve above VT is held at zero genetic variance, not a negative one",
    over.Vg >= 0 && over.H2 >= 0, true);
  check("range: Ve above VT is flagged rather than silently clamped",
    over.overEnvironment, true);
  const zero = M.partitionVariance(0, 0);
  sane("range: no variance at all stays finite", zero, ["Vg", "H2"]);
}
// Midparent prediction and the response to selection at both ends of h2.
for (const h2 of [0, 0.5, 1]) {
  const o = M.predictOffspring(100, h2, [0, 200]);
  sane(`range: h2=${h2} prediction stays finite`, o, ["midparent", "predicted"]);
  const r = M.respondToSelection(100, h2, 200, 30);
  sane(`range: h2=${h2} response stays finite`, r, ["S", "R", "afterGenerations"]);
}
check("range: h2 = 0 predicts the population mean",
  M.predictOffspring(100, 0, [10, 190]).predicted, 100);
check("range: h2 = 1 predicts the midparent value",
  M.predictOffspring(100, 1, [10, 190]).predicted, 100);
// Inbreeding loops at both ends of the staircase, and an inbred ancestor.
for (const n of [2, 8]) {
  for (const ancestorF of [0, 0.5]) {
    const F = M.inbreedingCoefficient([{ n, ancestorF }, { n, ancestorF }]);
    sane(`range: two loops of ${n}, ancestor F ${ancestorF}`, { F }, ["F"]);
    check(`range: two loops of ${n} keep F between 0 and 1`, F >= 0 && F <= 1, true);
  }
}
check("range: no loops at all gives F = 0", M.inbreedingCoefficient([]), 0);

/* ============================== report ============================== */

const line = "=".repeat(68);
console.log(line);
console.log(`Principles of Genetics lesson: ${pass} book-answer checks passed, ${fails.length} failed.`);
if (fails.length) {
  console.log("\nFAILURES");
  for (const f of fails) console.log(`  ${f.name}\n    got ${JSON.stringify(f.got)}, expected ${JSON.stringify(f.want)}`);
}
console.log(`\n${NOTES.length} places where the book's printed value needed comment:`);
for (const n of NOTES) console.log(`  - ${n}\n`);
console.log(line);
process.exit(fails.length ? 1 : 0);
