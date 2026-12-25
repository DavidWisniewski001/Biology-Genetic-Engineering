export const en5 = {
  f19: {
    fig: "Fig 18", title: "The outcome board",
    caption: "Nine published studies, each float at the editing rate it reported. The track in front " +
      "shows what happens when corrected cells grow better than their neighbours.",
    ref: "Ch. 18, Sects. 2–5, pp. 289–300",
    hint: "Turn the crank and watch the track fill",
    heading: "Problem 18 — How much editing is enough?",
    problem:
      "Chapter 18 is a survey rather than a protocol, and the most useful thing in it is a column of " +
      "numbers that refuses to line up. Editing 0.4% of hepatocytes cured a mouse. Editing more than 40% " +
      "of Pcsk9 alleles produced a large but ordinary drop in cholesterol. Deleting exon 23 in barely 2% " +
      "of muscle fibres markedly restored dystrophin. The measured rate and the therapeutic result are " +
      "two different numbers.",
    predictQ:
      "In the Fah mouse, hydrodynamic delivery corrected the gene in 0.4% of hepatocytes and the animals " +
      "recovered. Why did that tiny fraction matter?",
    predictA:
      "Because corrected hepatocytes were the only ones that could survive. In this disease model the " +
      "uncorrected cells are poisoned by their own metabolites, so a corrected cell divides while its " +
      "neighbours die. The editing rate sets where the liver starts, not where it ends up — a selective " +
      "advantage does the rest.",
    theory:
      "Selective advantage is logistic: the corrected fraction grows as f₀eʳᵗ ⁄ (1 − f₀ + f₀eʳᵗ), fast " +
      "at first, then slowing as there is little left to replace. Without an advantage, r is zero and " +
      "0.4% stays 0.4% forever. With one, the starting fraction only changes how long you wait.",
    symbols: [
      ["f₀", "fraction edited at the start", "0.4% in the Fah study"],
      ["r", "growth advantage per week", "zero wherever corrected cells are no fitter"],
      ["f(t)", "corrected fraction later", "f₀eʳᵗ ⁄ (1 − f₀ + f₀eʳᵗ)"],
      ["rate", "what the assay measured", "0.4% to 98% across the chapter's survey"],
      ["effect", "what happened to the animal", "no fixed relationship to the rate"]
    ],
    checkQ:
      "Knocking out Pcsk9 in over 40% of liver alleles gave a large fall in cholesterol, while correcting " +
      "0.4% of hepatocytes cured the Fah mouse. What separates the two?",
    checkOptions: [
      ["Whether corrected cells outgrow the cells around them", true,
       "Right. Pcsk9 knockout works by removing a protein the liver secretes, so the benefit is " +
       "proportional to how much of the liver you edited — and the edited cells have no advantage. " +
       "Fah correction rescues cells that would otherwise die, so the few you make take the organ over."],
      ["The delivery vehicle: AAV reaches more cells than naked plasmid", false,
       "It does, but that is the opposite of what happened here: the plasmid study edited far fewer cells " +
       "and got the better result. The vehicle sets the starting fraction, not what follows."],
      ["Pcsk9 is a harder target to cut", false,
       "Pcsk9 was cut in over 40% of alleles, a hundredfold more than Fah. Cutting was not the limitation."],
      ["One was measured by sequencing and the other by protein staining", false,
       "Both were measured carefully. The difference is in the biology after the edit, not in the assay."]
    ],
    recap:
      "An editing rate is an input, not a result. Whether it is enough depends on what the edited cells " +
      "then do, and in a few diseases they do most of the work for you.",
    next: "Next: an assay that can report almost no editing when nearly everything is edited."
  },

  f20: {
    fig: "Fig 19", title: "The reannealing comparator",
    caption: "Strands pairing at random on the tray. Matched pairs lie flat and pass the blade; " +
      "mismatched pairs stand proud and are cut. The gel only ever sees the mismatches.",
    ref: "Ch. 19, Subheading 3.6, Fig. 2 and Note 7, pp. 316–325",
    hint: "Raise the editing rate and watch the gel go quiet",
    heading: "Problem 19 — An assay that can be confidently wrong",
    problem:
      "Chapter 19 knocks out Vegfa in mouse retina and checks the result two ways. For one guide the " +
      "two methods disagree flatly: the Surveyor assay scores about 15% indels, while sequencing and " +
      "TIDE show that most alleles are edited. Nothing went wrong with the experiment. The assay is " +
      "doing exactly what it was built to do, and that is the problem.",
    predictQ:
      "Surveyor works by melting the PCR products, letting them reanneal at random, and cutting any " +
      "duplex with a mismatch. What does it actually measure?",
    predictA:
      "Diversity, not editing. Two strands carrying the same sequence anneal into a homoduplex and are " +
      "not cut — and that is just as true of two identical edited strands as of two wild-type ones. " +
      "When the edits are varied, the only way to find a partner is wild type, so cutting tracks " +
      "editing. When one indel dominates, edited strands pair up with each other and the gel falls silent.",
    theory:
      "Reannealing is random, so the uncut fraction is the chance two strands drawn at random match: " +
      "the sum of the squared allele frequencies. The chapter's own equation, indel% = 100 × (1 − √(1 − " +
      "f_cut)), inverts that under the assumption that only wild-type strands pair with themselves. " +
      "Break the assumption and the arithmetic is still correct — it is just answering a different question.",
    symbols: [
      ["f_cut", "cleaved fraction of the DNA", "measured from the gel by densitometry"],
      ["indel%", "what the equation reports", "100 × (1 − √(1 − f_cut))"],
      ["dominance", "share of edits that are the same indel", "87% for sgRNA1 (Note 7)"],
      ["Surveyor", "the gel's answer", "about 15% for sgRNA1, up to 65% for sgRNA2"],
      ["spike", "wild-type amplicon mixed in", "Note 7's own fix for the false negative"]
    ],
    checkQ:
      "Note 7 suggests mixing wild-type PCR product into the sample before denaturing. How does that help?",
    checkOptions: [
      ["It gives the dominant edited strands a partner they mismatch with", true,
       "Right. The failure is that edited strands keep finding their own kind. Adding wild-type strands " +
       "raises the chance an edited one anneals to something different, so the mismatches reappear and " +
       "the nuclease has something to cut. You then have to correct for the dilution."],
      ["It gives the densitometry a reference band to normalise against", false,
       "The equation uses the ratio of cut to total, so an internal standard is not what is missing. The " +
       "problem is upstream, in which duplexes form at all."],
      ["It dilutes the sample so the nuclease is not saturated", false,
       "Saturation is not the issue; the nuclease is cutting the little it is given. The spike changes " +
       "which duplexes exist, not how hard the enzyme is working."],
      ["It lets you run a wild-type control in the same lane", false,
       "The chapter runs its control separately. The spike goes into the sample itself, before " +
       "denaturation, which is the whole mechanism."]
    ],
    recap:
      "Surveyor measures how varied the edits are, and reports it as how many there are. The two agree " +
      "only when the edits are varied, which is most of the time — and that is exactly what makes the " +
      "exception dangerous.",
    next: "Next: delivering naked DNA to a liver with nothing but water pressure."
  },

  f21: {
    fig: "Fig 20", title: "The hydrodynamic dosing bench",
    caption: "The mouse's weight sets the volume, the volume and the concentration set the dose, and " +
      "the whole thing has to go in within seven seconds.",
    ref: "Ch. 20, Subheading 3.3 and Notes 6–7, pp. 328–338",
    hint: "Drag the weight across and the concentration up and down",
    heading: "Problem 20 — Delivering DNA with nothing but pressure",
    problem:
      "Chapter 20 gets plasmid into the liver of an adult mouse without a virus, a lipid or a receptor: " +
      "it injects a volume close to the animal's entire blood volume into a tail vein in a few seconds. " +
      "The surge backs up through the hepatic vein, stretches the hepatocytes, and they take up what is " +
      "in the fluid. Nothing about it is subtle, and every number in it is set by the mouse.",
    predictQ:
      "A 25 g mouse, injected at the chapter's 9% of body weight. What volume goes in, and will the " +
      "3 mL syringe hold it?",
    predictA:
      "2.25 mL, and yes — but not with much to spare. The chapter switches to a 4 mL syringe above 30 g, " +
      "and you can see why: at 9%, a 34 g mouse needs 3.06 mL, which a 3 mL syringe cannot deliver.",
    theory:
      "Volume is the only free parameter and it is not very free. Most protocols use 10% of body weight; " +
      "the chapter uses 9% as less stressful, and warns that this is close to the floor because " +
      "transfection efficiency falls steeply below it. The dose follows: volume times concentration, " +
      "with the concentration held between 15 and 60 µg/mL.",
    symbols: [
      ["weight", "the mouse, weighed on the day", "strains vary, so weigh six to get an average"],
      ["%", "injection volume as a share of weight", "9% here; 10% in most protocols; 9% is near the floor"],
      ["conc", "plasmid in the Ringer's solution", "15–60 µg/mL (Note 7)"],
      ["time", "how fast it must go in", "4–7 seconds, by hand"],
      ["result", "what it reaches", "5–40% of hepatocytes; 2–4% indels at a targeted allele"]
    ],
    checkQ:
      "The chapter has you prepare 1.5 times the volume you expect to inject. What is the extra for?",
    checkOptions: [
      ["Loss at the filtering and loading steps, and the occasional re-injection", true,
       "Right. The solution is filtered through a 0.20 µm filter and drawn into syringes, and some is " +
       "lost at every transfer. A missed vein means a re-injection, and running out part-way through a " +
       "cohort would mean mixing a fresh batch at a different concentration."],
      ["To allow for mice that turn out heavier than the average", false,
       "That is handled by weighing six mice to estimate the cohort average and calculating from it. " +
       "The 1.5× is for losses in handling."],
      ["Because the plasmid degrades in Ringer's solution during the session", false,
       "Nothing in the chapter suggests the DNA is unstable over a session. The margin covers physical " +
       "loss, not degradation."],
      ["To let you inject each mouse twice", false,
       "Each mouse gets one injection. The margin allows for the occasional repeat after a miss, not a " +
       "second dose for everyone."]
    ],
    recap:
      "Every number in this protocol comes off the scales. Get the weight right and the volume, the " +
      "syringe and the dose all follow; get the speed wrong and none of them matter.",
    next: "Next: tens of thousands of guides at once, and the one number that keeps them all represented."
  },

  f22: {
    fig: "Fig 21", title: "The coverage ledger",
    caption: "Cells pouring through a transduction gate onto a coverage beam. The datum is the " +
      "chapter's 500×, and only cells that actually took up a vector count toward it.",
    ref: "Ch. 21, Subheading 3.4 and Notes 10–11, pp. 341–348",
    hint: "Drag the cells across and the MOI up and down",
    heading: "Problem 21 — Keeping seventy thousand guides in the race",
    problem:
      "A pooled knockout screen asks every gene the same question at once, which means carrying tens of " +
      "thousands of different guides through weeks of passaging without losing any of them. A guide " +
      "present in too few cells can disappear by chance, and once it is gone its gene is simply missing " +
      "from the answer. Chapter 21 fixes a number for this: at least 500 cells carrying each guide, at " +
      "every step.",
    predictQ:
      "The chapter seeds 8 × 10⁷ cells per replicate and transduces at an MOI of 0.5 with a library of " +
      "about 77,000 guides. Is 500× coverage met?",
    predictA:
      "Just. Half the cells take up a vector, so about 4 × 10⁷ carry a guide, and 4 × 10⁷ ÷ 77,000 is " +
      "around 520 cells per guide. Count the seeded cells instead and you would claim over 1000× and be " +
      "wrong by a factor of two — which is exactly the mistake that leaves a screen underpowered.",
    theory:
      "Coverage is transduced cells divided by library size, and the MOI is what connects the two. A low " +
      "MOI keeps nearly every transduced cell to a single guide, which is what the readout assumes; " +
      "raise it and more cells carry two, and those cells report a phenotype that belongs to neither " +
      "guide alone. Treating MOI as a Poisson mean, the share of transduced cells with more than one is " +
      "about 23% at 0.5 and over 40% at 2.",
    symbols: [
      ["cells", "seeded per replicate", "8 × 10⁷ in the chapter's Brunello screen"],
      ["MOI", "vectors per cell", "0.5, titrated in your own Cas9 line"],
      ["guides", "size of the library", "about 77,000 for Brunello, 123,000 for GeCKO v2"],
      ["coverage", "transduced cells ÷ guides", "500× baseline, kept at every step"],
      ["multiples", "transduced cells with two or more guides", "a phenotype that belongs to neither"]
    ],
    checkQ:
      "Why does the chapter insist on maintaining 500× coverage at every passage, rather than only at " +
      "the start?",
    checkOptions: [
      ["A guide carried by too few cells can be lost to chance at any passage", true,
       "Right. Every time you split the culture you take a random sample of it, and a guide held by a " +
       "handful of cells can fail to make the cut. Once it is gone it never comes back, and its gene " +
       "reads as having no phenotype — which looks like a result rather than a loss."],
      ["Cas9 activity falls over time, so later passages need more cells", false,
       "Cas9 is expressed stably in these lines and editing happens early. The coverage rule is about " +
       "sampling, not about enzyme activity."],
      ["Puromycin selection kills a fixed fraction at each passage", false,
       "Selection is a defined step early in the protocol, not a continuing loss at every split. The " +
       "risk the rule addresses is random sampling."],
      ["The sequencing readout needs a minimum number of reads per guide", false,
       "Read depth matters at the end, but it is a separate requirement. Coverage here is about cells " +
       "in the flask, and no amount of sequencing recovers a guide that is no longer there."]
    ],
    recap:
      "Coverage is the number that decides whether a screen can answer the question it was set up to " +
      "ask, and the only cells that count toward it are the ones carrying a guide.",
    next: "That is all twenty-one chapters."
  }
};
