# Growing carnivorous plants, in five problems

An interactive lesson on how carnivorous plants catch prey and what keeps them alive. Each problem is a machine you operate: predict what will happen, move a control, and watch which parts respond. The theory comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file. It loads its typeface from Google Fonts when online and uses a system typeface when offline.

![A flytrap on its test stand](images/flytrap-bench.png)

## What is in it

| # | Problem | Book pages | What you change |
|---|---|---|---|
| 1 | Two touches, thirty seconds | 75 | Time between touches, number of touches, which hairs |
| 2 | The bladder that pulls its walls in | 38 | Water pumped out, prey size |
| 3 | How bright is a six-lamp terrarium? | 171–172 | Lamps, distance, hours |
| 4 | Clean water that turns bad | 172–173 | Tap water, treatment, evaporation, days, refills |
| 5 | A winter it needs | 78 | Climate, strength of the seasons, months in a refrigerator |

![The bladder trap](images/bladder-cell.png)

![The terrarium](images/lamp-terrarium.png)

![The water tray](images/water-tray.png)

![The twelve-month temperature gauge](images/winter-gauge.png)

## Source and limits

The source is Barry A. Rice, *Growing Carnivorous Plants* (Timber Press, 2006). It is a growing guide with no exercises, so all five problems were written for this lesson around its figures. Values that are not in the book are marked "added" on the page. The book is not in this repository, and none of its pictures is reproduced.

- **Problem 1:** the 30-second window is the book's. The calcium threshold is set to match it. The five touches needed for a seal come from Böhm and others, *Current Biology*, 2016.
- **Problem 2:** the book gives no size or pressure, so those are added. The water speed ignores friction and is a ceiling.
- **Problem 3:** scaled to the book's one measured point, 8% of full sun at 20 cm under six lamps. Reflectors and lamp heat are left out.
- **Problem 4:** tray size and daily loss are added. Salts held in the soil are left out.
- **Problem 5:** "cool" means no warmer than Wilmington's December, 9 °C. That reading of the table is added.

One statement in the book has been overtaken. Page 38 puts a bladderwort capture at a few hundredths of a second. High-speed film has since shown [less than a thousandth](https://pmc.ncbi.nlm.nih.gov/articles/PMC3151700).

This lesson is for learning.

## Changing it

You need Node.js 20 or newer, and no packages.

```sh
node src/test.mjs     # checks the models against the book's figures and the ends of every range
node src/build.mjs    # writes index.html
```

| File | Holds |
|---|---|
| `src/model.mjs` | The five models, with no drawing code |
| `src/strings.mjs` | Nearly every word on the page |
| `src/draw.mjs`, `src/figures.mjs` | Shared parts and the five figures |
| `src/app.mjs`, `src/page.css` | Controls, plots, quizzes and page styles |
| `src/build.mjs`, `src/bundle.mjs` | Write the page |
| `src/vendor/anatomy/` | The drawing kit, [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT license |

This is an unofficial study aid. It isn't affiliated with or endorsed by the author or publisher, and it doesn't replace the book.
