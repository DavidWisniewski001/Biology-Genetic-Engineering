// The words of the lesson. All interface text lives in STRINGS so another
// language can be added without touching the logic.
//
// Every page number is a printed page of
//   K. S. Mysore and M. Senthil-Kumar (eds.), Plant Gene Silencing: Methods
//   and Protocols, Methods in Molecular Biology 1287 (Humana/Springer, 2015).
// Anything marked ADDED was written for this lesson and is not in the book.

export const STRINGS = {
  en: {
    title: "Plant gene silencing, worked from nine benches",
    lede:
      "Nine problems from a protocols volume. Each one is a machine you operate: read the problem, say what you think will happen, move a control, and watch which parts respond and which stay put. The law or the formula comes afterwards, as the explanation of what you saw.",
    source:
      "Built from K. S. Mysore and M. Senthil-Kumar (eds.), <i>Plant Gene Silencing: Methods and Protocols</i>, Methods in Molecular Biology 1287 (Humana/Springer, 2015), 321 pages. Page numbers are the printed book pages.",
    learningOnly:
      "This lesson is for learning only. It is not a laboratory protocol. Nothing here is a substitute for the chapter it came from, for your institution's biosafety approval, or for the manufacturers' instructions the chapters depend on.",
    contents: "Contents",
    problem: "The problem",
    predict: "Predict",
    interact: "The bench",
    theory: "The theory",
    working: "Work it through",
    check: "Check",
    recap: "Recap",
    next: "Next",
    controls: "Controls",
    reset: "Reset to the book's values",
    compare: "Compare with the book",
    comparing: "Showing the book's values",
    bookValues: "The book's values",
    now: "Now",
    changed: "What changed",
    answer: "Show the answer",
    added: "ADDED",
    addedTitle: "Not from the book: written for this lesson",
    citation: "Book reference",
    safety: "Safety and containment, in the book's own terms",
    progress: "benches worked",
    keyboardHint: "Use the sliders, or focus the figure and use the arrow keys.",
  },
};

export const SAFETY = {
  heading: "Safety and containment, as the chapters state it",
  intro:
    "These are the warnings and conditions the book gives, kept in full. They belong to the protocols, not to this lesson, and the lesson is not a protocol.",
  items: [
    {
      cite: "Ch 16, p. 231, Note 4",
      text:
        "Approval for working with recombinant DNA must be obtained before working with VIGS. Usually NIH BSL-2-P guidelines are followed but each institution has its own procedures for biosafety. If plants are to be inoculated in a greenhouse, approval must be granted and all materials need to be autoclaved following each experiment. It should be noted that because the CLCrV vectors do not contain a coat protein gene, they are not transmissible by whiteflies, their normal vector. Although mechanical transmission is possible, it requires DNA coated particles and carborundum.",
    },
    {
      cite: "Ch 16, p. 231, Note 1",
      text:
        "These plants are considered regulated items and a USDA notification (BRS-Notification — Introduction of Genetically Engineered Plants) must be obtained from APHIS before moving them between states.",
    },
    {
      cite: "Ch 13, p. 187, Note 18",
      text:
        "Wear glasses and a face shield to protect face and eyes from bacterial suspension squirting upwards during syringe infiltration. Gloves should also be worn during inoculation and changed with each different bacterial culture to avoid contamination.",
    },
    {
      cite: "Ch 15, p. 215, Note 2",
      text:
        "Use DEPC in a fume hood, and wear a lab coat and safety glasses while using it, as it is a carcinogen. Cover all the beakers and bottles with aluminum foil after adding DEPC.",
    },
    {
      cite: "Ch 15, p. 215, Note 3",
      text: "Do not pour warm agarose gel containing EtBr just after boiling to cast gel to avoid inhalation of fumes.",
    },
    {
      cite: "Ch 15, p. 216, Note 17",
      text: "Autoclave all the materials and medium required for the agroinoculation procedure after completion of the experiment to avoid contamination.",
    },
    {
      cite: "Ch 15, p. 212, step 5",
      text:
        "Perform the whole process above a large tray with its bottom covered with a blotting sheet to avoid spread of the Agrobacterium.",
    },
    {
      cite: "Ch 12, p. 175, Note 14",
      text:
        "Seed scarification should be performed in a fume hood and with all safety precautions such as wearing gloves, lab coat, and safety glasses. Sulfuric acid should be disposed of following strict biosafety procedures. We routinely pour the used H₂SO₄ in a large beaker containing 200–300 mL of water and baking soda. Because extensive bubbling occurs, care must be taken to prevent overflowing. The addition of water to sulfuric acid is an exothermic reaction. After removing as much H₂SO₄ as possible from the tube at the end of scarification, it is critical to add a large volume of cold water at once, to prevent heating which could damage the seeds.",
    },
    {
      cite: "Ch 12, p. 173, step 1 of Subheading 3.4.4",
      text:
        "Incorporation of antibiotics or herbicides (DL-Phosphinothricin) in plates, depending on which destination vector is used, favors the selective growth of transgenic roots.",
    },
    {
      cite: "Ch 5, p. 88, Section 4",
      text:
        "A key component for the development of RNAi-derived crops, including those engineered to exhibit viral resistance, is the establishment of biosafety regulations governing their consumption.",
    },
  ],
};

