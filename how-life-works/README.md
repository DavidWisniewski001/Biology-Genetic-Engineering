# Energy and populations, worked from ten problems

An interactive lesson on energetics, cellular respiration, photosynthesis and population ecology. Each problem is a machine you operate: predict what will happen, move a control, and watch which parts respond. The law comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file with nothing to install, and it works offline.

![The escapement press](images/coupling.png)

## What is in it

The problems come from chapters 6, 7, 8 and 46 of **J. Morris, D. Hartl, A. Knoll, R. Lue and M. Michael, _Biology: How Life Works_, 2nd ed. (W. H. Freeman / Macmillan)**. Page numbers are the book's own printed pages.

| # | Problem | Source | What you change |
|---|---|---|---|
| 1 | A reaction that cannot pay for itself | Ch. 6, Figs. 6.11 and 6.12, pp. 123–124 | The two free-energy changes |
| 2 | Heat on one pan, disorder on the other | Ch. 6, Fig. 6.9 and Quick Check 2, p. 122 | ΔH, ΔS, temperature |
| 3 | The enzyme changes the road, not the destination | Ch. 6, Fig. 6.13 and Quick Check 3, p. 125 | Barrier, how far the press lowers it, ΔG, temperature |
| 4 | Where do 32 ATP come from? | Ch. 7, Table 7.1 and Fig. 7.13, p. 144 | ATP per NADH, ATP per FADH₂, the oxygen valve |
| 5 | Three ATP and two NADPH for every carbon | Ch. 8, Fig. 8.5 and text, p. 158 | CO₂ fixed, the one-in-six export rule |
| 6 | The enzyme that cannot tell CO₂ from O₂ | Ch. 8, p. 169 | Specificity, the O₂ to CO₂ ratio, turnover |
| 7 | Where the sunlight on a leaf goes | Ch. 8, Fig. 8.18, pp. 169–170 | The four losses, as shares of 100 units |
| 8 | Counting butterflies you cannot count | Ch. 46, Fig. 46.3, p. 1006 | Marked, caught, recaptured, area |
| 9 | From 80 to 2273, and why it stops | Ch. 46, pp. 1007–1009, Figs. 46.5 and 46.6 | Model, starting number, *r*, years, *K* |
| 10 | Why the pupa is the dangerous stage | Ch. 46, Figs. 46.10 and 46.11, p. 1012 | Cohort, three survivorships, days as a pupa |

Problem 2 is the only added problem. Chapter 6 gives the signs of ΔH and ΔS for catabolism and anabolism but not their sizes, so the values on its sliders were chosen for this lesson and the page says so. Three other figures are added and labelled on their own pages: the barrier heights and the Arrhenius rate law in problem 3, the half-carbon returned per oxygenation in problem 6, the 10-hectare area in problem 8 and the carrying capacity of 2000 in problem 9.

![The tally rack](images/ledger.png)

Every model is a pure function in [`src/model.mjs`](src/model.mjs), tested against the book's own printed answers in [`src/test.mjs`](src/test.mjs): 91 book-answer checks and 1,045 range-end checks, all passing. Run them with `node src/test.mjs`. Rebuild `index.html` with `node src/build.mjs`.

![The cascade of hoppers](images/lifetable.png)

## Where the book and the lesson differ

The lesson keeps the correct result and says so on the page:

- **Rubisco, p. 169.** The book's three figures do not combine. It gives 80 to 1 specificity at equal concentrations, O₂ about 500 times more abundant than CO₂ in air, and "as much as one-quarter" of fixed carbon lost to photorespiration. 80 ÷ 500 implies about three-quarters lost, not a quarter. The missing step is that rubisco works in water, where CO₂ is far more soluble than O₂, so the ratio at the enzyme is much lower than the ratio in the atmosphere. About 53 to 1 reproduces the book's own quarter, and the third preset sets the dial there.
- **Life table, p. 1012.** The larval stage is printed as losing "only 0.6" per day. Twelve larvae lost over 18 days is 0.667. The pupal "6 per day" is 5.8 on the same numbers. Neither changes the point the figure makes.
- **ATP yield, Table 7.1, p. 144.** The table values every NADH at 2.5 ATP, including the two made in the cytosol by glycolysis, whose electrons cost something to move into the mitochondrion. Counting that gives 30 rather than 32. The book says "about 32", so the lesson keeps its figure and leaves the two exchange-rate wheels free.
- **Logistic growth, p. 1009.** The book gives the logistic as a single step from *N*₁, so applying it once advances one year, not *t* years. The lesson iterates it, which is what draws the S-shaped curve of the book's own Fig. 46.6.

## Limits

Each problem states where its model stops being true. The one-step logistic breaks down above about *r* = 2, where a single year's step overshoots *K* far enough to send the number negative; the slider stops short of that and the readout says when the step has broken. The mark-and-recapture estimate has no answer when the recaptures exceed either the number marked or the second catch, and the machine says so instead of printing a number. The leaf's energy budget runs dry when the four losses together exceed all the light there is.

## What is left to build

This book runs to 1,240 pages and 49 chapters. Four are built here in full, chosen because they carry numbers you can check and systems you can draw. The rest are proposed in this order, each for the same reason, and the same list appears at the foot of the lesson:

1. **Ch. 5, Organizing Principles: lipids, membranes and cell compartments** (pp. 89–114). Diffusion, osmosis, tonicity, primary and secondary active transport. The chapter is almost entirely qualitative, so a lesson would have to add its own numbers and say so.
2. **Ch. 11, Cell Division** (pp. 219–243). Cycle durations are given (12 h, 24 h, 90 min in yeast, 30 min in frog embryos, up to a year in G₀ for liver cells) but no phase lengths, so a cycle clock would need added values.
3. **Ch. 39, Animal Cardiovascular and Respiratory Systems** (pp. 827–850). Cardiac output, partial pressures and the oxygen–haemoglobin curve.
4. **Ch. 41, Animal Renal Systems** (pp. 875–896). Filtration, reabsorption and the countercurrent multiplier: quantitative, with a drawable mechanism.
5. **Ch. 25, Cycling Carbon** (pp. 509–524) and **Ch. 47–49**, which carry the ecosystem budgets the leaf budget in problem 7 feeds into.

**Chapters 3, 4 and 12–24 are deliberately left alone.** Replication, transcription, translation, genomes, mutation, Mendelian inheritance, linkage, complex traits, gene regulation and evolution are the ground worked by the sibling lesson on Snustad's *Principles of Genetics* and by the existing CRISPR, plant-genotyping and molecular-marker lessons in this repository. They should be taken up only once those are merged, so the two do not collide.

## Credits

The figures are built with the isometric kit from **Anatomy** by Ryan, MIT licensed, vendored under [`src/vendor/anatomy/`](src/vendor/anatomy/) with its licence and notice.

The book is not in this repository. Problems are restated in new words with the book's own values, no passage is copied and no figure from it is reproduced; the images here are rendered from the lesson's own drawings. Human biology and disease appear in the source and are touched on here. This lesson is for learning only and is not medical advice.
