/* Every word the page shows, in one object, so another language can be added
   without touching the logic. Keys are stable; English is the only set here. */

export const S = {
  lang: "en",
  title: "Molecular markers from sequence",
  blurb:
    "Eight problems on finding and using DNA markers when the markers come out of a sequencing machine rather than off a gel. Each one starts as a situation from the book, asks you to predict, then hands you the controls.",
  learningOnly:
    "For learning only. This is an unofficial study aid, not laboratory guidance and not a substitute for the book.",

  /* --- section furniture --- */
  nav: {
    pool: "Pooling bench",
    platform: "Platform rack",
    sort: "Sorting tower",
    map: "Plotter and clock",
    sums: "Two sums",
    chapters: "Chapters",
    sources: "What is from the book",
  },
  chooseProblem: "Choose a problem",
  answerFirst: "Answer first. The controls open once you have.",
  predictLead: "Before you touch anything:",
  theoryLead: "What you just saw",
  workedLead: "Worked with your numbers",
  checkLead: "Check yourself",
  reset: "Back to the book's values",
  compare: "Compare with the book's values",
  comparing: "Showing the book's values",
  chainLead: "What this does down the line",
  takeaway: "Take away",
  added: "added for the lesson, not from the book",
  bookValue: "the book's value",
  next: "Next idea",

  /* --- the pooling bench, chapter 3 --- */
  pool: {
    heading: "The pooling bench",
    intro:
      "Twenty-four strips of four plants each stand in the rack. Their DNA is pooled, one target is amplified, and the whole pool goes through one sequencing run. The dial on the right reads how many times each base of the target was read.",
    take:
      "Coverage is one run's output shared out. Every plant you add, and every extra genome copy each plant carries, takes a slice of the same cake.",
    pick: "Choose a problem on the pooling bench",
    readLive: "Live readout",
  },

  /* --- the platform rack, chapters 2 and 4 --- */
  platform: {
    heading: "The platform rack",
    intro:
      "Seven drawers, one per sequencing platform. Pull one out and you see the longest read it makes, how much data it puts out in a run, and what kind of error it makes. The bar on the stands at the left is an average plant messenger RNA, 1000 bases long.",
    take:
      "There is no best machine. Long reads buy you certainty about where a read belongs; short reads buy you depth. The job decides.",
    pick: "Choose a problem at the platform rack",
  },

  /* --- the sorting tower, chapter 9 --- */
  sort: {
    heading: "The sorting tower",
    intro:
      "Candidate SNPs fall from the hopper. A screen drops the ones whose reads were too shallow, a chute throws out the differences between a plant's own genome copies, a sieve stands for checking a sample by Sanger sequencing, and what survives is laid into a fixed plex tray.",
    take:
      "In a polyploid, most of what looks like variation is the plant differing from itself. The filters are the experiment.",
    pick: "Choose a problem at the sorting tower",
  },

  /* --- the plotter and clock, chapters 5, 9 and 10 --- */
  map: {
    heading: "The plotter and the breeding clock",
    intro:
      "The pen draws a recombination bin map: one lane per chromosome, one mark per block of genome that a line inherited whole. The clock beside it turns once per breeding cycle, and the gear you engage is the method you breed with.",
    take:
      "Sequencing a whole family cheaply beats sequencing a few individuals well, once what you want is a map rather than a marker.",
    pick: "Choose a problem at the plotter",
  },

  /* --- the two sums --- */
  sums: {
    heading: "Two sums",
    intro:
      "Two short calculations that need no machine: how much a hybrid beats its parents, and how similar two barcode sequences have to be before you call them one species.",
    h1: {
      title: "How much does the hybrid beat its parents?",
      ref: "Chapter 8, p.128",
      story:
        "Two bread wheat lines are crossed and the hybrid is grown beside both parents in several places. Mid-parent heterosis compares the hybrid with the average of the two parents; high-parent heterosis compares it with the better one. Across 722 hybrids from 112 wheat lines, BarbosaNeto, Sorrells and Cisar found mid-parent heterosis for grain yield from -20% to 57%, high-parent heterosis from -22% to 47%, and an average of 11.7%.",
      p1: "Parent 1 yield",
      p2: "Parent 2 yield",
      f1: "Hybrid yield",
      dist: "Genetic distance between the parents",
      distNote:
        "Drag the distance. Nothing else moves, and that is the point: in this study genetic distance from 273 RFLP fragments did not predict heterosis at all. The authors put it down to narrow germplasm, with 88% of fragments shared across the lines (p.128).",
      unit: "t/ha",
      mph: "Mid-parent heterosis",
      hph: "High-parent heterosis",
      inRange: "Inside the book's range for this trait.",
      outRange: "Outside the range the book reports for grain yield in wheat.",
      note:
        "Yields in t/ha are added for the lesson; the book reports percentages, not plot yields. The percentages the sum produces are the book's own measure.",
    },
    h2: {
      title: "How close is the same species?",
      ref: "Chapter 7, pp.108-109",
      story:
        "Environmental sequencing finds fungi that nobody has named. They are grouped into molecular operational taxonomic units: sequences closer than a chosen identity threshold are called one unit. Most studies use 97-98%. The ITS barcode averages about 650 bases; a pyrosequencing run often reads only the ITS1 part, about 180 bases.",
      thr: "Identity threshold",
      len: "Length of the barcode read",
      sp: "Species",
      drop: "Drop every sequence seen only once",
      allowed: "Mismatches the threshold allows",
      splits: "Units this species would be split into",
      full: "Whole ITS, about 650 bases",
      its1: "ITS1 only, about 180 bases",
      keep: "Keep singletons",
      dropOn: "Singletons dropped",
      warn:
        "A false negative in quarantine is a pathogen that gets through. Picking one threshold for every fungus guarantees some of them split.",
    },
  },

  /* --- chapter finder --- */
  chapters: {
    heading: "Find a chapter",
    lead:
      "All ten chapters of the book, with the place in this lesson where each one is put to work. Chapters are covered through selected problems, not in full.",
    list: [
      ["Evolution of DNA marker technology in plants", "sources"],
      ["Whole-genome sequencing for marker discovery", "platform:1"],
      ["Amplicon sequencing for marker discovery", "pool:1"],
      ["Transcriptome sequencing for marker discovery", "platform:2"],
      ["Molecular markers in plant improvement", "map:2"],
      ["Applications of molecular markers in plant conservation", "sources"],
      ["Molecular markers for plant biosecurity", "sum2"],
      ["Molecular markers for harnessing heterosis", "sum1"],
      ["Genetic variant discovery and genome characterization", "sort:1"],
      ["Future prospects of molecular markers in plants", "map:2"],
    ],
  },

  /* --- sources and limits --- */
  sources: {
    heading: "What is from the book, and what is not",
    lead:
      "Every problem names its chapter and page. The numbers printed in bold on this page are the book's; anything else is marked.",
    fromBook: "From the book",
    fromBookList: [
      "Equation 3.1 and its symbols (chapter 3, p.43), and the 34x, 101x and 110x coverage floors cited there from Harismendy et al. (2009).",
      "The share of a run that lands on amplicon ends: 5% on Roche 454, up to 11% on ABI SOLiD, as much as 50% on the Illumina GA (chapter 3, p.45).",
      "Read lengths, outputs and error types in Table 2.1 (chapter 2, p.25) and the instrument figures on pp.26-28.",
      "Transcript read lengths and the 1000-base average messenger RNA (chapter 4, p.60); the homopolymer figures on p.59; the study totals on p.63.",
      "The oilseed rape hemi-SNP split and the eightfold depth rule (chapter 9, p.151); the sugarcane frequency and depth rules (p.152).",
      "GoldenGate plex sizes, pass rates, call-rate floors and monomorphic markers (chapter 9, p.154).",
      "The rice genotyping-by-sequencing run: 150 lines, the SNP totals, the 40 kb spacing, 2334 bins and 49 QTLs (chapter 9, pp.145-146 and p.156).",
      "DNA each method asks for, from Table 10.1 (chapter 10, p.177).",
      "Markers needed for a genome-wide association study, and the 5-7, 3 and 1 year breeding cycles (chapter 10, pp.181-182).",
      "The wheat heterosis ranges and the 11.7% average (chapter 8, p.128); the Arabidopsis crosses (p.125).",
      "Barcode lengths, the 97-98% clustering thresholds, the 0.5% and 17.3% intraspecific ITS variation, and the singleton figures (chapter 7, pp.108-109).",
    ],
    added: "Added for the lesson",
    addedList: [
      "Every slider's range and starting value where the book gives no number: pool sizes, target lengths, run outputs, quality fractions, parent yields.",
      "The 40% relief shown for a 600 bp library and for 5'-blocked primers. The book (p.47) says both improved coverage uniformity but gives no figure, so the book's own end-bias value is always shown beside it.",
      "The idea of one vial standing for a strip of four plants, so a 96-plant pool fits in a rack you can see.",
      "The dial's logarithmic scale, the shape of the coverage profile along an amplicon, and every drawing on this page. The book's figures are not reproduced.",
    ],
    diffs: "Where the lesson's arithmetic and the book's printed figure differ",
    diffsList: [
      "p.151: 21 259 hemi-SNPs out of 23 330 putative is 91.1%. The page prints 91.2%. The lesson shows 91.1% and keeps the book's counts.",
      "p.152: \"209 putative SNPs out of 213 (93%)\" - 209 of 213 is 98.1%. The lesson shows both.",
      "p.156 reports the rice run as 1 226 791 SNPs \"separated by an average of 40 Kbp\". Over 150 lines and a 389 Mb genome (p.22) that spacing works out at about 48 kb. The count on p.146 for the same run, 1 493 461, gives about 39 kb, which matches the stated 40 kb. The lesson uses p.146's count and says so.",
    ],
    notCovered: "Not covered here",
    notCoveredText:
      "Chapter 1 (the history of marker technology), chapter 6 (conservation) and most of chapter 7 are summaries rather than worked material, and much of their ground - gels, RFLP, AFLP, microsatellites, diversity measures and seed collections - is already covered by the plant genotyping lesson in this repository, which is built from a different book. This lesson sticks to what the 2013 volume adds: finding markers by sequencing, SNP genotyping platforms, genotyping by sequencing, association mapping and genomic selection.",
    buy: "Get the book",
    buyText:
      "This lesson is an unofficial study aid. It is not affiliated with or endorsed by the authors or publishers and does not replace the book. R. J. Henry (ed.), Molecular Markers in Plants, Wiley-Blackwell, 2013.",
  },

  /* --- shared control and readout labels --- */
  ui: {
    coverage: "Coverage",
    floor: "Platform floor",
    clears: "clears the floor",
    short: "short of the floor",
    plants: "Plants in the pool",
    strips: "strips of four",
    ploidy: "Ploidy",
    ploidyNames: { 2: "diploid (2n)", 4: "tetraploid (4n)", 6: "hexaploid (6n)" },
    output: "Sequence given to this pool",
    quality: "Bases kept as high quality",
    target: "Target length",
    platform: "Platform",
    maxPool: "Largest pool that still clears the floor",
    ends: "Reads landing on the amplicon's two ends",
    middle: "Coverage left for the middle",
    insert: "600 bp library instead of 200 bp",
    blocked: "5'-blocked primers",
    ifFixed: "if both fixes worked as well as the lesson assumes",
    readLen: "Longest read",
    perRun: "Output per run",
    errRate: "Error rate",
    errKind: "Main error",
    runs: "Runs this job needs",
    dataNeeded: "Data the job needs",
    fitsMRNA: "Fits inside an average messenger RNA",
    tooShort: "shorter than the transcript, so a read can land on the wrong copy of a gene",
    study: "Study",
    homopolymer: "Drop SNPs in runs of the same base",
    snpsKept: "SNPs kept",
    expValidated: "Expected to survive Sanger checking",
    putative: "Putative SNPs in the hopper",
    hemiShare: "Share that are differences between the plant's own genome copies",
    minDepth: "Reads needed at a base before it is called",
    trueSnps: "True SNPs between the two lines",
    plexSize: "Markers on the plex",
    passRate: "Markers that pass validation",
    callFloor: "Genotypes a marker must call",
    monomorphic: "Markers that turn out the same in every line",
    informative: "Markers you can actually use",
    lines: "Lines in the family",
    snpTotal: "SNPs found across the family",
    genome: "Genome size",
    perLine: "SNPs per line",
    spacing: "Average gap between a line's SNPs",
    bins: "Bins in the map",
    method: "Method",
    samples: "Samples",
    dnaTotal: "DNA the experiment needs",
    species: "Species",
    markers: "Markers a genome-wide scan needs",
    years: "Years you have",
    cycleLen: "One breeding cycle",
    cycles: "Cycles you get",
  },
};
