/* Problems, controls and the parts of each figure that move.
   K = the Anatomy kit, M = the models, C = figure geometry, S = the strings.
   Nothing in here invents a number: every book value comes from M. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const Sv = (p, o) => K.solidSvg(p, o);
  const Ln = (d, o) => K.lineSvg(d, o);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const round = (n, d = 0) => {
    const f = 10 ** d;
    return Math.round(n * f) / f;
  };
  const num = (n, d = 0) =>
    (Math.abs(n) >= 1e6 && d === 0
      ? round(n).toLocaleString("en-GB")
      : round(n, d).toLocaleString("en-GB", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const big = (n) => (n >= 1e6 ? num(n / 1e6, 1) + " million" : num(n));
  const put = (sel, html, root) => {
    const g = $(sel, root);
    if (g) g.innerHTML = html;
  };
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* a needle on a face-up dial: 0 points at -y and turns clockwise from above */
  const onDial = (P, cx, cy, r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
  const sweep = (t, span = 2.356) => -span + clamp(t, 0, 1) * 2 * span;

  /* ============================ the problems ============================ */

  const LABS = {
    /* ------------------------- 1. pooling bench ------------------------- */
    pool: {
      fig: "pool",
      book: { n: 48, p: 2, oGb: 0.06, q: 0.8, b: 4000, platform: "illumina", insert600: false, blocked: false },
      ctrls: {
        n: { kind: "range", min: 4, max: 96, step: 4, label: S.ui.plants,
             show: (v) => `${v} in ${v / 4} ${S.ui.strips}` },
        p: { kind: "pick", options: [2, 4, 6], label: S.ui.ploidy, show: (v) => S.ui.ploidyNames[v] },
        oGb: { kind: "range", min: 0.005, max: 0.6, step: 0.005, label: S.ui.output,
               show: (v) => `${num(v * 1000)} Mb` },
        q: { kind: "range", min: 0.4, max: 1, step: 0.02, label: S.ui.quality, show: (v) => `${round(v * 100)}%` },
        b: { kind: "range", min: 500, max: 10000, step: 250, label: S.ui.target, show: (v) => `${num(v)} bases` },
        platform: { kind: "pick", options: ["r454", "solid", "illumina"], label: S.ui.platform,
                    show: (v) => ({ r454: "Roche 454", solid: "ABI SOLiD", illumina: "Illumina GA" })[v] },
        insert600: { kind: "switch", label: S.ui.insert },
        blocked: { kind: "switch", label: S.ui.blocked },
      },
      problems: [
        {
          id: "1",
          title: "How many plants can share one run?",
          ref: "Chapter 3, p.43 (Equation 3.1)",
          story:
            "You have one target of 4000 bases amplified from every plant in a diploid population. The pool shares an Illumina GA run, and 60 Mb of sequence comes back to it, of which about 80% survives quality trimming. The book's rule for this platform is that a base must be read at least 110 times before a rare allele can be told apart from a sequencing error.",
          predict: {
            q: "You double the number of plants in the pool. What happens to the coverage of each base?",
            opts: [
              ["It halves.", true, "Right. Equation 3.1 puts n in the denominator, so twice the plants means half the reads each."],
              ["It stays the same, because the run output is the same.", false, "The output is the same, but it is shared out among twice as many genome copies."],
              ["It doubles, because there is more DNA.", false, "More template does not make more sequence; the run's output is fixed."],
              ["It falls by a quarter.", false, "The relationship is straight, not squared: n appears once in the denominator."],
            ],
          },
          use: ["n", "p", "oGb", "q", "b", "platform"],
          theory: {
            name: "Equation 3.1 (p.43)",
            eq: "c = (o \u00d7 q) \u2044 (p \u00d7 n \u00d7 b)",
            terms: [
              ["c", "coverage: how many times each base of the target is read"],
              ["o", "the run's output in bases"],
              ["q", "the share of those bases kept as high quality"],
              ["p", "ploidy, the genome copies in one plant"],
              ["n", "plants pooled"],
              ["b", "bases of target that have to be covered"],
            ],
            note:
              "The book calls this a theoretical estimate. It assumes clean template, accurate quantification at every pooling step and no carry-over of chloroplast or mitochondrial DNA (p.43).",
          },
        },
        {
          id: "2",
          title: "Where do the reads actually land?",
          ref: "Chapter 3, p.45 and p.47",
          story:
            "The same pool and the same 60 Mb, but now look along the amplicon rather than at an average. Fragmentation breaks the two ends of an amplicon more often than the middle, and size selection concentrates them further. Harismendy et al. found amplicon ends took 5% of reads on the Roche 454, up to 11% on the ABI SOLiD, and as much as 50% of all bases sequenced on the Illumina GA.",
          predict: {
            q: "Your dial says 140x on an Illumina GA, above the 110x floor. Is the middle of your amplicon safe?",
            opts: [
              ["No. Half the bases go to the ends, so the middle sees about 70x.", true, "That is the trap. The average clears the floor and the part you care about does not."],
              ["Yes. 140 is above 110, so every base is covered enough.", false, "The average is not the profile. The ends take their share first."],
              ["Yes, as long as the amplicon is under 1 kb.", false, "End bias was seen across a range of fragment sizes, from 380 bp to 5 kb (p.46)."],
              ["No, but only on 454.", false, "454 is the best of the three here, at 5%. The Illumina GA is the worst."],
            ],
          },
          use: ["platform", "oGb", "n", "b", "insert600", "blocked"],
          theory: {
            name: "End bias",
            eq: "coverage in the middle \u2248 c \u00d7 (1 \u2212 end share)",
            terms: [
              ["end share", "the fraction of reads that land on the amplicon's two ends"],
              ["5%, 11%, 50%", "the book's figures for 454, SOLiD and the Illumina GA (p.45)"],
            ],
            note:
              "A 600 bp library instead of 200 bp, and 5'-blocked primers, both improved uniformity (p.47). The book gives no number for either, so the relief shown here is added for the lesson and the book's own value stays on the readout.",
          },
        },
      ],
    },

    /* ------------------------ 2. the platform rack ----------------------- */
    platform: {
      fig: "platform",
      book: { platform: "illumina", targetC: 30, b: 4000, n: 48, p: 2, q: 0.8, study: "maize", homo: false },
      ctrls: {
        platform: { kind: "pick", options: Object.keys(M.PLATFORMS), label: S.ui.platform,
                    show: (v) => M.PLATFORMS[v].name },
        targetC: { kind: "range", min: 5, max: 200, step: 5, label: "Coverage you want", show: (v) => `${v}\u00d7` },
        b: { kind: "range", min: 500, max: 10000, step: 250, label: S.ui.target, show: (v) => `${num(v)} bases` },
        n: { kind: "range", min: 4, max: 96, step: 4, label: S.ui.plants, show: (v) => num(v) },
        study: { kind: "pick", options: Object.keys(M.RNA_STUDIES), label: S.ui.study,
                 show: (v) => M.RNA_STUDIES[v].label.split(",")[0] },
        homo: { kind: "switch", label: S.ui.homopolymer },
      },
      problems: [
        {
          id: "1",
          title: "Which machine finishes the job?",
          ref: "Chapter 2, Table 2.1 (p.25) and pp.26-28",
          story:
            "Same pool as before: 48 diploid plants, 4000 bases of target, and you want 30x on every base. Equation 3.1 run backwards tells you how much data that is. The drawers tell you how long each platform's reads are and how much data one run gives.",
          predict: {
            q: "A HiSeq 2000 run gives above 400 Gb; a GAIIx run gives 80 Gb. How many GAIIx runs replace one HiSeq run?",
            opts: [
              ["Five.", true, "400 divided by 80. The book gives both figures on p.27."],
              ["Two.", false, "Check p.27: 400 Gb against 80 Gb."],
              ["Eight, one per lane.", false, "The 80 Gb is the whole GAIIx run across its eight lanes."],
              ["It depends on read length.", false, "Read length changes what the data is good for, not how much of it there is."],
            ],
          },
          use: ["platform", "targetC", "b", "n"],
          theory: {
            name: "Output, read length and error are three separate things",
            eq: "o needed = (p \u00d7 n \u00d7 b \u00d7 c) \u2044 q",
            terms: [
              ["read length", "decides whether a read can be placed unambiguously, and whether it spans a haplotype"],
              ["output", "decides how deep you can go, or how many samples share a run"],
              ["error kind", "decides what the errors look like: substitutions on Illumina, indels on 454 and Ion Torrent"],
            ],
            note:
              "Table 2.1's note says the specifications are subject to continuous improvement; these are the 2013 figures.",
          },
        },
        {
          id: "2",
          title: "Markers out of the transcripts",
          ref: "Chapter 4, p.59 and p.63",
          story:
            "Instead of amplifying one gene, sequence the messenger RNA. Transcripts carry almost no repetitive DNA, so base calls are more certain, but an average plant mRNA is about 1000 bases and 454 reads reach 250 to 400 of them. In maize, 29% of transcripts carry a run of five or more identical bases, which pyrosequencing miscounts.",
          predict: {
            q: "Would dropping every SNP that sits in a homopolymer run make the marker set more reliable?",
            opts: [
              ["It would, but it costs more than it saves here.", true, "Eveland et al. confirmed 88.3% of homopolymer calls against 93.8% for the rest. Dropping 29% of the SNPs to avoid a 5.5 point difference is a poor trade."],
              ["Yes, those calls are worthless.", false, "They were confirmed 88.3% of the time, which is not far off the 93.8% for everything else."],
              ["No, homopolymers are only a problem on Illumina.", false, "They are a pyrosequencing problem: 454 and Ion Torrent."],
              ["No, because 29% is too small to matter.", false, "29% of the transcripts is a large slice of the data either way."],
            ],
          },
          use: ["study", "homo"],
          theory: {
            name: "A validation funnel",
            eq: "confirmed \u2248 SNPs kept \u00d7 the rate that study measured",
            terms: [
              ["29%", "maize transcripts carrying a run of 5 or more identical bases (p.59)"],
              ["88.3%", "454 calls in homopolymers that were confirmed (p.59)"],
              ["93.8%", "other substitutions and indels confirmed (p.59)"],
            ],
            note:
              "Chapter 4 (p.63) and chapter 9 (p.144) report the same maize experiment with different totals. Both are shown; neither is corrected.",
          },
        },
      ],
    },

    /* ------------------------ 3. the sorting tower ----------------------- */
    sort: {
      fig: "sort",
      book: { putative: 23330, hemiPct: 91.123, minDepth: 8, plex: 1536, passPct: 85, callFloor: 80, mono: 82 },
      ctrls: {
        putative: { kind: "range", min: 2000, max: 40000, step: 500, label: S.ui.putative, show: (v) => num(v) },
        hemiPct: { kind: "range", min: 0, max: 99, step: 0.1, label: S.ui.hemiShare, show: (v) => `${round(v, 1)}%` },
        minDepth: { kind: "range", min: 1, max: 20, step: 1, label: S.ui.minDepth, show: (v) => `${v}\u00d7` },
        plex: { kind: "pick", options: [384, 768, 1536], label: S.ui.plexSize, show: (v) => `${v}-plex` },
        passPct: { kind: "range", min: 50, max: 100, step: 0.2, label: S.ui.passRate, show: (v) => `${round(v, 1)}%` },
        callFloor: { kind: "range", min: 50, max: 100, step: 5, label: S.ui.callFloor, show: (v) => `${v}%` },
        mono: { kind: "range", min: 0, max: 300, step: 1, label: S.ui.monomorphic, show: (v) => num(v) },
      },
      problems: [
        {
          id: "1",
          title: "Two genomes in one plant",
          ref: "Chapter 9, p.151",
          story:
            "Oilseed rape is an allotetraploid: it carries an A genome from Brassica rapa and a C genome from Brassica oleracea, and their transcripts differ by about 3.5%. Trick et al. sequenced leaf cDNA from two doubled haploid lines, required eightfold depth in each line at every base, and threw out any difference that showed up inside one line, because that is the plant differing from itself. 23 330 putative SNPs went in across 9265 transcript assemblies.",
          predict: {
            q: "Of those 23 330, how many were real differences between the two lines?",
            opts: [
              ["About 2000.", true, "2071. The other 21 259, 91.1% of them, were differences between the plant's own two genomes."],
              ["About 12 000, roughly half.", false, "Far fewer. In a polyploid most apparent variation is within the plant."],
              ["About 21 000.", false, "That is the number thrown out, not kept."],
              ["All of them; the eightfold depth rule already removed the errors.", false, "Depth removes sequencing errors, not real differences between genome copies."],
            ],
          },
          use: ["putative", "hemiPct", "minDepth"],
          theory: {
            name: "Hemi-SNPs",
            eq: "true SNPs = putative \u2212 hemi-SNPs",
            terms: [
              ["hemi-SNP", "a fixed difference between a plant's own genome copies, which looks like a polymorphism"],
              ["8\u00d7", "the depth Trick et al. required in each genotype before calling a base (p.151)"],
              ["monomorphic within, polymorphic between", "the rule a real SNP had to pass"],
            ],
            note:
              "21 259 of 23 330 is 91.1%. The page prints 91.2%. The counts are the book's; the percentage here is the one the counts give.",
          },
        },
        {
          id: "2",
          title: "Filling a fixed plex",
          ref: "Chapter 9, p.154",
          story:
            "A GoldenGate plex is bought in a fixed size and cannot be changed afterwards. Yan et al. put 1536 maize SNPs on one and genotyped 632 accessions, 351 tropical and 281 temperate. 1311 markers, 85%, gave a call on at least 80% of the genotypes; 82 of those turned out to be the same in every line.",
          predict: {
            q: "Of the 1536 markers bought, how many were actually informative?",
            opts: [
              ["1229: the 1311 that called, less the 82 that were monomorphic.", true, "Exactly. You pay for 1536 and use 1229."],
              ["1536; they all gave data.", false, "225 never reached the 80% call floor."],
              ["1311.", false, "That is before the monomorphic ones are taken out."],
              ["82.", false, "Those are the useless ones."],
            ],
          },
          use: ["plex", "passPct", "callFloor", "mono"],
          theory: {
            name: "What a fixed plex really gives you",
            eq: "informative = size \u00d7 pass rate \u2212 monomorphic",
            terms: [
              ["pass rate", "markers that produce a genotype call at all"],
              ["call floor", "the share of samples a marker must call before it counts as passing"],
              ["monomorphic", "markers that are the same in every line, so they carry no information"],
            ],
            note:
              "In the same panel, 212 of the 632 lines captured all 1749 haplotypes found (p.154): most of the panel was repeating itself.",
          },
        },
      ],
    },

    /* --------------------- 4. the plotter and clock ---------------------- */
    map: {
      fig: "map",
      book: { lines: 150, snpTotal: M.RICE_GBS.snpsP146, genomeMb: M.RICE_MB, dnaMethod: "gbs", samples: 96,
              species: "arabidopsis", method: "traditional", years: 10 },
      ctrls: {
        lines: { kind: "range", min: 20, max: 400, step: 10, label: S.ui.lines, show: (v) => num(v) },
        snpTotal: { kind: "range", min: 1e5, max: 3e6, step: 1e4, label: S.ui.snpTotal, show: (v) => big(v) },
        genomeMb: { kind: "range", min: 100, max: 2500, step: 10, label: S.ui.genome, show: (v) => `${num(v)} Mb` },
        dnaMethod: { kind: "pick", options: Object.keys(M.DNA_NEED), label: S.ui.method,
                     show: (v) => M.DNA_NEED[v].label },
        samples: { kind: "range", min: 12, max: 384, step: 12, label: S.ui.samples, show: (v) => num(v) },
        species: { kind: "pick", options: Object.keys(M.GWAS_MARKERS), label: S.ui.species,
                   show: (v) => M.GWAS_MARKERS[v].label },
        method: { kind: "pick", options: Object.keys(M.CYCLE_YEARS), label: S.ui.method,
                  show: (v) => M.CYCLE_YEARS[v].label },
        years: { kind: "range", min: 2, max: 30, step: 1, label: S.ui.years, show: (v) => `${v} years` },
      },
      problems: [
        {
          id: "1",
          title: "One cheap run, a whole family",
          ref: "Chapter 9, pp.145-146 and p.156; Table 10.1, p.177",
          story:
            "Huang et al. sheared the DNA of 150 rice recombinant inbred lines, tagged each with a 3 bp index, and sequenced the lot together to an average of 0.02x per line - a fiftieth of one pass over a 389 Mb genome each. No line was sequenced properly. Together they gave 1 493 461 SNPs, enough to see where each line's parental blocks changed over, and the map was redrawn as 2334 bins.",
          predict: {
            q: "A line sequenced at 0.02x misses 98% of its genome. How can the map be accurate?",
            opts: [
              ["Because within a block every SNP comes from the same parent, so a few are enough to call the block.", true, "That is the whole idea. You are calling blocks, not bases."],
              ["It is not; the map is rough.", false, "It resolved recombination breakpoints better than PCR markers did, and found 49 QTLs."],
              ["Because errors cancel out across 150 lines.", false, "Population-scale correction helps, but the power here comes from haplotype blocks."],
              ["Because rice has a small genome.", false, "It helps, but the same approach worked on maize and barley (p.157)."],
            ],
          },
          use: ["lines", "snpTotal", "genomeMb", "dnaMethod", "samples"],
          theory: {
            name: "Density per line, not per family",
            eq: "gap = genome \u2044 (SNPs \u2044 lines)",
            terms: [
              ["SNPs / lines", "how many SNPs one line contributes"],
              ["gap", "the average distance between them along that line's genome"],
              ["bin", "a stretch over which every line's parentage stays the same; it becomes one marker"],
            ],
            note:
              "1 493 461 over 150 lines in a 389 Mb genome gives a gap of about 39 kb, which is the 40 kb the book states on p.146. p.156 gives 1 226 791 for the same run, which would be about 48 kb.",
          },
        },
        {
          id: "2",
          title: "How many markers, and how fast can you turn the crank?",
          ref: "Chapter 10, pp.180-182; chapter 5, pp.74-76",
          story:
            "Linkage mapping puts a major gene inside a 10 to 20 cM window using as few as 200 SSR markers. A genome-wide association scan has to carry enough markers that something is in linkage disequilibrium with every functional allele: 140 000 for Arabidopsis, more than two million for grapevine, 10 to 15 million for diverse maize. What you do with them then decides how fast the breeding cycle turns: about 5 to 7 years traditionally, about 3 with marker-assisted selection, as little as 1 with genomic selection.",
          predict: {
            q: "Why does maize need 70 times more markers than Arabidopsis?",
            opts: [
              ["Linkage disequilibrium decays faster across diverse maize, so a marker speaks for less of the genome.", true, "Marker density follows LD decay and genome size, not gene count."],
              ["Because the maize genome is 70 times bigger.", false, "Maize is about 2.3 Gb against 125 Mb; that is under 20-fold, and most of it is repeat."],
              ["Because maize has more genes.", false, "Gene counts are comparable; it is the breakdown of linkage that differs."],
              ["Because maize is a crop and Arabidopsis is not.", false, "The reason is population history, not economics."],
            ],
          },
          use: ["species", "method", "years"],
          theory: {
            name: "From linkage to genomic selection",
            eq: "cycles = years \u2044 cycle length",
            terms: [
              ["linkage mapping", "two parents, few recombinations, large windows; 200 SSRs can do it"],
              ["association mapping", "many unrelated lines, many generations of recombination, small windows, many markers"],
              ["genomic selection", "no mapping at all: markers across the genome predict a breeding value directly"],
            ],
            note:
              "In the rice association study of 517 landraces (chapter 5, p.76), more than 3.5 million SNPs explained over 36% of the variation in 14 traits. Marker-assisted backcrossing put the sub1A submergence allele into a near-isogenic Swarna in 2 years (p.74).",
          },
        },
      ],
    },
  };


  /* ------------------ the check question after each problem ------------- */
  const CHECKS = {
    "pool:1": {
      q: "Your pool of 48 diploid plants reads each base 65 times. You keep everything the same but switch to a hexaploid wheat population. What is the coverage now?",
      opts: [
        ["About 22\u00d7, a third of what it was.", true, "Ploidy triples, and p sits in the denominator, so coverage falls to a third."],
        ["Still 65\u00d7. Ploidy is not in Equation 3.1.", false, "It is: p is the first term in the denominator."],
        ["About 33\u00d7, half.", false, "Halving would be doubling the ploidy; this triples it."],
        ["About 195\u00d7. More genome copies means more template.", false, "More copies means the run's output is shared among more of them."],
      ],
    },
    "pool:2": {
      q: "You move the same pool off the Illumina GA and onto a 454 run that returns far less data. Could the middle of the amplicon end up better covered than it was?",
      opts: [
        ["Yes: 95% of a smaller run can beat 50% of a larger one.", true, "The end share is the first cut taken, and on 454 it is a tenth of what the GA takes."],
        ["No. Less data always means less coverage everywhere.", false, "Less data, but a much larger share of it reaches the middle."],
        ["No, because the 454 makes indel errors.", false, "True, and it matters for calling, but it does not change where the reads land."],
        ["Only for amplicons under 400 bases.", false, "End bias was seen from 380 bp to 5 kb (p.46)."],
      ],
    },
    "platform:1": {
      q: "You need 3000 bases of one gene read in a single piece, to tell which of two SNPs 2 kb apart sit on the same chromosome. Which drawer do you open?",
      opts: [
        ["None of them. The longest read in the table is about 1100 bases.", true, "No 2013 platform spans it. You assemble, or you phase statistically across a population."],
        ["Illumina HiSeq 2000: 400 Gb a run is plenty.", false, "Output is not read length. Its reads reach 250 bases."],
        ["454: up to 1000 bases a read.", false, "The longest in the table, and still a third of what you need."],
        ["SOLiD 5500XL: 75+35 paired.", false, "That is 110 bases, with a gap in the middle."],
      ],
    },
    "platform:2": {
      q: "A 454 run gives 400-base reads of a 1000-base transcript, and the gene has a close copy elsewhere in the genome. What is the danger?",
      opts: [
        ["A read can match both copies, so a fixed difference between them is called a SNP.", true, "That is exactly the hemi-SNP problem the sorting tower deals with next."],
        ["The reads are too short to assemble into a contig.", false, "400-base reads assemble transcripts well; overlap is not the issue."],
        ["Homopolymers will be miscounted.", false, "They will, but that is an error in the read, not a misplaced read."],
        ["Nothing. Transcripts carry no repetitive DNA.", false, "They carry little repeat, but gene families are another matter."],
      ],
    },
    "sort:1": {
      q: "The sugarcane study on p.152 filters by allele frequency and depth (4% above 25 reads, or 5% above 21) rather than by within-line consistency. Why?",
      opts: [
        ["Sugarcane cultivars are highly polyploid with uneven copy number, so an allele's frequency carries the information, not its mere presence.", true, "With eight or more copies you cannot sort an allele into a genome by looking for a clean within-line split."],
        ["Because sugarcane is a diploid and the rape rule does not apply.", false, "Sugarcane is the opposite of a diploid."],
        ["Because the 454 reads were too short to call within-line consistency.", false, "Read length is not what breaks the rule here."],
        ["Because only 307 amplicons were sequenced.", false, "The number of amplicons does not decide the filter."],
      ],
    },
    "sort:2": {
      q: "You raise the call floor from 70% to 90% of genotypes. What does that do?",
      opts: [
        ["Fewer markers pass, and the ones that do have less missing data.", true, "Every filter is this trade. Where you set it depends on whether you can tolerate gaps."],
        ["More markers pass, because the criterion is stricter.", false, "A stricter criterion lets fewer through, not more."],
        ["Nothing. The floor applies to samples, not to markers.", false, "It is a property of a marker: the share of samples it manages to call."],
        ["Fewer markers and more missing data.", false, "Half right: fewer markers, but each one is cleaner."],
      ],
    },
    "map:1": {
      q: "You have 40 ng of DNA from each of 200 herbarium specimens. Which method in Table 10.1 (p.177) can you still run?",
      opts: [
        ["MSG, which asks 10 ng a sample.", true, "It is the only one in the table under 40 ng."],
        ["GBS, which asks 100 ng a sample.", false, "You have 40."],
        ["RRLs: 200 samples pooled gives 8 \u00b5g, which is plenty.", false, "The table asks 25 \u00b5g for the pool. 8 is not enough."],
        ["RAD-seq, at 300 ng a sample.", false, "Seven times what you have."],
      ],
    },
    "map:2": {
      q: "Genomic selection shortens the cycle to about a year. What does it need that marker-assisted selection does not?",
      opts: [
        ["A training population, phenotyped and genotyped across the whole genome, so every marker's effect is estimated before selection starts.", true, "No QTL is ever named. The model predicts a breeding value from all the markers at once."],
        ["Longer sequencing reads.", false, "Read length is not what separates the two."],
        ["A QTL of large effect that has already been mapped.", false, "That is what marker-assisted selection needs, and what genomic selection does without."],
        ["Fewer markers.", false, "It needs markers across the whole genome, not fewer."],
      ],
    },
  };

  /* =========================== figure drawing =========================== */

  const DRAW = {
    pool(st, root) {
      const P = C.Q1;
      const cov = M.coverage(st).c;
      const floor = M.MIN_COVERAGE[st.platform];
      const eb = M.endBias({ platform: st.platform, c: cov, insert600: st.insert600, blocked: st.blocked });
      const share = eb.fixesApplied ? eb.shareIfFixed : eb.share;

      /* vials: one per strip of four plants */
      const lit = Math.round(st.n / 4);
      $$("[data-vial]", root).forEach((g) => g.classList.toggle("on", +g.dataset.vial < lit));

      /* ploidy: a stack of genome plates on the turret */
      const [tx, ty] = C.TURRET;
      let s = "";
      for (let i = 0; i < st.p; i++)
        s += Sv(K.cylinder(tx, ty, 8.6 - i * 0.5, 7 + i * 3.2, 2.6, P, 32, 0.3),
          { tone: i === st.p - 1 ? "hi" : "mid", crease: "none" });
      put("[data-p=ploidy]", s, root);

      /* quality meter: a bar in the window */
      const mp = { x: C.CUV[0] + 15, y: C.CUV[1] - 13.6, w: 24, d: 5.6 };
      put("[data-p=qbar]",
        Sv(K.slabOf({ x: mp.x, y: mp.y, w: Math.max(0.6, mp.w * st.q), d: mp.d, r: 0.8 }, 20, 1.6, P, 2),
          { tone: "hi", crease: "none" }), root);

      /* output bar on the strip in front of the drum */
      const os = { x: C.DRUM.x + 3, y: C.DRUM.cy + 23, w: C.DRUM.len - 6 };
      put("[data-p=obar]",
        Sv(K.slabOf({ x: os.x, y: os.y, w: Math.max(0.8, os.w * clamp(st.oGb / 0.6, 0, 1)), d: 4.4, r: 0.8 }, 0.6, 2.4, P, 2),
          { tone: "hi", crease: "none" }), root);

      /* coverage stacks along the amplicon rail, taller at the two ends */
      const n = C.STACK.length, prof = [];
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1);
        /* the shape of the end peak is added for the lesson; its area is the
           book's end share, so the middle level is c x (1 - share) */
        const peak = Math.exp(-((t / 0.12) ** 2)) + Math.exp(-(((1 - t) / 0.12) ** 2));
        prof.push(peak);
      }
      const area = prof.reduce((a, b) => a + b, 0);
      const mid = cov * (1 - share);
      const scale = 34 / Math.max(1, Math.log10(Math.max(10, cov)) * 12);
      s = "";
      C.STACK.forEach((x, i) => {
        const here = mid + (cov * share * n * prof[i]) / area;
        const h = clamp(Math.log10(Math.max(1, here)) * 11, 0.8, 40);
        s += Sv(K.slabOf({ x: x - 3, y: C.RAIL.y - 9, w: 6, d: 18, r: 1 }, 0, h, P, 3, 0.3),
          { tone: i === 0 || i === n - 1 ? "hi" : "mid", crease: "none" });
      });
      put("[data-p=stacks]", s, root);

      /* waste bin fills with the share that went to the ends */
      put("[data-p=waste]",
        Sv(K.slabOf(K.insetPlan(C.BIN, 3.4), 2.6, Math.max(0.6, 12 * share * 2), P, 3),
          { tone: "hi", crease: "none" }), root);

      /* dial: log scale from 1 to 2000 */
      const tOf = (v) => Math.log10(clamp(v, 1, 2000)) / Math.log10(2000);
      /* 26.9 is the dial's drawn scale ring and 1.6 its hub ring, so the
         needle starts and ends on something that is already there */
      const [cx, cy] = C.CDIAL, top = 19;
      const a = sweep(tOf(cov));
      const tip = onDial(P, cx, cy, 26.9, a), tail = onDial(P, cx, cy, -1.6, a);
      put("[data-p=needle]",
        Ln(K.lineOnTop(tail, tip, top + 0.3, P), { tone: "lit", className: "ndl" }), root);
      const fa = sweep(tOf(floor));
      put("[data-p=flag]",
        Ln(K.lineOnTop(onDial(P, cx, cy, 26.9, fa), onDial(P, cx, cy, 24.1, fa), top + 0.3, P),
          { tone: "red" }), root);
      $("[data-p=needle]", root)?.setAttribute("class", cov >= floor ? "good" : "under");
      return { cov, floor, share, mid, eb };
    },

    platform(st, root) {
      const P = C.Q2;
      const pf = M.PLATFORMS[st.platform];
      const i = C.DRAWERS.indexOf(st.platform);
      C.DRAWERS.forEach((name, j) => {
        const g = $(`[data-drawer="${j}"]`, root);
        if (!g) return;
        g.setAttribute("transform", j === i ? K.translateAlong(P, [C.SLIDE, 0, 0]) : "translate(0 0)");
        g.classList.toggle("open", j === i);
        if (j !== i) {
          put(`[data-p=read${j}]`, "", root);
          put(`[data-p=out${j}]`, "", root);
          put(`[data-p=err${j}]`, "", root);
        }
      });
      if (i < 0) return {};
      const z = C.DZ[i], box = { x: C.CAB.x + 10, y: C.CAB.y + 12, w: C.CAB.w - 13, d: C.CAB.d - 24 };
      /* read bar: 1000 bases spans 92 units */
      put(`[data-p=read${i}]`,
        Sv(K.slabOf({ x: box.x + 6, y: box.y + box.d - 20, w: Math.max(2, (pf.readMax / 1000) * 92), d: 7, r: 1.6 },
          z + 2, 3.4, P, 3, 0.3), { tone: "hi", crease: "lo" }), root);
      /* output drum: 400 Gb spans 9 units of height */
      const gb = pf.gbPerRun || 0;
      put(`[data-p=out${i}]`,
        Sv(K.cylinder(box.x + 20, box.y + 12, 7, z + 2, Math.max(0.8, (gb / 400) * 9), P, 28, 0.3),
          { tone: gb ? "hi" : "lo", crease: "none" }), root);
      /* error gauge: 0 to 3% over 260 degrees, anything above pins at the end */
      const gx = box.x + box.w - 17, gy = box.y + 15;
      const err = (pf.errPct[0] + pf.errPct[1]) / 2;
      const ea = -2.26 + clamp(err / 3, 0, 1) * 4.52;
      put(`[data-p=err${i}]`,
        Ln(K.lineOnTop(onDial(P, gx, gy, -1.2, ea), onDial(P, gx, gy, 8.4, ea), z + 5.6, P),
          { tone: "lit", className: "ndl" }), root);
      /* the mark on the messenger RNA bar */
      const frac = clamp(pf.readMax / M.MRNA_BP, 0, 1);
      const y0 = C.GAUGE.from + 3, y1 = C.GAUGE.to - 3;
      put("[data-p=readmark]",
        Sv(K.slabOf({ x: C.GAUGE.x - 5.5, y: y0, w: 11, d: Math.max(1.5, (y1 - y0) * frac), r: 2 },
          C.GAUGE.z + 6.6, 2, P, 4, 0.3), { tone: "hi", crease: "none" }), root);
      $("[data-st=comb]", root)?.classList.toggle("warn", pf.errKind.includes("homopolymer") || pf.errKind.includes("indel"));
      return { pf, err };
    },

    sort(st, root) {
      const P = C.Q3;
      const sp = M.hemiSplit({ putative: st.putative, hemi: (st.putative * st.hemiPct) / 100 });
      const px = M.plexYield({ size: st.plex, passPct: st.passPct, monomorphic: st.mono });

      /* hopper level */
      const lvl = clamp(st.putative / 40000, 0.04, 1);
      const pl = K.insetPlan(C.TOWER, 6 + (1 - lvl) * 12);
      put("[data-p=level]",
        Sv(K.slabOf(pl, C.HOP.z + 2, Math.max(2, C.HOP.h * lvl - 2), P, 4, 0.4), { tone: "hi", crease: "lo" }), root);

      /* screen: how many of the mesh dots are open at this depth */
      const open = clamp(1 - (st.minDepth - 1) / 24, 0.2, 1);
      const mesh = K.insetPlan(C.TOWER, 9);
      const pts = K.dotGrid(mesh.x + 5, mesh.y + 5, 11, 9, 7, C.DECK_Z + 6.7, P)
        .filter((_, i) => i / 99 < open);
      put("[data-p=mesh]", K.dotsSvg(pts, { size: 0.8, tone: "hi" }), root);

      /* the chute carries the hemi-SNPs away, three steps of it */
      const hs = clamp(st.hemiPct / 100, 0, 1);
      for (let i = 0; i < 3; i++) {
        const x0 = C.CHUTE.from + (i * (C.CHUTE.to - C.CHUTE.from)) / 3;
        const w = (C.CHUTE.to - C.CHUTE.from) / 3 + 1;
        const z = C.CHUTE.z - (i * C.CHUTE.drop) / 3;
        put(`[data-p=hemi${i}]`,
          Sv(K.slabOf({ x: x0 + 1, y: C.CHUTE.y + 2.6, w: w - 2, d: 16.8, r: 1 }, z, Math.max(0.5, 5 * hs), P, 3),
            { tone: "hi", crease: "none" }), root);
      }
      put("[data-p=rbin]",
        Sv(K.slabOf(K.insetPlan(C.REJECT, 3.4), 2.6, Math.max(0.6, 20 * hs), P, 3), { tone: "hi", crease: "none" }), root);
      put("[data-p=sieve]",
        Sv(K.slabOf({ x: C.SIEVE.cx - 12, y: C.SIEVE.cy - 2, w: 24, d: 4, r: 1.4 },
          C.SIEVE.cz + C.SIEVE.r - 2, 2, P, 3), { tone: "hi", crease: "none" }), root);

      /* wells: one lit well per 1% of the plex that is informative */
      const total = C.WELLS.cols * C.WELLS.rows;
      const fill = Math.round(total * clamp(px.informative / Math.max(1, st.plex), 0, 1));
      let w = "";
      for (let i = 0; i < fill; i++) {
        const cc = i % C.WELLS.cols, rr = Math.floor(i / C.WELLS.cols);
        if (rr >= C.WELLS.rows) break;
        w += K.ring(C.TRAY.x + 7 + cc * 6.4, C.TRAY.y + 8 + rr * 6.2, 1.5, 11.2, P, 10) + "Z";
      }
      put("[data-p=wells]", `<path class="full" d="${w}"/>`, root);

      /* the call-rate gate slides along its bar */
      const gx = C.TRAY.x + 8 + ((C.TRAY.w - 16) * (st.callFloor - 50)) / 50;
      put("[data-p=gate]",
        Sv(K.slabOf({ x: gx - 2.4, y: C.TRAY.y - 8.4, w: 4.8, d: 6.8, r: 1.2 }, 9, 4, P, 3, 0.3),
          { tone: "hi", crease: "lo" }), root);
      put("[data-p=mono]",
        Sv(K.slabOf(K.insetPlan(C.MONO, 3.2), 2.6, Math.max(0.5, 8 * clamp(st.mono / 300, 0, 1)), P, 3),
          { tone: "hi", crease: "none" }), root);
      return { sp, px };
    },

    map(st, root) {
      const P = C.Q4;
      const sp = M.snpSpacing({ snpTotal: st.snpTotal, lines: st.lines, genomeMb: st.genomeMb });
      const bins = Math.round(M.RICE_GBS.bins * (sp.perLine / (M.RICE_GBS.snpsP146 / M.RICE_GBS.rils)));
      const cy = M.cyclesIn({ years: st.years, method: st.method });
      const gw = M.GWAS_MARKERS[st.species];

      /* bins on the paper: six lanes, marks where a line changes parent */
      const lanes = 6, perLane = clamp(Math.round(bins / lanes), 1, 64);
      let d = "";
      for (let l = 0; l < lanes; l++) {
        const y = C.CHART.y + 10 + l * ((C.CHART.d - 20) / (lanes - 1));
        /* a bin mark crosses its lane band, so both ends sit on a ruled line */
        for (let i = 0; i < perLane; i++) {
          const x = C.CHART.x + 8 + ((C.CHART.w - 16) * (i + 0.5)) / perLane;
          d += K.lineOnTop([x, y], [x, y + C.LANE_W], C.CHART.z + 1.2, P);
        }
      }
      put("[data-p=bins]", Ln(d, { tone: "lit" }), root);

      /* the pen carriage sits where the last bin was drawn */
      const t = clamp((perLane - 1) / 63, 0, 1);
      const px = C.PEN.from + (C.PEN.to - C.PEN.from) * t;
      let s = Sv(K.slabOf({ x: px - 7, y: C.PEN.y - 6, w: 14, d: 12, r: 2 }, C.CHART.z + 24, 10, P, 3, 0.5), { tone: "mid" });
      s += Sv(K.cylinder(px, C.PEN.y + 7, 2.2, C.CHART.z + 4, 22, P, 16), { tone: "hi", crease: "none" });
      s += Sv(K.cylinder(px, C.PEN.y + 7, 3, C.CHART.z + 26, 3, P, 18), { tone: "mid" });
      s += K.dotsSvg([K.iso([px, C.PEN.y + 7, C.CHART.z + 4], P)], { size: 0.7, tone: "hi" });
      put("[data-p=carriage]", s, root);

      /* cartridges: height follows the log of the markers needed */
      const mk = gw.upTo ? (gw.markers + gw.upTo) / 2 : gw.markers;
      const hh = clamp((Math.log10(mk) - 4) / 3, 0.08, 1) * 26;
      s = "";
      for (let i = 0; i < C.SOCKETS; i++) {
        const x = C.MAG.x + 9 + i * ((C.MAG.w - 18) / (C.SOCKETS - 1));
        s += Sv(K.cylinder(x, C.MAG.y + C.MAG.d / 2, 3, 5, hh * (0.82 + 0.18 * Math.sin(i)), P, 16),
          { tone: i === C.SOCKETS - 1 ? "hi" : "mid", crease: "none" });
      }
      put("[data-p=carts]", s, root);

      /* the gear in use, and the hand that turns once per cycle */
      const gi = { traditional: 0, mas: 1, gws: 2 }[st.method];
      $$("[data-gear]", root).forEach((g) => g.classList.toggle("on", +g.dataset.gear === gi));
      const [cx2, cy2] = C.CLOCK, top = 17;
      const turns = cy.most;
      const a = sweep(clamp(turns % 1, 0, 1), Math.PI);
      const tip = onDial(P, cx2, cy2, 25.9, a), tail = onDial(P, cx2, cy2, -1.6, a);
      put("[data-p=hand]", Ln(K.lineOnTop(tail, tip, top + 0.3, P), { tone: "lit", className: "ndl" }), root);
      let yr = "";
      const full = Math.min(20, Math.floor(turns));
      for (let i = 0; i < full; i++) {
        const b = sweep(i / 20, Math.PI);
        yr += K.lineOnTop(onDial(P, cx2, cy2, 25.9, b), onDial(P, cx2, cy2, 29.4, b), top + 0.3, P);
      }
      put("[data-p=years]", Ln(yr, { tone: "hi" }), root);
      return { sp, bins, cy, gw, mk };
    },
  };

  /* ============================ worked lines ============================ */

  const WORK = {
    "pool:1": (st, r) =>
      `c = (${num(st.oGb * 1000)} Mb \u00d7 ${round(st.q * 100)}%) \u2044 (${st.p} \u00d7 ${st.n} \u00d7 ${num(st.b)} bases)` +
      ` = ${num(st.oGb * st.q * 1000)} \u00d7 10\u2076 \u2044 ${num(st.p * st.n * st.b)}` +
      ` = <b>${num(r.cov, 1)}\u00d7</b>. The floor for this platform is ${r.floor}\u00d7, so the run ` +
      (r.cov >= r.floor ? "clears it" : "falls short") +
      `. Holding everything else, the largest pool that still clears the floor is ` +
      `<b>${num(Math.floor(M.poolLimit({ oGb: st.oGb, q: st.q, p: st.p, b: st.b, floor: r.floor })))} plants</b>.`,
    "pool:2": (st, r) => {
      const e = r.eb;
      let t = `The book's figure for this platform is <b>${round(e.share * 100)}%</b> of reads on the ends (p.45). ` +
        `At ${num(r.cov, 1)}\u00d7 average that leaves <b>${num(e.internalBook, 1)}\u00d7</b> for the middle` +
        (e.internalBook >= r.floor ? ", still above the " : ", below the ") + `${r.floor}\u00d7 floor.`;
      if (e.fixesApplied)
        t += ` With the fixes on, the lesson's added estimate is ${round(e.shareIfFixed * 100, 1)}% on the ends and ` +
          `${num(e.internalIfFixed, 1)}\u00d7 in the middle. The book says only that both "improved" uniformity (p.47).`;
      return t;
    },
    "platform:1": (st, r) => {
      const rn = M.runsNeeded({ p: st.p, n: st.n, b: st.b, targetC: st.targetC, q: st.q, platform: st.platform });
      const pf = r.pf;
      let t = `To read ${num(st.b)} bases at ${st.targetC}\u00d7 in ${st.n} diploid plants you need ` +
        `(${st.p} \u00d7 ${st.n} \u00d7 ${num(st.b)} \u00d7 ${st.targetC}) \u2044 ${round(st.q * 100)}% = <b>${num(rn.needGb, 3)} Gb</b> of kept sequence. `;
      t += rn.runs != null
        ? `${pf.name} gives ${num(pf.gbPerRun)} Gb a run, so that is <b>${num(rn.runs, 3)} of a run</b>.`
        : `The book gives no output per run for ${pf.name} (${pf.page}), only that it is ${pf.runLabel}.`;
      t += ` Its longest read is ${pf.readLabel}, ` +
        (pf.readMax >= M.MRNA_BP
          ? `long enough to span an average transcript.`
          : `about ${round((pf.readMax / M.MRNA_BP) * 100)}% of an average 1000-base transcript, so a read can sit inside a region two gene copies share.`);
      return t;
    },
    "platform:2": (st) => {
      const sd = M.RNA_STUDIES[st.study];
      const base = sd.afterFilter;
      const h = M.homopolymerLoss({ snps: base, filterOn: st.homo });
      let t = `${sd.label} (p.63): ${sd.reads}, giving ` +
        (sd.putativeAtLeast ? "more than " : "") + `${num(sd.putative)} putative SNPs` +
        (sd.afterFilter !== sd.putative ? `, cut to <b>${num(sd.afterFilter)}</b> after stringent processing` : "") + ". ";
      if (sd.subset)
        t += `Sanger checking of ${sd.subset} of them confirmed ${sd.validatedPct}%. `;
      t += st.homo
        ? `Dropping everything in a homopolymer run removes <b>${num(h.dropped)}</b> of the ${num(base)} SNPs (29% of transcripts carry such a run, p.59) and leaves ${num(h.kept)}, of which about ${num(h.confirmed)} would be confirmed at 93.8%.`
        : `Keeping them, about <b>${num(h.confirmed)}</b> of ${num(base)} would be confirmed: ${num(h.other)} at 93.8% and ${num(h.homo)} at 88.3% (p.59).`;
      return t;
    },
    "sort:1": (st, r) => {
      const s = r.sp;
      return `${num(st.putative)} putative \u2212 ${num(Math.round((st.putative * st.hemiPct) / 100))} hemi-SNPs ` +
        `= <b>${num(s.trueSnp)} true SNPs</b> (${round(s.truePct, 1)}% of what went in). ` +
        `At the book's values that is 23 330 \u2212 21 259 = <b>2071</b>, with ${round((21259 / 23330) * 100, 1)}% thrown out; ` +
        `p.151 prints 91.2%. A base needed ${st.minDepth} reads in each line before it was called ` +
        `(the book used ${M.RAPE.minDepth}), which removes sequencing errors but not the plant's own genome differences.`;
    },
    "sort:2": (st, r) => {
      const p = r.px;
      return `${num(st.plex)} markers \u00d7 ${round(st.passPct, 1)}% calling at least ${st.callFloor}% of the genotypes ` +
        `= ${num(p.passed, 0)} that pass, less ${num(st.mono)} that are the same in every line ` +
        `= <b>${num(p.informative, 0)} usable markers</b>, ${round((p.informative / st.plex) * 100, 1)}% of what you bought. ` +
        `At the book's values (p.154): 1536 \u00d7 85% = 1311, less 82 monomorphic = <b>1229</b>.`;
    },
    "map:1": (st, r) => {
      const s = r.sp, dna = M.dnaNeeded({ method: st.dnaMethod, samples: st.samples });
      return `${big(st.snpTotal)} SNPs \u2044 ${num(st.lines)} lines = <b>${num(s.perLine)} per line</b>; ` +
        `${num(st.genomeMb)} Mb \u2044 ${num(s.perLine)} = <b>one every ${num(s.spacingKb, 1)} kb</b>. ` +
        `The book's rice run (p.146) gives ${num(M.snpSpacing({ snpTotal: M.RICE_GBS.snpsP146, lines: 150, genomeMb: M.RICE_MB }).spacingKb, 1)} kb against the 40 kb it states; ` +
        `the count on p.156 would give ${num(M.snpSpacing({ snpTotal: M.RICE_GBS.snpsP156, lines: 150, genomeMb: M.RICE_MB }).spacingKb, 1)} kb. ` +
        `At that density the map holds about <b>${num(r.bins)} bins</b> (the book's run gave ${num(M.RICE_GBS.bins)} and found ${M.RICE_GBS.qtls} QTLs). ` +
        `${M.DNA_NEED[st.dnaMethod].label} asks ${num(dna.perSample)} ng ${dna.pooled ? "for the whole pool" : "a sample"}, ` +
        `so ${num(st.samples)} samples need <b>${num(dna.ug, 1)} \u00b5g</b> (Table 10.1, p.177).`;
    },
    "map:2": (st, r) => {
      const g = r.gw, c = r.cy;
      const mk = g.upTo ? `${big(g.markers)} to ${big(g.upTo)}` : (g.atLeast ? `more than ${big(g.markers)}` : big(g.markers));
      return `${g.label} needs <b>${mk} markers</b> for a genome-wide scan (p.181, ${g.note}), against ` +
        `${M.LINKAGE.ssr} SSRs for linkage mapping into a ${M.LINKAGE.windowCm[0]}-${M.LINKAGE.windowCm[1]} cM window. ` +
        `${M.CYCLE_YEARS[st.method].label} takes ${c.lo === c.hi ? `${c.lo} year${c.lo > 1 ? "s" : ""}` : `${c.lo} to ${c.hi} years`} a cycle, ` +
        `so ${st.years} years gives you <b>${c.lo === c.hi ? num(c.most, 1) : `${num(c.least, 1)} to ${num(c.most, 1)}`} cycles</b> (p.182).`;
    },
  };

  /* --------------------------- the live readout ------------------------- */
  const READ = {
    pool: (st, r) =>
      [[S.ui.coverage, `${num(r.cov, 1)}\u00d7`], [S.ui.floor, `${r.floor}\u00d7`],
       [S.ui.ends, `${round(r.share * 100, 1)}%`], [S.ui.middle, `${num(r.mid, 1)}\u00d7`]],
    platform: (st, r) => r.pf
      ? [[S.ui.readLen, r.pf.readLabel], [S.ui.perRun, r.pf.gbPerRun ? `${num(r.pf.gbPerRun)} Gb` : "not given"],
         [S.ui.errRate, r.pf.errPct[0] === r.pf.errPct[1] ? `${r.pf.errPct[0]}%` : `${r.pf.errPct[0]}-${r.pf.errPct[1]}%`],
         [S.ui.errKind, r.pf.errKind]]
      : [],
    sort: (st, r) =>
      [[S.ui.trueSnps, num(r.sp.trueSnp)], [S.ui.hemiShare, `${round(r.sp.hemiPct, 1)}%`],
       [S.ui.informative, num(r.px.informative, 0)], [S.ui.plexSize, num(st.plex)]],
    map: (st, r) =>
      [[S.ui.perLine, num(r.sp.perLine)], [S.ui.spacing, `${num(r.sp.spacingKb, 1)} kb`],
       [S.ui.bins, num(r.bins)], [S.ui.cycles, num(r.cy.most, 1)]],
  };

  /* ============================== the shell ============================= */

  const state = {};

  function build(key) {
    const lab = LABS[key];
    const root = document.getElementById(key);
    if (!root) return;
    state[key] = { ...lab.book, problem: 0, done: {}, compare: false };

    const tabs = $(`#${key}-tabs`, root);
    lab.problems.forEach((p, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = p.id;
      b.setAttribute("aria-pressed", String(i === 0));
      b.setAttribute("aria-label", `${S.chooseProblem}: ${p.title}`);
      b.onclick = () => { state[key].problem = i; showProblem(key); };
      tabs.appendChild(b);
    });
    $(`#${key}-reset`, root).onclick = () => {
      Object.assign(state[key], lab.book);
      showProblem(key);
    };
    const cmp = $(`#${key}-cmp`, root);
    if (cmp) cmp.onclick = () => {
      state[key].compare = !state[key].compare;
      cmp.setAttribute("aria-pressed", String(state[key].compare));
      cmp.textContent = state[key].compare ? S.comparing : S.compare;
      render(key);
    };
    showProblem(key);
  }

  function showProblem(key) {
    const lab = LABS[key], root = document.getElementById(key);
    const st = state[key], p = lab.problems[st.problem];
    const was = st.done[p.id];
    $$(`#${key}-tabs button`, root).forEach((b, i) => b.setAttribute("aria-pressed", String(i === st.problem)));
    $(`#${key}-pt`, root).textContent = `${p.id}. ${p.title}`;
    $(`#${key}-pq`, root).textContent = p.story;
    $(`#${key}-ref`, root).textContent = p.ref;

    /* predict */
    const pa = $(`#${key}-pa`, root);
    pa.innerHTML = "";
    $(`#${key}-plead`, root).textContent = `${S.predictLead} ${p.predict.q}`;
    p.predict.opts.forEach(([text, ok, why]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.onclick = () => {
        $$("button", pa).forEach((x) => { x.classList.remove("ok", "no"); x.disabled = true; });
        b.classList.add(ok ? "ok" : "no");
        $(`#${key}-fb`, root).textContent = why;
        st.done[p.id] = { text, ok, why };
        openControls(key);
      };
      pa.appendChild(b);
    });
    /* an answer already given stays given, so coming back does not ask again */
    if (was) {
      $$("button", pa).forEach((x) => {
        x.disabled = true;
        if (x.textContent === was.text) x.classList.add(was.ok ? "ok" : "no");
      });
    }
    $(`#${key}-fb`, root).textContent = was ? was.why : "";

    /* theory */
    const th = $(`#${key}-th`, root);
    th.innerHTML =
      `<h3>${S.theoryLead}: ${p.theory.name}</h3><p class="eq">${p.theory.eq}</p>` +
      `<dl class="terms">${p.theory.terms.map(([s, t]) => `<dt>${s}</dt><dd>${t}</dd>`).join("")}</dl>` +
      `<p class="src">${p.theory.note}</p>`;

    /* controls */
    const ctl = $(`#${key}-ctl`, root);
    ctl.innerHTML = "";
    p.use.forEach((name) => ctl.appendChild(control(key, name)));

    /* check */
    const ck = CHECKS[`${key}:${p.id}`], cq = $(`#${key}-cq`, root), ca = $(`#${key}-ca`, root);
    $(`#${key}-cfb`, root).textContent = "";
    cq.textContent = ck ? ck.q : "";
    ca.innerHTML = "";
    if (ck) ck.opts.forEach(([text, ok, why]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.onclick = () => {
        $$("button", ca).forEach((x) => { x.classList.remove("ok", "no"); x.disabled = true; });
        b.classList.add(ok ? "ok" : "no");
        $(`#${key}-cfb`, root).textContent = why;
      };
      ca.appendChild(b);
    });

    openControls(key);
    render(key);
  }

  function openControls(key) {
    const root = document.getElementById(key), st = state[key];
    const open = Boolean(st.done[LABS[key].problems[st.problem].id]);
    $(`#${key}-ctl`, root).hidden = !open;
    $(`#${key}-later`, root).hidden = open;
    $(`#${key}-work`, root).hidden = !open;
    $(`#${key}-knobs`, root).hidden = !open;
    $(`#${key}-ck`, root).hidden = !open;
  }

  function control(key, name) {
    const lab = LABS[key], c = lab.ctrls[name], st = state[key];
    const wrap = document.createElement("div");
    wrap.className = "c";
    const id = `${key}-${name}`;
    if (c.kind === "range") {
      wrap.innerHTML =
        `<div class="row"><label for="${id}">${c.label}</label><output id="${id}-o"></output></div>` +
        `<input type="range" id="${id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${st[name]}">`;
      const inp = $("input", wrap), out = $("output", wrap);
      const sync = () => { out.textContent = c.show(+inp.value); };
      inp.oninput = () => { st[name] = +inp.value; sync(); render(key); };
      sync();
    } else if (c.kind === "pick") {
      wrap.innerHTML = `<div class="lab">${c.label}</div><div class="btns picks"></div>`;
      const row = $(".picks", wrap);
      c.options.forEach((v) => {
        const b = document.createElement("button");
        b.type = "button";
        b.textContent = c.show(v);
        b.setAttribute("aria-pressed", String(st[name] === v));
        b.onclick = () => {
          st[name] = v;
          $$("button", row).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          render(key);
        };
        row.appendChild(b);
      });
    } else {
      wrap.innerHTML =
        `<div class="row"><label for="${id}">${c.label}</label>` +
        `<input type="checkbox" id="${id}" ${st[name] ? "checked" : ""}></div>`;
      $("input", wrap).onchange = (e) => { st[name] = e.target.checked; render(key); };
    }
    return wrap;
  }

  function render(key) {
    const lab = LABS[key], root = document.getElementById(key), st = state[key];
    const use = st.compare ? { ...st, ...lab.book } : st;
    const stage = $(`#${key}-rig`, root);
    const r = DRAW[lab.fig](use, stage) || {};
    const rows = READ[lab.fig](use, r) || [];
    $(`#${key}-read`, root).innerHTML =
      rows.map(([k, v]) => `<span><b>${v}</b> <i>${k}</i></span>`).join("");
    const p = lab.problems[st.problem];
    const w = WORK[`${key}:${p.id}`];
    if (w) $(`#${key}-wk`, root).innerHTML = w(use, r);
  }

  /* ----------------------------- the two sums --------------------------- */

  function sums() {
    /* heterosis */
    const h = { p1: 4.2, p2: 4.6, f1: 5.1, dist: 0.42 };
    const hr = document.getElementById("sum1");
    if (hr) {
      const fields = [["p1", 1, 9, 0.1], ["p2", 1, 9, 0.1], ["f1", 1, 9, 0.1], ["dist", 0, 1, 0.01]];
      const box = $("#sum1-ctl", hr);
      fields.forEach(([n, mn, mx, stp]) => {
        const d = document.createElement("div");
        d.className = "c";
        const lab = n === "dist" ? S.sums.h1.dist : S.sums.h1[n];
        d.innerHTML =
          `<div class="row"><label for="h-${n}">${lab}</label><output id="h-${n}-o"></output></div>` +
          `<input type="range" id="h-${n}" min="${mn}" max="${mx}" step="${stp}" value="${h[n]}">`;
        const inp = $("input", d), out = $("output", d);
        const sync = () => { out.textContent = n === "dist" ? round(+inp.value, 2) : `${round(+inp.value, 1)} ${S.sums.h1.unit}`; };
        inp.oninput = () => { h[n] = +inp.value; sync(); drawH(); };
        sync();
        box.appendChild(d);
      });
      const drawH = () => {
        const v = M.heterosis(h);
        const W = M.WHEAT_H;
        const inR = v.mph >= W.mphRange[0] && v.mph <= W.mphRange[1];
        $("#sum1-wk", hr).innerHTML =
          `mid-parent = (${round(h.p1 + h.p2, 1)} \u2044 2) = ${round(v.mid, 2)} ${S.sums.h1.unit}; ` +
          `<b>${S.sums.h1.mph} = (${round(h.f1, 1)} \u2212 ${round(v.mid, 2)}) \u2044 ${round(v.mid, 2)} = ${round(v.mph, 1)}%</b>. ` +
          `Better parent = ${round(v.high, 1)}; <b>${S.sums.h1.hph} = ${round(v.hph, 1)}%</b>. ` +
          (inR ? S.sums.h1.inRange : S.sums.h1.outRange) +
          ` The book reports ${W.mphRange[0]}% to ${W.mphRange[1]}% mid-parent and ${W.hphRange[0]}% to ${W.hphRange[1]}% high-parent, averaging ${W.averagePct}% (p.128).`;
        /* a bar chart of the two parents and the hybrid against the book's band */
        const sc = (y) => 160 - (y / 9) * 140;
        const names = ["P1", "mid", "P2", "F1"];
        const bars = [[h.p1, "p"], [v.mid, "m"], [h.p2, "p"], [h.f1, "f"]].map(([y, cls], i) =>
          `<rect class="b ${cls}" x="${36 + i * 56}" y="${sc(y)}" width="38" height="${160 - sc(y)}"/>` +
          `<text x="${55 + i * 56}" y="${sc(y) - 6}" text-anchor="middle">${round(y, 1)}</text>` +
          `<text class="m" x="${55 + i * 56}" y="176" text-anchor="middle">${names[i]}</text>`).join("");
        /* the band is the book's mid-parent range, -20% to 57% of the mid-parent value */
        const band = `<rect class="band" x="30" y="${sc(v.mid * 1.57)}" width="236" height="${sc(v.mid * 0.8) - sc(v.mid * 1.57)}"/>`;
        $("#sum1-plot", hr).innerHTML =
          `<svg viewBox="0 0 280 192" role="img" aria-label="Parent 1, the mid-parent value, parent 2 and the hybrid as bars, against the band the book reports for wheat grain yield">` +
          band +
          `<line class="ax" x1="30" y1="160" x2="266" y2="160"/>` + bars + `</svg>` +
          `<p class="src">Bars are yield in ${S.sums.h1.unit}. The shaded band is the range the book reports for mid-parent heterosis in wheat, −20% to +57% of the mid-parent value.</p>`;
      };
      drawH();
    }

    /* MOTU threshold */
    const m = { thr: 97, len: 650, sp: "ustilago", drop: false };
    const mr = document.getElementById("sum2");
    if (mr) {
      const box = $("#sum2-ctl", mr);
      const d1 = document.createElement("div");
      d1.className = "c";
      d1.innerHTML =
        `<div class="row"><label for="m-thr">${S.sums.h2.thr}</label><output id="m-thr-o"></output></div>` +
        `<input type="range" id="m-thr" min="90" max="100" step="0.5" value="97">`;
      $("input", d1).oninput = (e) => { m.thr = +e.target.value; drawM(); };
      box.appendChild(d1);
      const d2 = document.createElement("div");
      d2.className = "c";
      d2.innerHTML = `<div class="lab">${S.sums.h2.len}</div><div class="btns picks"></div>`;
      [[650, S.sums.h2.full], [180, S.sums.h2.its1]].forEach(([v, t]) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = t;
        b.setAttribute("aria-pressed", String(m.len === v));
        b.onclick = () => { m.len = v; $$("button", d2).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); drawM(); };
        $(".picks", d2).appendChild(b);
      });
      box.appendChild(d2);
      const d3 = document.createElement("div");
      d3.className = "c";
      d3.innerHTML = `<div class="lab">${S.sums.h2.sp}</div><div class="btns picks"></div>`;
      Object.entries(M.FUNGI).forEach(([k2, f]) => {
        const b = document.createElement("button");
        b.type = "button"; b.textContent = `${f.label} (${f.varPct}%)`;
        b.setAttribute("aria-pressed", String(m.sp === k2));
        b.onclick = () => { m.sp = k2; $$("button", d3).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); drawM(); };
        $(".picks", d3).appendChild(b);
      });
      box.appendChild(d3);
      const d4 = document.createElement("div");
      d4.className = "c";
      d4.innerHTML = `<div class="row"><label for="m-drop">${S.sums.h2.drop}</label><input type="checkbox" id="m-drop"></div>`;
      $("input", d4).onchange = (e) => { m.drop = e.target.checked; drawM(); };
      box.appendChild(d4);

      const drawM = () => {
        $("#m-thr-o", mr).textContent = `${m.thr}%`;
        const f = M.FUNGI[m.sp];
        const g = M.motuGate({ thresholdPct: m.thr, lenBp: m.len, varPct: f.varPct });
        const s = M.singletons({ motus: 1000, drop: m.drop });
        $("#sum2-wk", mr).innerHTML =
          `At ${m.thr}% over ${m.len} bases the cluster allows ${round(g.allowedPct, 1)}% of bases to differ, ` +
          `which is <b>${round(g.allowedBases, 1)} bases</b>. ${f.label} varies within the species by ${f.varPct}%, ` +
          `that is ${round(g.varBases, 1)} bases of ${m.len}, so it is ` +
          (g.atLimit
            ? `<b>split into as many units as it has distinct sequences</b>. At a 100% threshold no mismatch is allowed at all, so the arithmetic has no answer: this is where the model stops.`
            : g.oneMotu
              ? `<b>held in one unit</b>.`
              : `<b>split into about ${round(g.splits, 1)} units</b>, every one of them looking like a different fungus.`) +
          ` Out of 1000 units, ${num(s.single)} would be singletons and about ${num(s.artefact)} of those sequencing artefacts (p.108). ` +
          (m.drop
            ? `Dropping them removes all ${num(s.artefact)} artefacts and <b>${num(s.realLost)} real units</b> with them.`
            : `Keeping them leaves <b>${num(s.artefact)} units that are not real fungi</b> in the result.`) +
          ` ${S.sums.h2.warn}`;
        /* a strip of the barcode with the allowed mismatches marked */
        /* 60 blocks stand for the whole read. A value under one block still
           gets a block, or the thing being compared would be invisible. */
        const n = 60, blocks = (pct) => (pct > 0 ? Math.max(1, Math.round((pct / 100) * n)) : 0);
        const allowed = blocks(g.allowedPct), varied = blocks(f.varPct);
        const lo = Math.min(allowed, varied), hi = Math.max(allowed, varied);
        const inner = varied <= allowed ? "v" : "a";
        let ticks = "";
        for (let i = 0; i < n; i++) {
          const cls = i < lo ? inner : i < hi ? (inner === "v" ? "a" : "v") : "s";
          ticks += `<rect class="t ${cls}" x="${10 + i * 4.6}" y="30" width="3.4" height="28"/>`;
        }
        $("#sum2-plot", mr).innerHTML =
          `<svg viewBox="0 0 296 44" role="img" aria-label="A barcode read as ${n} blocks: ${round(g.varBases, 1)} of ${m.len} bases differ within ${f.label}, and the ${m.thr}% threshold allows ${round(g.allowedBases, 1)} to differ">` +
          ticks.replace(/y="30"/g, 'y="6"') +
          `<line class="ax" x1="10" y1="38" x2="286" y2="38"/></svg>` +
          `<p class="src">Each block is ${round(m.len / n)} bases of the barcode. Dark: the ${round(g.varBases, 1)} bases that differ within ${f.label}. Mid: the ${round(g.allowedBases, 1)} the ${m.thr}% threshold allows to differ, over ${m.len} bases.</p>`;
      };
      drawM();
    }
  }

  /* ------------------------------ chapters ------------------------------ */
  function chapters() {
    const ol = document.getElementById("chapter-list");
    if (!ol) return;
    ol.innerHTML = S.chapters.list.map(([t, go], i) => {
      const [sec, n] = go.split(":");
      return `<li><a href="#${sec}" data-go="${go}"><b>${i + 1}</b><span>${t}</span></a></li>`;
    }).join("");
    ol.onclick = (e) => {
      const a = e.target.closest("a[data-go]");
      if (!a) return;
      const [sec, n] = a.dataset.go.split(":");
      if (n && LABS[sec]) {
        state[sec].problem = +n - 1;
        showProblem(sec);
      }
    };
  }

  /* ------------------------------- start -------------------------------- */
  Object.keys(LABS).forEach(build);
  sums();
  chapters();
  document.documentElement.classList.add("ready");
})();
