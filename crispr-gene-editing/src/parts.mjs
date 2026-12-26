/* The five parts, and the chapter sections inside each one. */
import { en as T } from "./content.mjs";
import { en2 as T2 } from "./content2.mjs";
import { en3 as T3 } from "./content3.mjs";
import { en4 as T4 } from "./content4.mjs";
import { en5 as T5 } from "./content5.mjs";
import { IDAA_TABLE } from "./models.mjs";
import * as F1 from "./fig1.mjs"; import * as F2 from "./fig2.mjs"; import * as F3 from "./fig3.mjs";
import * as F4 from "./fig4.mjs"; import * as F5 from "./fig5.mjs"; import * as F6 from "./fig6.mjs"; import * as F7 from "./fig7.mjs";
import * as F8 from "./fig8.mjs"; import * as F9 from "./fig9.mjs"; import * as F10 from "./fig10.mjs";
import * as F11 from "./fig11.mjs"; import * as F12 from "./fig12.mjs"; import * as F13 from "./fig13.mjs";
import * as F14 from "./fig14.mjs"; import * as F15 from "./fig15.mjs"; import * as F16 from "./fig16.mjs";
import * as F17 from "./fig17.mjs"; import * as F18 from "./fig18.mjs";
import * as F19 from "./fig19.mjs"; import * as F20 from "./fig20.mjs";
import * as F21 from "./fig21.mjs"; import * as F22 from "./fig22.mjs";
import { RRPHC_STAGES, T7E1_EXAMPLES, IPSC_WORKFLOW, DONOR_BRICKS, TAG,
         IN_VIVO_STUDIES, LIBRARY } from "./models.mjs";
import { slider, choice, readoutRow, q, timeline } from "./ui.mjs";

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


/* ---------------- Part II ---------------- */
const ch6 = {
  id: "f8", chapter: 6, t: T2.f8, svg: F8.build(),
  drag: { x: "f8-plasmid", y: null, label: "the amount of plasmid" },
  dragLabel: "the amount of plasmid",
  timeline: timeline("f8-tl", RRPHC_STAGES),
  guideLine: `Whatever is cut, something has to carry the machinery in. A plasmid carrying ` +
    `<span data-guide-nuc></span> and its guide is over 10 kb, which is the problem this chapter answers.`,
  keys: [
    { mark: "lit", label: "The caliper jaws and the particle between them" },
    { mark: "raised", label: "Three vessels: plasmid, polymer, coat" }
  ],
  controls:
    slider({ id: "f8-plasmid", sym: "plasmid", label: "plasmid in the mix", unit: "µg", min: 1, max: 20, step: 0.5, value: 5, display: "5.00 µg" }),
  readouts: readoutRow([
    ["Stage", "f8-stage"], ["Diameter", "f8-dia"], ["Zeta potential", "f8-zeta"],
    ["Plasmid", "f8-plasmid-o"], ["PF33", "f8-pf"], ["RRPH", "f8-rrph"], ["Total volume", "f8-vol"]
  ]) + `<div class="sub" id="f8-verdict"></div><div class="sub" id="f8-mix"></div>`,
  work: `<ol class="steps">
      <li>Dilute the plasmid in PBS, and disperse PF33 in serum-free medium, each in its own tube.</li>
      <li>Mix them and leave 25 minutes at room temperature. The plasmid condenses: 77.5 ± 3.6 nm, +21.3 ± 2.3 mV.</li>
      <li>Add the RRPH stock and leave 15 minutes more. The particle grows to 131.3 ± 4.2 nm and the charge
          overhauls to −21.8 ± 1.8 mV.</li>
      <li>Check it against what the chapter expects of a finished particle: 100–200 nm, about −20 mV.</li>
    </ol>`,
  questions: [
    q.choice("q7a", T2.f8.checkQ, T2.f8.checkOptions),
    q.number("q7b", "Scaling to 12 µg of plasmid, how much RRPH do you need, in micrograms?", {
      answer: 360, tol: 1, unit: "µg", placeholder: "e.g. 200",
      why: "RRPH is 30× the plasmid by mass, so 12 × 30 = 360 µg — which is 72 µL of the 5 µg/µL stock."
    })
  ],
  qids: ["q7a", "q7b"]
};

const ch7 = {
  id: "f5", chapter: 7, t: T.f5, svg: F5.build(),
  drag: { x: "f5-vol", y: "f5-moi", label: "the virus volume and the multiplicity" },
  dragLabel: "the volume of virus sideways and the multiplicity up and down",
  keys: [
    { mark: "lit", label: "The two floats and the walking beam between them" },
    { mark: "raised", label: "The band 0.1–0.3 scored on the multiplicity wheel" }
  ],
  controls:
    slider({ id: "f5-wpre", sym: "WPRE", label: "WPRE copies from the standard curve", unit: "copies", min: 1e4, max: 2e6, step: 1e4, value: 2.4e5, display: "240,000 copies" }) +
    slider({ id: "f5-alb", sym: "albumin", label: "albumin copies from the standard curve", unit: "copies", min: 1e4, max: 2e6, step: 1e4, value: 4.8e5, display: "480,000 copies" }) +
    slider({ id: "f5-cells", sym: "cells", label: "recipient cells counted at day 2", unit: "cells", min: 2e4, max: 1e6, step: 1e4, value: 2e5, display: "200,000 cells" }) +
    slider({ id: "f5-vol", sym: "volume", label: "volume of virus added", unit: "mL", min: 0.005, max: 1, step: 0.005, value: 0.1, display: "0.100 mL" }) +
    slider({ id: "f5-moi", sym: "MOI", label: "multiplicity you want to transduce at", min: 0.05, max: 1, step: 0.05, value: 0.2, display: "0.20" }),
  readouts: readoutRow([
    ["Vector copy number", "f5-vcn"], ["Transduction titre", "f5-titre"],
    ["Volume for that MOI", "f5-moivol"], ["No integration", "f5-p0"],
    ["Exactly one", "f5-p1"], ["More than one", "f5-p2"]
  ]) + `<div class="sub" id="f5-verdict"></div>
        <p class="note">${T.ui.added}</p>`,
  work: `<ol class="steps">
      <li>Normalise the vector signal to the genome signal, and multiply by two because a diploid cell carries
          two albumin copies: <code>VCN = (WPRE ÷ albumin) × 2</code>.</li>
      <li>Turn copies per cell into particles per millilitre: <code>titre = cells × VCN ÷ volume</code>.</li>
      <li>Check the chapter's own standard-curve arithmetic: 1 × 10⁸ molecules in 8 µL is 1.25 × 10⁷ per µL,
          and 50–100 ng of genomic DNA in 8 µL is 6.25–12.5 ng/µL. Both come out exactly.</li>
      <li>Choose a multiplicity and work back to a volume: <code>volume = MOI × cells ÷ titre</code>.</li>
    </ol>`,
  questions: [
    q.choice("q8a", T.f5.checkQ, T.f5.checkOptions),
    q.number("q8b", "Your stock titres at 2 × 10⁶ TU/mL. To transduce 1 × 10⁵ cells at MOI 0.2, how many " +
      "microlitres do you add?", {
      answer: 10, tol: 0.3, unit: "µL", placeholder: "e.g. 50",
      why: "volume = MOI × cells ÷ titre = 0.2 × 10⁵ ÷ 2 × 10⁶ = 0.01 mL, which is 10 µL."
    })
  ],
  qids: ["q8a", "q8b"]
};

