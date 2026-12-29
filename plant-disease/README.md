# Plant disease: spread, causes and treatment

An interactive plant pathology lesson. Six problems show how an epidemic grows and what slows it. Then a plant clinic lets you identify the pathogen, a treatment bench checks your control plan, and a field guide covers 18 problems.

**To use it:** open [`index.html`](index.html) in a browser. Nothing to install, and it works offline. Choose English, Tagalog, Spanish or Portuguese at the top of the page.

![The plant clinic: a specimen, a microscope and a screen showing what the last test found](images/plant-clinic.png)

## What is in it

| Section | What it teaches | Book reference | The machine |
|---|---|---|---|
| Rate a leaf | Why severity scales have uneven grades | Exercise 1, Table 33.1, pp. 377, 384–385 | A light table with two leaves and two rating bars |
| One lesion | Exponential growth of a polycyclic disease | p. 376, Fig. 33.2 | A 40-plant bed with a rain gauge and a lens |
| Three levers | Logistic growth: starting disease, rate and time | Exercise 2, p. 385 | A bed with a sprinkler and infected debris |
| One cycle a season | Monocyclic disease from the soil | Eq. 33.3, Fig. 33.6, pp. 379, 381 | A glass-fronted soil box |
| Across the field | Disease gradients | Fig. 33.4, Eq. 33.7, pp. 378, 382 | Eight pots on a ruler with a fan |
| Whole season | Area under the disease progress curve | Fig. 33.10, p. 382 | A scale stacked with blocks |
| Identify | Which test shows which kind of culprit | Ch. 3 and 39 | A clinic bench with eight cases and seven tests |
| Treat | Ten kinds of control, fungicide classes, spray safety | Ch. 34–37 and the disease chapters | A treatment bench |
| Field guide | What to look for, how to confirm it, what works | Ch. 4–25, with pages | A searchable list of 18 problems |

Each of the six problems runs the same way: predict, change it, see the law behind it, work through the arithmetic with your own numbers, then answer a check question.

![The treatment bench after a plan has been checked](images/treatment-bench.png)

![The soil box: a disease that comes from the soil](images/soil-box.png)

## Where the book contradicts itself

The lesson uses the corrected version and says so on the page.

- **Page 380.** The text gives 100%, 92% and 72% for lines A, B and C of Figure 33.8 at *t* = 9. The graph shows about 88%, 78% and 64%, which fits *r* = 0.73.
- **Equation 33.4** is missing *rt*, and its left side is wrong.
- **Page 382** says a smaller *b* makes the gradient steeper, then correctly says the opposite.
- **Equation 33.8** uses log *x* where the model needs *x*.
- **Figure 33.10's caption** gives the rectangle's height as the difference between two readings. It is the lower reading.
- **Page 26** swaps the definitions of hyperplasia and hypertrophy.
- **Clubroot.** Chapter 11 asks for a soil pH of at least 7.2, Chapter 35 for 6.9 or more. The guide gives both.
- **Cedar-apple rust.** Chapter 35 advises removing nearby junipers; Chapter 18 says this proved impractical. The guide gives both.

## What was added or assumed

- The eight clinic cases were written for practice. Their findings follow the chapters.
- In the soil box, the link between the amount of inoculum and *r* (*r* = 0.56 × *Q*) is not from the book. Neither is the rotation button's quarter of the sclerotia.
- The disease levels in the last problem were read off the book's graph, because it does not print them.
- No native speaker has reviewed the translations yet.

**For learning only.** The treatments date from 2008 and describe the United States. Pesticide registrations change, so check local advice and the current product label before using anything.

## Building it

`index.html` is generated. The sources are in [`src/`](src/) and need Node.js 20.11 or newer.

```sh
cd src
npm install
npm test             # book answers, range ends, and matching text in all four languages
npm run build        # writes ../index.html
npm run test:page    # works every control in Chrome, in each language; takes about three minutes
```

| File | What it holds |
|---|---|
| `model.mjs` | The epidemic models as plain functions |
| `text.en.mjs`, `text.tl.mjs`, `text.es.mjs`, `text.pt.mjs` | Every word of the lesson, one file per language with the same keys |
| `text.mjs`, `fmt.mjs` | The language list and number formats |
| `clinic-data.mjs` | Which control works for which disease, with page numbers |
| `figs.js` | The isometric machines |
| `app.js`, `clinic.js`, `style.css` | The page itself |
| `test.mjs`, `test-text.mjs`, `test-page.mjs` | The tests |

The figures use the [anatomy](src/vendor/anatomy/) drawing kit, included here with its license and notice.

## Source

R. N. Trigiano, M. T. Windham and A. S. Windham (eds.), *Plant Pathology: Concepts and Laboratory Exercises*, 2nd ed., CRC Press, 2008. Explanations are in the lesson's own words and no figure from the book is reproduced. The book is not in this repository.

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with or endorsed by the authors or publishers, and it doesn't replace the book. Please buy from the original publisher:

- *Plant Pathology: Concepts and Laboratory Exercises* (CRC Press): [Routledge](https://www.routledge.com/products/9781138407602). This is the current 3rd edition; the lesson's page numbers are from the 2nd.
