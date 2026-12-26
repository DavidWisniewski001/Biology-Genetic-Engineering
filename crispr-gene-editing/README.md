# CRISPR gene editing bench

An interactive lesson on CRISPR gene editing. Every chapter of the source book is built as an instrument you operate: drag the figure, or use the sliders, and watch which readings move and which do not. The numbers come from a model that is tested against the book's own worked values.

**To use it:** open [`index.html`](index.html) in a browser, then pick a part. Nothing to install. The pages carry their own styles and scripts; they load a typeface from Google Fonts when online and fall back to a system typeface offline.

![The detection rack: seven methods reading one sample](images/detection-rack.png)

## What is in it

The lesson is in five parts, one page each, with a contents page that tracks your progress across all of them.

| Part | Chapters | What you drive |
|---|---|---|
| [I — Designing a guide, and reading what it did](part-1.html) | 1–5 | A target-site rail, a detection rack, a decomposition comparator, a fragment sorter, an RNP balance, a dual-lamp comparator |
| [II — Delivery: getting the machinery into a cell](part-2.html) | 6–9 | A layer-by-layer assembly bench, a titration bench, a capsid packing gauge, an electroporation screen board |
| [III — Human pluripotent stem cells](part-3.html) | 10–12 | A colony picking bench, a repair template bench, a genotyping board |
| [IV — Other cells and other species](part-4.html) | 13–17 | A USER assembly bench, a deletion screen, a zygote bench, a fusion-PCR bench, an exclusion board |
| [V — Therapy and screening](part-5.html) | 18–21 | An outcome board, a reannealing comparator, a dosing bench, a coverage ledger |

### Part I

1. **Where does the nuclease actually cut?** (Ch. 1) — a letterpress rail of lettered base sorts. A gate reads the PAM, a clamp holds the protospacer, a lit shutter marks the seed, and two blades drop where the enzyme cuts. Switch between SpCas9 and Cpf1 and the whole site flips end for end.
2. **Which readout will actually see your edits?** (Ch. 2) — seven instrument cartridges in a rack, all reading the same sample. On the book's own Fig. 3a data, the Drop-Off assay reports 9.0% where the truth is 38.3%, because it cannot separate a one-base insertion from wild type.
3. **Reading a mixed pool from one trace** (Ch. 3) — a comparator press that really performs TIDE's decomposition: shifted model traces, non-negative least squares, and an R² dial that collapses when an indel falls outside the modelled range.
4. **How many of your edits are knockouts?** (Ch. 4) — a coin sorter for amplicons, loaded with all six real samples from Table 1, with a three-tooth comb marking the bins that keep the reading frame.
5. **How much guide, how much protein?** (Ch. 4) — an equal-arm balance for the 5:1 molar ratio.
6. **Is the guide any good, before you spend anything?** (Ch. 5) — a photometer bench whose split rail meshes when the cut is repaired, with a red reference lamp that makes the green one mean something.

![The target-site bench](images/target-site-bench.png)

### Part II

6. **Wrapping a plasmid that is too big to deliver** (Ch. 6) — a three-vessel mixing station with a caliper that opens to the measured particle diameter and a centre-zero meter for its charge. Scrub the timeline and watch the zeta potential cross zero as the coat goes on: 77.5 nm at +21.3 mV becomes 131.3 nm at −21.8 mV.
7. **How much virus do you actually have?** (Ch. 7) — two column gauges and a walking beam that reads vector copies per cell, with a detent wheel carrying the 0.1–0.3 multiplicity band the chapter builds Cas9 lines at.
8. **Will your editor even fit in the capsid?** (Ch. 8) — a channel ruled in kilobases with a hard stop at 4.8 kb. SpCas9 plus a promoter overruns it by 0.7 kb, which is why SaCas9 exists in this field. Beside it, a gel whose T7E1 bands are predicted before they are run.
9. **How big is the screen you just signed up for?** (Ch. 9) — a cuvette board that rebuilds as you change the number of buffers and programs, and totals the cells. Four buffers against five programs comes to 4,800,000 cells, exactly as the chapter's worked example says.

![The capsid packing gauge](images/capsid-gauge.png)

### Part III

10. **How many colonies do you actually have to pick?** (Ch. 10) — a dish of single-cell colonies under a picking gantry, with the chapter's 28-day workflow on a scrubable timeline. At the low end of its reported range, six colonies give 95% confidence; picking a whole column of twenty-four buys almost nothing and costs three weeks.
11. **Making an edit that does not get cut straight back out** (Ch. 11) — the target on a rail with the PAM lit, and a carriage carrying your change. Move it away from the PAM and the "re-cut" lamp comes on. Mutating the PAM to NAG lights it too, which is the trap the chapter names.
12. **Switching a knockout on when you want it** (Ch. 12) — five PCR lanes and a verdict panel for OPTiKO clones. A clone with backbone bands is correctly targeted *and* randomly integrated, and the chapter says it is still usable.

