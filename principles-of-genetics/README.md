# Principles of Genetics, worked from the book's own problems

An interactive lesson built from D. P. Snustad and M. J. Simmons, *Principles of
Genetics*, 6th edition (Wiley). Eight isometric machines, each one starting from a
problem in the book and set to the book's own numbers. Every figure is driven by a
model that is tested against the book's printed answers.

Open `index.html` in any browser. It is one self-contained file: no server, no build
step, no network.

> **For learning only.** This lesson covers human genetics because the book does.
> Nothing in it is medical advice or genetic counselling, and nothing in it is an
> assessment of any person or family. Carrier frequencies, disease risks and
> heritabilities here are textbook teaching examples. A real question about a real
> family belongs with a clinical geneticist or a genetic counsellor.

The book itself is not in this repository, and no page or figure of it is reproduced
here. Problems are restated in other words with the book's own values, and each one
cites its chapter, problem number and printed page.

## What is built

The book runs to 24 chapters. This lesson builds **five of them in full** — the ones
that carry the quantitative core and that suit a figure you can take hold of.

| Chapter | Topic | Figures |
| --- | --- | --- |
| 3 | Mendelism: segregation, independent assortment, the chi-square test | 1, 2 |
| 4 | Extensions of Mendelism: epistasis, modified ratios, the inbreeding coefficient | 3, 4 |
| 7 | Linkage, crossing over and chromosome mapping | 5 |
| 22 | Inheritance of complex traits: variance, heritability, response to selection | 8 |
| 23 | Population genetics: Hardy-Weinberg, selection, drift, equilibria | 6, 7 |

### The eight figures, and the problems behind them

1. **Two genes in a pigeon loft** — a seed-sorting bench with a sixteen-well tray.
   Problem 3.5 (p. 59, answer p. 698), with problems 3.7 and 3.9.
2. **How far off is too far off** — four glass columns and a chi-square dial with a
   critical-value stop pin. Problems 3.3, 3.11, 3.12, 3.13 and 3.14 (pp. 59-60,
   answers pp. 697-698), Figure 3.11 (p. 51), Table 3.2 (p. 52), and the yellow-mouse
   worked example (p. 59).
3. **When one gene stands over another** — a stepped flume with sluice gates and an
   inhibitor bar. The worked cases on pp. 73-75 and problems 4.19, 4.21, 4.23 and 4.27
   (pp. 86-87, answers p. 699).
4. **Counting the steps between two relatives** — two staircases whose risers halve.
   Problems 4.29, 4.31 and 4.33 (pp. 87-88, answers p. 699), with the pedigrees on
   pp. 79-81.
5. **Three genes on one chromosome** — a rail with three marker posts, two region
   shuttles and eight bins. Figures 7.12-7.13, the Bridges and Olbrycht cross
   (pp. 142-145), and problems 7.21, 7.23 and 7.29 (pp. 160-161, answers p. 701). The
   plot beside it is the map-distance-against-recombination curve of p. 146.
6. **Genotypes from allele frequencies** — a gamete tank with a splitter vane and an
   inbreeding clamp. The M-N blood-group case (pp. 636-637), the phenylketonuria and
   colour-vision cases (pp. 637-638), and problems 23.1 to 23.23 (pp. 653-654,
   answers pp. 737-738).
7. **What moves an allele frequency** — a fitness beam, a generation ratchet and a
   chart drum. The forest and field habitats worked on p. 643, heterozygote advantage
   (p. 648), mutation-selection balance (p. 650), and problems 23.21, 23.24, 23.25,
   23.27 and 23.29 (pp. 654-655, answers pp. 737-738).
8. **Splitting a trait's variation** — a settling column with a splitting gate and a
   reduction lever. Figure 22.4 (p. 612), the worked partition on pp. 614-615, the
   midparent equation (p. 617), R = h²S and the Tribolium case (pp. 618-619), and
   problems 22.9, 22.11, 22.13, 22.15, 22.17 and 22.19 (pp. 632-633, answer p. 737).

## What is left to build

Nineteen chapters, in the order they are best taken in. The first group needs no new
machinery beyond what is already here; the later ones are molecular and would want
figures of a different kind.

**Next, and closest to what is built**