const ch8 = {
  id: "f9", chapter: 8, t: T2.f9, svg: F9.build(),
  drag: { x: "f9-promoter", y: "f9-grna", label: "the promoter and guide cassette sizes" },
  dragLabel: "the promoter sideways and the guide cassette up and down",
  keys: [
    { mark: "lit", label: "The stop in force, and the flag when the cargo runs past it" },
    { mark: "raised", label: "Cargo blocks, and the two gel bands a cut leaves" }
  ],
  controls:
    choice({ id: "f9-cas9", sym: "nuclease", label: "which Cas9 goes in", value: "sacas9",
      options: [["sacas9", "SaCas9 — 3.1 kb"], ["spcas9", "SpCas9 — 4.1 kb"], ["none", "none, guides only"]] }) +
    choice({ id: "f9-sc", sym: "vector", label: "which AAV genome", value: "ss",
      options: [["ss", "single-stranded — 4.8 kb limit"], ["sc", "self-complementary — 2.4 kb limit"]] }) +
    slider({ id: "f9-promoter", sym: "promoter", label: "promoter and regulatory sequence", unit: "kb", min: 0, max: 1.6, step: 0.05, value: 0.6, display: "0.60 kb" }) +
    slider({ id: "f9-grna", sym: "gRNA", label: "guide cassette", unit: "kb", min: 0, max: 1.2, step: 0.05, value: 0.4, display: "0.40 kb" }) +
    slider({ id: "f9-example", sym: "T7E1", label: "which of the book's three digests", min: 0, max: T7E1_EXAMPLES.length - 1, step: 1, value: 2, display: T7E1_EXAMPLES[2].name }),
  readouts: readoutRow([
    ["Cargo total", "f9-total"], ["Capsid limit", "f9-limit"], ["Spare or over", "f9-head"],
    ["Vector", "f9-vector"], ["Digest shown", "f9-ex"], ["Expected bands", "f9-bands"]
  ]) + `<div class="sub"><h4>What is in the channel</h4><ul class="indels" id="f9-cargo"></ul></div>
        <div class="sub" id="f9-verdict"></div><div class="sub" id="f9-t7"></div>`,
  work: `<ol class="steps">
      <li>Add up the cargo: nuclease, promoter, guide cassette, polyadenylation signal and ITRs.</li>
      <li>Compare with the limit in force — 4.8 kb single-stranded, 2.4 kb self-complementary.</li>
      <li>If it will not fit, the choice is a smaller nuclease or a second vector. SaCas9 at 3.1 kb is a
          kilobase cheaper than SpCas9, and that kilobase is the whole regulatory budget.</li>
      <li>For the readout, predict the T7E1 fragments before running the gel: they must sum to the amplicon,
          and the book's three published pairs all do.</li>
    </ol>`,
  questions: [
    q.choice("q9a", T2.f9.checkQ, T2.f9.checkOptions),
    q.number("q9b", "An 800 bp amplicon is cut 290 bp from one end. What is the larger T7E1 band, in bp?", {
      answer: 510, tol: 1, unit: "bp", placeholder: "e.g. 400",
      why: "800 − 290 = 510 bp, with 290 bp as the smaller fragment. The two always sum to the amplicon."
    })
  ],
  qids: ["q9a", "q9b"]
};

const ch9 = {
  id: "f10", chapter: 9, t: T2.f10, svg: F10.build(),
  drag: { x: "f10-programs", y: "f10-buffers", label: "programs and buffers" },
  dragLabel: "the number of programs sideways and the number of buffers up and down",
  keys: [
    { mark: "lit", label: "A cuvette that will be pulsed" },
    { mark: "raised", label: "The last column: the un-electroporated reference in each buffer" }
  ],
  controls:
    slider({ id: "f10-buffers", sym: "buffers", label: "electroporation buffers to screen", min: 1, max: 6, step: 1, value: 4, display: "4 buffers" }) +
    slider({ id: "f10-programs", sym: "programs", label: "pulse programs to screen", min: 1, max: 8, step: 1, value: 5, display: "5 programs" }),
  readouts: readoutRow([
    ["Conditions", "f10-cond"], ["Tubes", "f10-tubes"], ["Cells per tube", "f10-pertube"],
    ["Cells in all", "f10-total"], ["References", "f10-refs"]
  ]) + `<div class="sub" id="f10-verdict"></div>`,
  work: `<ol class="steps">
      <li>One tube per buffer. Every buffer is screened against every program.</li>
      <li>Add one un-electroporated sample to each buffer, for viability and expression.</li>
      <li>So each tube holds (programs + 1) × 200,000 cells.</li>
      <li>Multiply by the number of buffers for the cells you have to have ready on the day.</li>
    </ol>`,
  questions: [
    q.number("q10a", "Three buffers against six programs. How many cells in total, in millions?", {
      answer: 4.2, tol: 0.05, unit: "× 10⁶", placeholder: "e.g. 3.6",
      why: "(6 + 1) × 200,000 = 1,400,000 per buffer, and 3 × 1,400,000 = 4,200,000. The reference in each " +
           "buffer is what turns 3.6 million into 4.2."
    }),
    q.choice("q10b", T2.f10.checkQ, T2.f10.checkOptions)
  ],
  qids: ["q10a", "q10b"]
};


