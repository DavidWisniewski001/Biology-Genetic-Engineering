# Plant gene silencing: nine benches

An interactive lesson on how plants are made to switch a gene off, and on the arithmetic that runs underneath the protocols: insert lengths, Dicer products, optical densities, a vacuum from a plunger, a knockdown read off a gel, relative water content, and the coverage of a cDNA library.

**To use it:** open [`index.html`](index.html) in a browser. Nothing to install, nothing to fetch; the page carries its own styles, scripts and figures. It follows your system's light or dark setting.

**This lesson is for learning only. It is not a laboratory protocol.** The source is a methods volume whose chapters carry biosafety, containment and handling conditions. Those conditions are reproduced on the page in the chapters' own words, and they belong to the protocols, not to this lesson.

![The dicing block: a dsRNA ribbon, a four-position Dicer turret and a collection tray](images/dicing-block.png)

## The source

K. S. Mysore and M. Senthil-Kumar (eds.), *Plant Gene Silencing: Methods and Protocols*, Methods in Molecular Biology **1287** (Humana/Springer, 2015), 321 pages. Every page number on the page is a printed book page. The book itself is not in this repository and no image of its pages is either.

Because it is a protocols volume, most chapters give recipes and measured values rather than exercises. The nine problems were built around the quantitative parts the chapters do give. **Anything written for this lesson rather than read off a page is marked ADDED where it appears.**

## What is in it

Nine problems, in the order each one depends on the last. Each has the same shape: the problem, a prediction to commit to, a machine to operate, the law or formula as the explanation of what you just saw, the working with the numbers from your current settings, and a check question in a new situation.

| # | Problem | Machine | Chapters |
|---|---|---|---|
| 1 | Which Dicer cuts, and how long are the pieces? | The dicing block | 1, 3, 4, 7, 22 |
| 2 | How long should the insert be? | The insert gauge | 16, with 2, 7, 15, 17, 18, 22 |
| 3 | Folding a fragment into a hairpin | The hairpin jig | 7, 12 |
| 4 | Can a sequence search find the off-targets? | The prediction sieve | 3, 5 |
| 5 | What density do you infiltrate at, and how much do you need? | The dosing bench | 11, 13, 15, 16, 17, 18, 19, 20 |
| 6 | A 50 kPa vacuum from a plunger | The vacuum syringe | 18 |
| 7 | Reading the knockdown off a gel | The cycle ladder | 16, 15, 12 |
| 8 | How much water is left in the leaf? | The leaf balance | 18, 20 |
| 9 | How many colonies cover a genome? | The coverage ledger | 20 |

