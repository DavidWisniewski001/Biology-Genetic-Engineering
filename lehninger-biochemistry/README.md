# Lehninger biochemistry, worked from ten problems

An interactive lesson on enzyme purification, enzyme kinetics, bioenergetics and membrane transport. Each problem is a machine you operate: predict what will happen, move a control, and watch which parts respond. The equation comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file with nothing to install, and it works offline.

![The saturation bench](images/saturation-bench.png)

## What is in it

The problems come from **D. L. Nelson and M. M. Cox, _Lehninger Principles of Biochemistry_, 7th ed. (W. H. Freeman)**. Page numbers are those of the PDF edition, which carries no printed page labels, so they are PDF page numbers rather than the numbers printed on the page.

| # | Machine | Source | What you change |
|---|---|---|---|
| 1 | Purification train | Ch. 3, Problem 15, p. 338 | Step reached, protein kept, activity kept |
| 2 | Composition balance | Ch. 3, Problem 9, p. 337 | Residue percentage, residue mass, measured Mr |
| 3 | Saturation bench | Ch. 6, Problems 9 and 12, pp. 671–672 | [S], Km, kcat, total enzyme |
| 4 | Inhibitor bench | Ch. 6, Problem 11, p. 672 | α, α′, [S] |
| 5 | Double-reciprocal plotter | Ch. 6, Problems 13, 14 and 15, pp. 673–674 | Dataset, points used, inhibitor on or off |
| 6 | Turnover counter | Ch. 6, Problem 17, p. 675 | Enzyme mass, CO₂ made, time, Mr |
| 7 | Phosphorylation potential bench | Ch. 13, Worked Example 13-2, p. 1375 | [ATP], [ADP], [Pi], cell type, temperature |
| 8 | Pump bench | Ch. 11, Worked Examples 11-1 and 11-2, pp. 1128–1129, and Problems 16 and 17, p. 1180 | Concentration ratio, charge, membrane potential, temperature |
| 9 | Symport winch | Ch. 11, Worked Example 11-3, pp. 1150–1152 | Na⁺ gradient, membrane potential, ions per glucose |
| 10 | c-ring gearbox | Ch. 19, Worked Example 19-2, pp. 1963–1964, and Table 19-5, p. 1970 | c subunits, H⁺ per NADH, shuttle, accounting basis |

![The c-ring gearbox](images/cring-gearbox.png)

Chapters 3, 6 and 11 have printed answers in this edition's solutions appendix, which covers Chapters 1–12 only. Problems 7 and 10 are therefore anchored on worked examples whose answers are printed in the text itself.

## How this lesson differs from the others here

- **`water-and-ph`** (from Harper's) covers the pH scale, weak acids, buffers, the Henderson–Hasselbalch equation and net charge. None of that is repeated here. Where this lesson needs a proton concentration — the pump bench and the symport winch — it takes pH as an input and goes straight to the transport energetics.
- **An introductory text** states Michaelis–Menten, ΔG′° and the P/O ratio and moves on. This lesson makes you do the arithmetic the textbook does: specific activity and fold-purification across a six-step table, minimum Mr from one rare residue, α and α′ as separate numbers rather than "competitive or not", a double-reciprocal fit from the book's own data points, ΔGp as distinct from ΔG′°, the full charge-plus-concentration transport term, and the c-ring gear ratio that decides whether a glucose yields 30 or 32 ATP.

## Where the book and the lesson differ

The lesson keeps the correct result and says so on the page:

- **p. 1375, the displayed ΔGp equation.** Its numerator reads `[ATP][Pi]` where it should read `[ADP][Pi]`, and the same line gives R as 8.315 kJ/mol·K where it should be J/mol·K. The printed answer is right; the typeset equation is not.
- **p. 1128, Worked Example 11-1.** The second line drops the logarithm and reads `RT(1.0 × 10⁴)`. The printed answer of 23 kJ/mol is right.
- **Ch. 6, Problem 12(d).** Carrying full precision gives kcat/Km = 8.33 × 10⁴ M⁻¹ s⁻¹; the book prints 8.25 × 10⁴, from rounded intermediates.
- **Ch. 13, Worked Example 13-2 and p. 1376.** The model gives −52.7 and −58.6 kJ/mol; the book prints −52 and −58. The difference is rounding and the book says so for the first.

## Limits

Each problem states where its model stops being true. Michaelis–Menten assumes the steady state and a single substrate. The inhibitor model uses α and α′ as the book defines them in Eqn 6-30, so α′ = 1 means purely competitive and α = 1 means purely uncompetitive; it cannot represent allosteric or irreversible inhibition. The transport equation assumes an ideal, dilute solution and a single permeant species. The c-ring ledger uses the H⁺/ATP ratio implied by the gear, which is where the 30-versus-32 disagreement in the literature comes from; the page shows both.

## What is left to build

Ten problems from five chapters are finished. A reasonable order for the rest:

1. **Ch. 14, Glycolysis** — the ATP ledger of the pay-off phase, and the ΔG′° versus actual ΔG table for the ten steps.
2. **Ch. 16, The citric acid cycle** — carbon bookkeeping and the labelling experiments.
3. **Ch. 5, Protein function** — ligand binding, θ, the Hill coefficient, and oxygen transport.
4. **Ch. 4, Protein structure** — the Ramachandran plot, helix rise and residues per turn.
5. **Ch. 19 in full** — electron-transfer potentials, the respiratory complexes and inhibitor sites.
6. **Ch. 20, Photosynthesis** — quantum yield and the Z scheme.

Chapters 13 to 28 have no printed answers in this edition's appendix, so problems from them must be anchored on worked examples in the text, as problems 7 and 10 already are.

The book is not in this repository. Problems are restated in new words and no figures from it are reproduced. Clinical biochemistry appears in this book; this lesson is for learning only and is not medical advice.

## Changing it

You need Node.js 20 or newer, and no packages.

```sh
node src/test.mjs     # checks the models against the book's answers and the ends of every range
node src/build.mjs    # writes index.html
```

| File | Holds |
|---|---|
| `src/model.mjs` | The ten models, with no drawing code |
| `src/strings.js` | Every word on the page; add a language here |
| `src/figs.js` | The ten machines |
| `src/app.js` | Controls, tables, charts and quizzes |
| `src/page.css` | Page styles |
| `src/vendor/anatomy/` | The isometric drawing kit |