/* ---------------- Part III ---------------- */
const ch10 = {
  id: "f11", chapter: 10, t: T3.f11, svg: F11.build(),
  drag: { x: "f11-pick", y: "f11-rate", label: "colonies picked and the frequency" },
  dragLabel: "the number of colonies picked sideways and the frequency up and down",
  timeline: timeline("f11-tl", IPSC_WORKFLOW),
  guideLine: `A guide like yours — <span data-guide-nuc></span>, <span data-guide-cut></span> — is what sets ` +
    `the frequency this bench turns into a number of colonies.`,
  keys: [
    { mark: "lit", label: "A colony, or a well, carrying the edit" },
    { mark: "raised", label: "Ringed colonies have already been picked" }
  ],
  controls:
    slider({ id: "f11-rate", sym: "p", label: "clones carrying what you want", unit: "%", min: 5, max: 95, step: 5, value: 40, display: "40% of clones" }) +
    slider({ id: "f11-pick", sym: "n", label: "colonies you pick", min: 1, max: 32, step: 1, value: 6, display: "6 colonies" }),
  readouts: readoutRow([
    ["Frequency", "f11-rate-o"], ["Picked", "f11-pick-o"], ["Needed for 95%", "f11-need"],
    ["Chance of a hit", "f11-chance"], ["Expected hits", "f11-expected"], ["On this plate", "f11-onplate"]
  ]) + `<div class="sub" id="f11-verdict"></div><div class="sub" id="f11-range"></div>`,
  work: `<ol class="steps">
      <li>Take the frequency the chapter reports for the kind of edit you are making.</li>
      <li>The chance of missing with one colony is 1 − p, and colonies are independent, so missing with all
          n of them is (1 − p)ⁿ.</li>
      <li>So the chance of at least one hit is 1 − (1 − p)ⁿ. Solve it for n at the confidence you want.</li>
      <li>Then check it against the bench: pick that many and count how many of them are lit.</li>
    </ol>`,
  questions: [
    q.number("q11a", "At 30% of clones — the low end of the chapter's HDR range — how many colonies do you " +
      "need for 95% confidence of at least one?", {
      answer: 9, tol: 0.5, unit: "colonies", placeholder: "e.g. 12",
      why: "0.7⁸ = 5.76%, which is still above 5%, and 0.7⁹ = 4.04%, which is below it. So nine."
    }),
    q.choice("q11b", T3.f11.checkQ, T3.f11.checkOptions)
  ],
  qids: ["q11a", "q11b"]
};

const ch11 = {
  id: "f12", chapter: 11, t: T3.f12, svg: F12.build(),
  drag: { x: "f12-pos", y: null, label: "where the change sits" },
  dragLabel: "the change along the rail",
  keys: [
    { mark: "lit", label: "The PAM, and the carriage carrying your change" },
    { mark: "raised", label: "Wells holding the single nucleotide change you designed" }
  ],
  controls:
    slider({ id: "f12-pos", sym: "position", label: "bases from the PAM", min: 0, max: 19, step: 1, value: 1, display: "in the PAM" }) +
    choice({ id: "f12-pam", sym: "PAM", label: "what the PAM becomes", value: "other",
      options: [["other", "left alone, or changed to something other than NAG"], ["NAG", "changed from NGG to NAG"]] }) +
    choice({ id: "f12-silent", sym: "silent", label: "extra silent mutations added", value: "no",
      options: [["no", "none"], ["yes", "yes, in the PAM-adjacent region"]] }),
  readouts: readoutRow([
    ["Change sits", "f12-pos-o"], ["Zone", "f12-zone"], ["Re-cutting blocked", "f12-blocked"],
    ["Clones mutated", "f12-mut"], ["Clones with the SNV", "f12-snv"]
  ]) + `<div class="sub" id="f12-advice"></div><div class="sub" id="f12-yield"></div>`,
  work: `<ol class="steps">
      <li>Design the template, about 100 nt, carrying the change you want.</li>
      <li>Ask where the change falls. Inside the PAM, or within 5 bases of the 3′ end of the guide, and it
          stops re-cutting on its own.</li>
      <li>If it falls further out, add silent mutations — ideally in the PAM or the PAM-adjacent region.</li>
      <li>Never change NGG to NAG. Cas9 keeps activity there, so the allele stays a target.</li>
    </ol>`,
  questions: [
    q.choice("q12a", T3.f12.checkQ, T3.f12.checkOptions),
    q.number("q12b", "A full 96-well plate at the chapter's best rates. How many wells carry the single " +
      "nucleotide change you designed?", {
      answer: 38, tol: 1.5, unit: "wells", placeholder: "e.g. 50",
      why: "96 × 40% ≈ 38. Almost every well is mutated — 94 of them — but most carry an indel, not the " +
           "change you asked for."
    })
  ],
  qids: ["q12a", "q12b"]
};

