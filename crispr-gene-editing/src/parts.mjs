/* The five parts, and the chapter sections inside each one. */
import { en as T } from "./content.mjs";
import { IDAA_TABLE } from "./models.mjs";
import * as F1 from "./fig1.mjs"; import * as F2 from "./fig2.mjs"; import * as F3 from "./fig3.mjs";
import * as F4 from "./fig4.mjs"; import * as F6 from "./fig6.mjs"; import * as F7 from "./fig7.mjs";
import { slider, choice, readoutRow, q } from "./ui.mjs";

/* ---------------- Part I ---------------- */
const ch1 = {
  id: "f1", chapter: 1, t: T.f1, svg: F1.build(),
  drag: { x: "f1-site", y: "f1-mmpos", label: "the site along the rail and the mismatch position" },
  dragLabel: "the gate along the rail and the mismatch position",
  keys: [
    { mark: "lit", label: "The blades, and the lit shutter over the five seed bases" },
    { mark: "raised", label: "The gate reads the PAM; the clamp's fingers hold the protospacer" }
  ],
  controls:
    choice({ id: "f1-nuc", sym: "nuclease", label: "which enzyme is on the bench", value: "spcas9",
      options: [["spcas9", "SpCas9 — PAM NGG, 20 nt guide"], ["cpf1", "Cpf1 — PAM TTTN, 23 nt guide"]] }) +
    slider({ id: "f1-site", sym: "site", label: "which site on this strand", min: 0, max: 4, step: 1, value: 0, display: "1 of 1" }) +
    slider({ id: "f1-mmpos", sym: "mismatch", label: "a single mismatch, this far from the PAM", unit: "nt", min: 1, max: 20, step: 1, value: 18, display: "18 nt from PAM" }),
  readouts: readoutRow([
    ["PAM", "f1-pam"], ["Protospacer", "f1-proto"], ["Seed", "f1-seed", "5 bp next to the PAM"],
    ["GC content", "f1-gc"], ["Cut", "f1-cut"], ["Broken ends", "f1-ends"], ["Sites found", "f1-sites"]
  ]) + `<div class="sub"><h4>The book's design rules, checked</h4><ul class="rules" id="f1-rules"></ul>
         <p class="note" id="f1-mm"></p></div>`,
  work: `<ol class="steps">
      <li>Scan the strand for the enzyme's own PAM. <span class="live"><b id="f1-sites-2">—</b></span></li>
      <li>Lay the protospacer alongside it — 20 nt on the 5′ side for SpCas9, 23 nt on the 3′ side for Cpf1.</li>
      <li>Place the cut. SpCas9 cuts bluntly 3 nt upstream of the PAM, which is the point between nucleotides
          17 and 18 of a 20 nt guide, the position Ch. 3, Note 4 assumes. Cpf1 cuts 18–23 nt out and leaves a
          5 nt 5′ overhang.</li>
      <li>Read the seed: the 5 bp next to the PAM, where a mismatch is least tolerated (p. 6).</li>
    </ol>`,
  questions: [
    q.choice("q1a", T.f1.checkQ, T.f1.checkOptions),
    q.rank("q1b", "Put these four in the order the bench works through them, from first to last.", {
      items: [["pam", "Find a PAM the enzyme recognises"], ["proto", "Lay the protospacer against it"],
              ["cut", "Place the cut relative to the PAM"], ["ends", "Read what the broken ends look like"]],
      order: ["pam", "proto", "cut", "ends"],
      why: "The PAM comes first because it decides which sites exist at all. Everything after it — where the " +
           "protospacer sits, where the cut lands, what the ends look like — is fixed once the PAM is chosen."
    })
  ],
  qids: ["q1a", "q1b"],
  extraLive: null
};

