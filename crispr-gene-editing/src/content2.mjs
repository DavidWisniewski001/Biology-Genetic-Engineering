/* Text for the chapters added after Part I. Same shape as content.mjs. */
export const en2 = {
  f8: {
    fig: "Fig 6", title: "The assembly bench",
    caption: "Three vessels feed one tube. The caliper above opens to the particle's measured diameter; the " +
      "meter beside it reads the surface charge. The charge changing sign is the evidence the coat went on.",
    ref: "Ch. 6, Sects. 3.3–3.4, pp. 85–88",
    hint: "Run the assembly, stage by stage",
    heading: "Problem 6 — Wrapping a plasmid that is too big to deliver",
    problem:
      "Chapter 6 states the bottleneck without hedging: a CRISPR-Cas9 plasmid is <q>>10 kb</q>, and that size " +
      "is <q>the most acute barrier</q> to getting it into cells by conventional transfection. RRPHC answers " +
      "it by building an artificial virus around the plasmid in two layers — first a fluorinated branched " +
      "polyethylenimine grafted to 33%, then an RRPH coat — mixed simply, one layer at a time. The chapter " +
      "measured the particle after each layer, and those two measurements are what the bench shows.",
    predictQ:
      "The first layer is a polyethylenimine: a polymer stiff with amine groups. The second is RRPH. " +
      "What do you expect to happen to the particle's surface charge as the second layer goes on?",
    predictA:
      "It reverses. The polyethylenimine core comes out at +21.3 mV, because the amines are protonated and " +
      "positive. After coating, the chapter reports the zeta potential <q>met an overhaul</q> to −21.8 mV. " +
      "The sign flip is not a side effect — it is the evidence that the negative RRPH actually wrapped the " +
      "particle, and the diameter growing from 77.5 to 131.3 nm says the same thing a second way.",
    theory:
      "Two measurements, taken twice. Dynamic light scattering gives the diameter; the zeta potential gives " +
      "the surface charge. A finished particle is expected at 100–200 nm with a zeta potential near −20 mV, " +
      "and this one lands inside both. The recipe is fixed by mass, not by volume, so it scales cleanly.",
    symbols: [
      ["diameter", "particle size by dynamic light scattering", "77.5 ± 3.6 nm core, 131.3 ± 4.2 nm coated"],
      ["zeta", "surface charge", "+21.3 ± 2.3 mV core, −21.8 ± 1.8 mV coated"],
      ["PF33", "fluorinated branched PEI, 33% grafted", "10× the plasmid by mass"],
      ["RRPH", "the outer coat", "30× the plasmid by mass, from a 5 µg/µL stock"],
      ["usual", "where a finished particle should land", "100–200 nm, about −20 mV"]
    ],
    checkQ:
      "You make the particles and measure them: 79 nm, +20 mV. What has gone wrong?",
    checkOptions: [
      ["The RRPH coat did not go on", true,
       "Right. Those are the core's numbers, near enough: 77.5 nm and +21.3 mV. A coated particle should be " +
       "around 131 nm and negative. Both readings say the second layer is missing."],
      ["The plasmid did not condense", false,
       "No — the opposite. Condensation is exactly what produced a 79 nm particle from a plasmid over 10 kb. " +
       "That step worked."],
      ["The particle has aggregated", false,
       "Aggregation would push the diameter up, not hold it at the core's value. 79 nm is smaller than the " +
       "finished particle should be, not larger."]
    ],
    recap:
      "An artificial virus is built, not grown, and each layer leaves a signature you can measure. Size and " +
      "charge together say more than either alone: one says something was added, the other says what.",
    next:
      "Nanoparticles are one way around the delivery problem. The next three chapters use viruses — real ones."
  },

  f9: {
    fig: "Fig 8", title: "The capsid packing gauge",
    caption: "A channel ruled in kilobases with two hard stops, and a capsid at the end of it. Beside them, " +
      "a three-lane gel showing the fragments a T7 endonuclease digest leaves.",
    ref: "Ch. 8, Sect. 1 and Figs. 2–3, pp. 111–115",
    hint: "Load the cargo and see whether it fits",
    heading: "Problem 8 — Will your editor even fit in the capsid?",
    problem:
      "AAV is attractive for all the reasons Chapter 8 lists — it is apathogenic, persists episomally, is " +
      "handled at the lowest biosafety level, and comes in many serotypes with different cell preferences. " +
      "It has one hard constraint: it packages only about 4.8 kb of foreign DNA. SpCas9 alone is 4.1 kb. " +
      "Load the channel and watch what that leaves you. The chapter also gives a fast way to check a guide " +
      "once it is in: a T7 endonuclease assay whose two fragments you can predict before you run the gel.",
    predictQ:
      "SpCas9 is 4.1 kb and the capsid takes 4.8 kb. That is 700 bases spare. Is that enough to build a " +
      "working all-in-one vector?",
    predictA:
      "No, and the chapter says so directly: the limit <q>in the case of SpCas—leaves little space for " +
      "regulatory sequences such as promoters</q>. A promoter, a polyadenylation signal and a guide cassette " +
      "together do not fit in 700 bases. That single arithmetic fact is why SaCas9, at 3.1 kb, dominates AAV " +
      "work — and why guides are often shipped in a separate, self-complementary vector that holds only 2.4 kb.",
    theory:
      "Two numbers do most of the work here: 4.8 kb for a single-stranded vector and 2.4 kb for a " +
      "self-complementary one. The second is faster to express but cannot carry any Cas9 at all. For the " +
      "readout, a T7E1 digest of a singly-cut amplicon gives two fragments that must sum to the amplicon, " +
      "and fragments closer than about 30 bp will not separate on a gel.",
    symbols: [
      ["ssAAV", "single-stranded AAV packaging limit", "about 4.8 kb of foreign DNA"],
      ["scAAV", "self-complementary AAV limit", "2.4 kb — enough for guides, not for Cas9"],
      ["SpCas9", "Cas9 from S. pyogenes", "4.1 kb"],
      ["SaCas9", "Cas9 from S. aureus", "3.1 kb"],
      ["T7E1", "the two fragments a single cut leaves", "they sum to the amplicon length"]
    ],
    checkQ:
      "The chapter's miR-122 amplicon is 1014 bp and the digest gives bands at 697 and 317 bp. " +
      "What does that pair tell you?",
    checkOptions: [
      ["Where along the amplicon the guide cut", true,
       "Right. The fragments sum to the amplicon, so the cut is 317 bp from one end and 697 from the other. " +
       "Predicting the pair before running the gel is what makes the assay a check rather than a guess — " +
       "a band at an unexpected size is a different cut, or a different product."],
      ["How efficiently the guide cut", false,
       "Not from the sizes. Efficiency comes from the relative <em>intensities</em> of the bands, which the " +
       "chapter calculates separately and prints under its figure."],
      ["Whether the edit was in frame", false,
       "No. A T7E1 digest resolves nothing like single-base sizes — Chapter 2 and Chapter 4 are where that " +
       "question gets answered."]
    ],
    recap:
      "With AAV the design starts from a number, not from a target: whatever you want to deliver has to fit " +
      "in 4.8 kb, and that one constraint reaches back and chooses your nuclease for you.",
    next:
      "Viruses are not the only way in. The last chapter of this part puts the protein through the membrane " +
      "directly, with electricity."
  },

  f10: {
    fig: "Fig 9", title: "The screen board",
    caption: "One row per buffer, one column per program, and a last column for the reference each buffer " +
      "needs. Every seat is 200,000 cells, so the board is also the cell count.",
    ref: "Ch. 9, Sect. 3.1 and Note 2, pp. 131–133",
    hint: "Set the screen and the board rebuilds",
    heading: "Problem 9 — How big is the screen you just signed up for?",
    problem:
      "Chapter 9 is about getting Cas9 into cells that resist everything else: <q>hard-to-transfect cell " +
      "lines and primary cells</q>. Its answer is electroporation of Cas9 protein with chemically modified " +
      "guides, and it reports <q>>50% gene editing efficiencies</q> once conditions are right. The phrase " +
      "doing the work there is <em>once conditions are right</em>. Buffer and program both matter, neither " +
      "transfers between cell types, so you screen them — and the screen has a size.",
    predictQ:
      "You decide to test four buffers against five programs. Twenty conditions. How many cells do you need " +
      "to prepare, at 200,000 per electroporation?",
    predictA:
      "Not four million. The chapter's own worked example gives 1,200,000 cells per buffer, in four tubes — " +
      "4,800,000 in all. The extra 800,000 is one un-electroporated reference per buffer, which you need " +
      "because a program that kills the cells and a program that fails to deliver look alike without one.",
    theory:
      "The board is the arithmetic. Every seat is one electroporation at 200,000 cells. Every row needs one " +
      "more seat than it has programs, for the reference. Adding a buffer costs a whole row; adding a " +
      "program costs one seat per buffer.",
    symbols: [
      ["cells/EP", "cells in one electroporation", "200,000 (Nucleocuvette strips)"],
      ["buffers", "electroporation buffers screened", "one tube and one row each"],
      ["programs", "pulse programs screened", "one seat per buffer each"],
      ["reference", "un-electroporated control", "one per buffer, for viability and expression"],
      ["per tube", "cells in one buffer's tube", "(programs + 1) × 200,000"]
    ],
    checkQ:
      "Why does the chapter insist on an un-electroporated sample in every buffer, rather than one for the " +
      "whole experiment?",
    checkOptions: [
      ["Because the buffer itself affects viability, so each needs its own baseline", true,
       "Right. The chapter warns separately that keeping cells in electroporation buffer too long reduces " +
       "both viability and gene transfer. If the buffer alone can cost you cells, a single shared control " +
       "cannot tell you which buffer did it."],
      ["Because flow cytometry needs one unstained tube per run", false,
       "The reference is for viability and GFP expression, which is a biological baseline, not an instrument " +
       "setup. One per buffer is about the buffers, not the cytometer."],
      ["Because the pulse programs vary between runs", false,
       "The programs are fixed settings on the device. It is the buffers that differ in how they treat the " +
       "cells before any pulse is applied."]
    ],
    recap:
      "An optimisation is an experiment with its own cost, and the cost is linear in the thing you are least " +
      "likely to have spare: cells. Count the board before you commit to it.",
    next:
      "That closes the delivery problem. The next part takes these tools to the hardest and most valuable " +
      "cells in the book."
  }
};