const ch12 = {
  id: "f13", chapter: 12, t: T3.f13, svg: F13.build(),
  drag: { x: null, y: null, label: "the bands" },
  dragLabel: "nothing — this bench is set from the controls below",
  keys: [
    { mark: "lit", label: "A band that is present" },
    { mark: "raised", label: "The verdict lamps: clean, usable, or not" }
  ],
  controls:
    choice({ id: "f13-locus", sym: "Locus", label: "locus PCR band", value: "no",
      options: [["no", "no band"], ["yes", "band present"]] }) +
    choice({ id: "f13-cas9", sym: "Cas9 INT", label: "Cas9 integration bands", value: "yes",
      options: [["yes", "both ends present"], ["no", "absent"]] }) +
    choice({ id: "f13-sgrna", sym: "sgRNA INT", label: "guide integration bands", value: "yes",
      options: [["yes", "both ends present"], ["no", "absent"]] }) +
    choice({ id: "f13-bb", sym: "Backbone", label: "backbone PCR bands", value: "no",
      options: [["no", "no band"], ["yes", "band present"]] }),
  readouts: readoutRow([["Clone class", "f13-class"], ["Usable", "f13-usable"]]) +
    `<div class="sub" id="f13-verdict"></div>
     <div class="sub"><h4>What each lane means</h4><ul class="bays" id="f13-pcrs"></ul></div>`,
  work: `<ol class="steps">
      <li>Run the locus PCR. A band means an AAVS1 allele is still wild type, because the PCR fails on a
          targeted allele from size and GC content.</li>
      <li>Run the 5′ and 3′ integration PCRs for each transgene. Bands mean the transgene landed where it
          should.</li>
      <li>Run the 5′ and 3′ backbone PCRs. Bands mean a copy of the plasmid also integrated somewhere else.</li>
      <li>Both transgenes in, no locus band: a complete OPTiKO clone. Backbone bands as well: still usable,
          and now recorded.</li>
    </ol>`,
  questions: [
    q.choice("q13a", T3.f13.checkQ, T3.f13.checkOptions),
    q.rank("q13b", "Order these from strongest to weakest evidence that a clone is complete.", {
      items: [["both", "Both transgenes show integration bands and there is no locus band"],
              ["int", "Both transgenes show integration bands"],
              ["one", "One transgene shows integration bands"],
              ["none", "Only backbone bands"]],
      order: ["both", "int", "one", "none"],
      why: "The absence of a locus band is what rules out an untargeted allele, so it strengthens the " +
           "integration evidence rather than repeating it. Backbone bands on their own say a plasmid went " +
           "in somewhere, which is the weakest claim of the four."
    })
  ],
  qids: ["q13a", "q13b"]
};


/* ---------------- Part IV ---------------- */
const ch13 = {
  id: "f14", chapter: 13, t: T4.f14, svg: F14.build(),
  drag: { x: "f14-pmol", y: "f14-conc", label: "the moles and the concentration" },
  dragLabel: "the moles of each brick sideways and the concentration up and down",
  guideLine: `Your guide — <span data-guide-nuc></span> cutting <span data-guide-cut></span> — is what the ` +
    `two homology arms are drawn around: about 750 bp either side of that cut.`,
  keys: [
    { mark: "lit", label: "The plasmid backbone, the longest brick" },
    { mark: "raised", label: "The donor vessel, and the hangers that read the mass" }
  ],
  controls:
    slider({ id: "f14-pmol", sym: "n", label: "moles of each brick", unit: "pmol", min: 0.02, max: 0.4,
      step: 0.02, value: 0.1, display: "0.10 pmol per brick" }) +
    slider({ id: "f14-conc", sym: "c", label: "concentration of the purified bricks", unit: "ng/µL",
      min: 10, max: 150, step: 5, value: 50, display: "50 ng/µL" }),
  readouts: readoutRow([
    ["Each brick", "f14-pmol-o"], ["At", "f14-conc-o"], ["Total DNA", "f14-mass"],
    ["Volume of bricks", "f14-vol"], ["Per plasmid", "f14-each"], ["Transfection volume", "f14-tvol"]
  ]) + `<div class="sub" id="f14-warn"></div>
        <div class="sub"><h4>The five bricks of the donor</h4><ul class="bays" id="f14-rows"></ul></div>`,
  work: `<ol class="steps">
      <li>Amplify each brick with primers carrying a USER linker, and measure what you purified.</li>
      <li>Pick a molar amount for the reaction and convert it to mass for each brick:
          ng ≈ pmol × bp × 0.65.</li>
      <li>Divide by each brick's concentration to get the volume to pipette.</li>
      <li>Transfect 3.75 µg of DNA in a 1:1:1 ratio by weight, then select.</li>
    </ol>`,
  questions: [
    q.number("q14a", "At 0.1 pmol each, how much more mass does the 3200 bp backbone take than a " +
      "750 bp homology arm?", {
      answer: 4.27, tol: 0.25, unit: "times", placeholder: "e.g. 3",
      why: "3200 ÷ 750 = 4.27. Mass scales with length at a fixed molar amount, so the ratio of the " +
           "masses is just the ratio of the lengths."
    }),
    q.choice("q14b", T4.f14.checkQ, T4.f14.checkOptions)
  ],
  qids: ["q14a", "q14b"]
};

const ch14 = {
  id: "f15", chapter: 14, t: T4.f15, svg: F15.build(),
  drag: { x: "f15-cut2", y: "f15-puro", label: "the second cut and the drug" },
  dragLabel: "the second cutter sideways and the puromycin up and down",
  keys: [
    { mark: "lit", label: "The cutters, the deleted band, and the colonies that carry it" },
    { mark: "raised", label: "The piece of strand that the pair of guides removes" }
  ],
  controls:
    slider({ id: "f15-cut1", sym: "cut 1", label: "where the first guide cuts", unit: "bp",
      min: 100, max: 440, step: 10, value: 240, display: "240 bp" }) +
    slider({ id: "f15-cut2", sym: "cut 2", label: "where the second guide cuts", unit: "bp",
      min: 250, max: 820, step: 1, value: 681, display: "681 bp" }) +
    slider({ id: "f15-puro", sym: "puro", label: "puromycin", unit: "µg/mL", min: 0, max: 3,
      step: 0.5, value: 1, display: "1.0 µg/mL" }),
  readouts: readoutRow([
    ["Deletion", "f15-del"], ["Wild-type product", "f15-wt"], ["Deleted product", "f15-cut"],
    ["Band separation", "f15-gap"], ["Puromycin", "f15-puro-o"], ["Vectors", "f15-addgene"]
  ]) + `<div class="sub" id="f15-verdict"></div>`,
  work: `<ol class="steps">
      <li>Design two guides either side of the region you want gone, and clone each into its own
          all-in-one vector.</li>
      <li>Put the screening primers outside both cut sites, so the same pair reports either allele.</li>
      <li>Transfect, pulse puromycin for two to three days, then take it off and pick single cells.</li>
      <li>Screen by PCR: wild type at the full length, the deletion shorter by the distance between
          the cuts.</li>
    </ol>`,
  questions: [
    q.choice("q15a", T4.f15.checkQ, T4.f15.checkOptions),
    q.number("q15b", "The chapter's deleted product is 183 bp and the deletion is 441 bp. What does the " +
      "wild-type product run at?", {
      answer: 624, tol: 1, unit: "bp", placeholder: "e.g. 400",
      why: "183 + 441. The primers do not move, so the wild-type product carries everything the two " +
           "cuts took out."
    })
  ],
  qids: ["q15a", "q15b"]
};

