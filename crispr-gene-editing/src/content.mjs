/* All interface and lesson text in one object, so another language can be
   added without touching any logic. Every book reference here was checked
   against the PDF; none is invented. */

export const BOOK = {
  title: "CRISPR Gene Editing: Methods and Protocols",
  editor: "Yonglun Luo (ed.)",
  series: "Methods in Molecular Biology, vol. 1961",
  pub: "Humana Press / Springer, 2019",
  doi: "https://doi.org/10.1007/978-1-4939-9170-9"
};

export const en = {
  lang: "en",
  pageTitle: "CRISPR gene editing — an interactive lesson",
  kicker: "Interactive lesson",
  title: "CRISPR gene editing, one bench at a time",
  standfirst:
    `All twenty-one chapters of <em>${BOOK.title}</em>, each built as an instrument you can drive. ` +
    `Change what the protocol lets you change, and watch which readings move and which do not.`,
  sourceLine:
    `${BOOK.editor}, <em>${BOOK.title}</em>. ${BOOK.series}. ${BOOK.pub}.`,
  scopeNote:
    "This lesson covers Part I in full (Chapters 1, 3, 4 and 5) and Chapter 7 from Part II. " +
    "Chapter references, page numbers and figure numbers are given with every problem.",
  safety:
    "For learning only. These are teaching models of laboratory protocols, not a substitute for the " +
    "protocol itself: every quantity, control and safety step in the book stays in force at the bench.",

  ui: {
    predict: "Before you touch anything",
    reveal: "Show me",
    hide: "Hide",
    interact: "Drive it",
    theory: "Now the theory",
    work: "Work it through",
    check: "Check yourself",
    recap: "What this chapter gave you",
    next: "Which leads to",
    reset: "Reset to the book's values",
    compare: "Compare with the book",
    atBook: "at the book's values",
    changed: "changed",
    unchanged: "did not change",
    correct: "That's right.",
    wrong: "Not quite.",
    bookRef: "Book reference",
    added: "Added for this lesson — the book gives the formula without worked numbers.",
    limit: "Outside the model's range"
  },

  f1: {
    fig: "Fig 1",
    title: "The target site bench",
    caption:
      "A letterpress rail holds the strand one lettered sort per base. The gate reads the PAM, the clamp closes "
      + "over the protospacer, the lit shutter marks the seed, and the two blades drop where the nuclease cuts.",
    ref: "Ch. 1, Table 1 and Sects. 2–5, pp. 4–7; worked target from Ch. 3, Fig. 3f, p. 39",
    hint: "Change the nuclease and the guide length",
    heading: "Problem 1 — Where does the nuclease actually cut?",
    problem:
      "Chapter 1 opens the book by making you choose a nuclease before anything else, because the choice fixes " +
      "where on the DNA you are allowed to aim and what the broken ends look like afterwards. " +
      "Take the strand the book itself works on in Chapter 3's troubleshooting figure: " +
      "<code>TTTCGAGAAGTCATCTAATAAGGCCACTGTTA</code>. It happens to carry a site for both of the book's " +
      "two main nucleases. SpCas9 wants <code>NGG</code> on the far side of a 20-nucleotide protospacer and makes a " +
      "blunt cut three bases upstream of it. Cpf1 wants <code>TTTN</code> on the near side instead, and cuts in a " +
      "staggered way 18 to 23 bases out, leaving a five-nucleotide 5′ overhang.",
    predictQ:
      "You are about to switch the bench from SpCas9 to Cpf1 on this same strand. " +
      "Will the cut move, will the shape of the broken ends change, or both?",
    predictA:
      "Both, and not by a little. The PAM moves to the other end of the protospacer, so the whole site flips " +
      "around and the cut lands roughly twenty bases away from where SpCas9 put it. The ends change from blunt " +
      "to a five-base 5′ overhang, which is what makes Cpf1 attractive when you want directional ligation.",
    theory:
      "The gate is the PAM rule and the blades are the end chemistry. A guide can only aim where the nuclease's " +
      "own PAM occurs, so the PAM, not your gene of interest, sets the list of sites you may choose from. " +
      "Table 1 on page 4 gives the two systems side by side.",
    symbols: [
      ["PAM", "protospacer-adjacent motif", "NGG for SpCas9, 5′-TTTN for Cpf1"],
      ["protospacer", "the genomic 20 nt that the guide base-pairs with", "nucleotides"],
      ["seed", "the 5 bp next to the PAM that dominate specificity", "nucleotides"],
      ["cut offset", "distance from PAM to the break", "3 nt upstream (SpCas9), 18–23 nt out (Cpf1)"],
      ["overhang", "what the broken ends look like", "0 nt blunt (SpCas9), 5 nt 5′ (Cpf1)"]
    ],
    checkQ:
      "Your gene has no <code>NGG</code> anywhere near the codon you need to disrupt, but there is a " +
      "<code>TTTA</code> twenty bases away. What does Chapter 1 let you do?",
    checkOptions: [
      ["Switch to Cpf1 and target the TTTN site",
       true,
       "Right. Chapter 1 gives Cpf1's PAM as 5′-TTTN and notes it is more frequent in the human genome than " +
       "Cas9's requirement, and that it improves editing of TA-rich regions (p. 4). Changing nuclease changes " +
       "the list of sites available to you."],
      ["Use SpCas9 anyway and accept a mismatch in the PAM",
       false,
       "No. The PAM is not part of the guide and cannot be mismatched away: PAM recognition is what lets Cas9 " +
       "tell self from non-self, and without it the complex does not cut."],
      ["Shorten the guide to 17 nt so it reaches the codon",
       false,
       "No. Truncating the guide (p. 6, ref. 24) lowers off-target cleavage, but it does not move the PAM, and " +
       "the PAM is what fixes where the cut lands."]
    ],
    recap:
      "The PAM decides the menu of possible target sites; the nuclease decides the shape of the ends. " +
      "Neither is something a guide design tool can talk you out of.",
    next:
      "Having cut, you now have a pool of cells repaired in many different ways. Chapter 3 asks how to read " +
      "that pool without sequencing every clone."
  },

  f7: {
    fig: "Fig 2",
    title: "The detection rack",
    caption:
      "Seven instrument cartridges in a rack, fed from one sample carousel. Each bay stands a bar for what " +
      "its own method reports. The lit rail across every bay is the truth; a bar short of the rail is a blind spot.",
    ref: "Ch. 2, Sects. 2–8, pp. 17–20; samples from Ch. 4, Table 1, p. 50",
    hint: "Turn the carousel to load a different sample",
    heading: "Problem 2 — Which readout will actually see your edits?",
    problem:
      "Chapter 2 is a survey, not a protocol: it walks through seven ways of reading CRISPR's footprints and " +
      "says what each one can and cannot resolve. That sounds like a catalogue until you put one real sample " +
      "through all seven. The rack here is loaded with the six samples from Chapter 4's Table 1 — the same real " +
      "K562, PBMC and CD34+ data as the sorter two chapters on — and each bay reports what its own method would.",
    predictQ:
      "The commonest repair outcome at a Cas9 break is a single base inserted. The Drop-Off assay reads a " +
      "hybridising probe across the cut site. What does that combination do to its numbers?",
    predictA:
      "It guts them. Chapter 2 says the Drop-Off assay may not distinguish a 1 bp indel from wild type, and " +
      "then says 1 bp indels are the most frequent type for most guides. On the book's own Fig. 3a sample, " +
      "where a +1 insertion is 29.3 of the 38.3 percentage points edited, the assay reports about 9%. The " +
      "sample is four times more edited than the instrument says.",
    theory:
      "No method is best; each trades resolution against cost and against what question you are asking. " +
      "Three of the seven return a per-indel profile. One genotypes clones as mono- or bi-allelic. One can " +
      "enrich edited cells rather than merely count them. Picking by habit is how a project ends up with a " +
      "number that is confidently wrong.",
    symbols: [
      ["overall", "total indel frequency, no breakdown", "mismatch endonuclease, Drop-Off"],
      ["spectrum", "frequency of each indel size", "TIDE, IDAA, TA-NGS"],
      ["presence", "that something changed, nothing more", "high-resolution melting"],
      ["activity", "a guide-activity proxy that enriches", "surrogate reporters such as C-Check"],
      ["floor", "the lowest editing a method can call", "5–10% for mismatch endonucleases (Ch. 4, p. 45)"]
    ],
    checkQ:
      "You need to know whether a particular clone carries the edit on one allele or both. " +
      "Which of these does Chapter 2 say can tell you?",
    checkOptions: [
      ["The Drop-Off assay",
       true,
       "Right. Chapter 2 singles it out: the Drop-Off assay has a great advantage for distinguishing mono- " +
       "and bi-allelic modified cell clones, and a sensitivity tested down to 0.6%. Its weakness with 1 bp " +
       "indels is a separate matter from its strength with clones."],
      ["A mismatch-specific endonuclease assay",
       false,
       "No. Chapter 2 presents these as the gold standard for overall activity. They give no allele-level " +
       "information at all."],
      ["High-resolution melting",
       false,
       "No. The chapter says HRM cannot even quantify the frequency of different indel types, let alone " +
       "assign them to alleles."]
    ],
    recap:
      "Seven methods, and the one you reach for decides what you are able to notice. The expensive mistake " +
      "is not a wrong number; it is a method whose blind spot lines up exactly with your commonest outcome.",
    next:
      "Of those seven, the chapter calls one the most convenient, cost-effective and fastest. Chapter 3 is " +
      "that one, in full."
  },

  f2: {
    fig: "Fig 2",
    title: "The decomposition comparator",
    caption:
      "A comparator press. The strip is the mixed trace; the magazine holds one model slide per indel size; the "
      + "jaws set the decomposition window; the dial reads the residual, and the comb shows what the press used.",
    ref: "Ch. 3, Sects. 3.4–3.5 and Notes 9–12 and 15, pp. 37–42",
    hint: "Change the modelled indel range, the window and the sequence quality",
    heading: "Problem 2 — Reading a mixed pool from one sequencing trace",
    problem:
      "Chapter 3 states the problem that makes everything else expensive: after a cut you have a pool, not a " +
      "clone, and isolating clonal lines is <q>a very labor-intensive process</q>, so you want to know the " +
      "editing efficiency before you start. TIDE's answer is that a composite Sanger trace is a linear " +
      "combination of the control trace shifted by each indel size, so non-negative linear modelling can pull " +
      "the mixture apart. Three settings govern whether it works: the range of indel sizes modelled (ten by " +
      "default), the size of the decomposition window, and the quality of the trace.",
    predictQ:
      "A real experiment has made a 20-base deletion in a third of the cells. TIDE is left on its default " +
      "setting, which models indels up to ±10. What happens to R²?",
    predictA:
      "It collapses, and the spectrum you get back is wrong in a way that does not look wrong. The deletion " +
      "has no model to land on, so the fit spreads it across whatever models exist. Note 10 says exactly this, " +
      "and Figure 3e shows a real trace going from R² = 0.80 to R² = 0.94 once the indel range is widened.",
    theory:
      "R² is the share of the variance the model explains. Note 10 puts it plainly: at R² = 0.95, 95% of the " +
      "variance is explained and the remaining 5% is noise, very large indels, non-templated point mutations " +
      "and more complex events. The chapter asks for R² > 0.9 and for aberrant signal below 10% upstream of " +
      "the break before you trust a number.",
    symbols: [
      ["R²", "goodness of fit of the decomposition", "0 to 1; the chapter wants > 0.9"],
      ["n", "largest indel size modelled", "bases; default 10 (Note 10)"],
      ["window", "the decomposition window downstream of the break", "bases; wider is more robust (Note 9)"],
      ["efficiency", "total DNA carrying a mutation near the break", "% = 100 − wild type (Note 12)"]
    ],
    checkQ:
      "You decompose a clone, not a pool, and get two indels at about 50% each with R² = 0.97. " +
      "What have you most likely got?",
    checkOptions: [
      ["A diploid clone carrying a different indel on each allele",
       true,
       "Right. Note 11 says a diploid cell gives a percentage of about 50% per mutation, and that allele-specific " +
       "information only comes from isolating a clone and re-analysing it — which is what you have just done."],
      ["A failed decomposition, because the percentages should sum differently",
       false,
       "No. R² = 0.97 says the model explains the trace well. Two mutations at 50% in a clone is the expected " +
       "reading for a diploid genome, not a failure."],
      ["A mixed pool that happens to contain only two repair outcomes",
       false,
       "Possible in principle, but Note 11 points at the simpler reading for a clone: one indel per allele. " +
       "A pool almost never resolves into exactly two equal halves."]
    ],
    recap:
      "TIDE's numbers are only as good as its settings. R² is the honest guard: a low value means the spectrum " +
      "on screen is not to be believed, whatever the bars say.",
    next:
      "TIDE reads overall indel frequency. Chapter 4 asks a sharper question: of those indels, how many " +
      "actually break the reading frame?"
  },

  f3: {
    fig: "Fig 3",
    title: "The fragment sorter",
    caption:
      "A sorter for amplicons. Discs the size of their fragment roll down the chute into the bin that matches "
      + "them, the three-tooth gauge marks the bins that keep the frame, and the dial counts the rest.",
    ref: "Ch. 4, Table 1 and Figs. 2–3, pp. 48–50; RNP delivery, Sect. 3.5, p. 56",
    hint: "Choose one of the book's six real samples",
    heading: "Problem 3 — Of the edits you made, how many are knockouts?",
    problem:
      "Chapter 4 is blunt about the goal: for a knockout, the objective is <q>to identify gRNA designs that " +
      "enable maximum out-of-frame insertion and/or deletion</q>. IDAA separates amplicons by length to " +
      "single-base resolution, which turns a repair pool into a fingerprint of peaks. Table 1 on page 50 gives " +
      "six real samples — a K562 line, PBMCs from two donors and CD34+ cells — with the total editing, the " +
      "out-of-frame share, and the five commonest indels in each. The bench here is loaded with those " +
      "six samples, unchanged.",
    predictQ:
      "Two samples: one is 38.3% edited, the other 89.0% edited. Which one knocked the gene out in more cells?",
    predictA:
      "The 38.3% one, by a wide margin of efficiency — and this is the whole point of the chapter. " +
      "In Fig. 3a (lower), 34.6 of the 38.3 percentage points are out of frame: 90% of the edits are knockouts. " +
      "In Fig. 3c (lower), only 42.3 of 89.0 are: less than half. The second guide cut far more and knocked out " +
      "proportionally far less, because its commonest indels are multiples of three.",
    theory:
      "An indel shifts the reading frame unless its size divides by three. That single rule turns a length " +
      "measurement into a knockout measurement, and it is why IDAA's single-base resolution matters: " +
      "−15 and −16 look alike on a gel and are opposite outcomes.",
    symbols: [
      ["WT", "the unedited amplicon length", "base pairs (339 or 431 in Table 1)"],
      ["indel", "change in amplicon length", "bases; negative is a deletion"],
      ["frameshift", "whether the frame breaks", "true when indel mod 3 ≠ 0"],
      ["total", "all edited molecules", "% of the sample"],
      ["out of frame", "edited and frame-shifted", "% of the sample"]
    ],
    checkQ:
      "A guide gives 70% total editing, of which the two commonest events are −3 (30%) and −6 (25%). " +
      "Should you take it to a knockout experiment?",
    checkOptions: [
      ["No — its two commonest events keep the frame",
       true,
       "Right. −3 and −6 both divide by three, so together 55 of the 70 percentage points delete whole codons " +
       "and leave a shortened but in-frame protein. High total editing with in-frame indels is exactly the trap " +
       "Table 1's Fig. 3c sample illustrates."],
      ["Yes — 70% editing is high, so most cells are knocked out",
       false,
       "No. Total editing and knockout are different quantities. Chapter 4's whole argument is that the " +
       "out-of-frame share, not the total, is what a knockout experiment needs."],
      ["It cannot be judged without sequencing the clones",
       false,
       "Not so. IDAA resolves indel size to a single base, and the frame rule follows from size alone. " +
       "That is why the chapter offers it as an alternative to sequencing-based profiling."]
    ],
    recap:
      "Cutting a lot and knocking out a lot are different achievements. The indel fingerprint tells you which " +
      "one a guide has managed, and it is a property of the guide design, repeatable across donors and cell types.",
    next:
      "Chapter 4 delivers its nuclease as a pre-formed complex rather than a plasmid, which raises a question " +
      "of proportions."
  },

  f4: {
    fig: "Fig 4",
    title: "The RNP balance",
    caption:
      "An equal-arm balance. Guide RNA on the left pan, Cas9 protein on the right, one disc to five picomoles. "
      + "The drum on the plinth sets the cell number. Read the pointer against its scale, not the beam: a level "
      + "beam still looks sloped in an isometric view.",
    ref: "Ch. 4, Sect. 3.5 step 4, p. 56",
    hint: "Change the cell number and the molar ratio",
    heading: "Problem 4 — How much guide, how much protein?",
    problem:
      "Before nucleofection the chapter has you pre-complex the guide with the protein: mix them " +
      "<q>in a 5:1 ratio (e.g., for 1 × 10⁶ cells, use 100 pmol gRNA and 20 pmol spCas9 protein)</q>, " +
      "then hold them at 37 °C for ten minutes. The ratio is in moles, not mass, and it is deliberately not 1:1.",
    predictQ:
      "Cas9 binds one guide. So why does the protocol call for five times as much guide as protein?",
    predictA:
      "Because the guide is the half that gets wasted. Free RNA is degraded, sticks to surfaces and is lost in " +
      "handling, while the expensive, scarce component is the protein. An excess of guide makes sure that " +
      "essentially every protein molecule leaves the tube loaded, rather than carrying unloaded protein into " +
      "the cell where it does nothing.",
    theory:
      "The balance is linear in both inputs. Scale the cell number and both pans scale together; change the " +
      "ratio and only the guide pan moves. The book's point is the ratio, and the quantity per million cells " +
      "is how you carry it to any scale.",
    symbols: [
      ["ratio", "guide to protein, by moles", "5 : 1 in the protocol"],
      ["Cas9", "protein per 10⁶ cells", "20 pmol"],
      ["gRNA", "guide per 10⁶ cells", "100 pmol"],
      ["cells", "cells per nucleofection", "1 × 10⁶ in the protocol"]
    ],
    checkQ:
      "You are nucleofecting 4 × 10⁵ cells and keeping the book's ratio. How much of each?",
    checkOptions: [
      ["40 pmol guide and 8 pmol protein",
       true,
       "Right. Scale both by 0.4: 20 × 0.4 = 8 pmol protein, and five times that is 40 pmol guide. The ratio " +
       "is what the protocol fixes; the absolute amounts follow the cell number."],
      ["100 pmol guide and 20 pmol protein, as written",
       false,
       "That is the quantity for 1 × 10⁶ cells. Using it for 4 × 10⁵ puts two and a half times the complex on " +
       "the cells, which costs reagent and can cost viability."],
      ["40 pmol guide and 40 pmol protein",
       false,
       "That is a 1:1 ratio. The protocol asks for 5:1, which is the one thing it states explicitly."]
    ],
    recap:
      "A ratio travels between experiments; an absolute quantity does not. Carry the 5:1 and the per-million " +
      "figure, and any cell number follows.",
    next:
      "Delivering a pre-formed complex avoids viral vectors altogether. When you do need one, Chapter 7 says " +
      "how to find out how much of it you have."
  },

  f5: {
    fig: "Fig 5",
    title: "The titration bench",
    caption:
      "Two column gauges, a walking beam and a dial that reads copies per cell; a counting drum for the cells, "
      + "a graduated syringe for the volume, and a detent wheel for the multiplicity.",
    ref: "Ch. 7, Sects. 3.4 steps 12–13, 3.5 and 3.8, pp. 99–101",
    hint: "Change the two qPCR signals, the cells, the volume and the multiplicity",
    heading: "Problem 5 — How much virus do you actually have?",
    problem:
      "Chapter 7 notes that physical titres <q>tend to overestimate the titer</q> because they count defective " +
      "particles too, so it measures integration instead. qPCR against the vector's WPRE sequence gives the " +
      "copies that integrated; qPCR against the human albumin gene normalises for how much genomic DNA went " +
      "into the reaction. Albumin sits at two copies per diploid cell, which is where the factor of two in the " +
      "formula comes from. Then the cells counted at day two and the volume of virus turn copies per cell into " +
      "a titre.",
    predictQ:
      "You halve the volume of virus added and everything else about the preparation stays the same. " +
      "What happens to the vector copy number per cell, and what happens to the titre you calculate?",
    predictA:
      "Copies per cell roughly halves, because fewer particles reached the same number of cells. The titre, " +
      "which is a property of the virus stock and not of the experiment, should come out about the same: " +
      "the halved copy number is divided by a halved volume. That invariance is the check that a titration worked.",
    theory:
      "Three formulas, each from the chapter, chained together. The last of them, multiplicity of infection, " +
      "is why you wanted the titre at all: Sect. 3.8 builds SpCas9-expressing lines at MOI 0.1–0.3, " +
      "deliberately low so that most transduced cells carry a single integration.",
    symbols: [
      ["VCN", "vector copies per cell", "= (WPRE / albumin) × 2"],
      ["titre", "integrating particles per mL", "= cells at day 2 × VCN ÷ volume in mL"],
      ["CFU/mL", "colony-forming units per mL", "= colonies ÷ volume in mL"],
      ["MOI", "particles offered per cell", "0.1–0.3 for Cas9 lines (Sect. 3.8)"]
    ],
    checkQ:
      "Why does Sect. 3.8 deliberately use a low MOI of 0.1–0.3 to make a stable Cas9 line, " +
      "rather than a high one that would transduce more cells?",
    checkOptions: [
      ["To keep most transduced cells to a single integration",
       true,
       "Right. The chapter says the low MOI <q>helps control</q> the particle load. At MOI 0.2 the Poisson " +
       "arithmetic on the bench gives about 16% of cells with exactly one integration and under 2% with more " +
       "than one, so the line you select is close to uniform."],
      ["Because high MOI preparations are too expensive to make",
       false,
       "Cost is not the reason the chapter gives. The reason is control of the number of integrations per cell."],
      ["Because lentiviral vectors cannot transduce at high MOI",
       false,
       "They can. The chapter's concern is what you get when they do: multiple integrations per cell, and a " +
       "population that is no longer uniform."]
    ],
    recap:
      "A titre is a property of the stock, not of the experiment that measured it. Once you have it, the " +
      "multiplicity you choose is a design decision about how uniform you need the resulting line to be.",
    next:
      "All of this assumes the guide works. Chapter 5 closes the loop with the cheapest way to find that out " +
      "before committing to a delivery route at all."
  },

  f6: {
    fig: "Fig 6",
    title: "The C-Check comparator",
    caption:
      "A photometer bench with a broken rail. The two halves mesh through the sequence they share; when they do, "
      + "the green lamp lights. The red lamp is the reference, and the dial divides one by the other.",
    ref: "Ch. 5, Sects. 3.5–3.6 and Figs. 1 and 3, pp. 68–75",
    hint: "Change how well the cells took the reporter, and how many repaired it",
    heading: "Problem 6 — Is the guide any good, before you spend anything?",
    problem:
      "Chapter 5 names the question every user of the technology runs into: <q>what is the activity of the " +
      "selected gRNA</q>. C-Check answers it with one transfection. The vector carries a split EGFP whose two " +
      "halves share 500 nucleotides of sequence, with the site you want to test cloned between them. A cut " +
      "there lets single-strand annealing join the halves through that shared stretch, and the cell goes green. " +
      "A separate AsRED cassette runs constitutively, so it marks every cell that took the plasmid at all.",
    predictQ:
      "Two wells, same guide. One is 12% green, the other 24% green. Did the guide work twice as well " +
      "in the second well?",
    predictA:
      "You cannot tell yet, and that is precisely why the vector has a second colour. If the first well was 24% " +
      "red and the second 48% red, both are 50% activity and the only difference was transfection. " +
      "The green count on its own confounds how well the guide cut with how well the plasmid got in.",
    theory:
      "The AsRED cassette is the denominator. Figure 3's gating is AsRED⁺ for the transfected cells and " +
      "EGFP⁺AsRED⁺ for those that repaired, so dividing one by the other removes transfection efficiency from " +
      "the answer and leaves the guide's activity. The chapter reports that this measure tracks indel frequency " +
      "in cells.",
    symbols: [
      ["AsRED⁺", "cells that took the plasmid", "% of cells — the denominator"],
      ["EGFP⁺AsRED⁺", "cells that repaired the cut by SSA", "% of cells — the numerator"],
      ["activity", "the normalised reading", "= EGFP⁺AsRED⁺ ÷ AsRED⁺ × 100%"],
      ["homology", "shared sequence that lets SSA work", "500 nt between the EGFP halves"]
    ],
    checkQ:
      "A well comes back with 0% AsRED⁺ and 0% EGFP⁺. What does the C-Check assay tell you about the guide?",
    checkOptions: [
      ["Nothing — the transfection failed, so there is no denominator",
       true,
       "Right. With no AsRED⁺ cells nothing received the reporter, so the ratio has no denominator and the " +
       "well says nothing about the guide. This is why the chapter's Note 9 asks for untransfected, " +
       "plasmid-only and plasmid-plus-Cas9 controls alongside every assay."],
      ["The guide has zero activity",
       false,
       "No. Zero green with zero red is an experiment that did not happen, not a guide that did not cut. " +
       "Zero green with healthy red would be the result you are describing."],
      ["The guide cut, but the cells failed to repair by SSA",
       false,
       "There is nothing to support that. Without AsRED⁺ cells the plasmid never arrived, so there was no " +
       "surrogate site in the cell to cut in the first place."]
    ],
    recap:
      "A surrogate reporter with its own internal control turns a vague question — is this guide any good — " +
      "into a number you can rank guides by, for the price of one transfection.",
    next:
      "Which is where Part I ends and the rest of the book begins: delivery, cell types, therapy and screening."
  }
};
