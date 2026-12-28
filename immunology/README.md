# The immune system as ten machines

An interactive lesson on basic immunology. Every question is an instrument you operate: move a slider or throw a switch, and watch which parts respond and which stay put. The numbers come from models that are tested against the source book's own printed values.

**To use it:** open [`index.html`](index.html) in a browser. Nothing to install. The page carries its own styles and scripts, and it falls back to a system typeface offline.

![The complement ring closing in a membrane](images/complement-ring.png)

## What is in it

Ten questions from the opening chapter, *Fundamental Principles*, of **G. R. Burmester and A. Pezzutto, _Color Atlas of Immunology_ (Thieme)**. The atlas has no exercises, so every question here was written for this lesson from the values on the pages cited.

| # | Question | Atlas | What you drive |
|---|---|---|---|
| 1 | How do 131 gene segments make a hundred billion antibodies? | pp. 30–31, 15 | A typesetter's case: one key per V, D and J segment, and two composing sticks |
| 2 | Why does the thymus throw away nine cells in ten? | pp. 12–13 | 100 pins on a bond-strength rule, sorted by two sliding gates |
| 3 | Why does a T cell need two keys to start? | pp. 36–37 | A turntable with two plungers, a CTLA-4 brake on a spring and a 72-hour clock |
| 4 | How does one changed letter make a better antibody? | pp. 24–25 | Forty receptor posts, a decade rule for K<sub>D</sub> and a stack of doublings |
| 5 | How long does borrowed immunity last? | pp. 28–29 | Five sight tubes draining at the five classes' real half-lives |
| 6 | What stops complement from punching holes in you? | pp. 58–61, 106 | A ring of C9 staves in a membrane, with a clamp over each regulated step |
| 7 | Which pieces of a protein end up on show? | pp. 54–57 | A proteasome barrel, a gauge with two anchor pockets, a TAP lift and a surface rack |
| 8 | Why does the same cell sometimes teach tolerance? | pp. 44–47 | A display board of peptide cards, a pair of uptake jaws and an IL-12 dial |
| 9 | How does a cell in fast-moving blood stop where it is needed? | pp. 64–65 | A vessel channel with selectin hooks, integrin pads and a hatch into the tissue |
| 10 | Does carrying the wrong HLA type mean you will get the disease? | p. 73 | A beam balance over four stacks of counters, reading relative risk on a log arc |

![The type case: picking gene segments](images/type-case.png)

Each question runs the same way: the problem in the book's own values, a prediction to commit to, the machine, the law that explains what you just saw, the arithmetic with your current numbers, and a check question set in a new situation.

![The sorting bench: which peptides reach the surface](images/sorting-bench.png)

## Where the book and the lesson differ

The lesson keeps the correct result and says so on the page:

- **T cell receptor β chain.** The atlas text on p. 14 puts it on chromosome 14. Its own diagram on p. 15, and current gene databases, put it on chromosome 7.
- **HLA-B7 binding motif.** The atlas gives position 2 leucine and position 9 proline. Current motif data has it the other way round, proline at position 2 and leucine at the C-terminus, which is what the bench uses.
- **The complement ring.** The atlas says up to 14 copies of C9. Later electron microscopy of the human pore counted 18. The machine uses 14, as the book does, and the page notes the difference.
- **Relative risks.** Recomputing all 19 rows of the HLA table from its own printed percentages reproduces the printed risks to within about 10% on 18 of them. Idiopathic membranous nephropathy comes out at 8.5 against a printed 12.0. Narcolepsy is listed at 100% of patients, which makes the formula divide by zero; the atlas prints N.D.

![The risk beam: patients against controls](images/risk-beam.png)

## Where the lesson had to assume something

Every machine carries a **model note** saying what the atlas supplies and what was chosen for the lesson. The largest assumptions: how bond strength is spread across thymocytes (question 2), the straight ramp of CTLA-4 between 24 and 48 hours (3), the 50% survival line in the germinal centre (4), and every speed and threshold on the rolling track (9), where the atlas gives the order of the steps and no numbers.

This lesson is for learning only. It is not a guide to diagnosing or treating anyone.

## Building it

`index.html` is generated; the sources are in [`src/`](src/).

```sh
cd src
node test.mjs     # checks the models against the atlas's printed answers
node build.mjs    # writes ../index.html
```

| File | What it holds |
|---|---|
| `model.mjs` | The ten models as plain functions, with no drawing code |
| `test.mjs` | The book-answer tests and the range-end checks |
| `figs.mjs`, `figs2.mjs` | The isometric machines |
| `text.mjs`, `text2.mjs`, `fmt.mjs` | Every word in the lesson, in one place per language |
| `def.mjs`, `def2.mjs` | Controls, readouts and charts |
| `live.js`, `page.css`, `build.mjs` | The page itself |

All interface text sits in `STR.en` in `text.mjs` and `P2` in `text2.mjs`, so another language can be added without touching the logic.

The figures are drawn with the Anthropic `anatomy` kit, vendored under `src/vendor/anatomy/` with its licence and notice.

## Source

G. R. Burmester and A. Pezzutto, *Color Atlas of Immunology*, Thieme. Explanations are in this lesson's own words, and no figure from the atlas is reproduced. The protein in question 7 is the atlas's own panel C sequence, identified as EpCAM (UniProt P16422).