const ch15 = {
  id: "f16", chapter: 15, t: T4.f16, svg: F16.build(),
  drag: { x: "f16-buffer", y: "f16-donor", label: "the buffer and the donor" },
  dragLabel: "the annealing buffer sideways and the donor volume up and down",
  keys: [
    { mark: "lit", label: "The zygote, the mix reaching it, and the pulses" },
    { mark: "raised", label: "The ladder float, reading the duplex concentration" }
  ],
  controls:
    choice({ id: "f16-route", sym: "route", label: "how the mix gets in", value: "pn",
      options: [["pn", "pronucleus injection"], ["ep", "electroporation of the intact zygote"]] }) +
    slider({ id: "f16-buffer", sym: "buffer", label: "duplex buffer in the annealing step", unit: "µL",
      min: 0, max: 60, step: 5, value: 35, display: "35 µL" }) +
    slider({ id: "f16-donor", sym: "donor", label: "donor DNA added", unit: "µL", min: 0, max: 20,
      step: 2, value: 0, display: "none" }) +
    slider({ id: "f16-gap", sym: "gap", label: "electrode gap", unit: "µm", min: 100, max: 800,
      step: 50, value: 500, display: "500 µm" }),
  readouts: readoutRow([
    ["Duplex", "f16-duplex"], ["RNP", "f16-rnp"], ["Duplex : Cas9", "f16-ratio"],
    ["At the embryo", "f16-final"], ["Mix volume", "f16-total"], ["Field", "f16-field"]
  ]) + `<div class="sub" id="f16-note"></div><div class="sub" id="f16-step"></div>`,
  work: `<ol class="steps">
      <li>Anneal equal volumes of crRNA and tracrRNA, both at 100 µM. How much buffer you add here
          sets everything downstream.</li>
      <li>Load the duplex onto Cas9 protein and let it complex for 15 minutes.</li>
      <li>For injection, dilute 30 µL of that into 100 µL of pronucleus buffer, taking the donor's
          volume out of the buffer's share.</li>
      <li>For electroporation, mix the duplex and Cas9 straight into OptiMEM — one dilution instead
          of three — and pulse across the gap.</li>
    </ol>`,
  questions: [
    q.choice("q16a", T4.f16.checkQ, T4.f16.checkOptions),
    q.number("q16b", "Thirty volts across the chapter's 500 µm electrode gap. What field does the " +
      "zygote see?", {
      answer: 600, tol: 5, unit: "V/cm", placeholder: "e.g. 300",
      why: "500 µm is 0.05 cm, and 30 ÷ 0.05 = 600 V/cm. The same 30 V across the 0.1 mm cuvette of " +
           "Note 6 would be 3000 V/cm — five times as much, from the same number on the dial."
    })
  ],
  qids: ["q16a", "q16b"]
};

const ch16 = {
  id: "f17", chapter: 16, t: T4.f17, svg: F17.build(),
  drag: { x: "f17-close", y: "f17-junction", label: "closing the junctions" },
  dragLabel: "the fragments together sideways and the junction length up and down",
  keys: [
    { mark: "lit", label: "The tag, the closed clamps, and the overlap-counted length" },
    { mark: "raised", label: "The balance, setting donor against neo plasmid" }
  ],
  controls:
    slider({ id: "f17-close", sym: "fuse", label: "slide the fragments together", min: 0, max: 1,
      step: 0.02, value: 0, display: "open" }) +
    slider({ id: "f17-junction", sym: "junction", label: "shared sequence at each join", unit: "bp",
      min: 20, max: 80, step: 5, value: 50, display: "50 bp" }) +
    slider({ id: "f17-ratio", sym: "ratio", label: "donor to neo plasmid", min: 1, max: 8, step: 1,
      value: 4, display: "4 : 1" }),
  readouts: readoutRow([
    ["Lengths added", "f17-sum"], ["Counting overlap once", "f17-overlap"],
    ["Shared sequence", "f17-shared"], ["The chapter prints", "f17-book"],
    ["Junction", "f17-junction-o"], ["Neo plasmid", "f17-neo"]
  ]) + `<div class="sub" id="f17-verdict"></div>
        <div class="sub"><h4>The three fragments</h4><ul class="bays" id="f17-rows"></ul></div>`,
  work: `<ol class="steps">
      <li>Amplify each homology arm in two rounds, adding 50 bases of the neighbouring fragment to
          the junction end.</li>
      <li>Amplify the tag with a long forward primer that carries the p2A sequence.</li>
      <li>Fuse all three in one PCR, gel purify and clone into a blunt vector.</li>
      <li>Co-transfect with the guide and a neo plasmid, select with G418 and pick colonies.</li>
    </ol>`,
  questions: [
    q.number("q17a", "Three fragments of 1097, 804 and 1022 bp, with 50 bases shared at each junction. " +
      "How long is the fused product if each shared stretch is counted once?", {
      answer: 2823, tol: 2, unit: "bp", placeholder: "e.g. 2900",
      why: "2923 − 100. Three fragments leave two junctions, and 50 shared bases at each is 100 bases " +
           "that would otherwise be counted twice. The chapter prints 2923, the plain sum."
    }),
    q.choice("q17b", T4.f17.checkQ, T4.f17.checkOptions)
  ],
  qids: ["q17a", "q17b"]
};

