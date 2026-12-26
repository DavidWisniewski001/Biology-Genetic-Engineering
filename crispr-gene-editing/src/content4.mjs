export const en4 = {
  f14: {
    fig: "Fig 13", title: "The USER assembly bench",
    caption: "Five DNA bricks in their cradles, each as long as its fragment, with the equimolar beam " +
      "above them. On the right, 3.75 µg of DNA split three ways into a well of CHO cells.",
    ref: "Ch. 13, Subheadings 3.3–3.7 and Table 1, pp. 216–224",
    hint: "Drag the moles across, the concentration up and down",
    heading: "Problem 13 — Putting a gene somewhere you chose",
    problem:
      "A CHO line that makes a biopharmaceutical is usually made by letting a plasmid land wherever it " +
      "lands, which is why two clones carrying the same construct can behave nothing alike. Chapter 13 " +
      "puts the cassette in a site you picked instead. That takes a donor plasmid assembled from five " +
      "fragments — a backbone, two homology arms of about 750 bp each, the expression cassette with your " +
      "gene, and a drug resistance cassette — joined in one USER reaction, then transfected alongside " +
      "Cas9 and the guide.",
    predictQ:
      "The USER reaction takes the five bricks at an equimolar ratio. The backbone is about 3.2 kb and " +
      "each homology arm about 750 bp. Do you pipette the same volume of each?",
    predictA:
      "No — equimolar means equal numbers of molecules, not equal mass or volume. A 3.2 kb fragment weighs " +
      "about four times what a 750 bp fragment does, so at the same concentration it takes about four " +
      "times the volume. Match the moles and the assembly works; match the volumes and the long bricks " +
      "are badly outnumbered.",
    theory:
      "A pmol of double-stranded DNA weighs about 650 Da per base pair, so mass in nanograms is roughly " +
      "pmol × bp × 0.65. That one conversion is what turns an equimolar rule into a pipetting plan. The " +
      "transfection is the same idea in reverse: 3.75 µg of DNA in a 1:1:1 ratio by weight, so each " +
      "plasmid contributes 1.25 µg.",
    symbols: [
      ["bp", "fragment length", "arms ~750 bp each, amplicon ~1500 bp"],
      ["pmol", "molar amount of each brick", "equal across all five (Table 1)"],
      ["ng", "mass that amount comes to", "≈ pmol × bp × 0.65"],
      ["total", "DNA per transfected well", "3.75 µg, 1:1:1 Cas9 : sgRNA : donor"],
      ["drug", "selection after transfection", "500 µg/mL G418 or 600 µg/mL hygromycin (Note 4)"]
    ],
    checkQ:
      "The donor backbone in this protocol carries a fluorescent marker outside the homology arms. What is " +
      "it there for?",
    checkOptions: [
      ["To spot and discard cells where the whole plasmid integrated at random", true,
       "Right. Sequence outside the arms has no business ending up in the genome: homology-directed repair " +
       "copies only what lies between them. A cell still showing that marker took the plasmid in some other " +
       "way, and FACS can sort it out before you spend weeks on it."],
      ["To report that the gene of interest is expressing", false,
       "The expression cassette carries its own gene; a marker outside the arms is not copied in by HDR at " +
       "all, so a correctly targeted cell should lose it. Its value is exactly that it marks the cells you " +
       "do not want."],
      ["To let you select transfected cells before the drug", false,
       "Drug resistance does that, and its cassette sits inside the arms where it will be integrated. The " +
       "outside marker is a counter-selection, not a selection."],
      ["To mark which homology arm recombined first", false,
       "Nothing in the assay reports the order of the two crossovers, and it would not matter: the product " +
       "is the same either way."]
    ],
    recap:
      "Equimolar assembly is a weighing problem, and the conversion from moles to mass is the whole of it. " +
      "Everything downstream — the 1:1:1 transfection, the drug, the sort — is bookkeeping by comparison.",
    next: "Next: two cuts instead of one, and a deletion you can see on a gel."
  },

  f15: {
    fig: "Fig 14", title: "The deletion screening bench",
    caption: "Two cutters over one strand. The piece between them drops out, and the screening PCR " +
      "shortens by exactly that much — which is the whole reason for using a pair.",
    ref: "Ch. 14, Subheadings 3.9–3.11 and Fig. 3, pp. 238–244",
    hint: "Drag the cutters apart and watch the two bands separate",
    heading: "Problem 14 — Making a knockout you can genotype in an afternoon",
    problem:
      "A single guide usually leaves an indel under 10 bp. That is enough to break a gene, but it is a " +
      "miserable thing to screen for: you cannot see it on a gel, so every colony needs sequencing. " +
      "Chapter 14 delivers two guides at once and takes out the piece between them. Now the wild-type and " +
      "edited products differ by hundreds of base pairs, and a gel sorts the plate.",
    predictQ:
      "The chapter's example deletes 441 bp from BRCA2 exon 20, and the deleted product runs at 183 bp. " +
      "What does the wild-type product run at?",
    predictA:
      "624 bp. The primers do not move, so the wild-type product is the deleted one plus everything the " +
      "two cuts removed: 183 + 441. Those two bands are far enough apart to call by eye, which is the " +
      "point of the whole design.",
    theory:
      "The arithmetic is subtraction, and the judgement is in the margins. Too small a deletion and the " +
      "bands run together; too large and the deleted product gets too short to amplify and size, or the " +
      "primers end up inside the deleted region and the edited allele gives no product at all. Both " +
      "guides also have to cut in the same cell, so the joint rate is the product of the two.",
    symbols: [
      ["cut 1, cut 2", "where the two guides cut", "the deletion is the distance between them"],
      ["WT", "wild-type screening product", "deleted product + deletion"],
      ["Δ", "deleted product", "183 bp in the chapter's BRCA2 example"],
      ["puromycin", "selecting transfected cells", "1 µg/mL suits most cell types (Note 12)"],
      ["Addgene", "the all-in-one vectors", "pMA-SpCas9-g1 to g10, 80784–80793 (Table 1)"]
    ],
    checkQ:
      "The chapter puromycin-selects for two to three days, then takes the drug away before picking single " +
      "cells. Why not keep selecting until the colonies are up?",
    checkOptions: [
      ["The plasmid is transient, so continued selection kills the cells you want", true,
       "Right. Resistance lasts only as long as the plasmid is around, and it is not integrating. A short " +
       "pulse enriches for cells that took DNA up; keeping the drug on past that point selects against " +
       "every edited cell that has since lost the plasmid, which is most of them."],
      ["Puromycin blocks the repair pathway that joins the two cuts", false,
       "Puromycin blocks translation; it has nothing to do with end joining. The timing is about how long " +
       "a transient plasmid keeps a cell resistant."],
      ["Prolonged selection raises the off-target rate", false,
       "Off-target cutting depends on the guide and how long Cas9 is around, not on the drug. The drug " +
       "pulse is short for a different reason."],
      ["Single cells cannot be sorted in the presence of the drug", false,
       "They can. The drug comes off because resistance is temporary, not because of anything to do with " +
       "sorting."]
    ],
    recap:
      "A pair of guides buys you a deletion big enough to see. The size you choose is a trade between two " +
      "bands you can tell apart and a product short enough to amplify.",
    next: "Next: the same chemistry, delivered to a one-cell embryo."
  },

  f16: {
    fig: "Fig 15", title: "The zygote bench",
    caption: "One mix, two routes. A needle into the pronucleus on one side; two blades across a 500 µm " +
      "gap on the other. The ladder behind the tube reads what each dilution step costs you.",
    ref: "Ch. 15, Subheadings 3.1–3.3 and Notes 7–11, pp. 249–253",
    hint: "Drag the volumes and switch routes",
    heading: "Problem 15 — Editing before there is anything to select",
    problem:
      "In a dish you can select, sort and pick. In a one-cell embryo you get one attempt, no marker and no " +
      "second chance, and whatever you do is in every cell of the animal and its germ line. Chapter 15 " +
      "offers two ways in: injecting the ribonucleoprotein into the pronucleus, or electroporating the " +
      "intact zygote. They use the same components and arrive at very different concentrations, because " +
      "one of them dilutes three times and the other once.",
    predictQ:
      "The injection route anneals 5 µL of crRNA and 5 µL of tracrRNA, both at 100 µM, into 35 µL of " +
      "buffer. The electroporation route anneals the same 5 and 5 with no buffer at all. How far apart are " +
      "the two duplexes?",
    predictA:
      "About fourfold and a half: 11.1 µM against 50 µM. Same oligos, same moles, different volume. The " +
      "chapter states both numbers in its notes, and the gap carries all the way down: the needle ends up " +
      "at roughly 1.5 µM of RNP, the electroporation buffer at around 4 µM.",
    theory:
      "Every step here is one equation — moles in, divided by the volume you end up with. What makes it " +
      "worth drawing is that the two routes chain different numbers of those steps. One more thing the " +
      "dial does not tell you: the embryo feels a field, not a voltage. Thirty volts across a 500 µm gap " +
      "is 600 V/cm; the same thirty volts across a 0.1 mm cuvette is five times that.",
    symbols: [
      ["crRNA, tracrRNA", "the two oligos", "both dissolved to 100 µM (Subheading 2.1)"],
      ["duplex", "after annealing", "11.1 µM injection, 50 µM electroporation (Notes 7, 10)"],
      ["RNP", "after loading onto Cas9", "about 5 µM (Note 8); Cas9 protein is 61 µM"],
      ["pulses", "the electroporation train", "2 square pulses, 30 V, 3 ms, 100 ms apart"],
      ["donor", "template, if you are adding one", "ssDNA 5–20 ng/µL, supercoiled plasmid 50 ng/µL (Note 9)"]
    ],
    checkQ:
      "In the injection route, adding 10 µL of donor DNA to the 100 µL injection mix leaves the RNP " +
      "concentration unchanged. Why?",
    checkOptions: [
      ["The donor displaces buffer, not RNP — the total volume is fixed at 100 µL", true,
       "Right. The chapter writes the recipe as 30 µL of RNP plus 70 − x µL of buffer plus x µL of donor. " +
       "The RNP volume is fixed and so is the total, so the donor comes out of the buffer's share and the " +
       "RNP concentration does not move."],
      ["Donor DNA does not count toward the volume", false,
       "It does; that is exactly what the 70 − x is for. The recipe keeps the total at 100 µL by taking " +
       "the donor's volume out of the buffer."],
      ["The RNP is already saturated, so dilution has no effect", false,
       "Dilution would lower the concentration like anything else. It does not happen here because the " +
       "recipe is written to hold the RNP volume and the total constant."],
      ["Donor DNA binds Cas9 and replaces the lost RNP", false,
       "Donor DNA is a repair template, not a guide; it does not load onto Cas9. The answer is simple " +
       "bookkeeping in the recipe."]
    ],
    recap:
      "Dilution is the whole story, and the two routes differ in how many times they do it. Downstream, " +
      "what matters at the electrodes is field strength, which the voltage alone will not tell you.",
    next: "Next: joining three PCR products into one, and counting the overlap once."
  },

  f17: {
    fig: "Fig 16", title: "The fusion PCR bench",
    caption: "Three fragments sliding together on a rail, with a clamp over each 50-base junction. The " +
      "gauge behind reads the fused length — and lets you check the book's own arithmetic.",
    ref: "Ch. 16, Subheading 3.5 and Fig. 2, pp. 262–266",
    hint: "Drag the fragments together and read the gauge",
    heading: "Problem 16 — A donor vector without the cloning",
    problem:
      "Building a targeting vector the usual way means restriction sites, ligations and a week you will " +
      "not get back. Chapter 16 skips it: amplify the left arm, the right arm and the tag separately, give " +
      "each PCR product 50 bases of its neighbour's sequence at the junction, and let one more PCR fuse " +
      "all three. The product goes straight into a blunt cloning vector.",
    predictQ:
      "The chapter's three fragments are 1097 bp, 804 bp and 1022 bp, and each junction shares 50 bases. " +
      "How long should the fused fragment be?",
    predictA:
      "Two answers, and the difference is the lesson. The three lengths add to 2923 bp, which is the " +
      "figure the chapter prints. But shared sequence is shared: if the 50-base junctions really are the " +
      "same bases counted in two fragments, the product should be 2923 − 100 = 2823 bp. Work it out on the " +
      "bench and decide which you would expect on the gel.",
    theory:
      "Joining n fragments leaves n − 1 junctions, and each shared stretch should be counted once rather " +
      "than twice. Whether the shared bases were added as extra tails or taken from inside the neighbour " +
      "is what decides which number you get — and it is worth knowing which you designed before you cut a " +
      "band out of a gel.",
    symbols: [
      ["LA, RA", "homology arms", "1097 bp and 1022 bp here; 0.5–1 kb works, 1–2 kb is usual"],
      ["insert", "the tag being fused in", "804 bp of p2A-copGFP"],
      ["junction", "shared sequence at each join", "50 bp (Fig. 2)"],
      ["fused", "the product of the three-way PCR", "2923 bp as printed in the chapter"],
      ["neo", "the resistance plasmid, co-transfected", "donor : neo is usually 4:1; 800 µg/mL G418"]
    ],
    checkQ:
      "If the Cas9 cut site falls inside one of the homology arms, the chapter has you mutate the PAM in " +
      "that arm. What goes wrong otherwise?",
    checkOptions: [
      ["The repaired allele still matches the guide and gets cut again", true,
       "Right. Homology-directed repair copies the arm into the genome, PAM and all, so a perfectly " +
       "targeted allele is handed back to Cas9 as a fresh target. The next cut is repaired by end joining, " +
       "and the knock-in you just made is broken. The same rule that chapter 11 applies to point mutations " +
       "applies to tagging."],
      ["The donor plasmid itself gets linearised before it can be used", false,
       "Cutting the donor would actually tend to help, since linear templates recombine well. The problem " +
       "is what happens after the integration, not before."],
      ["The arm will not anneal during the fusion PCR", false,
       "The fusion PCR depends on the 50-base junctions, not on the PAM. This is about Cas9 after the " +
       "edit, not the cloning."],
      ["The tag is inserted in the wrong reading frame", false,
       "Frame is set by where the tag is placed relative to the stop codon, and is unaffected by the PAM. " +
       "The PAM matters because it decides whether the edited allele is still a target."]
    ],
    recap:
      "Fusion PCR trades cloning steps for careful primer design, and the only arithmetic is whether you " +
      "count the shared junctions once or twice.",
    next: "Next: forty clones, two reference assays and a limit that moves."
  },

  f18: {
    fig: "Fig 17", title: "The LOWA exclusion board",
    caption: "One pin per clone, standing as tall as its copy-number ratio, and a bar at mean plus two " +
      "standard deviations. Lift out what stands over it, recompute, and the bar drops again.",
    ref: "Ch. 17, Subheading 3.6 and Figs. 4–5, pp. 278–281",
    hint: "Step the rounds and watch the bar come down",
    heading: "Problem 17 — Finding the clone that lost one allele",
    problem:
      "Primary cells from cattle and pig divide a limited number of times, so a single-cell clone yields " +
      "very little DNA and will not survive the cloning and sequencing you would normally use to check it. " +
      "Chapter 17 asks a smaller question instead: how many wild-type copies of the target site are left? " +
      "A clone that lost both alleles gives none. A clone that lost one gives half as many as a clone " +
      "that lost neither — and half is not obvious when the assay itself wobbles.",
    predictQ:
      "The chapter sets its exclusion limit at the mean plus two standard deviations of the clones' copy " +
      "number ratios, then repeats the calculation. Why does one pass not do?",
    predictA:
      "Because the clones you are looking for are inside the mean and the standard deviation you are " +
      "comparing them against. A handful of high ratios pulls both up, so the first limit sits too high to " +
      "catch them all. Take out what it does catch, recompute from what is left, and the limit drops. " +
      "Repeat until a pass removes nobody.",
    theory:
      "This is an iterative outlier rule and it has an honest failure mode: it needs enough unmodified " +
      "clones to define 'normal'. With forty clones and a few edits, the limit converges where it should. " +
      "With six clones and two edits, the two outliers inflate the standard deviation enough to hide " +
      "themselves, and the method finds nothing at all. The chapter also runs two independent reference " +
      "assays and calls a clone only when both of them put it over the limit.",
    symbols: [
      ["ratio", "reference copies ÷ target copies", "about 1 with both alleles, about 2 with one"],
      ["limit", "the exclusion line", "mean + 2 × SD, recomputed each round"],
      ["∞", "ratio tending to infinity", "no target copies at all: both alleles modified"],
      ["< 40", "too few copies to trust", "the standard curve's floor; set these aside first"],
      ["ref 1, ref 2", "the two reference assays", "a clone counts only if it passes both"]
    ],
    checkQ:
      "A clone comes out above the limit on reference 1 but not on reference 2. What does the chapter do " +
      "with it?",
    checkOptions: [
      ["Leaves it out — only clones over the limit on both references are called", true,
       "Right. Two independent reference assays are run precisely so that a single noisy qPCR cannot " +
       "manufacture a result. Disagreement between them is a reason to doubt the measurement, not to pick " +
       "the reference that gave the answer you were hoping for."],
      ["Calls it mono-allelic, since one reference is enough evidence", false,
       "That would make the second reference pointless. It is there as a check, and a check only works if " +
       "failing it counts."],
      ["Averages the two ratios and tests the average against the limit", false,
       "The chapter keeps the two references separate and requires both. Averaging would let a strong " +
       "result on one reference carry a weak one on the other, which is what the design is avoiding."],
      ["Repeats the iteration using only reference 1", false,
       "Dropping the reference that disagreed is exactly the move the two-reference design exists to " +
       "prevent."]
    ],
    recap:
      "When you cannot sequence a clone, you can still count what is left. The method is honest about its " +
      "limits: it needs a crowd of ordinary clones to find the unusual ones, and it wants two opinions.",
    next: "Next: Part V takes all of this into a living animal."
  }
};
