# Plant gene transfer, in eight benches

An interactive lesson on plant transformation, built from a 1990s laboratory protocols volume. Each problem is a bench you operate: predict what will happen, move a control, and watch which parts of the drawing, the readings and the arithmetic respond. The theory comes afterwards, as the explanation of what you saw.

**To use it:** open [`index.html`](index.html) in a browser. It is one file. It loads its typeface from Google Fonts when online and uses a system typeface when offline.

![The leaf-disk bench](images/leaf-disk-bench.png)

## What is in it

| # | Problem | Chapter | Book pages | What you change |
|---|---|---|---|---|
| 1 | Eighty leaf disks, ten expressors | 3 | 39–46 | Disks cut, shoot rate, rooting rate, silent transformants, marker |
| 2 | 117 micrograms of gold a shot | 9 | 114–121 | Gold stock, aliquot, ethanol volume, load per shot, shots, target tissue, rupture disk |
| 3 | Two efficiencies that mean different things | 7 | 96–104 | Protoplasts treated, pulse voltage, plating efficiency, absolute efficiency, method |
| 4 | A well that can read too dim or too bright | 10 | 128–139 | Extract volume, protein concentration, GUS activity, incubation |
| 5 | What the counter is really counting | 11 | 144–147 | Fraction acetylated, protein, volume spotted, incubation, counting efficiency |
| 6 | How much plasmid weighs one copy? | 13 | 164–171 | DNA per lane, 1C content, plasmid size, band mass |
| 7 | Does the T-DNA travel with the mutation? | 5 | 71–72 | Seeds plated, active loci, which cross |
| 8 | Four tubes, and how much radiation | 12 | 150–157 | Stock, volumes for standard A, microcuries, mixture per sample |

![The gene gun](images/gene-gun.png)

![The pulse bench](images/pulse-bench.png)

![The GUS well](images/gus-well.png)

![The CAT bench](images/cat-bench.png)

![The copy-number light box](images/copy-number.png)

![The seed sorter](images/seed-sorter.png)

![The dilution bench](images/dilution-bench.png)

## Source and limits

The source is **Methods in Molecular Biology, volume 49: *Plant Gene Transfer and Expression Protocols*, edited by H. Jones (Humana Press, Totowa, NJ)**. The copy used is a scan of the chapters only, with no title page or copyright page, so the year is not printed anywhere in it; its reference lists run to 1994. Every value is cited by chapter and by the book's own printed page number. The book is not in this repository and none of its figures is reproduced.

It is a protocols volume, so it has no exercises. All eight problems were written for this lesson around its recipes, tables and measured results. Values that are not in the book are marked "added" on the page.

- **Problem 1:** the share of disks that gives a green shoot is added; the chapter gives no figure for it. Its printed losses do not account for every shoot — 75% root and about 10% bleach — and the model leaves the remaining 15% unexplained rather than closing the gap.
- **Problem 2:** mass only. Clumping, ethanol loss during a session, humidity and vibration are not modelled, and the chapter treats burst pressure and the three gaps as things to optimise by trial for each genotype.
- **Problem 3:** the 5% plating efficiency is not printed in the chapter. It is what its own two efficiency ranges imply, and both ends of both ranges give the same 5%.
- **Problem 4:** the GUS activity slider is added; the chapter gives units and a method, not a measured activity for any line. Its inhibition figure is stated for 250 µL and the well here is 200 µL, so the model flags it rather than treating it as a threshold.
- **Problem 5:** the chapter does not define its CAT unit, so the conversion to milliunits uses 1 U = 1 nmol/min, which is from outside the book. Counting efficiency is added. The chapter's formula tracks only the unlabelled molecules, 97.4% of the chloramphenicol here, so it understates the total acetylated by a little under 3%.
- **Problem 6:** only 17.3 pg, for bread wheat cv. Chinese Spring, is the book's 1C value; any other on the slider is added. Reading a band against the ladder assumes signal is proportional to mass, which holds only inside a film's linear range.
- **Problem 7:** expectations, not counts. Two hundred seeds is a small sample. More than one active T-DNA locus is added.
- **Problem 8:** the dilution chain and the dose are the chapter's; see below for where its own numbers disagree.

**This is a volume from the 1990s.** Its strains, plasmids, suppliers, kits and safety practice are of its time, and the rules on growing and containing transformed plants have changed since and differ from country to country.

**The lesson is for learning only. It is not a laboratory protocol.** The page carries, in full, every safety and containment warning printed in the chapters it draws on: radioisotope handling and perspex screens, ethidium bromide, phenol, DEPC, formaldehyde, paraformaldehyde, silane coating, DMSO, dimethylformamide, sodium azide disposal, caustic stop solution, toxic powders and face masks, containment for agroinoculated plants, and the toxicity of the selective agents.

## Where the book disagrees with itself

Eight places where the chapters' own figures do not match the numbers they print. The models keep the arithmetic and the page shows both.

| Where | The book prints | Its own figures give |
|---|---|---|
| Ch. 13, p. 169 | 1.77 pg of plasmid per copy per haploid genome | 1.78 pg |
| Ch. 7, p. 101 | G418 at 25 mg/L | 0.18 mg in 7.5 mL is 24 mg/L |
| Ch. 9, p. 121 | 85 µL is enough for 16 bombardments | 85 ÷ 5 µL a shot is 17 |
| Ch. 12, p. 150 | 0.045 µCi of ³²P per sample | 15 µCi in ~5 mL at 20 µL a sample is 0.060 µCi |
| Ch. 12, p. 150 | the chromatographic method is four times higher | at 0.060 µCi it is three times higher |
| Ch. 11, pp. 145–146 | step 8 calls the labelled stock 1 mM | 925 kBq/mL ÷ 1.85 GBq/mmol is 0.5 mM |
| Ch. 11, p. 147 | the result labelled mU CAT/µg, with no unit defined | the formula returns pmol per µg per hour |
| Ch. 5, p. 71 | 66% resistant, 33% sensitive | two thirds and one third are 66.7% and 33.3% |
| Ch. 12, p. 150 | a linear range of 20–150 pg | the chapter's own chain lands at 149.9 and 20.0 pg |
| Ch. 13, p. 169 | "moles" of genomic DNA | genome copies, not moles |

## Changing it

You need Node.js 20 or newer, and no packages.

```sh
node src/test.mjs     # 41 checks against the book's printed answers, 640 corner cases
node src/build.mjs    # writes index.html
```

| File | Holds |
|---|---|
| `src/model.mjs` | The eight models, with no drawing code |
| `src/strings.mjs` | Nearly every word on the page |
| `src/work.mjs` | The worked arithmetic for each bench |
| `src/draw.mjs`, `src/figures.mjs` | Shared bench parts and the eight figures |
| `src/app.mjs`, `src/page.css` | Controls, plots, quizzes and page styles |
| `src/build.mjs`, `src/bundle.mjs` | Write the page |
| `src/vendor/anatomy/` | The drawing kit, [Anatomy](https://github.com/wheresryan22/anatomy) by Ryan, MIT license |

Twenty-nine of the volume's thirty-seven chapters have no bench here. The ones with the most arithmetic left in them are chapter 1 (expression cassettes and promoters), chapter 14 (inverse PCR), chapters 19 to 24 (run-on transcription, RNase protection, primer extension, in vitro transcription and RT-PCR), chapter 34 (gel composition) and chapter 36 (ELISA standard curves for a foreign protein).

This is an unofficial study aid. It isn't affiliated with or endorsed by the editor, the authors or the publisher, and it doesn't replace the book.