const ch17 = {
  id: "f18", chapter: 17, t: T4.f18, svg: F18.build(),
  drag: { x: "f18-round", y: "f18-noise", label: "the round and the assay spread" },
  dragLabel: "the round sideways and the assay spread up and down",
  keys: [
    { mark: "lit", label: "The bar, and the pins lifted out above it" },
    { mark: "raised", label: "Clones set aside for too few copies" }
  ],
  controls:
    slider({ id: "f18-round", sym: "round", label: "iteration", min: 1, max: 6, step: 1, value: 1,
      display: "round 1" }) +
    slider({ id: "f18-edits", sym: "edits", label: "clones edited on one allele", min: 0, max: 10,
      step: 1, value: 3, display: "3 clones" }) +
    slider({ id: "f18-noise", sym: "spread", label: "spread of the qPCR", unit: "%", min: 1, max: 20,
      step: 1, value: 4, display: "±4%" }),
  readouts: readoutRow([
    ["Round", "f18-round-o"], ["Exclusion limit", "f18-limit"], ["Lifted out so far", "f18-called"],
    ["Both alleles gone", "f18-biallelic"], ["Too few copies", "f18-lowcopy"],
    ["At convergence", "f18-final"]
  ]) + `<div class="sub" id="f18-verdict"></div>
        <div class="sub"><h4>The iteration</h4><ul class="bays" id="f18-rounds"></ul></div>`,
  work: `<ol class="steps">
      <li>Run three qPCRs on every clone: one at the target site, two at reference sites.</li>
      <li>Set aside clones with too few copies to trust, and those whose ratio runs to infinity —
          they have lost both alleles.</li>
      <li>Take the mean and standard deviation of what is left and draw the limit at mean + 2 SD.</li>
      <li>Lift out everything above it, recompute, and repeat until a pass removes nobody. Call a
          clone only if both references put it over.</li>
    </ol>`,
  questions: [
    q.choice("q18a", T4.f18.checkQ, T4.f18.checkOptions),
    q.rank("q18b", "Order these clones from most to least likely to carry an edit on exactly one allele.", {
      items: [["mono", "Ratio of 2.0, over the final limit on both references"],
              ["one", "Ratio of 2.0, over the limit on one reference only"],
              ["wt", "Ratio of 1.0, under the limit on both"],
              ["bi", "No target copies at all, so the ratio runs to infinity"]],
      order: ["mono", "one", "wt", "bi"],
      why: "A clone with no target copies lost both alleles, not one, so it is last rather than first " +
           "however extreme its ratio looks. Agreement between the two references is what separates " +
           "the first two."
    })
  ],
  qids: ["q18a", "q18b"]
};


/* ---------------- Part V ---------------- */
const ch18 = {
  id: "f19", chapter: 18, t: T5.f19, svg: F19.build(),
  drag: { x: "f19-weeks", y: "f19-growth", label: "the weeks and the growth advantage" },
  dragLabel: "the weeks sideways and the growth advantage up and down",
  keys: [
    { mark: "lit", label: "The study you are looking at, and the corrected share of the organ" },
    { mark: "raised", label: "A post marking where the corrected fraction started" }
  ],
  controls:
    choice({ id: "f19-study", sym: "study", label: "which result", value: "fah",
      options: IN_VIVO_STUDIES.map((s) => [s.id, s.organ + " · " + s.target + " · " + s.edited + "%"]) }) +
    slider({ id: "f19-weeks", sym: "t", label: "weeks after treatment", unit: "wk", min: 0, max: 40,
      step: 1, value: 0, display: "0 weeks" }) +
    slider({ id: "f19-growth", sym: "r", label: "growth advantage of corrected cells", unit: "/wk",
      min: 0, max: 1.2, step: 0.05, value: 0.5, display: "0.50 per week" }),
  readouts: readoutRow([
    ["Study", "f19-study-o"], ["Delivery", "f19-route"], ["Measured", "f19-edited"],
    ["At week", "f19-weeks-o"], ["Corrected now", "f19-now"], ["To half the organ", "f19-half"]
  ]) + `<div class="sub" id="f19-outcome"></div>
        <div class="sub"><h4>What the chapter reports</h4><ul class="bays" id="f19-rows"></ul></div>`,
  work: `<ol class="steps">
      <li>Take the editing rate the assay reported. That is where the tissue starts, not where it ends.</li>
      <li>Ask whether an edited cell is fitter than an unedited one in this disease.</li>
      <li>If it is, the corrected fraction grows logistically and the starting rate only sets the delay.</li>
      <li>If it is not, the measured rate is what the animal keeps, and the therapy has to work at
          that level.</li>
    </ol>`,
  questions: [
    q.choice("q19a", T5.f19.checkQ, T5.f19.checkOptions),
    q.rank("q19b", "Order these by how much editing the therapy needed to work.", {
      items: [["nrl", "Nrl in retinal rods, where the aim was to convert the cells outright"],
              ["pcsk9", "Pcsk9 in liver, to lower a secreted protein"],
              ["dmd", "Dystrophin exon 23 in muscle"],
              ["fah", "Fah in liver, where corrected cells outgrow the rest"]],
      order: ["nrl", "pcsk9", "dmd", "fah"],
      why: "Lowering a secreted protein scales with the share of the organ you edited, so it needs a " +
           "lot. Converting the cells themselves needs more still. Muscle got a marked effect from " +
           "about 2%, and Fah needed least of all, because the few corrected cells replaced the liver."
    })
  ],
  qids: ["q19a", "q19b"]
};

