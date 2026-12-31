# Molecular markers from sequence

An interactive lesson on finding and using DNA markers when the markers come out of a
sequencing machine rather than off a gel. Eight problems, each one a situation from the
book with its own machine you can drive, plus two short sums that need no machine.

Built from R. J. Henry (ed.), *Molecular Markers in Plants*, Wiley-Blackwell, 2013
(210 pages, 10 chapters). The book itself is not in this repository.

**To use it:** open [`index.html`](index.html) in a browser. It is one file, about 900 kB,
with no build step and no network calls except the typeface, which falls back to a system
font offline.

**For learning only.** This is an unofficial study aid. It is not affiliated with or
endorsed by the authors or publishers, it is not laboratory guidance, and it does not
replace the book.

![The pooling bench](images/pool.png)

## What is in it

Each problem follows the same six steps: the situation in plain words with the book's own
values and a chapter and page reference, a prediction to commit to before anything opens,
the controls, the equation named as the explanation of what you just saw, the arithmetic
worked with your current numbers, and a check question set somewhere new.

### The pooling bench (chapter 3)

1. **How many plants can share one run?** Equation 3.1, p.43. Pool size, ploidy, run
   output, quality fraction and target length against the 34x, 101x and 110x coverage
   floors the chapter cites for 454, SOLiD and the Illumina GA.
2. **Where do the reads actually land?** pp.45 and 47. The 5%, 11% and 50% of reads that
   land on an amplicon's two ends, and what is left for the middle.

### The platform rack (chapters 2 and 4)

![The platform rack](images/platform.png)

3. **Which machine finishes the job?** Table 2.1, p.25, and the instruments on pp.26-28.
   Seven drawers: read length, output per run and the kind of error each one makes.
4. **Markers out of the transcripts.** pp.59, 60 and 63. Four transcriptome studies, the
   1000-base average messenger RNA, and whether to throw away every SNP sitting in a run
   of identical bases.

### The sorting tower (chapter 9)

![The sorting tower](images/sort.png)

5. **Two genomes in one plant.** p.151. Oilseed rape: 23 330 putative SNPs, the eightfold
   depth rule, and the 21 259 hemi-SNPs that are the plant differing from itself.
6. **Filling a fixed plex.** p.154. A 1536-plex, an 85% pass rate, an 80% call floor and
   82 monomorphic markers: 1229 you can use out of 1536 you bought.

### The plotter and the breeding clock (chapters 5, 9 and 10)

![The plotter and the breeding clock](images/map.png)

7. **One cheap run, a whole family.** pp.145-146, p.156 and Table 10.1, p.177. 150 rice
   RILs at 0.02x each, SNP density per line, the 2334-bin recombination map, and the DNA
   each method asks for.
8. **How many markers, and how fast can you turn the crank?** pp.180-182 and pp.74-76.
   Markers for a genome-wide scan in Arabidopsis, grapevine and maize, against the 5-7,
   3 and 1 year breeding cycles.

### Two sums

- **How much does the hybrid beat its parents?** Chapter 8, p.128. Mid-parent and
  high-parent heterosis against the ranges the book reports for wheat grain yield, and a
  genetic-distance slider that deliberately changes nothing.
- **How close is the same species?** Chapter 7, pp.108-109. The 97-98% identity threshold
  for calling fungal sequences one taxonomic unit, barcode length, and singletons.

Chapters 1 and 6 are named in the chapter finder and the sources section rather than given
problems: they are summaries, and much of their ground is already covered by the
`plant-genotyping` lesson in this repository, which is built from a different book.

## How it is built

```
src/
  model.mjs     the arithmetic, as plain functions. Every constant carries its page.
  test.mjs      runs the model against the book's own answers. node src/test.mjs
  figs.mjs      the four isometric figures, drawn with the Anatomy kit
  strings.mjs   every word the page shows, in one object
  live.js       the problems, the controls and the parts of each figure that move
  page.html     the shell and the styles
  build.mjs     inlines the lot into ../index.html. node src/build.mjs
  vendor/anatomy/   the Anatomy drawing kit (MIT), with its LICENSE and NOTICE
```

`node src/test.mjs` checks the model against the figures printed in the book:
**69 pass, 0 fail, 3 differ** (below). `node src/build.mjs` rewrites `index.html`.

## Where the arithmetic and the book's printed figure differ

Three places. In each, the lesson keeps the book's counts and shows both numbers.

- **p.151.** 21 259 hemi-SNPs out of 23 330 putative is 91.1%. The page prints 91.2%.
- **p.152.** "209 putative SNPs out of 213 (93%)" - 209 of 213 is 98.1%.
- **p.156.** The rice run is reported as 1 226 791 SNPs "separated by an average of
  40 Kbp". Over 150 lines and a 389 Mb genome (p.22) that spacing works out at about
  48 kb. The count given for the same run on p.146, 1 493 461, gives about 39 kb, which
  does match the stated 40 kb. The lesson uses p.146's count and says so on the page.

## What is added, and labelled as added

Every slider range and starting value the book does not give; the 40% relief shown for a
600 bp library and for 5'-blocked primers (p.47 says both "improved" uniformity but gives
no figure, so the book's own end-bias value stays on the readout beside it); one vial
standing for a strip of four plants, so a 96-plant pool fits in a rack you can see; the
dial's logarithmic scale; the shape of the coverage profile along an amplicon; and every
drawing on the page. None of the book's figures are reproduced.

## Credits

Figures drawn with [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT
licensed; the kit, its LICENSE and its NOTICE are in `src/vendor/anatomy/`.