export const PROBLEMS = [
  /* ------------------------------------------------------------------ */
  {
    id: "dicing",
    parts: { lit: "The ribbon of double-stranded RNA, and the blade now cutting it", held: "Feed reel, turret, collection tray and the knockout gate" },
    fig: "Fig 1",
    number: 1,
    slug: "dicing",
    title: "Which Dicer cuts, and how long are the pieces?",
    machine: "The dicing block",
    hint: "Turn the turret, pay out more ribbon",
    cite: "Chapter 1 p. 8, Chapter 3 p. 54, Chapter 4 pp. 65, 68–69, Chapter 7 pp. 105–106, Chapter 22 p. 295",
    idea: "Silencing begins with a long double-stranded RNA being cut into short pieces, and the enzyme that cuts it fixes their length.",
    problem: [
      "A plant carrying a long double-stranded RNA makes short guide RNAs from it, and the review chapters are specific about their lengths: the machinery turns out small RNAs of 21, 22 and 24 nucleotides (Ch 22, p. 295; Ch 7, pp. 105–106). Which length you get depends on which Dicer-like enzyme does the cutting.",
      "Chapter 4 sorts them out for virus-derived RNA: DCL4 is predominant in antiviral defence and makes 21-nt pieces; in a <i>dcl4</i> mutant the 21-nt species is abolished and 22- to 24-nt species appear instead; DCL2 makes 22-nt pieces when a viral suppressor blocks DCL4; and DCL3's 24-nt pieces are induced but are inactive at degrading the matching mRNA: they act on DNA methylation instead (pp. 68–69, and Ch 1 p. 8). Chapter 3 adds that DCL4 cleaves at 21-nt intervals (p. 54).",
      "Take the 405-bp arm that Chapter 7 clones as a silencing trigger (p. 109) and ask what the block makes of it.",
    ],
    predict: {
      ask: "Pay out twice as much ribbon. Does the length of one piece change?",
      options: ["It doubles", "It halves", "It does not change", "It depends on the enzyme, not the ribbon"],
      correct: 2,
      why:
        "The blade pitch belongs to the enzyme, not to the substrate. Twice the ribbon gives twice the pieces at the same length. Changing the turret is the only control here that moves the piece length, which is why the figure marks the blade pitch and the ribbon as separate parts.",
    },
    theory: [
      "A Dicer-like enzyme measures from one end of a double-stranded RNA and cuts at a fixed interval, so the pieces come off at that enzyme's own length. Chapter 3 says this plainly for DCL4: cleavage at 21-nt intervals, also called phases (p. 54).",
      "Two numbers come out of one length, and they are not the same thing. Cutting a ribbon of <i>L</i> base pairs end to end at <i>k</i> nucleotides gives ⌊<i>L</i> ÷ <i>k</i>⌋ pieces. The number of <i>distinct</i> guides of length <i>k</i> that the ribbon could give, counting every start position, is <i>L</i> − <i>k</i> + 1. The first number is what the cut ribbon yields; the second is how many different sequences the design has put in play, and it is the one that matters for off-target risk later.",
      "DCL3 is the exception worth holding on to. Its 24-nt small RNAs are made, but Chapters 1 and 4 both say they do not cleave the matching mRNA: they direct DNA methylation (pp. 8, 69). The block still cuts; the pieces just do a different job.",
    ],
    symbols: [
      ["L", "length of the double-stranded RNA", "bp"],
      ["k", "the enzyme's own piece length", "nt"],
      ["⌊L ÷ k⌋", "pieces from an end-to-end cut", "pieces"],
      ["L − k + 1", "distinct guides of length k", "guides"],
    ],
    check: {
      ask:
        "A virus-derived double-stranded RNA 462 bp long is cut by DCL2 after a suppressor has blocked DCL4. How many pieces, and how many distinct 22-nt guides could the sequence give?",
      options: ["21 pieces, 441 guides", "22 pieces, 462 guides", "21 pieces, 462 guides", "22 pieces, 441 guides"],
      correct: 0,
      why:
        "DCL2 cuts at 22 nt (Ch 4, pp. 65, 68). 462 ÷ 22 = 21 pieces exactly, with nothing left over. Distinct windows: 462 − 22 + 1 = 441. The two numbers differ because the second counts every start position, not just the cuts one pass makes.",
    },
    recap:
      "The enzyme sets the piece length; the substrate sets how many pieces and how many distinct guides. Next: how long should the fragment be that you put into the vector in the first place?",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "insert",
    parts: { lit: "The two blocks on the rail: the homologous fragment, then the GFP tag", held: "The 500-750 bp window gate and the vector stop bars behind it" },
    fig: "Fig 2",
    number: 2,
    slug: "insert",
    title: "How long should the insert be?",
    machine: "The insert gauge",
    hint: "Slide the gene block, then the tag",
    cite: "Chapter 16 pp. 219, 220, 224, 231, 233; Chapter 2 p. 28; Chapter 7 p. 115; Chapter 15 p. 216; Chapter 17 p. 235; Chapter 18 p. 249; Chapter 22 p. 302",
    idea: "The insert has two jobs that pull in opposite directions: enough transcript for the virus to silence from, and as little homology to the plant as you can get away with.",
    problem: [
      "Chapter 16 silences fibre genes in cotton with a <i>Cotton leaf crumple virus</i> vector, and its abstract states the design rule: make the total length of inserted foreign DNA between 500 and 750 bp, and extensive silencing is achieved with only 200–400 bp of sequence homologous to the endogenous gene, which reduces the possibility of off-target silencing (p. 219). The rest of the insert is a <i>GFP</i> fragment, which does two jobs at once: it pads the transcript, and it tags the silenced tissue. Only 200 bp is needed to silence <i>GFP</i> (p. 231, Note 7).",
      "The reason the padding is needed at all is on p. 220: although silencing can be present even without 21-nt stretches of homology, extensive silencing from a DNA VIGS vector requires a total transcript size of at least a few hundred base pairs, and adding non-homologous sequence to a small silencing fragment can increase the extent of silencing, perhaps by stabilising the transcript.",
      "The constructs in the chapter's own Fig. 3 were a 466-bp fragment of <i>alpha-expansin1</i> and 468 bp of non-homologous DNA as the control (p. 233). Set the gauge there and then see what a <i>GFP</i> tag does to the total.",
    ],
    predict: {
      ask: "Add 250 bp of GFP tag to the gene fragment. Does the number of 21-nt guides against the plant gene change?",
      options: ["It rises by 250", "It rises by 230", "It does not change", "It falls"],
      correct: 2,
      why:
        "The tag has no homology to the plant, so it adds nothing to the guides that can hit a plant transcript. It only lengthens the transcript, which is exactly why the chapter uses it: a longer transcript silences better, so you can afford a shorter homologous part and a smaller off-target risk (pp. 219, 220).",
    },
    theory: [
      "Two lengths, one total. If <i>g</i> is the homologous fragment and <i>t</i> the tag, the vector carries <i>g</i> + <i>t</i> and the chapter wants that between 500 and 750 bp. The homology the plant can be hit by is <i>g</i> alone, and the number of perfectly matching 21-nt windows it offers is <i>g</i> − 21 + 1.",
      "Every vector in the book draws its own window, and the figure shows them on one rail. BSMV silences with comparable efficiency anywhere from 128 to 584 nt, and the silencing lasted to the next generation with the smaller inserts of 80–125 nt; a PVX vector silenced <i>PDS</i> significantly with fragments as small as 33 nt; hairpins in virus vectors work from 40 nt up to 60–80 nt per repeat (Ch 2, p. 28). The rice RTBV vector does best with 300–600 bp, although fragments from 60 to 800 nt have been used (Ch 15, p. 216). A TRV vector takes 200–1,200 bp and should not exceed 1,200 bp, with 250–350 bp amplified per gene (Ch 18, p. 249). A hairpin transgene is optimal at 250–400 bp (Ch 7, p. 115), a mismatched inverted repeat at 200–350 bp (Ch 22, p. 302), and a TRV construct rubbed into Arabidopsis uses a partial fragment of about 500 bp (Ch 17, p. 235).",
      "The spread is the point. There is no single right length; there is a length that suits the vector, and within it a shorter homologous part is the safer one.",
    ],
    symbols: [
      ["g", "fragment homologous to the plant gene", "bp"],
      ["t", "GFP tag, no plant homology", "bp"],
      ["g + t", "total foreign DNA in the vector", "bp"],
      ["g − 21 + 1", "21-nt windows that can match the plant", "windows"],
    ],
    check: {
      ask:
        "You want to stay inside the 500–750 bp window, keep the homologous part at the small end of 200–400 bp, and still be able to see which tissue is silenced. Which pair does all three?",
      options: ["g = 200, t = 250", "g = 450, t = 150", "g = 200, t = 350", "g = 600, t = 100"],
      correct: 2,
      why:
        "g = 200, t = 350 gives 550 bp total, inside the window; the homologous part is at the bottom of 200–400 bp; and the 350-bp tag is well over the 200 bp needed to silence GFP, so the tag can be read. g = 200, t = 250 totals 450 bp, under the window. g = 450 is outside 200–400. g = 600 is outside 200–400 and the 100-bp tag cannot silence GFP.",
    },
    recap:
      "Pad the transcript with sequence the plant does not share, and keep the shared part short. Next: how the same fragment is folded into a hairpin in a stable transgene.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "hairpin",
    parts: { lit: "The two arms and the intron bridge standing between them", held: "The rail, the lifter posts, the splice lever and the height gauge" },
    fig: "Fig 3",
    number: 3,
    slug: "hairpin",
    title: "Folding a fragment into a hairpin",
    machine: "The hairpin jig",
    hint: "Set the arm, then throw the splice lever",
    cite: "Chapter 7 pp. 109, 110, 114, 115",
    idea: "A hairpin construct is one fragment cloned twice, head to head, with an intron between: in the plant the intron is spliced out and the two copies pair into a stem.",
    problem: [
      "Chapter 7 builds an inverted-repeat construct against Arabidopsis <i>phytoene desaturase</i>. It amplifies a fragment of 405 bp corresponding to nt 128–532 of <i>AtPDS</i>, and clones it into both arms of an intermediate vector either side of a spacer: the third intron of the Arabidopsis <i>Actin 11</i> gene, accession U27981.1, nt 1,957–2,111 (p. 109).",
      "The spacer is there for a reason that has nothing to do with the plant. Chapter 12 makes it explicit for the same kind of vector: the intron increases the stability of the inverted repeat in <i>E. coli</i>, and its removal in the plant gives a more stable loop structure and increases the proportion of silencing (p. 173, Notes 6 and 7).",
      "Set the jig to the book's arm and spacer, then splice.",
    ],
    predict: {
      ask: "Splice the intron out. Does the length of the double-stranded stem change?",
      options: ["It grows by the intron's length", "It shrinks by the intron's length", "It does not change", "It doubles"],
      correct: 2,
      why:
        "The stem is made of the two arms pairing with each other. The intron is the loop between them: when it is spliced out, the arms close, but neither arm got longer or shorter. The cassette in the DNA shrinks; the duplex the silencing machinery sees does not change.",
    },
    theory: [
      "Count inclusively. A fragment from nucleotide <i>a</i> to nucleotide <i>b</i> is <i>b</i> − <i>a</i> + 1 long: nt 128–532 is 532 − 128 + 1 = 405, exactly the figure the chapter prints. The <i>Actin 11</i> spacer, nt 1,957–2,111, is 155 nt by the same count.",
      "The cassette in the DNA is the two arms plus the spacer: 2<i>L</i><sub>arm</sub> + <i>L</i><sub>intron</sub>. With the book's values that is 2 × 405 + 155 = 965 bp. After splicing, the RNA folds into a stem of <i>L</i><sub>arm</sub> base pairs with a loop at the top.",
      "How long should the arm be? Chapter 7 is direct: normally a 250- to 400-bp fragment of a gene is optimum as a trigger for hpRNAi vectors, because long hairpins are more likely to generate a diverse set of effective siRNAs but also increase the potential to produce siRNAs with off-target effects (p. 115, Note 4). The book's own 405-bp arm sits just outside its own stated optimum, which is worth noticing rather than smoothing over.",
      "The jig also carries the chapter's probe timer, because the same arm length sets it. To hydrolyse a probe down to an average of 50 nucleotides, the chapter gives T = (L − 0.05) ÷ (0.11 × L × 0.05) with L the probe length in kilobases, and says it usually takes 2–3 h (p. 114, Note 13).",
    ],
    symbols: [
      ["a, b", "first and last nucleotide of the arm", "nt"],
      ["L<sub>arm</sub> = b − a + 1", "arm length", "nt"],
      ["L<sub>intron</sub>", "spacer length", "nt"],
      ["2L<sub>arm</sub> + L<sub>intron</sub>", "cassette in the DNA", "bp"],
      ["L<sub>arm</sub>", "stem after the intron is spliced", "bp"],
    ],
    check: {
      ask:
        "You clone nt 200–520 of a target into both arms with the same 155-nt Actin 11 spacer. How long is the cassette, and is the arm inside the chapter's optimum?",
      options: ["797 bp; yes", "795 bp; yes", "797 bp; no", "951 bp; yes"],
      correct: 0,
      why:
        "The arm is 520 − 200 + 1 = 321 nt, which is inside the 250–400 bp optimum of p. 115. The cassette is 2 × 321 + 155 = 797 bp. The 795 answer is what you get from 520 − 200 = 320, which is the off-by-one the inclusive count exists to prevent: set the jig to a = 200, b = 520 and the drum reads 797.",
      note: "ADDED: this question was written for the lesson. The 155-nt spacer and the 250–400 bp optimum are the book's (Ch 7, pp. 109, 115).",
    },
    recap:
      "Inclusive counting, two arms and a spacer. Next: what happens when the guides those arms make hit something they were not meant to.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "sieve",
    parts: { lit: "The genes that fall through to the drawer: the ones on both lists", held: "The predicted hopper, the validated tray and the two error gauges" },
    fig: "Fig 4",
    number: 4,
    slug: "off-targets",
    title: "Can a sequence search find the off-targets?",
    machine: "The prediction sieve",
    hint: "Move the three counts and watch both gauges",
    cite: "Chapter 3 pp. 47, 51–52; Chapter 5 p. 89",
    idea: "Two error rates come out of three counts, and a tool can be wrong in both directions at once.",
    problem: [
      "Chapter 3 is about choosing siRNAs that hit only what you meant. It reports a test of whether homology search can find off-targets at all: experimentally validated off-targets of 12 siRNAs, found by microarray, were compared with off-targets predicted by Smith–Waterman alignment, counting a gene as an off-target if it shared at least 79 % identity with either strand of the siRNA. At that threshold, 10,752 genes were predicted to be off-targets, against only 347 validated off-target genes, and only 23 genes were common to both lists. The chapter calls this about 99 % false-positive and 93 % false-negative prediction rates, and adds that higher identity cutoffs would increase both (p. 52).",
      "The chapter also says why a short search is hard: the seed region, 2–7/8 nt from the 5′ end, drives binding to an off-target mRNA, so complementarity to the seed must be avoided. But it is a challenge to select an siRNA without having a full match of about 21 nt or a seed match of 6–7 nt to some unintended gene (p. 47).",
      "Put the three counts on the sieve and read both gauges.",
    ],
    predict: {
      ask: "Loosen the search so it predicts twice as many off-targets, with the same 23 genes on both lists. What happens to the false-negative rate?",
      options: ["It halves", "It doubles", "It does not change", "It goes to zero"],
      correct: 2,
      why:
        "The false-negative rate is about the validated list: how many real off-targets the search missed. Predicting more genes without finding any more of the real ones leaves the miss count at 324 out of 347, unchanged. Only the false-positive rate moves, and it moves the wrong way.",
    },
    theory: [
      "Three counts, two rates. With <i>P</i> genes predicted, <i>V</i> validated and <i>C</i> on both lists: the false-positive rate is (<i>P</i> − <i>C</i>) ÷ <i>P</i>, the share of predictions that were never real; the false-negative rate is (<i>V</i> − <i>C</i>) ÷ <i>V</i>, the share of real off-targets the search never named.",
      "With the chapter's numbers: (10,752 − 23) ÷ 10,752 = 99.79 %, which it reports as about 99 %, and (347 − 23) ÷ 347 = 93.37 %, which it reports as 93 %. Both are near their ceiling at once, which is the uncomfortable part: the tool is not trading one error for the other, it is making both.",
      "Chapter 3 draws the practical conclusion: BLAST is not suitable for a homology search of short sequences such as siRNAs and will overlook off-target candidates, and cannot find the G–U wobble pair; it is more rational to use miRNA target-binding rules and their analysis tools instead of homology search (p. 52).",
      "Chapter 5 puts the same arithmetic to a different question. Of more than eight million long double-stranded RNAs predicted in corn, soy, rice, lettuce and tomato, 38,682, about 0.5 %, had complementarity with human gene transcripts, many with perfect complementarity of at least 21 nucleotides. The chapter's own conclusion is that current data, along with a history of safe consumption of such plant-derived foods, support a conclusion that consumption of dsRNAs present in food does not adversely affect human health (p. 89).",
    ],
    symbols: [
      ["P", "genes a search calls off-targets", "genes"],
      ["V", "off-targets the experiment validated", "genes"],
      ["C", "genes on both lists", "genes"],
      ["(P − C) ÷ P", "false-positive rate", "%"],
      ["(V − C) ÷ V", "false-negative rate", "%"],
    ],
    check: {
      ask:
        "A better tool predicts 500 off-targets, of which 200 are on the validated list of 347. What are the two rates?",
      options: ["60 % FP, 42 % FN", "40 % FP, 58 % FN", "60 % FP, 58 % FN", "40 % FP, 42 % FN"],
      correct: 0,
      why:
        "False positive: (500 − 200) ÷ 500 = 60 %. False negative: (347 − 200) ÷ 347 = 42.4 %. Both far better than the chapter's 99 % and 93 %, and both still substantial. That is why p. 52 argues for a different kind of tool rather than a tighter threshold.",
      note: "ADDED: the 500 and 200 are invented for the lesson. Only the 347 is the book's.",
    },
    recap:
      "Two rates, three counts, and no threshold that fixes both. Next: getting the construct into the plant, which is where the measuring starts.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "dose",
    parts: { lit: "The resuspension cylinder, filled to the volume the target OD needs", held: "Photometer, OD dial with the HIGS band engraved, pots and syringe cradle" },
    fig: "Fig 5",
    number: 5,
    slug: "dose",
    title: "What density do you infiltrate at, and how much do you need?",
    machine: "The dosing bench",
    hint: "Turn the target OD, then count the plants",
    cite: "Chapter 11 pp. 151, 153, 154; Chapter 13 p. 186; Chapter 15 pp. 211, 212, 216; Chapter 16 pp. 226, 227; Chapter 17 p. 240; Chapter 18 p. 246; Chapter 19 p. 258; Chapter 20 p. 275",
    idea: "Resuspension is a dilution: the volume you make is fixed by the density you want, and both too much and too little bacteria cost you silencing.",
    problem: [
      "Every agroinoculation chapter in the book sets an optical density, and they do not agree, because the host and the method differ. MR VIGS in <i>N. benthamiana</i> dilutes to a final OD₆₀₀ of 2.0 (Ch 11, p. 154). Rubbing TRV into Arabidopsis uses OD₆₀₀ 2 and 20 µL a leaf (Ch 17, p. 240). The cotton CLCrV vector is resuspended to OD₆₀₀ 1.5 and mixed 1:1 with the B component, about 0.5 mL a plant (Ch 16, p. 227), and the cotton VIGS library the same (Ch 20, p. 275). TRV in <i>N. benthamiana</i> seedlings is resuspended to OD₆₀₀ 0.5 (Ch 18, p. 246). Rice takes OD₆₀₀ 0.6–0.8 in culture, resuspended to 0.6–1.0, 100 µL a plant (Ch 15, pp. 211, 212).",
      "Chapter 13 explains what the number is for. The optimal OD₆₀₀ depends on the gene of interest and plant genotype; for the HIGS assay they use 0.5–1.0, and found 0.6–0.75 optimal. At a higher OD, a higher concentration of bacteria may result in a hypersensitive reaction with necrosis and localized cell death along the infiltrated areas, whereas a lower OD may result in insufficient delivery of target genes into the plants with almost no detectable gene expression (p. 186, Note 14). Chapter 15 says the same for rice in one line: ODs above and below 0.6–1.0 reduce the silencing efficiency (p. 216, Note 12).",
      "Set the bench to a 200 mL culture harvested at OD 1.2 and work out what you can dose.",
    ],
    predict: {
      ask: "You want to infiltrate at half the density. Does the volume you resuspend into go up or down?",
      options: ["Up, twofold", "Down, twofold", "It does not change", "Up, fourfold"],
      correct: 0,
      why:
        "The cells are already in the pellet. Halving the density you want means putting them into twice as much buffer. The number of cells did not change; only the volume they are spread through did, which is why the figure's cuvette stays as dark as it was while the cylinder fills.",
    },
    theory: [
      "The pellet holds whatever the culture held, so <i>V</i><sub>culture</sub> × OD<sub>measured</sub> = <i>V</i><sub>resuspend</sub> × OD<sub>target</sub>, which rearranges to <i>V</i><sub>resuspend</sub> = <i>V</i><sub>culture</sub> × OD<sub>measured</sub> ÷ OD<sub>target</sub>. Optical density stands in for cells per millilitre, so the product is cells.",
      "What you need is a separate sum: <i>n</i> plants at <i>v</i> millilitres each is <i>nv</i> of mixed suspension, and because the two Agrobacterium cultures go in 1:1, each of them must supply <i>nv</i> ÷ 2. The two sums meet at a single question: is the resuspension volume at least <i>nv</i> ÷ 2? That is the only check the bench makes that the chapters do not spell out.",
      "The buffers themselves are arithmetic too. Chapter 11's agroinfiltration buffer is made by dissolving 9.521 mg MgCl₂ and 21.32 mg MES in 10 mL of double-distilled water to give 10 mM of each (p. 151), and both check out exactly: MgCl₂ has a formula mass of 95.21, so 9.521 mg is 0.1 mmol, which in 10 mL is 10 mM; MES has a formula mass of 213.2 and the same thing happens. The acetosyringone stock on the same page does not close: 192.6 mg of 3′,5′-dimethoxy-4′-hydroxyacetophenone in 10 mL of ethanol is given as 100 mM, but at a formula mass of 196.2 that mass is 98.2 mM, and 196.2 mg is what 100 mM needs. The lesson reports both numbers rather than choosing one.",
      "And the glycerol stock: 700 µL of overnight culture with 300 µL of sterile 70 % glycerol (Ch 11, p. 153) stores the cells at 300 × 70 ÷ 1,000 = 21 % glycerol.",
    ],
    symbols: [
      ["V<sub>c</sub>", "culture harvested", "mL"],
      ["OD<sub>m</sub>", "optical density as harvested", "OD₆₀₀"],
      ["OD<sub>t</sub>", "optical density you infiltrate at", "OD₆₀₀"],
      ["V<sub>r</sub> = V<sub>c</sub> × OD<sub>m</sub> ÷ OD<sub>t</sub>", "resuspension volume", "mL"],
      ["n, v", "plants, and millilitres each", "plants, mL"],
      ["nv ÷ 2", "needed from each of the two cultures", "mL"],
    ],
    check: {
      ask:
        "You harvest 50 mL at OD₆₀₀ 1.0 and want to infiltrate 60 rice plants with 100 µL each at the chapter's OD 0.8. Is there enough?",
      options: ["Yes: 62.5 mL made, 3 mL needed from each culture", "No: 40 mL made, 60 mL needed", "Yes: 62.5 mL made, 6 mL needed from each", "No: 62.5 mL made, 120 mL needed"],
      correct: 0,
      why:
        "Resuspension: 50 × 1.0 ÷ 0.8 = 62.5 mL. Demand: 60 × 0.1 = 6 mL of mix, so 3 mL from each of the two cultures. Comfortably enough. The limit in rice is almost never the volume, it is getting the needle into the meristematic region (Ch 15, p. 212).",
      note: "ADDED: the 50 mL, 60 plants and OD 0.8 are a worked case written for the lesson. The 100 µL a plant and the OD 0.6–1.0 range are the book's (Ch 15, pp. 212, 216).",
    },
    recap:
      "One dilution and one demand, meeting at a single check. Next: how the suspension is actually got inside the leaf.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "syringe",
    parts: { lit: "The plunger, the air trapped under it and the leaf's air spaces", held: "The barrel, the clamp, the stopper and the pressure gauge" },
    fig: "Fig 6",
    number: 6,
    slug: "vacuum",
    title: "A 50 kPa vacuum from a plunger",
    machine: "The vacuum syringe",
    hint: "Pull the plunger, then break the stopper",
    cite: "Chapter 18 pp. 246, 247, 251",
    idea: "Pulling a plunger against a stopper is Boyle's law, and the number the chapter quotes falls straight out of it.",
    problem: [
      "Chapter 18 infiltrates whole <i>N. benthamiana</i> seedlings, roots first, inside a syringe barrel. Remove the plunger from a 60 mL syringe, stopper the needle hub, fill with 20 mL of Agrobacterium solution, replace the plunger, invert the syringe, remove the stopper and adjust the plunger so the air volume is approximately 10 mL. Then seal the syringe by replacing the stopper and adjust the plunger to an air volume of 20 mL, which corresponds to a vacuum of 50 kPa, for 10 s. After 10 s, break the vacuum by quickly removing the stopper, which will cause the Agrobacterium infiltration of the seedling (p. 247).",
      "The chapter says why the last step is the one that matters: infiltration efficiency is highly dependent on how rapidly the vacuum is broken. Applying vacuum expands the air spaces in the leaves which may cause small bubbles to form on the leaf lamina. Slow vacuum release will cause the air to refill its previous position whereas a rapid break allows Agrobacterium to move in instead (p. 251, Note 10).",
      "Where does 50 kPa come from? Nowhere in the chapter. It is a consequence of 10 mL going to 20 mL, and the syringe on the bench will show you.",
    ],
    predict: {
      ask: "Pull the plunger from 10 mL of air to 20 mL. What does the pressure in the barrel become?",
      options: ["About 200 kPa", "About 101 kPa, unchanged", "About 50 kPa", "About 25 kPa"],
      correct: 2,
      why:
        "Doubling the volume of a sealed, fixed amount of air at the same temperature halves its pressure. From one atmosphere, about 101.3 kPa, that is 50.7 kPa, the chapter's 50 kPa rounded. It is an absolute pressure, not a depth of suction: the suction below the room is 50.7 kPa too, which is why the two numbers happen to look the same here and will not at any other setting.",
    },
    theory: [
      "Boyle's law: for a sealed amount of gas at constant temperature, <i>P</i>₀<i>V</i>₀ = <i>P</i>₁<i>V</i>₁. The syringe is exactly this: a fixed slug of air between a sealed hub and a sliding plunger, so pulling from <i>V</i>₀ to <i>V</i>₁ leaves <i>P</i>₁ = <i>P</i>₀ × <i>V</i>₀ ÷ <i>V</i>₁.",
      "At the book's setting, 101.3 × 10 ÷ 20 = 50.7 kPa, which the chapter gives as 50 kPa. Halving the pressure is the same ratio as doubling the volume, so the air trapped in the leaf's spongy mesophyll also roughly doubles: that is the swelling the figure shows in the cut-away block, and the bubbles on the lamina the chapter mentions.",
      "Breaking the stopper restores the room's pressure in an instant. The leaf's air spaces, which have just been pulled open and partly emptied, refill with whatever is against them. Slowly, and that is air coming back; quickly, and it is the suspension. The physics gives you the opening; the speed of the release decides what goes in.",
      "Note what the figure does not change when you pull: the amount of suspension in the barrel. The plunger is not pushing liquid into the leaf, it is making room for it.",
    ],
    symbols: [
      ["P₀", "room pressure", "kPa"],
      ["V₀", "air trapped before the pull", "mL"],
      ["V₁", "air volume after the pull", "mL"],
      ["P₁ = P₀V₀ ÷ V₁", "pressure in the barrel", "kPa"],
      ["V₁ ÷ V₀", "how far the leaf's air spaces expand", "×"],
    ],
    check: {
      ask: "Pull from 10 mL only to 15 mL instead. What is the pressure, and how far do the air spaces expand?",
      options: ["67.5 kPa, 1.5×", "50.7 kPa, 1.5×", "67.5 kPa, 0.67×", "75.9 kPa, 1.5×"],
      correct: 0,
      why:
        "101.3 × 10 ÷ 15 = 67.5 kPa, and the expansion ratio is 15 ÷ 10 = 1.5×. A shallower pull opens the spaces less, so less suspension can get in when the stopper comes out. That is the knob to turn if a tissue is being damaged, rather than changing the bacterial density.",
      note: "ADDED: the 15 mL setting is a variation written for the lesson. The 10 mL and 20 mL are the book's.",
    },
    recap:
      "Two volumes and one law, and a release speed that decides the outcome. Next: having silenced something, how do you measure how much?",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "gel",
    parts: { lit: "The bands in the lanes and the densitometer head reading them", held: "The tank, the hood and the rail the head runs along" },
    fig: "Fig 7",
    number: 7,
    slug: "knockdown",
    title: "Reading the knockdown off a gel",
    machine: "The cycle ladder",
    hint: "Shift the band, then change the densities",
    cite: "Chapter 16 pp. 229, 233; Chapter 15 p. 215; Chapter 12 p. 173",
    idea: "A PCR cycle is a doubling, so a band that appears late is a measurement, and the same answer can be read two ways.",
    problem: [
      "Chapter 16 measures silencing with semiquantitative RT-PCR rather than real-time PCR, and the method is a counting argument. Find the cycle at which the control product first becomes clearly visible — call it cycle <i>X</i>. Then analyse product after <i>X</i>, <i>X</i>+1, <i>X</i>+2 and <i>X</i>+3 cycles. The <i>GAPDH</i> product should double following each cycle while the silenced product should only become visible at one of the later cycles. Products that appear after <i>X</i>+1 cycles represent a twofold reduction in mRNA, <i>X</i>+2 a fourfold, and <i>X</i>+3 an eightfold reduction (p. 229).",
      "The chapter gives the cycle numbers it saw: a band for <i>ChlI</i> becomes clearly visible at cycle 27 and a band for <i>GAPDH</i>, the internal control in vegetative tissues, at cycle 22 (p. 233, Note 18).",
      "It then reads the same gel a second way, by band density. Normalise the gene of interest to <i>EIF5</i>, then divide the normalised silenced value by the normalised non-silenced one. This procedure gave a relative expression of <i>EX1</i> of 0.654 at 6 days and 0.096 at 15 days: thus at 6 days, 65 % of the message is present while at 15 days, only 10 % is present. The tissue was silenced by 35 % and 90 %, respectively (p. 233, Note 20).",
    ],
    predict: {
      ask: "The silenced band appears three cycles after the control's. How much of the message is left?",
      options: ["About 33 %", "About 25 %", "About 12.5 %", "About 8 %"],
      correct: 2,
      why:
        "Each cycle is a doubling, so three cycles late means the silenced template started eight times scarcer: 2³ = 8, and 100 ÷ 8 = 12.5 %. Not a third; the relationship is a power of two, not a proportion of the cycles.",
    },
    theory: [
      "The cycle count is a logarithm. If a product needs <i>n</i> extra cycles to reach the same visible amount, there was 2<sup><i>n</i></sup> times less of it to start with, so the share remaining is 100 ÷ 2<sup><i>n</i></sup> per cent and the knockdown is the rest.",
      "Real-time PCR does the same sum with decimals instead of whole cycles. Chapter 15 analyses its data by the comparative C<sub>T</sub> method, also referred to as the 2<sup>−ΔΔCt</sup> method (p. 215). Take ΔC<sub>t</sub> = C<sub>t,target</sub> − C<sub>t,reference</sub> in each sample, then ΔΔC<sub>t</sub> = ΔC<sub>t,silenced</sub> − ΔC<sub>t,control</sub>, and the fold change is 2<sup>−ΔΔCt</sup>. A ΔΔC<sub>t</sub> of 1, 2 or 3 gives 50 %, 25 % and 12.5 %, the same ladder as the gel. That is the point: the two methods are one idea at two resolutions.",
      "The calibrator has to be named. Chapter 12 names it: for estimating transcript abundance in RNAi roots, expression in control-transformed roots is used as calibrator and taken as equivalent to 100 % (p. 173). Everything else is a fraction of that, so a control that was itself affected by the vector quietly moves every number.",
      "Densitometry is the other reading, and it needs two divisions, not one. Divide the gene of interest by the internal control in each lane (that cancels how much cDNA went in), and only then divide silenced by control. Chapter 16's 0.654 is that second quotient, and 1 − 0.654 = 0.346 is the 35 % silencing it reports.",
      "A note on the two cycle numbers the chapter prints: <i>ChlI</i> at 27 and <i>GAPDH</i> at 22 are five cycles apart, which by the rule on p. 229 is 2⁵ = 32-fold. The chapter does not do that sum; it gives the cycle numbers as a guide to where to look. The 32-fold reading is ADDED here.",
    ],
    symbols: [
      ["n", "extra cycles before the silenced band shows", "cycles"],
      ["2ⁿ", "fold reduction in mRNA", "×"],
      ["100 ÷ 2ⁿ", "message remaining", "%"],
      ["G ÷ R", "gene of interest over its internal control", "ratio"],
      ["(G ÷ R)_s ÷ (G ÷ R)_c", "relative expression", "ratio"],
      ["2^(−ΔΔCt)", "the same quantity from real-time PCR", "×"],
    ],
    check: {
      ask:
        "Normalised to EIF5, a silenced sample reads 0.25 and the control reads 1.00. What is the knockdown, and how many extra cycles would the gel have shown?",
      options: ["75 %, two cycles", "25 %, two cycles", "75 %, four cycles", "25 %, four cycles"],
      correct: 0,
      why:
        "Relative expression 0.25 means 25 % of the message is present, so the knockdown is 75 %. Two cycles, because 2² = 4 and 100 ÷ 4 = 25 %. The same number read on the two scales the chapter uses.",
      note: "ADDED: the 0.25 and 1.00 are round numbers written for the lesson. The book's own pair is 0.654 and 0.096 (p. 233).",
    },
    recap:
      "Cycles are doublings, densities are ratios, and the control is 100 % by definition. Next: what you measure in the plant once the gene is down.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "rwc",
    parts: { lit: "The leaf on the fresh pan, sized by the mass you set", held: "The turgid and dry pans, the beam, and the PEG bottle on its stand" },
    fig: "Fig 8",
    number: 8,
    slug: "water",
    title: "How much water is left in the leaf?",
    machine: "The leaf balance",
    hint: "Weigh the leaf three times, then dose the pot",
    cite: "Chapter 18 pp. 245, 248, 249, 250",
    idea: "Relative water content is a ratio of two differences, and it needs three weighings because neither difference can be had from fewer.",
    problem: [
      "Chapter 18 uses VIGS to screen genes for a part in drought tolerance, and then has to say how dry a silenced leaf actually got. Its method is three weighings of one leaf. To measure the leaf relative water content, cut a whole leaf — leaf three or four, using the same leaf from an unsilenced plant as a control — off at the petiole and weigh it directly (Mass₁). Then place the leaf in deionized water, with the petiole submerged, for 24 h allowing the leaf to reach maximal turgidity and weight (Mass₂). Lastly, completely dry the leaf at 65 °C and weigh (Mass₃). RWC is now calculated as (Mass₁ − Mass₃) ÷ (Mass₂ − Mass₃) × 100 (p. 249).",
      "The drought itself is applied as polyethylene glycol. Water each 5 cm pot containing the <i>N. benthamiana</i> plant with 50 mL of differing concentrations of PEG solution between 5 and 40 % (w/v). Apply the solution to the soil only and avoid application to the leaves as this might interfere with downstream measurements (p. 245). The chapter explains the choice: PEG is a nonionic, water-soluble polymer of ethylene oxide, and the advantage of high-molecular-weight PEG is that it moves inefficiently into the roots and has little physiological activity in plants by comparison to sugar alcohols or salts, reducing the possibility of pleiotropic responses. A low concentration tests the plant's ability to acclimate to drought, while a high concentration tests the basal tolerance of the plant to drought (pp. 250–251, Note 5).",
      "Set the balance to a leaf that has lost some water and see what the ratio does.",
    ],
    predict: {
      ask: "The turgid mass is measured a little higher, and nothing else changes. Does RWC go up or down?",
      options: ["Up", "Down", "It does not change", "It becomes invalid"],
      correct: 1,
      why:
        "The turgid mass is only in the denominator. A bigger capacity with the same water in the leaf is a smaller fraction of it, so RWC falls. This is why the 24 h soak matters: under-soak the leaf and every RWC in the experiment reads high.",
    },
    theory: [
      "Three masses, two differences. Mass₁ − Mass₃ is the water the leaf had when it was cut. Mass₂ − Mass₃ is the water it holds when it is as full as it can be. RWC is the first over the second, as a percentage, and that is the whole formula.",
      "The dry mass is in both differences, which is why it cannot be skipped: without it you would be comparing a leaf's fresh weight with its turgid weight, and a thick leaf would read the same as a dry one. The dry mass is the leaf itself; the differences are the water.",
      "The ends behave. A leaf weighed straight out of the soak reads 100 %. A leaf weighed straight out of the oven reads 0 %. If the turgid mass is not greater than the dry mass the ratio has no meaning at all, and the balance in the figure parks its needle at zero and says so rather than drawing an impossible number. That is the model refusing to divide by zero, not a reading.",
      "PEG strength is a separate sum. Per cent (w/v) is grams in 100 mL, so 5–40 % (w/v) is 50–400 g/L, and the 50 mL that goes on each pot carries 2.5–20 g. Chapter 20 uses 20 % PEG-6000 for drought on its cotton library (p. 276, Note 5), which is 200 g/L. Chapter 18's Fig. 3 on p. 248 plots PEG-6000 in g/L against the osmotic pressure it applies in an ideal system, running from 0 to about −20 bar across 0 to 500 g/L; the figure is a graph, so the lesson quotes its two ends and does not interpolate a number the chapter never printed.",
      "Transpiration is measured on the same bench by difference as well. Seal the pot, weigh each plant every 5 min for at least an hour, photograph each leaf against a black background with a ruler, and use ImageJ to get the area, giving water loss per area over time in mmol H₂O per square metre per second (p. 248).",
    ],
    symbols: [
      ["M₁", "leaf weighed straight off the plant", "g"],
      ["M₂", "after 24 h with the petiole in water", "g"],
      ["M₃", "after drying at 65 °C", "g"],
      ["(M₁ − M₃) ÷ (M₂ − M₃) × 100", "relative water content", "%"],
      ["c", "PEG-6000 in the 50 mL dose", "% (w/v)"],
    ],
    check: {
      ask:
        "A leaf weighs 0.60 g fresh, 0.95 g turgid and 0.15 g dry. What is its RWC, and what is its water deficit?",
      options: ["56.3 % and 43.7 %", "63.2 % and 36.8 %", "56.3 % and 36.8 %", "45.0 % and 55.0 %"],
      correct: 0,
      why:
        "(0.60 − 0.15) ÷ (0.95 − 0.15) × 100 = 0.45 ÷ 0.80 × 100 = 56.25 %, so the deficit is 43.75 %. Note that 0.60 ÷ 0.95 would give 63 %, which is the mistake the dry mass exists to prevent.",
      note: "ADDED: these three masses are written for the lesson. Chapter 18 gives the formula and the method, not a worked set of numbers.",
    },
    recap:
      "Two differences over three weighings, and a dry mass that cannot be skipped. Next: the other end of the scale, a library big enough to cover a genome.",
  },

  /* ------------------------------------------------------------------ */
  {
    id: "library",
    parts: { lit: "The colonies on the plates and the pools they are scraped into", held: "The turntable, the counter head and the 41,000-gene strip" },
    fig: "Fig 9",
    number: 9,
    slug: "library",
    title: "How many colonies cover a genome?",
    machine: "The coverage ledger",
    hint: "Add ligations, then change the genome",
    cite: "Chapter 20 pp. 267, 273, 277",
    idea: "Coverage is one division, and the book's own three statements of it do not quite agree, and that is worth seeing rather than hiding.",
    problem: [
      "Chapter 20 builds a VIGS library from the diploid cotton <i>Gossypium raimondii</i> and has to say how much of the genome it covers. Its Note 13 gives the working: the colony number of each ligation varies from 4,000 to 8,000; the average was around 6,000 colonies in our hand. We performed a total of 300 ligations and obtained a total of about 1.9 × 10⁶ transformants. Considering the cotton genome contains about 41,000 protein-coding genes, the library possesses about 46× coverage of cotton genes (p. 277).",
      "Note 15 gives the storage ledger: in our case, we saved 57 pools — 11 pools with around 2.4 × 10³ colonies; 40 pools with 4 × 10⁴ colonies; 6 pools with 5 × 10⁴ colonies. The average for each pool is around 3 × 10⁴ (p. 277). And the method says the target: to ensure good coverage of the library, at least 2 × 10⁶ colonies (about 66 pools) need to be obtained (p. 273).",
      "The abstract calls the same library about 50× coverage (p. 267). Put the numbers on the ledger and see which of them close.",
    ],
    predict: {
      ask: "Scrape the same colonies into pools half the size. What happens to the coverage?",
      options: ["It doubles", "It halves", "It does not change", "It falls to zero"],
      correct: 2,
      why:
        "Pool size is a storage decision. The same colonies, in twice as many tubes, still represent the same number of distinct cDNA inserts. Coverage is colonies over genes; pools do not appear in it. The figure shows the rack filling while the coverage wheel stays put.",
    },
    theory: [
      "Coverage is transformants ÷ genes. With <i>n</i> ligations at <i>c</i> colonies each, the library holds <i>nc</i> transformants, and against <i>g</i> protein-coding genes that is <i>nc</i> ÷ <i>g</i> times over. Pools are <i>nc</i> ÷ <i>p</i>, a separate division with the same numerator.",
      "Now put the chapter's own numbers through it. 300 ligations × 6,000 colonies is 1.8 × 10⁶, which over 41,000 genes is 43.9×, not 46. The stated total of about 1.9 × 10⁶ gives 46.3×, which is the 46 the note reports, and it needs about 6,420 colonies a ligation rather than 6,000. The pool ledger of Note 15 is the firmest of the three: 11 × 2,400 + 40 × 40,000 + 6 × 50,000 = 1,926,400, which over 41,000 genes is 47.0×, and over 57 pools averages 33,800 a pool, the note's 3 × 10⁴.",
      "So 46× is right from the stated total, 44× from the stated average, and 47× from the ledger, and the abstract's about 50× is a round-up of all of them. None of these is an error worth correcting (6,000 is explicitly an average, and 1.9 × 10⁶ is explicitly about), but the spread is a lesson in itself: a coverage figure is only as firm as the count it divides, and this one is a count of colonies scraped off plates.",
      "The target checks out cleanly: 2 × 10⁶ colonies at 3 × 10⁴ a pool is 66.7, the method's about 66 pools (p. 273).",
      "Coverage is also not the same as representation. Chapter 20 adds that because Agrobacterium transformation could result in random duplication of the colonies, at least 10⁵ Agrobacterium colonies from one cDNA library pool should be tested for VIGS assays (p. 277, Note 17). A library can cover a genome 46 times over and still hand you the same insert twice.",
    ],
    symbols: [
      ["n", "ligations done", "ligations"],
      ["c", "colonies a ligation gives", "colonies"],
      ["g", "protein-coding genes in the genome", "genes"],
      ["nc ÷ g", "coverage of the genome", "×"],
      ["nc ÷ p", "pools to store it in", "pools"],
    ],
    check: {
      ask:
        "You get 5,000 colonies from each of 400 ligations against a 41,000-gene genome. What is the coverage, and how many 30,000-colony pools?",
      options: ["48.8× and 67 pools", "43.9× and 60 pools", "48.8× and 60 pools", "54.9× and 67 pools"],
      correct: 0,
      why:
        "400 × 5,000 = 2,000,000 transformants. 2,000,000 ÷ 41,000 = 48.8×. 2,000,000 ÷ 30,000 = 66.7, so 67 pools to hold all of it. That is the chapter's own about 66 at p. 273, rounded the other way because you cannot have two-thirds of a tube.",
      note: "ADDED: the 400 ligations and 5,000 colonies are written for the lesson. The 41,000 genes and 30,000 a pool are the book's.",
    },
    recap:
      "One division for coverage, another for storage, and a count of colonies underneath both. That is the last bench.",
  },
];