const ch19 = {
  id: "f20", chapter: 19, t: T5.f20, svg: F20.build(),
  drag: { x: "f20-edited", y: "f20-dominant", label: "the editing rate and the dominance" },
  dragLabel: "the true editing rate sideways and the dominance of one indel up and down",
  keys: [
    { mark: "lit", label: "Mismatched pairs, the bands they make, and the dominant indel" },
    { mark: "raised", label: "Matched pairs, lying flat: the nuclease leaves them alone" }
  ],
  controls:
    slider({ id: "f20-edited", sym: "e", label: "alleles actually edited", unit: "%", min: 0, max: 100,
      step: 2, value: 98, display: "98%" }) +
    slider({ id: "f20-dominant", sym: "d", label: "share of edits that are the same indel", unit: "%",
      min: 10, max: 95, step: 5, value: 87, display: "87%" }) +
    slider({ id: "f20-spike", sym: "spike", label: "wild-type amplicon spiked in", unit: "%",
      min: 0, max: 80, step: 10, value: 0, display: "none" }),
  readouts: readoutRow([
    ["Truth", "f20-truth"], ["Dominance", "f20-dom-o"], ["Homoduplex", "f20-homo"],
    ["Cleaved", "f20-fcut"], ["Surveyor reads", "f20-est"], ["After the spike", "f20-corrected"]
  ]) + `<div class="sub" id="f20-verdict"></div><div class="sub" id="f20-spike-o"></div>`,
  work: `<ol class="steps">
      <li>Amplify the target, melt the products and let them reanneal at random.</li>
      <li>Two strands with the same sequence make a homoduplex, which the nuclease leaves alone —
          whether they are both wild type or both carry the same indel.</li>
      <li>Cut the rest, run the gel, and measure the cleaved fraction by densitometry.</li>
      <li>Read it through the chapter's equation: indel% = 100 × (1 − √(1 − f_cut)).</li>
    </ol>`,
  questions: [
    q.number("q20a", "A gel shows three quarters of the DNA cleaved. What does the chapter's equation " +
      "report as the indel frequency?", {
      answer: 50, tol: 0.5, unit: "%", placeholder: "e.g. 75",
      why: "100 × (1 − √(1 − 0.75)) = 100 × (1 − 0.5) = 50%. The square root is there because it takes " +
           "two strands to make a duplex, so an edited allele at frequency p leaves 1 − p of the " +
           "partners unedited on each side."
    }),
    q.choice("q20b", T5.f20.checkQ, T5.f20.checkOptions)
  ],
  qids: ["q20a", "q20b"]
};

const ch20 = {
  id: "f21", chapter: 20, t: T5.f21, svg: F21.build(),
  drag: { x: "f21-grams", y: "f21-conc", label: "the weight and the concentration" },
  dragLabel: "the mouse's weight sideways and the plasmid concentration up and down",
  keys: [
    { mark: "lit", label: "The weight marker, the filled barrel, and hepatocytes the injection reached" },
    { mark: "raised", label: "The stop at 30 g, where the syringe has to change" }
  ],
  controls:
    slider({ id: "f21-grams", sym: "m", label: "the mouse", unit: "g", min: 16, max: 40, step: 1,
      value: 25, display: "25 g" }) +
    slider({ id: "f21-pct", sym: "%", label: "injection volume as a share of body weight", unit: "%",
      min: 6, max: 12, step: 0.5, value: 9, display: "9%" }) +
    slider({ id: "f21-conc", sym: "c", label: "plasmid in the Ringer's solution", unit: "µg/mL",
      min: 5, max: 80, step: 5, value: 30, display: "30 µg/mL" }) +
    slider({ id: "f21-seconds", sym: "t", label: "time to deliver it", unit: "s", min: 2, max: 10,
      step: 1, value: 5, display: "5 s" }),
  readouts: readoutRow([
    ["Weight", "f21-grams-o"], ["Volume", "f21-vol"], ["Dose", "f21-ug"],
    ["Syringe", "f21-syringe"], ["Reached", "f21-reach"], ["For ten mice", "f21-cohort"]
  ]) + `<div class="sub" id="f21-verdict"></div><div class="sub" id="f21-pct-o"></div>`,
  work: `<ol class="steps">
      <li>Weigh the mouse on the day. Everything else comes off that number.</li>
      <li>Volume is 9% of body weight — close to the floor, because efficiency falls steeply below it.</li>
      <li>Dose is volume times concentration, with the concentration between 15 and 60 µg/mL.</li>
      <li>Deliver the whole volume into the lateral tail vein in four to seven seconds, by hand.</li>
    </ol>`,
  questions: [
    q.number("q21a", "A 34 g mouse at the chapter's 9%. What volume goes in?", {
      answer: 3.06, tol: 0.05, unit: "mL", placeholder: "e.g. 2.5",
      why: "34 × 0.09 = 3.06 mL, which is why the chapter moves to a 4 mL syringe above 30 g: a 3 mL " +
           "syringe simply could not deliver it."
    }),
    q.choice("q21b", T5.f21.checkQ, T5.f21.checkOptions)
  ],
  qids: ["q21a", "q21b"]
};