const ch2 = {
  id: "f7", chapter: 2, t: T.f7, svg: F7.build(),
  drag: { x: "f7-sample", y: null, label: "the sample carousel" },
  dragLabel: "the sample carousel",
  guideLine: `Carrying <span data-guide-nuc></span> forward from Chapter 1: its cut is <span data-guide-cut></span>, ` +
    `so the repair events it leaves are exactly the kind this rack has to resolve.`,
  keys: [
    { mark: "lit", label: "The reference rail at the sample's true editing level" },
    { mark: "raised", label: "A bar short of the rail is a method that cannot see everything" }
  ],
  controls:
    slider({ id: "f7-sample", sym: "sample", label: "which of the book's six samples", min: 0,
      max: IDAA_TABLE.length - 1, step: 1, value: 1, display: IDAA_TABLE[1].figure }) +
    choice({ id: "f7-need", sym: "need", label: "what you actually need to know", value: "profile",
      options: [["profile", "the frequency of each indel size"], ["oneBp", "whether a 1 bp indel happened"],
                ["clones", "mono- or bi-allelic in a clone"], ["enrich", "to enrich edited cells, not just count"],
                ["sequence", "the sequence of every indel"], ["cheap", "the cheapest workable answer"]] }),
  readouts: readoutRow([["Loaded sample", "f7-sample-o"], ["True editing", "f7-truth", "the lit rail"]]) +
    `<div class="sub"><h4>What each bay reports</h4><ul class="bays" id="f7-list"></ul></div>
     <div class="sub" id="f7-fits"></div>`,
  work: `<ol class="steps">
      <li>Load one sample. Every bay now reads the same DNA.</li>
      <li>Read each bar against the lit rail. The rail is the sample's true total editing, from Table 1.</li>
      <li>Where a bar falls short, ask what the method cannot resolve. For the Drop-Off bay it is the 1 bp
          events, and Chapter 2 says those are the commonest kind.</li>
      <li>Two bays never raise a bar at all: HRM returns presence without a frequency, and a surrogate
          reporter returns activity without a profile. Neither is broken; both answer a different question.</li>
    </ol>`,
  questions: [
    q.choice("q2a", T.f7.checkQ, T.f7.checkOptions),
    q.number("q2b",
      "Load Fig. 3a (lower): 38.3% edited, of which a +1 insertion is 29.3%. To one decimal place, what does " +
      "the Drop-Off assay report?", {
        answer: 9.0, tol: 0.15, unit: "%", placeholder: "e.g. 12.5",
        why: "38.3 − 29.3 = 9.0%. The probe does not separate the 1 bp insertion from wild type, so almost " +
             "four fifths of the editing in this sample never reaches the readout."
      })
  ],
  qids: ["q2a", "q2b"]
};

const ch3 = {
  id: "f2", chapter: 3, t: T.f2, svg: F2.build(),
  drag: { x: "f2-max", y: "f2-noise", label: "the modelled indel range and the trace noise" },
  dragLabel: "the modelled indel range sideways and the trace noise up and down",
  guideLine: `The trace this press decomposes comes from a cut like yours — <span data-guide-cut></span>.`,
  keys: [
    { mark: "lit", label: "The residual needle, and the wild-type slide and bar at shift zero" },
    { mark: "raised", label: "One slide per modelled indel size; one bar per size recovered" }
  ],
  controls:
    choice({ id: "f2-preset", sym: "pool", label: "what is actually in the cells", value: "pool",
      options: [["pool", "an ordinary edited pool"], ["big", "a pool with a 20-base deletion"],
                ["clone", "a diploid clone"], ["quiet", "a barely edited pool"]] }) +
    slider({ id: "f2-max", sym: "n", label: "largest indel size modelled", unit: "bases", min: 1, max: 20, step: 1, value: 10, display: "±10 bases" }) +
    slider({ id: "f2-win", sym: "window", label: "decomposition window", unit: "bp", min: 40, max: 320, step: 10, value: 250, display: "250 bp" }) +
    slider({ id: "f2-noise", sym: "noise", label: "aberrant signal in the trace", unit: "%", min: 0, max: 50, step: 1, value: 0, display: "0%" }),
  readouts: readoutRow([
    ["R²", "f2-r2", "the chapter asks for > 0.9"], ["Wild type", "f2-wt"],
    ["Overall efficiency", "f2-eff", "100 − wild type, Note 12"], ["Largest indels found", "f2-spec"]
  ]) + `<div class="sub" id="f2-warn"></div>`,
  work: `<ol class="steps">
      <li>Build a model trace for every indel size in the range by shifting the control trace that many bases.
          A shift of zero is the wild-type model.</li>
      <li>Fit the composite trace as a non-negative combination of those models. The coefficients are the
          percentages in the spectrum.</li>
      <li>Read R² as the share of variance explained. At 0.95, Note 10 says 5% is left over as noise, very
          large indels and more complex events.</li>
      <li>Overall efficiency is everything that is not wild type (Note 12). The book's printed formula there
          has a typesetting slip and reads <q>R² × 100% wild type</q> with no operator between the last two
          terms; the quantity it defines is the total fraction of DNA carrying a mutation.</li>
    </ol>`,
  questions: [
    q.choice("q3a", T.f2.checkQ, T.f2.checkOptions),
    q.choice("q3b",
      "Switch the pool to <em>a pool with a 20-base deletion</em> and leave the range at the default ±10. " +
      "R² collapses. What is the right first move?",
      [["Widen the modelled indel range until the deletion has a model to land on", true,
        "Right, and Note 10 says exactly this: the presence of indels larger than the maximum size considered " +
        "can affect R², and the range can be changed manually to test whether the fit improves. Figure 3e shows " +
        "a real trace going from R² = 0.80 to 0.94 on that change alone."],
       ["Shrink the decomposition window to exclude the noisy region", false,
        "That is the remedy for a locally poor stretch of trace (Note 8), not for an indel outside the model " +
        "range. Here the trace is clean — the model set is simply incomplete."],
       ["Re-sequence the sample from the opposite strand", false,
        "Note 13 offers that as a way to verify results, but it will not help: the same large deletion will " +
        "still have no model on the other strand either."]])
  ],
  qids: ["q3a", "q3b"]
};

