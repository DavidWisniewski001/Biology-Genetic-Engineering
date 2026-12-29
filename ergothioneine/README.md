# Ergothioneine, from mushroom to cell

An interactive lesson on L-ergothioneine, the sulfur antioxidant in edible mushrooms. Four benches follow it from the serving, through a cell membrane, into storage, and back to its fresh form after use. Move a slider and see which parts respond and which stay put.

**To use it:** open [`index.html`](index.html) in a browser. It is one file. It loads its typeface from Google Fonts when online and uses a system typeface when offline.

![The drying bench: fresh mushrooms, water, dry matter and ergothioneine](images/drying-bench.png)

## What is in it

| # | Question | Book pages | What you change |
|---|---|---|---|
| 1 | How much is in 100 g of mushrooms? | 109, 395, 398 | Mass, water, content, and five measured mushrooms |
| 2 | How fast does it cross the membrane? | 399–400 | Concentration, K<sub>m</sub>, number of working transporters |
| 3 | How does it build up over weeks? | 397, 403 | Daily amount, half-life, day, day intake stops |
| 4 | What recharges it after it is used? | 394, 399 | Two standard potentials, how oxidized the glutathione is |

Each question has a prediction, a bench, the theory, the arithmetic with your current numbers, and a check question.

![Transporters in the membrane](images/membrane-gates.png)

![The storage tank](images/storage-tank.png)

![Electrons rolling from glutathione to ergothioneine](images/electron-ramp.png)

The language menu offers English, Tagalog, Spanish and Portuguese. No native speaker has reviewed the translations yet.

## Source and limits

The measured values come from chapter 16 of D. C. Agrawal and M. Dhanasekaran (eds.), *Medicinal Mushrooms: Recent Progress in Research and Development* (Springer, 2019), with water contents from table 3.1 in chapter 3. The book has no exercises, so all four problems were written for this lesson. The book is not in this repository, and none of its figures is reproduced.

- **Problem 2:** the book gives no top speed, so uptake is a share of maximum. Sodium, temperature and pH also matter, but the book gives no numbers for them.
- **Problem 3:** the half-life was measured in cells. The lesson applies it to the whole body and assumes everything eaten gets in, so the milligrams are an upper limit.
- **Problem 4:** the temperature is set at 25 °C and the ergothioneine pair at its standard state.

Two statements in the chapter do not hold up and were left out:

- Page 396 reports a 3.5-fold rise from 0.6 to 1.89 mg/g. Those two numbers give about 3.2-fold.
- Page 401 says about 18% of pregnant women die of preeclampsia each year. That cannot be right, and probably means a share of maternal deaths.

This lesson is for learning only. It is not medical or dietary advice. Never eat a wild mushroom on the strength of it: poisonous species can look like edible ones.

## Changing it

The files are in `src/`. You need Node.js 20 or newer, and no packages.

```
cd src
node test.mjs     # checks the models and the translations
node build.mjs    # writes ../index.html
```

| File | Holds |
|---|---|
| `model.mjs` | The four models as plain functions |
| `test.mjs` | Checks on the models, and that every translation has the same answers and numbers as the English |
| `figs.mjs` | The drawings |
| `text.en.mjs`, `text.tl.mjs`, `text.es.mjs`, `text.pt.mjs` | Every word on the page, one file per language |
| `fmt.mjs` | Number formats |
| `live.js`, `page.css`, `build.mjs` | The page itself |
| `hot.html` | Keeps slider positions when a hosted copy reloads |
| `vendor/anatomy/` | The drawing kit, [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT license |

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publisher, and it doesn't replace the book: [Medicinal Mushrooms, Springer](https://doi.org/10.1007/978-981-13-6382-5).
