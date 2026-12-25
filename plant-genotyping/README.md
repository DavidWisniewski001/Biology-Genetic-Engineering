# Plant genotyping bench

An interactive lesson on DNA fingerprinting of plants. Nine sugarcane cultivars and one sample run on a gel. You change the gel, the enzyme or the machine, and see the effect on every later step, up to the number of seedlings a breeder must grow.

**To use it:** open [`index.html`](index.html) in a browser. It is one file. It loads its typeface from Google Fonts when online and uses a system typeface when offline.

![The bench with stutter switched on](images/stutter.png)

## What is in it

1. Name the sample from its bands
2. Choose a cheaper gel, and see what it can no longer separate
3. Fix the extra A that Taq polymerase adds
4. Set a calling line that ignores stutter
5. Match results from two labs with different machines
6. Decide whether matching bands prove two plants are the same

There is also a free bench with every control, a similarity section (Dice, Jaccard, simple matching, UPGMA tree), a seedling calculator for the Silverstar × Frame wheat cross, and four sums.

The language menu beside the title offers English, Tagalog, Spanish and Portuguese. No native speaker has reviewed the translations yet.

## Source and limits

The problems are built from data and worked examples in R.J. Henry (ed.), *Plant Genotyping: the DNA Fingerprinting of Plants*, CABI Publishing, 2001. The book itself is not in this repository. The page cites the chapter and page for each problem.

The book lists allele sizes, not raw peaks. Peak heights, stutter strength per lane, uneven A shares and the 8 bp limit for standard agarose are modelled for the lesson. The last section of the page lists what is from the book and what is not.

## Changing it

The files are in `src/`. You need Node.js 20.11 or newer, and no packages.

```
node src/build.mjs
```

| File | Holds |
|---|---|
| `model.mjs` | Table 9.1 data, peaks, allele calls, similarity, seedling numbers |
| `rig.mjs` | The two drawings |
| `i18n.mjs` | Every translation, keyed by the English text |
| `live.js` | Problems, controls and charts |
| `page.html` | Layout, styles and fixed text |
| `vendor/anatomy/` | The drawing kit, [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT license |

If you change an English sentence, change its key in `i18n.mjs` too, or it will show in English in the other languages.