const ch21 = {
  id: "f22", chapter: 21, t: T5.f22, svg: F22.build(),
  drag: { x: "f22-cells", y: "f22-moi", label: "the cells and the MOI" },
  dragLabel: "the cells seeded sideways and the MOI up and down",
  keys: [
    { mark: "lit", label: "The coverage block when it clears the 500× datum, and singly transduced cells" },
    { mark: "raised", label: "Cells that took up more than one vector" }
  ],
  controls:
    slider({ id: "f22-cells", sym: "N", label: "cells seeded per replicate", unit: "× 10⁷", min: 1,
      max: 30, step: 1, value: 8, display: "8 × 10⁷" }) +
    slider({ id: "f22-moi", sym: "MOI", label: "vectors per cell", min: 0.1, max: 2, step: 0.1,
      value: 0.5, display: "0.5" }) +
    choice({ id: "f22-basis", sym: "MOI means", label: "how the MOI is read", value: "functional",
      options: [["functional", "a functional titre: MOI 0.5 transduces half the cells"],
                ["poisson", "a Poisson mean: MOI 0.5 transduces 39.3%"]] }) +
    choice({ id: "f22-library", sym: "library", label: "which library", value: String(LIBRARY.brunelloGuides),
      options: [[String(LIBRARY.brunelloGuides), "Brunello, about 77,000 guides"],
                [String(LIBRARY.gecko2Guides), "GeCKO v2, about 123,000 guides"],
                ["5000", "a focused library, 5,000 guides"]] }),
  readouts: readoutRow([
    ["Seeded", "f22-cells-o"], ["MOI", "f22-moi-o"], ["Transduced", "f22-transduced"],
    ["Coverage", "f22-cov"], ["More than one guide", "f22-multi"], ["Cells for 500×", "f22-needed"]
  ]) + `<div class="sub" id="f22-verdict"></div><div class="sub" id="f22-naive"></div>
        <div class="sub" id="f22-basis-o"></div>`,
  work: `<ol class="steps">
      <li>Titrate your library virus in your own Cas9-expressing line, so the MOI means something.</li>
      <li>Work out how many cells will actually take up a vector: 1 − e^(−MOI) of those you seed.</li>
      <li>Divide by the number of guides in the library. That is your coverage.</li>
      <li>Keep it above 500× at every passage, not just at the start.</li>
    </ol>`,
  questions: [
    q.choice("q22a", T5.f22.checkQ, T5.f22.checkOptions),
    q.number("q22b", "The GeCKO v2 library has about 123,000 guides. At a functional MOI of 0.5, how " +
      "many cells must you seed per replicate for 500× coverage?", {
      answer: 1.23, tol: 0.08, unit: "× 10⁸", placeholder: "e.g. 1",
      why: "123,000 × 500 = 6.2 × 10⁷ transduced cells, and at a functional MOI of 0.5 only half the " +
           "seeded cells get there, so about 1.23 × 10⁸. Half again as many as the Brunello screen needs."
    })
  ],
  qids: ["q22a", "q22b"]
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
    sections: [ch6, ch7, ch8, ch9],
    sources: [
      "Yang S, Wu Q, Wei Y, Gong C. <em>CRISPR-Cas9 Delivery by Artificial Virus (RRPHC)</em>. Ch. 6, pp. 81–92.",
      "Ryø LB, Thomsen EA, Mikkelsen JG. <em>Production and Validation of Lentiviral Vectors for CRISPR/Cas9 Delivery</em>. Ch. 7, pp. 93–110.",
      "Fakhiri J, Nickl M, Grimm D. <em>Rapid and Simple Screening of CRISPR Guide RNAs (gRNAs) in Cultured Cells Using Adeno-Associated Viral (AAV) Vectors</em>. Ch. 8, pp. 111–126.",
      "Laustsen A, Bak RO. <em>Electroporation-Based CRISPR/Cas9 Gene Editing Using Cas9 Protein and Chemically Modified sgRNAs</em>. Ch. 9, pp. 127–136."
    ]
  },
  {
    roman: "III", short: "Stem cells",
    title: "Human pluripotent stem cells",
    standfirst: "Three chapters on the cells that can become anything, and on the clone screening that " +
      "dominates the work.",
    chapterList: "Chapters 10–12 · iPSC targeting · iPSC RNP · inducible knockout",
    search: "Part III of an interactive CRISPR lesson: editing human induced pluripotent stem cells with " +
      "plasmids and with ribonucleoprotein, and building an inducible conditional knockout.",
    sections: [ch10, ch11, ch12],
    sources: [
      "Yumlu S, Bashir S, Stumm J, Kühn R. <em>Efficient Gene Editing of Human Induced Pluripotent Stem Cells Using CRISPR/Cas9</em>. Ch. 10, pp. 137–152.",
      "Bruntraeger M, Byrne M, Long K, Bassett AR. <em>Editing the Genome of Human Induced Pluripotent Stem Cells Using CRISPR/Cas9 Ribonucleoprotein Complexes</em>. Ch. 11, pp. 153–184.",
      "Snijders KE, Cooper JD, Vallier L, Bertero A. <em>Conditional Gene Knockout in Human Cells with Inducible CRISPR/Cas9</em>. Ch. 12, pp. 185–212."
    ]
  },
  {
    roman: "IV", short: "Other cells",
    title: "Other cells and other species",
    standfirst: "Five chapters that take the same tools to production cell lines, to mice, and to livestock.",
    chapterList: "Chapters 13–17 · CHO integration · gene deletion · mice · gene tagging · cattle and pig",
    search: "Part IV of an interactive CRISPR lesson: targeted integration in CHO cells, rapid gene deletion, " +
      "genome editing in mouse zygotes, gene tagging, and primary cells of cattle and pig.",
    sections: [ch13, ch14, ch15, ch16, ch17],
    sources: [
      "Sergeeva D, Camacho-Zaragoza JM, Lee JS, Kildegaard HF. <em>CRISPR/Cas9 as a Genome Editing Tool for Targeted Gene Integration in CHO Cells</em>. Ch. 13, pp. 213–232.",
      "Zhou Y, Zhang Y, Luo Y. <em>Rapid Generation of Gene Deletion Cells Using CRISPR/Cas9</em>. Ch. 14, pp. 233–246.",
      "Hansen LA, Füchtbauer E-M. <em>Genome Editing in Mice</em>. Ch. 15, pp. 247–252.",
      "Xiang X, Li C, Chen X, Dou H, Li Y, Zhang X, Luo Y. <em>CRISPR/Cas9-Mediated Gene Tagging: A Step-by-Step Protocol</em>. Ch. 16, pp. 253–268.",
      "Vochozkova P, Simmet K, Jemiller E-M, Wünsch A, Kurome M, Kessler B, Kemter E, Bähr A, Klymiuk N. <em>Gene Editing in Primary Cells of Cattle and Pig</em>. Ch. 17, pp. 269–288."
    ]
  },
  {
    roman: "V", short: "Therapy and screens",
    title: "Therapy in a living animal, and screening at scale",
    standfirst: "Four chapters on editing inside a body, and on turning the whole genome into one experiment.",
    chapterList: "Chapters 18–21 · in vivo therapy · the eye · the liver · knockout libraries",
    search: "Part V of an interactive CRISPR lesson: in vivo gene therapy with AAV, knockout in mouse retina, " +
      "hydrodynamic tail vein delivery to the liver, and lentiviral CRISPR knockout library screening.",
    sections: [ch18, ch19, ch20, ch21],
    sources: [
      "Skipper KA, Mikkelsen JG. <em>Toward In Vivo Gene Therapy Using CRISPR</em>. Ch. 18, pp. 293–306.",
      "Holmgaard A, Alsing S, Askou AL, Corydon TJ. <em>CRISPR Gene Therapy of the Eye: Targeted Knockout of Vegfa in Mouse Retina by Lentiviral Delivery</em>. Ch. 19, pp. 307–328.",
      "Niola F, Dagnæs-Hansen F, Frödin M. <em>In Vivo Editing of the Adult Mouse Liver Using CRISPR/Cas9 and Hydrodynamic Tail Vein Injection</em>. Ch. 20, pp. 329–342.",
      "Thomsen EA, Mikkelsen JG. <em>CRISPR-Based Lentiviral Knockout Libraries for Functional Genomic Screening and Identification of Phenotype-Related Genes</em>. Ch. 21, pp. 343–360."
    ]
  }
];
