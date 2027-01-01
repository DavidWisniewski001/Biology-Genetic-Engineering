# Techniques in genetic engineering, in eight benches

An interactive lesson built from the problem sessions and appendices of Işıl Aksan Kurnaz, *Techniques in Genetic Engineering*. Each bench is one problem: you read it, commit to a prediction, move the controls, and then read the law that explains what moved. The arithmetic on every bench comes from a model that is tested against the book's own printed answers.

**To use it:** open [`index.html`](index.html) in a browser. Nothing to install, no build step, no network calls except a typeface from Google Fonts, which falls back to a system serif offline. Nothing is stored and nothing leaves the page.

## What is on the benches

| # | Bench | Book reference | What you drive |
|---|---|---|---|
| 1 | A cut you cannot cut again | Ch. 2 Q1, p. 55; answer D1, p. 297; star activity §2.1.7, p. 14 | Three switches for cut, fill-in and ligate, and a test enzyme to digest the product with. The EcoRI site dies and GAATTAATTC appears. |
| 2 | Where are the two sites? | Ch. 2 Q2, pp. 55–56; answer D2, p. 297; App. A.1, p. 257 | Two site positions on a 1000 bp fragment, four gel lanes with a logarithmic size axis, and a verdict on whether your map reproduces the book's gel. |
| 3 | Equal weights are not equal numbers | Ch. 2 Q12, pp. 59–60; answer D12, p. 300; §2.3.2, p. 45 | A balance: vector and insert lengths, vector mass, and the molar ratio you are aiming for. Equal weights of a 500 bp insert and a 5000 bp vector come out at 1 : 10. |
| 4 | Two primers for one region | Ch. 3 Q3(a), p. 78; App. A.3, p. 261 | Start position and length for each primer, over the book's own 676-base WSe sequence, with Tm by the 2(A+T) + 4(G+C) rule and a ΔTm gauge. |
| 5 | A primer that is really 32 primers | Ch. 3 Q1, p. 77; answer D1, p. 301; App. C.2, pp. 279–283 | Which end of the protein you design from, and how many residues. MTEYK gives 32-fold degeneracy; KCIIM gives 288. |
| 6 | How big will the fusion run? | Ch. 4 Q6(c) and Q7, p. 106; App. C.4.2–3, p. 285; App. B.1, pp. 269–270 | Coding length, stop codon, linker and fusion partner, against an SDS-PAGE ladder, at 110 Da per residue. |
| 7 | A probe that fades while you work | Ch. 3 Q4, p. 78; App. C.10 and Tables C.9/C.10, pp. 294–296 | Isotope, days since the reference date and starting activity, in mCi/ml and MBq/ml. |
| 8 | How much virus goes on the cells? | Ch. 7 §7.1.4, pp. 152–154, Fig. 7.2 | Plaque count, dilution, plated volume, cell number and MOI. **This question and its numbers are added, not the book's**; the plaque assay and the vector safety design are the book's. |

Bench 8 is marked "added" on the page itself and in the contents, as is the single added term it uses (MOI). Every other number, answer and condition is the book's, with a page for each.

## Where this lesson does not agree with the printed book

1. **Tsp509I, answer D1, p. 297.** The book prints the Tsp509I digest of the religated product as `G AATTC`. Tsp509I reads ↓AATT, and the religated product is `GAATTAATTC`, which contains two AATT sites, so the lesson's model returns `G AATT AATTC`. The book's printed line is what Tsp509I would give on the *original* `GAATTC`. The difference is flagged in the bench's own theory text.
2. **Ch. 4 Q7, p. 106.** The book gives the first codon as bases 603–605 and the last as 1408–1410. Those two ranges are one base out of step with each other: 603 to 1410 is 808 bases, which is not a whole number of codons. The bench rounds down to 269 codons and says so on the page.
3. **App. C.10, p. 295.** The printed dose weighting reads "1 Sv ≈ 10 Sv" and "1 Sv ≈ 20 Sv", which is a misprint for 1 Gy. Noted on bench 7.
4. **App. A.1, p. 257** describes DNA as moving "toward the positively charged cathode". The cathode is the negative electrode; the lesson says "the positive electrode (the anode)" instead of repeating the printed phrase.

The book prints no answer to Ch. 4 Q6 and no worked decay sum for Ch. 3 Q4, so benches 6 and 7 are worked from the book's own conversion factors in Appendix C and say so.

## How it is built

- One self-contained `index.html`: nine script blocks, no dependencies, no build step.
- The arithmetic lives in a pure-function model marked off by `/* ===== MODEL START ===== */` and `/* ===== MODEL END ===== */`, with no DOM code in it. The test harness extracts exactly that block from the shipped file and runs it, so the tests test what you open.
- 83 checks pass against the book's printed answers, with the one Tsp509I difference above reported as a known difference rather than a pass.
- Every figure is SVG built from the current control values, redrawn on each change. Controls are native range, select and checkbox elements, so they work by touch and keyboard. The page respects `prefers-reduced-motion` and works at phone width, where dense figures scroll sideways inside their frame rather than shrinking.
- All interface text sits in a `STRINGS` object keyed by language, so another language can be added without touching the logic.

## Source and limits

Built from Işıl Aksan Kurnaz, *Techniques in Genetic Engineering* (CRC Press, 2015), 334 pages. The book is not in this repository and none of its figures is reproduced: the problems are restated in different words, with the book's values and a page reference for each.

**For learning only. This is not a laboratory protocol.** The book says the same of itself: its appendices "merely aim to assist the reader with the text and the end-of-chapter questions; there are no laboratory protocols" (App. B, p. 269). Where the book states a hazard or a condition it is kept here in full and shown on the bench it belongs to, including that chemical and physical mutagenesis methods "are highly hazardous in nature and thus not thoroughly desirable" (§5.4, p. 123) and that viral vectors are engineered so they can no longer produce new particles, with the packaging genes split between a packaging cell line and helper vectors "as an additional safety measure" (§7.1.4, p. 152). Radioisotope dose limits, shielding, monitoring and disposal are set by law and by your institution; bench 7 models decay only and says so. Any work with recombinant DNA, radioactivity, viral vectors or human or animal material is governed by law and by institutional biosafety approval, which come first over anything on this page.

## What is not covered

The book is mostly a design-and-strategy problem book, and most of its questions ask for a cloning strategy rather than a number. Chapters 5 to 10 (mutagenesis and directed evolution, protein–protein interactions, stem cells and transgenic animals, plant transformation, and the closing chapter on omics, synthetic biology and optogenetics) have no quantitative problem that a bench can be built from, which is why bench 8 had to be written. They would make good design exercises in another form.

## Get the book

This lesson is an unofficial study aid. It isn't affiliated with, authorised by or endorsed by the author or the publisher, and it doesn't replace the book. Please buy from the original publisher:

- I. A. Kurnaz, *Techniques in Genetic Engineering* (CRC Press, 2015): [Routledge/CRC Press](https://www.routledge.com/9781482260908)