const ch4a = {
  id: "f3", chapter: 4, t: T.f3, svg: F3.build(),
  drag: { x: "f3-row", y: null, label: "the loaded sample" },
  dragLabel: "the sorter between the book's six samples",
  keys: [
    { mark: "lit", label: "Bins whose indel breaks the reading frame" },
    { mark: "raised", label: "The frame comb: a tooth on every third bin" }
  ],
  controls: choice({ id: "f3-row", sym: "sample", label: "which of the book's six samples", value: "3a-lower",
    options: IDAA_TABLE.map((r) => [r.id, r.figure + " — " + r.cells]) }),
  readouts: readoutRow([
    ["Sample", "f3-cells"], ["Wild-type amplicon", "f3-wt"], ["Total edited", "f3-total"],
    ["Out of frame", "f3-oof"], ["Share of edits out of frame", "f3-share"], ["Unedited left", "f3-left"]
  ]) + `<div class="sub"><h4>The five commonest events</h4><ul class="indels" id="f3-list"></ul></div>
        <div class="sub" id="f3-check"></div>`,
  work: `<ol class="steps">
      <li>IDAA sizes each amplicon, so an event of size <i>d</i> appears at wild type + <i>d</i> base pairs.</li>
      <li>Apply the frame rule: the frame survives only when <i>d</i> divides by three. That is why −279 is an
          in-frame deletion of 93 codons and −16 is a frameshift.</li>
      <li>Add the frameshifting events for the out-of-frame percentage, then divide by the total edited to get
          the share of edits that are knockouts.</li>
      <li>Check against the book's own columns. For Fig. 3a (lower) the five listed events are all there is,
          and the rule reproduces the book's in-frame figure exactly.</li>
    </ol>`,
  questions: [
    q.choice("q4a", T.f3.checkQ, T.f3.checkOptions),
    q.number("q4b",
      "Fig. 3c (lower) is 89.0% edited with 42.3% out of frame. What percentage of its <em>edits</em> are " +
      "knockouts? One decimal place.", {
        answer: 47.5, tol: 0.2, unit: "%", placeholder: "e.g. 60.0",
        why: "42.3 ÷ 89.0 × 100 = 47.5%. Less than half, from the most heavily edited sample in the table — " +
             "which is the whole argument of the chapter."
      })
  ],
  qids: ["q4a", "q4b"]
};