![The colony picking bench](images/picking-bench.png)

### Part IV

13. **Putting a gene somewhere you chose** (Ch. 13) — five DNA bricks in cradles, each as long as its fragment, under an equimolar beam. Equal moles is not equal volume: the 3.2 kb backbone takes about four times the mass of a 750 bp homology arm.
14. **Making a knockout you can genotype in an afternoon** (Ch. 14) — two cutters over one strand. The chapter's 441 bp deletion leaves a 183 bp product against a 624 bp wild type; shrink the deletion below about 20 bp and the bands stop being callable.
15. **Editing before there is anything to select** (Ch. 15) — one mix, two routes into a one-cell embryo. The same oligos reach 11.1 µM one way and 50 µM the other, purely from how many times the recipe dilutes. The dial reads volts; the embryo feels 600 V/cm.
16. **A donor vector without the cloning** (Ch. 16) — three PCR products sliding together with a clamp over each 50-base junction. The chapter prints 2923 bp, the plain sum; counting the shared junctions once gives 2823 bp.
17. **Finding the clone that lost one allele** (Ch. 17) — forty pins standing at their copy-number ratios under a bar at mean + 2 SD. Lift out what stands over it, recompute, repeat. With too few clones the outliers inflate the limit meant to catch them.

![The LOWA exclusion board](images/lowa-board.png)

### Part V

18. **How much editing is enough?** (Ch. 18) — nine published studies side by side, each float at the rate it reported. Editing 0.4% of hepatocytes cured a mouse; editing over 40% of Pcsk9 alleles gave an ordinary drop in cholesterol. Turn the crank and watch a selective advantage do the rest.
19. **An assay that can be confidently wrong** (Ch. 19) — strands pairing at random on a tray, with the blade cutting only the mismatches. At the chapter's own numbers the gel reads 14.6% while 98% of alleles are edited, because the edited strands keep finding their own kind.
20. **Delivering DNA with nothing but pressure** (Ch. 20) — a weight on the pan sets the volume, the volume and the concentration set the dose, and the whole thing has to go in within seven seconds. A 34 g mouse needs 3.06 mL, which is why the syringe changes at 30 g.
21. **Keeping seventy thousand guides in the race** (Ch. 21) — cells pouring through a transduction gate onto a beam with the 500× datum fixed across it. Only transduced cells count, and raising the MOI to clear the datum puts two guides in the same cell.

![The reannealing comparator](images/reanneal-comparator.png)

## How it is built

- `src/` holds the build. `node src/site.mjs` writes `index.html` and the part pages.
- `src/models.mjs` is the physics and arithmetic, with no drawing code in it. `node src/test_models.mjs` runs 85 checks, including two that reproduce the book's own published numbers exactly.
- The figures use the [anatomy](src/vendor/anatomy/) isometric drawing kit, vendored here with its licence.
- The pages carry no analytics, no network calls and no tracking. Your answers and your carried guide are kept in your own browser's local storage and go nowhere else.

## Two things the book gets wrong, and one it leaves open

- **Ch. 3, Note 12** prints the overall-efficiency formula as "R² × 100% wild type", with no operator between the last two terms. The quantity it defines is the total fraction of DNA carrying a mutation, so the lesson computes 100 − wild type and says so in place.
- **Ch. 7** gives its three titration formulas with no worked numbers at all. The figures on that bench are the lesson's own and are labelled as such.
- Chapter 2's sensitivity floor for mismatch-endonuclease assays (5–10%) is taken from Ch. 4, p. 45, since Ch. 2 does not state one.

## Source and limits

Built from Yonglun Luo (ed.), *CRISPR Gene Editing: Methods and Protocols*, Methods in Molecular Biology vol. 1961, Humana Press / Springer, 2019. <https://doi.org/10.1007/978-1-4939-9170-9>

The book itself is not in this repository. Every problem cites its chapter, section and page.

Chapter 3 (Brinkman and van Steensel) is open access under CC BY 4.0; the rest is cited, not reproduced.

**For learning only.** These are teaching models of laboratory protocols, not a substitute for the protocols themselves. Every quantity, control and safety step in the book stays in force at the bench. Lentiviral and AAV vector work is governed by your institution's biosafety committee, which is outside the book and outside this lesson.

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publishers, and it doesn't replace the book. Please buy from the original publisher:

- Y. Luo (ed.), *CRISPR Gene Editing: Methods and Protocols* (Humana Press / Springer, 2019): [Springer](https://doi.org/10.1007/978-1-4939-9170-9)
