# Water and pH, worked from six problems

An interactive lesson on water, pH, weak acids and buffers. Each problem is a machine you operate: predict what will happen, move a control, and watch which parts respond. The law comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file with nothing to install, and it works offline.

![The buffer bench](images/buffer-bench.png)

## What is in it

The problems come from Chapter 2, *Water & pH*, of **V. W. Rodwell et al., _Harper's Illustrated Biochemistry_, 31st ed. (McGraw-Hill, 2018)**, and from the Section I exam questions. Page numbers are those of the PDF edition.

| # | Problem | Source | What you change |
|---|---|---|---|
| 1 | Why salt falls apart in water | Added problem, using the dielectric constants on p. 33 | Liquid, distance |
| 2 | Two ions on one rope | Examples 1 and 2, pp. 42–43 | Known ion, concentration |
| 3 | When water's own ions count | Example 3, pp. 43–44 | KOH concentration, counting method |
| 4 | How much of an acid lets go | Worked ratios and Figure 2–5, pp. 46–48 | pH, pKa |
| 5 | The same push, a different swing | Table on p. 49 | Dose, starting mix, total buffer, pKa |
| 6 | Several protons, one net charge | Exam questions 24, 19 and 25, pp. 131–133 | Molecule, pH, pKa shift |

![The proton posts](images/proton-posts.png)

## Where the book and the lesson differ

The lesson keeps the correct result and says so on the page:

- **Buffer table, p. 49.** The change-in-pH row is wrong in three of four columns. The table's own starting and final values give 0.18, 0.23, 0.35 and 0.83, not 0.18, 0.60, 0.95 and 1.69.
- **Example 3(b), p. 44.** Adding 10⁻⁷ for water overstates its share. Total OH⁻ is 2.005 × 10⁻⁶ mol/L, not 2.1 × 10⁻⁶.
- **Exam question 25B, p. 1778.** The net charge at pH 2 is about +2.5, not minus one.
- **Exam question 25D, p. 1778.** At pH 8.5 the net charge is about −0.8, so the molecule moves to the anode, not the cathode.
- **Exam question 26, p. 1778.** "No less than" 0.5 pH units should read "no more than".
- **Water molecules, p. 40.** One gram holds 3.34 × 10²² molecules, not 3.46 × 10²².

## Limits

Each problem states where its model stops being true. The buffer machine stops giving a pH once either form falls below 0.1% of the total. In problem 6 the size of the pKa shift is chosen by the reader, because the book gives only its direction.

The book is not in this repository. Problems are restated in new words and no figures from it are reproduced. This lesson is for learning only and is not medical guidance.

## Changing it

You need Node.js 20 or newer, and no packages.

```sh
node src/test.mjs     # checks the models against the book's answers and the ends of every range
node src/build.mjs    # writes index.html
```

| File | Holds |
|---|---|
| `src/model.mjs` | The six models, with no drawing code |
| `src/strings.js` | Every word on the page; add a language here |
| `src/figs.js` | The six machines |
| `src/app.js` | Controls, tables, charts and quizzes |
| `src/page.css` | Page styles |
| `src/vendor/anatomy/` | The isometric drawing kit |