const ch4b = {
  id: "f4", chapter: 4, t: T.f4, svg: F4.build(),
  drag: { x: "f4-ratio", y: "f4-cells", label: "the molar ratio and the cell number" },
  dragLabel: "the molar ratio sideways and the cell number up and down",
  keys: [
    { mark: "lit", label: "The guide pan, and the pointer against its scale" },
    { mark: "raised", label: "One disc weight is 5 pmol" }
  ],
  controls:
    slider({ id: "f4-cells", sym: "cells", label: "cells per nucleofection", unit: "× 10⁶", min: 0.25, max: 4, step: 0.25, value: 1, display: "1.00 × 10⁶ cells" }) +
    slider({ id: "f4-ratio", sym: "ratio", label: "guide to protein, by moles", unit: ": 1", min: 1, max: 10, step: 0.5, value: 5, display: "5.0 : 1" }),
  readouts: readoutRow([
    ["Guide RNA", "f4-grna"], ["Cas9 protein", "f4-cas9"], ["Cells", "f4-cells-o"], ["Ratio", "f4-ratio-o"]
  ]) + `<div class="sub" id="f4-verdict"></div>`,
  work: `<ol class="steps">
      <li>Start from the protocol: 20 pmol Cas9 per 10⁶ cells.</li>
      <li>Scale it by the cell number you are actually using.</li>
      <li>Multiply by the ratio to get the guide. At 5:1 and 10⁶ cells this is 100 pmol guide and 20 pmol
          protein, which is what Sect. 3.5 step 4 prints.</li>
      <li>Pre-complex for 10 minutes at 37 °C before adding the cells.</li>
    </ol>`,
  questions: [
    q.number("q5a",
      "You are nucleofecting 4 × 10⁵ cells at the book's ratio. How much guide RNA, in picomoles?", {
        answer: 40, tol: 0.5, unit: "pmol", placeholder: "e.g. 25",
        why: "20 pmol Cas9 per 10⁶ cells × 0.4 = 8 pmol protein, and 5 × 8 = 40 pmol guide. The ratio is what " +
             "the protocol fixes; the absolute amounts follow the cell count."
      }),
    q.choice("q5b", T.f4.checkQ, T.f4.checkOptions)
  ],
  qids: ["q5a", "q5b"]
};

const ch5 = {
  id: "f6", chapter: 5, t: T.f6, svg: F6.build(),
  drag: { x: "f6-asred", y: "f6-egfp", label: "transfection and repair" },
  dragLabel: "how many cells took the reporter sideways, and how many repaired up and down",
  guideLine: `This is where a guide like yours gets its number before anything expensive happens.`,
  keys: [
    { mark: "lit", label: "The meshing tongues: the shared sequence that lets annealing join the halves" },
    { mark: "raised", label: "Two lamps: green is the numerator, red the denominator" }
  ],
  controls:
    slider({ id: "f6-asred", sym: "AsRED⁺", label: "cells that took the reporter", unit: "%", min: 0, max: 90, step: 1, value: 48, display: "48.0% of cells" }) +
    slider({ id: "f6-egfp", sym: "EGFP⁺", label: "cells that also went green", unit: "%", min: 0, max: 90, step: 1, value: 12, display: "12.0% of cells" }),
  readouts: readoutRow([
    ["AsRED⁺ (transfected)", "f6-asred-o"], ["EGFP⁺AsRED⁺ (repaired)", "f6-egfp-o"],
    ["Normalised activity", "f6-act", "the number to rank guides by"]
  ]) + `<div class="sub" id="f6-verdict"></div>`,
  work: `<ol class="steps">
      <li>Gate on AsRED⁺ to find the cells that received the plasmid at all (Fig. 3, p. 75).</li>
      <li>Within those, gate on EGFP⁺ to find the ones that rebuilt a working EGFP by single-strand annealing
          across the 500 nt of shared sequence.</li>
      <li>Divide: <code>activity = EGFP⁺AsRED⁺ ÷ AsRED⁺ × 100%</code>.</li>
      <li>Run the chapter's three controls alongside (Note 9): untransfected cells, C-Check alone, and
          C-Check with Cas9 but no guide.</li>
    </ol>`,
  questions: [q.choice("q6a", T.f6.checkQ, T.f6.checkOptions)],
  qids: ["q6a"]
};

