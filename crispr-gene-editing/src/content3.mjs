export const en3 = {
  f11: {
    fig: "Fig 10", title: "The colony picking bench",
    caption: "A dish of single-cell colonies under a picking gantry, and a rack to put them in. " +
      "Lit colonies carry the edit; the counter says whether the number you picked was enough.",
    ref: "Ch. 10, Fig. 1 and Sect. 3, pp. 137–152",
    hint: "Set the frequency and the number you pick",
    heading: "Problem 10 — How many colonies do you actually have to pick?",
    problem:
      "Chapter 10 edits human induced pluripotent stem cells, and its workflow runs 28 days from cloning the " +
      "vectors to an established line. The step that costs you is picking: colonies are large enough after " +
      "7–10 days, and every one you pick is a well, a genotyping reaction and a fortnight of someone's " +
      "attention. The chapter tells you what it routinely gets — indels in 40–85% of clones and HDR alleles " +
      "in 30–70% — which turns picking from a habit into a calculation.",
    predictQ:
      "You are at the low end of the chapter's range: 40% of clones carry the indel. How many colonies do " +
      "you need to pick to be 95% sure of getting at least one?",
    predictA:
      "Six. Each colony is an independent draw, so the chance of missing with every one of them is 0.6ⁿ, and " +
      "0.6⁶ is just under 5%. Picking twenty-four, which is a whole column of a 96-well plate and what people " +
      "often do by reflex, gives you better than 99.99% — and twenty-three wells of work you did not need.",
    theory:
      "One line of arithmetic: the chance of at least one hit in n colonies is 1 − (1 − p)ⁿ. It is worth " +
      "running in both directions — how many do I need, and what are my odds from the plate I already have.",
    symbols: [
      ["p", "frequency of the genotype you want, per clone", "40–85% indels, 30–70% HDR (Ch. 10)"],
      ["n", "colonies picked", "each one a well and a genotyping reaction"],
      ["chance", "odds of at least one hit", "1 − (1 − p)ⁿ"],
      ["workflow", "cloning to established line", "28 days (Fig. 1)"],
      ["picking", "when colonies are big enough", "7–10 days after singularisation"]
    ],
    checkQ:
      "Why does the chapter have you circle neighbouring colonies on the underside of the well before picking?",
    checkOptions: [
      ["So fused colonies are not mistaken for one clone", true,
       "Right. The whole value of a single-cell-derived colony is that everything in it has one genotype. " +
       "Two colonies that have grown together look like one and would be picked as one, and the clone you " +
       "then spend a fortnight validating is a mixture."],
      ["To mark which colonies are large enough to pick", false,
       "Size is judged directly, and the chapter gives a time window of 7–10 days for it. The marking is " +
       "about which colonies are too close to each other."],
      ["To keep a record of how many colonies grew", false,
       "Counting is not the purpose. The marking is specifically of <em>neighbouring</em> colonies, which is " +
       "about telling them apart, not totalling them."]
    ],
    recap:
      "Picking is the expensive step, and the frequency the chapter reports is enough to size it. " +
      "Six colonies or twenty-four is the difference between a week and a month of genotyping.",
    next:
      "Plasmids are one way to deliver the nuclease into these cells. The next chapter delivers the protein " +
      "itself, and gets much closer to every clone carrying the edit."
  },

  f12: {
    fig: "Fig 11", title: "The repair template bench",
    caption: "The target on a rail with the PAM lit, a carriage carrying the change you want, and two lamps: " +
      "one for an allele that is safe, one for an allele Cas9 will cut again.",
    ref: "Ch. 11, Sect. 3 and Notes, pp. 153–184",
    hint: "Move the change along the rail",
    heading: "Problem 11 — Making an edit that does not get cut straight back out",
    problem:
      "Chapter 11 delivers Cas9 as a ribonucleoprotein with a roughly 100-nucleotide single-stranded repair " +
      "template, and reports mutations in up to 98% of single cell clones with single-nucleotide changes at " +
      "up to 40%. There is a catch built into the method: once homology-directed repair has used your " +
      "template, the allele is a perfect target again, unless the change you made happens to stop Cas9 " +
      "recognising it. Where you put the change decides whether that happens.",
    predictQ:
      "Your single-base change sits 15 bases from the PAM, well inside the protospacer. " +
      "What happens to the allele after it is repaired?",
    predictA:
      "Cas9 cuts it again. A single mismatch that far from the PAM is tolerated, which is the same fact " +
      "Chapter 1 used to explain off-targets, read from the other side. The chapter's rule is that changes " +
      "in the PAM, or within 5 bases of the 3′ end of the guide, block re-cutting on their own; anything " +
      "further out needs additional silent mutations, ideally in the PAM or next to it.",
    theory:
      "The same seed region that makes a guide specific is what you must disturb to make a repaired allele " +
      "invisible to it. And there is one trap the chapter names outright: do not mutate the PAM from NGG to " +
      "NAG, because Cas9 keeps some activity at NAG.",
    symbols: [
      ["ssODN", "the repair template", "about 100 nt"],
      ["PAM", "a change here blocks re-cutting by itself", "but never change NGG to NAG"],
      ["3′ end", "within 5 bases of the guide's 3′ end", "also blocks by itself"],
      ["silent", "extra mutations that change no amino acid", "needed when the edit sits further out"],
      ["clones", "what the chapter reports", "up to 98% mutated, up to 40% with the SNV"]
    ],
    checkQ:
      "You need to change a base in the middle of the protospacer, and you add silent mutations in the PAM " +
      "to stop re-cutting — changing NGG to NAG. What is wrong?",
    checkOptions: [
      ["Cas9 retains activity at NAG, so this does not reliably block re-cutting", true,
       "Right, and the chapter warns about this one by name. NAG is a weaker PAM, not an absent one: the " +
       "allele is still a target, just a poorer one, and in a pool of cells that is enough to keep cutting."],
      ["Silent mutations in the PAM would change the protein", false,
       "The PAM is not necessarily coding at all, and silent mutations are silent by definition. The problem " +
       "is specifically which base NGG was changed to."],
      ["The PAM is too far from the edit for silent mutations to help", false,
       "The opposite — the chapter recommends the PAM and the PAM-adjacent region as exactly where to put " +
       "the extra mutations. The error is the choice of replacement, not the location."]
    ],
    recap:
      "A repair template has two jobs: carry the change, and make the result unrecognisable to the nuclease " +
      "that created the opportunity. Design the second job deliberately or the first one will not stick.",
    next:
      "Both of the last two chapters knock a gene out permanently. The last chapter of this part asks what " +
      "to do when the gene is one the cell cannot live without."
  },

  f13: {
    fig: "Fig 12", title: "The genotyping board",
    caption: "Five PCR lanes and a verdict panel. The locus lane says an allele is untargeted, the " +
      "integration lanes say the transgene landed, and the backbone lanes say a copy also went in elsewhere.",
    ref: "Ch. 12, Figs. 3–4 and Table 2, pp. 185–212",
    hint: "Set which bands came up",
    heading: "Problem 12 — Switching a knockout on when you want it",
    problem:
      "A plain knockout is no use for a gene a cell needs in order to exist. Chapter 12's OPTiKO builds an " +
      "inducible one instead: Cas9 on one allele of the AAVS1 safe harbour, a tetracycline-inducible guide " +
      "on the other, both placed by zinc finger nuclease-assisted targeting optimised past 90% on-target " +
      "recombination. Then comes the part this bench is about — proving a clone is what you think it is. " +
      "Five PCRs per plasmid, each answering a different question.",
    predictQ:
      "A clone gives both integration bands for both transgenes, no locus band — and backbone bands as well. " +
      "Is it usable?",
    predictA:
      "Yes, and the chapter says so about its own clones. Backbone bands mean a copy of the targeting plasmid " +
      "also integrated at random somewhere else. In Fig. 4b, two of four clones are like that, and the caption " +
      "says all of them could be used for further experiments. What matters is that both AAVS1 alleles are " +
      "correctly targeted; the extra copy is noise you have recorded rather than a fault you have missed.",
    theory:
      "Three questions, five lanes. Is an allele still wild type — the locus PCR, which fails on a targeted " +
      "allele because of its size and GC content, so a band means untargeted. Did the transgene land where it " +
      "should — the 5′ and 3′ integration PCRs. Did a copy go in anywhere else — the 5′ and 3′ backbone PCRs.",
    symbols: [
      ["Locus", "amplifies a wild-type AAVS1 allele", "a band means an allele is untargeted"],
      ["5′/3′-INT", "transgene integration region", "bands mean the targeting worked"],
      ["5′/3′-BB", "vector backbone", "bands mean nonspecific plasmid integration"],
      ["AAVS1", "the genomic safe harbour used", "one allele Cas9, one allele inducible guide"],
      ["on-target", "the chapter's optimised recombination", "greater than 90%"]
    ],
    checkQ:
      "A clone shows a locus band alongside integration bands for both transgenes. What have you got?",
    checkOptions: [
      ["An allele that is still wild type, so the clone is not fully targeted", true,
       "Right. The locus PCR fails on a targeted allele, so a band means at least one AAVS1 allele was never " +
       "modified. OPTiKO needs both — one carrying Cas9 and one carrying the inducible guide — so this clone " +
       "has an incomplete system however good the integration bands look."],
      ["A clean clone, because both integration PCRs worked", false,
       "The integration bands only say that targeting happened somewhere. The locus band is the independent " +
       "check that nothing was left untargeted, and here it has failed."],
      ["Random integration of the targeting plasmid", false,
       "That is what the backbone PCRs report, and they are not what came up here. The locus lane answers a " +
       "different question entirely."]
    ],
    recap:
      "Several PCRs that each answer one narrow question beat one that tries to answer all of them. The " +
      "awkward result — correctly targeted and also randomly integrated — is one you want to be able to see.",
    next:
      "That closes the stem cell chapters. The next part takes the same tools to production cell lines, " +
      "to mice, and to livestock."
  }
};
