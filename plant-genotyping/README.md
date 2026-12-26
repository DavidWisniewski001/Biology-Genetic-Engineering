# Plant genotyping bench

An interactive lesson on DNA fingerprinting of plants. Nine sugarcane cultivars and one sample run on a gel. You change the gel, the enzyme or the machine, and see the effect on every later step, up to the number of seedlings a breeder must grow. Three more benches cover finding markers, seed collections and outbreeding crops, so all 21 chapters of the source book have a place in the lesson.

**To use it:** open [`index.html`](index.html) in a browser. It is one file. It loads its typeface from Google Fonts when online and uses a system typeface when offline.

![The bench with stutter switched on](images/stutter.png)

## What is in it

### Gel bench (chapters 2, 9, 17, 18)

1. Name the sample from its bands
2. Choose a cheaper gel, and see what it can no longer separate
3. Fix the extra A that Taq polymerase adds
4. Set a calling line that ignores stutter
5. Match results from two labs with different machines
6. Decide whether matching bands prove two plants are the same

There is also a free bench with every control, a similarity section (chapter 8: Dice, Jaccard, simple matching, UPGMA tree), a seedling calculator for the Silverstar × Frame wheat cross (chapter 20), and four sums (including chapter 1).

### Marker lab (chapters 3, 4, 12 to 16, 19)

![The marker lab](images/marker-lab.png)

Eight problems: DNA purity, random primers, microsatellite libraries, markers borrowed from a relative, repeats in gene sequences, SNP haplotypes in maize, DNA chips and molecular beacons.

### Seed collection (chapters 5, 6, 7, 10, 11)

![The seed collection](images/seed-collection.png)

Six problems: measuring diversity, choosing lines to sequence, sampling wild tea tree, wheat and its wild parents, finding a chromosome with special wheat lines, and RFLP against AFLP in barley.

### Outbreeding field (chapter 21)

Three problems on ryegrass and clover: how many plants to sample, how many leaves to pool, and how many parents a variety needs.

The "Find a chapter" list near the end of the page links each chapter to its place. Chapters are covered through selected problems, not in full.

The language menu beside the title offers English, Tagalog, Spanish and Portuguese. No native speaker has reviewed the translations yet.

## Source and limits

The problems are built from data and worked examples in R.J. Henry (ed.), *Plant Genotyping: the DNA Fingerprinting of Plants*, CABI Publishing, 2001. The book itself is not in this repository. The page cites the chapter and page for each problem.

On p. 153 the text gives marker WMC144 alleles of 137 and 139 bp in the diploid wheats, but Table 10.4 gives 135 and 137. The lesson uses the table.

The book lists allele sizes, not raw peaks. Peak heights, stutter strength per lane, uneven A shares and the 8 bp limit for standard agarose are modelled for the lesson. The last section of the page lists what is from the book and what is not.

## Changing it

The files are in `src/`. You need Node.js 20.11 or newer, and no packages.

```
node src/build.mjs
```

| File | Holds |
|---|---|
| `model.mjs` | Table 9.1 data, peaks, allele calls, similarity, seedling numbers |
| `labs-model.mjs` | Data and formulas for the three newer benches |
| `labs-test.mjs` | Checks those formulas against the book's numbers (`node src/labs-test.mjs`) |
| `rig.mjs` | Drawings of the gel bench and the seedling field |
| `figs.mjs` | Drawings of the three newer benches |
| `i18n.mjs`, `i18n-labs.mjs` | Every translation, keyed by the English text |
| `live.js` | Gel bench problems, controls and charts |
| `labs.js` | Problems and controls of the three newer benches |
| `page.html` | Layout, styles and fixed text |
| `vendor/anatomy/` | The drawing kit, [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT license |

If you change an English sentence, change its key in the translation file too, or it will show in English in the other languages.

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publishers, and it doesn't replace the book. Please buy from the original publisher:

- R. J. Henry (ed.), *Plant Genotyping: the DNA Fingerprinting of Plants* (CABI Publishing, 2001): [CABI](https://www.cabidigitallibrary.org/doi/book/10.1079/9780851995151.0000)