1. Ch. 5, The chromosomal basis of Mendelism — sex chromosomes, sex linkage, dosage
   compensation. It is the physical explanation of the five chapters above, and its
   X-linked problems reuse figures 1 and 6 almost unchanged.
2. Ch. 6, Variation in chromosome number and structure — aneuploidy, polyploidy,
   deletions, duplications, inversions, translocations.
3. Ch. 8, The genetics of bacteria and their viruses — conjugation, transduction and
   transformation mapping, which is figure 5 with a different clock.
4. Ch. 24, Evolutionary genetics — it depends directly on chapters 22 and 23, and the
   selection engine already draws most of what it needs.

**The molecular core, in the book's own order**

5. Ch. 9, DNA and RNA: the molecules of inheritance
6. Ch. 10, Replication of DNA and chromosomes
7. Ch. 11, Transcription and RNA processing
8. Ch. 12, Translation and the genetic code
9. Ch. 13, Mutation, DNA repair and recombination
10. Ch. 14, The techniques of molecular genetics
11. Ch. 15, Genomics
12. Ch. 16, Applications of molecular genetics

**Regulation, development and the genetics of disease**

13. Ch. 17, Transposable genetic elements
14. Ch. 18, Regulation of gene expression in prokaryotes
15. Ch. 19, Regulation of gene expression in eukaryotes
16. Ch. 20, The genetic control of animal development
17. Ch. 21, The genetic basis of cancer
18. Ch. 1, The science of genetics, and Ch. 2, Cellular reproduction — short, and
    better read once the rest is in place than built as machines.

## Where the book's printed value and correct working disagree

The lesson keeps the correct result in every case and says so on the page.

**Three printed errors**

- **p. 632, Testing Your Knowledge 1 (Ch. 22).** The answer writes
  `H² = 2.11 / 5.44 = 0.37`. Both variances are right; the division is not.
  2.11 / 5.44 = **0.39**.
- **p. 638, colour-vision table (Ch. 23).** The frequency of colour-blind women is
  printed as q² = 0.02, but 0.12² = **0.0144**. The three printed female frequencies
  (0.77, 0.21, 0.02) were each rounded so that they would add to 1.00.
- **p. 718, answer 3.29.** The ratio reads "2.54 : 1.56, or 1.74 : 1". The 1.56 is a
  slip for **1.46**: the same answer derives 1.46 two sentences earlier, 4 − 2.54 =
  1.46, and only 2.54 / 1.46 gives the 1.74 it quotes.

**Four rounding differences, same verdict either way**

- **Figure 3.11, p. 51, Mendel's dihybrid.** Printed χ² = 0.51, from expectations
  rounded to whole plants. Exact expectations give **0.47**. Both far below 7.815.
- **Figure 3.11, p. 51, DeVries's campion.** Printed χ² = 22.94, from one-decimal
  expectations. Exact gives **22.97**. Both far above 7.815.
- **Answer 3.3, p. 698.** Printed χ² = 0.496, from expectations rounded to 203 and 67.
  The exact 202.5 and 67.5 give **0.40**. Both accept.
- **p. 637, M-N blood types.** Printed χ² = 0.0223, from genotype frequencies rounded
  to four decimals before scaling. Exact gives **0.027**. Both far below 3.841.

## Running it

```
node build/build.mjs      # rebuild index.html
node tests/model.test.mjs # 322 checks: the book's answers, and both ends of every control
```

Node 20.10 or newer. Nothing else is needed; there are no dependencies.

### Layout

```
index.html                 the lesson, self-contained
build/model.mjs            the models: pure functions, no DOM
build/figures.mjs          the eight machines
build/bench.mjs            parts shared between machines
build/live.mjs             the page's own code, as a string
build/build.mjs            assembles index.html
build/kit/iso-kit.mjs      the Anatomy kit, copied in
build/kit/inline-kit.mjs   inlines the kit into the page
tests/model.test.mjs       every model against the book, and at its limits
```

The models are deliberately separate from the drawing. `build/model.mjs` imports
nothing and touches no DOM, so the same functions run in the test file under Node and
in the page in a browser.

## Attribution

The isometric figures are drawn with the **Anatomy** kit by Ryan, MIT licensed; the
licence is in `LICENSE-anatomy-kit.txt` and the kit's source is in `build/kit/`.

Source material: D. P. Snustad and M. J. Simmons, *Principles of Genetics*, 6th
edition, Wiley.