export const CLOSING = {
  heading: "What this lesson is, and what it is not",
  paragraphs: [
    "This is a learning page built from a protocols volume. The nine benches are not in the book: they were invented for this lesson so that the quantities in the chapters could be moved and watched. Every number in the problems, the theory and the working is cited to a printed page of the book, and anything written for the lesson instead of read off a page is marked ADDED where it appears.",
    "The book is a methods volume, so most of its chapters give recipes and measured values rather than exercises. Where a chapter printed a worked value, the model here was tested against it and matches: the 405-bp fragment from nt 128–532 (p. 109), the 155-nt Actin 11 spacer (p. 109), the 99 % and 93 % error rates (p. 52), 0.5 % of plant dsRNAs matching human transcripts (p. 89), the 10 mM buffer masses (p. 151), 21 % glycerol (p. 153), 50 kPa from 10 mL to 20 mL (p. 247), two-, four- and eightfold at X+1, X+2 and X+3 (p. 229), 65 % and 10 % remaining at 6 and 15 DPA (p. 233), 46× coverage from 1.9 × 10⁶ transformants (p. 277), the 1,926,400-colony pool ledger (p. 277) and about 66 pools (p. 273).",
    "Two places where the book's own figures do not close are reported on the page rather than smoothed over: the acetosyringone stock on p. 151, where 192.6 mg in 10 mL is 98.2 mM rather than the stated 100 mM at a formula mass of 196.2; and the library coverage on pp. 267 and 277, where 46×, 44× and 47× follow from three different statements in the same chapter.",
    "It is not a laboratory protocol and must not be used as one. The chapters' own safety and containment conditions are reproduced above in full, and they are conditions on the protocols, not on this page.",
  ],
};