![The vacuum syringe: Boyle's law, a seedling and a cut-away leaf](images/vacuum-syringe.png)

1. **Which Dicer cuts** — a strip-cutting machine with a four-position turret. DCL1 to DCL4 have different blade pitches, so the piece length belongs to the enzyme and the piece count to the ribbon. A knockout gate jams the DCL4 head and the pieces come off at 22 nt instead of 21, as Chapter 4 reports for the *dcl4* mutant (p. 68). DCL3's 24-nt pieces are made but do not cleave mRNA (pp. 8, 69).
2. **How long should the insert be** — two butted blocks on a rail graduated in base pairs, under a gate set to Chapter 16's 500–750 bp window, with eight more stop bars behind it for every other vector in the book. Padding with a *GFP* tag lengthens the transcript without adding a single 21-nt window that can hit the plant.
3. **Folding a fragment into a hairpin** — two upright arms on carriages, a removable intron bridge and a splice lever. Splicing shortens the cassette and leaves the stem alone. Chapter 7's own 405-bp arm, nt 128–532, sits just outside the 250–400 bp optimum the same chapter states (pp. 109, 115).
4. **Can a search find the off-targets** — a sieve with a tall predicted hopper, a shallow validated tray and a narrow drawer for the genes on both lists. At Chapter 3's numbers, 10,752 predicted against 347 validated with 23 shared, both error gauges sit near their ceiling at once: 99.8 % false positive and 93.4 % false negative (p. 52).
5. **What density do you infiltrate at** — a photometer, a resuspension cylinder, an OD₆₀₀ dial with the HIGS optimum and the necrosis zone engraved on it, and three pots. Resuspension is one dilution, the dose is a separate sum, and they meet at a single check.
6. **A 50 kPa vacuum from a plunger** — a clamped 60 mL syringe with a seedling inside and a cut-away leaf block whose air spaces swell by the pull ratio. Chapter 18's 10 mL to 20 mL is Boyle's law and nothing else: 101.3 × 10 ÷ 20 = 50.7 kPa (p. 247).
7. **Reading the knockdown** — a gel tank with eight lanes and a densitometer head on a rail. A band one cycle late is twofold down, two cycles fourfold, three eightfold (p. 229); the same gel read by density gives 65 % and 10 % of the message remaining at 6 and 15 days (p. 233).
8. **How much water is left in the leaf** — a three-pan balance for the fresh, turgid and dry masses, with a PEG-6000 bottle over a 5 cm pot. Two differences over three weighings, and the needle parks rather than draw an impossible reading when the masses cannot make a ratio.
9. **How many colonies cover a genome** — a plate turntable, a pool rack and a coverage wheel over a 41,000-gene strip. Chapter 20's own three statements of its library's coverage give 43.9×, 46.3× and 47.0×, and its abstract says about 50×. The lesson shows all four rather than choosing one.

![The leaf balance: three masses and one ratio](images/leaf-balance.png)

## How it is built

- `build/model.mjs` — the models, as plain functions with no drawing in them. Each block cites the printed pages it comes from.
- `build/model.test.mjs` — 55 tests, run with `node --test model.test.mjs`. They check the models against the book's own worked values: the 405-bp fragment from nt 128–532, the 155-nt *Actin 11* spacer, the 2–3 h probe hydrolysis, the 99 % and 93 % prediction error rates, 0.5 % of plant dsRNAs matching human transcripts, the 10 mM buffer masses, 21 % glycerol, 50 kPa from 10 mL to 20 mL, two-, four- and eightfold at *X*+1 to *X*+3, 65 % and 10 % remaining, the 1,926,400-colony pool ledger, about 66 pools, and the 5–40 % (w/v) PEG range.
- `build/benches.mjs` — the controls, the readouts and the cause-and-effect line for each figure.
- `build/lesson.mjs` — every word on the page, in one place, so another language can be added without touching the logic.
- `build/fig1-dicing.mjs` … `build/fig9-library.mjs` — the nine figures.
- `build/build.mjs` — assembles everything into one self-contained `index.html`. Run `node build.mjs` from `build/`; `node build.mjs --light` writes a light-only variant.
- `build/kit/` — a vendored copy of the [anatomy](https://github.com/wheresryan22/anatomy) isometric figure kit, MIT licensed. See `build/kit/LICENSE-anatomy`.

The figures are solid isometric drawings, not wireframes, and the images above are of those figures, not of the book.

![The coverage ledger: colonies, pools and a genome strip](images/coverage-ledger.png)

## Two places where the book's own numbers do not close

Both are reported on the page rather than smoothed over.

- **Acetosyringone stock, Ch 11 p. 151.** The chapter dissolves 192.6 mg of 3′,5′-dimethoxy-4′-hydroxyacetophenone in 10 mL of ethanol and calls it 100 mM. At a formula mass of 196.20 that is 98.2 mM; 196.2 mg is what 100 mM needs. The two buffer salts on the same page, 9.521 mg MgCl₂ and 21.32 mg MES in 10 mL, both come out at exactly 10 mM.
- **Library coverage, Ch 20 pp. 267, 277.** 300 ligations at the stated ~6,000 average is 1.8 × 10⁶, which over 41,000 genes is 43.9×. The stated total of ~1.9 × 10⁶ gives 46.3×, the note's "about 46×". The Note 15 pool ledger sums to 1,926,400, which gives 47.0×. The abstract says about 50×.

A third, smaller one: Ch 16 transfers 0.5 mL of a 5 mL culture into 45 mL of medium (p. 226, roughly 1:91) and Note 12 calls that diluting "tenfold" (p. 232).

## Accessibility and limits

Controls work by mouse, touch and keyboard; focusing a figure and pressing the arrow keys moves its first control, with Home and End for the ends of its range. Touch targets are enlarged on coarse pointers. The page respects `prefers-reduced-motion` and `prefers-color-scheme`, and works down to 390 px wide. Every figure has a reset to the book's values and a panel that compares the current state with them.

The models are not simulations of a plant. They are the arithmetic the chapters do, made movable. Where a model stops being valid — a turgid mass below the dry mass, a syringe pulled less than its starting volume — the page says so and the instrument parks rather than drawing a number that cannot happen.