/* ---------------- the five parts ---------------- */
export const PARTS = [
  {
    roman: "I", short: "Design and readout",
    title: "Designing a guide, and reading what it did",
    standfirst: "Five chapters on choosing where to cut and on measuring what happened afterwards — the two " +
      "halves of every CRISPR experiment that do not involve a cell at all.",
    chapterList: "Chapters 1–5 · gRNA design · tracking footprints · TIDE and TIDER · IDAA · C-Check",
    search: "Part I of an interactive CRISPR lesson: guide RNA design, PAM and cut geometry, choosing an " +
      "indel detection method, TIDE trace decomposition, IDAA indel fingerprints, RNP stoichiometry and the " +
      "C-Check dual-fluorescent reporter. Each chapter is driven by an isometric instrument you can drag.",
    sections: [ch1, ch2, ch3, ch4a, ch4b, ch5],
    preLive: `const F1_SEQ = ${JSON.stringify(F1.SEQ)};`,
    sources: [
      "Pallarès Masmitjà M, Knödlseder N, Güell M. <em>CRISPR-gRNA Design</em>. Ch. 1, pp. 3–10.",
      "Lin L, Luo Y. <em>Tracking CRISPR's Footprints</em>. Ch. 2, pp. 13–28.",
      "Brinkman EK, van Steensel B. <em>Rapid Quantitative Evaluation of CRISPR Genome Editing by TIDE and TIDER</em>. Ch. 3, pp. 29–44. Open access, CC BY 4.0.",
      "König S, Yang Z, Wandall HH, Mussolino C, Bennett EP. <em>Fast and Quantitative Identification of Ex Vivo Precise Genome Targeting-Induced Indel Events by IDAA</em>. Ch. 4, pp. 45–66.",
      "Lin L, Luo Y. <em>Functional Evaluation of CRISPR Activity by the Dual-Fluorescent Surrogate System: C-Check</em>. Ch. 5, pp. 67–80."
    ]
  },
  {
    roman: "II", short: "Getting it in",
    title: "Delivery: getting the machinery into a cell",
    standfirst: "Four chapters on the bottleneck the book calls out by name — nanoparticles, lentiviral " +
      "vectors, AAV and electroporation, each with its own arithmetic.",
    chapterList: "Chapters 6–9 · artificial virus · lentiviral vectors · AAV screening · electroporation",
    search: "Part II of an interactive CRISPR lesson, on delivery: artificial virus nanoparticles, lentiviral " +
      "vector titration and MOI, AAV cargo limits and gRNA screening, and electroporation of Cas9 RNP.",
    sections: [], chapterList2: "",
    sources: []
  },
  {
    roman: "III", short: "Stem cells",
    title: "Human pluripotent stem cells",
    standfirst: "Three chapters on the cells that can become anything, and on the clone screening that " +
      "dominates the work.",
    chapterList: "Chapters 10–12 · iPSC targeting · iPSC RNP · inducible knockout",
    search: "Part III of an interactive CRISPR lesson: editing human induced pluripotent stem cells with " +
      "plasmids and with ribonucleoprotein, and building an inducible conditional knockout.",
    sections: [], sources: []
  },
  {
    roman: "IV", short: "Other cells",
    title: "Other cells and other species",
    standfirst: "Five chapters that take the same tools to production cell lines, to mice, and to livestock.",
    chapterList: "Chapters 13–17 · CHO integration · gene deletion · mice · gene tagging · cattle and pig",
    search: "Part IV of an interactive CRISPR lesson: targeted integration in CHO cells, rapid gene deletion, " +
      "genome editing in mouse zygotes, gene tagging, and primary cells of cattle and pig.",
    sections: [], sources: []
  },
  {
    roman: "V", short: "Therapy and screens",
    title: "Therapy in a living animal, and screening at scale",
    standfirst: "Four chapters on editing inside a body, and on turning the whole genome into one experiment.",
    chapterList: "Chapters 18–21 · in vivo therapy · the eye · the liver · knockout libraries",
    search: "Part V of an interactive CRISPR lesson: in vivo gene therapy with AAV, knockout in mouse retina, " +
      "hydrodynamic tail vein delivery to the liver, and lentiviral CRISPR knockout library screening.",
    sections: [], sources: []
  }
];
