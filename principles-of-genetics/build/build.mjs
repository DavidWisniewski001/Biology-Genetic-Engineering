// Builds principles-of-genetics/index.html: one self-contained page.
//
//   node build/build.mjs
//
// The page inlines the Anatomy kit (MIT, see LICENSE-anatomy-kit.txt), the
// models from build/model.mjs and the live code from build/live.mjs, so the
// finished file needs no server and no network.

import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { kitScript } from "./kit/inline-kit.mjs";
import { FIGURES } from "./figures.mjs";
import { pageScript } from "./live.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "index.html");

/* ---------------------------------------------------------- interface text */
// Every string the interface shows, in one place, so another language can be
// added without touching the logic.

const UI = {
  lang: "en",
  title: "Principles of Genetics, worked from the book's own problems",
  reset: "Reset to the book's values",
  compare: "Show the book's values",
  predictShow: "Show what happens",
  predictHide: "Hide it again",
  problemLabel: "The problem",
  predictLabel: "Predict",
  theoryLabel: "The theory",
  workLabel: "Work it through",
  checkLabel: "Check",
  recapLabel: "Recap",
  nextLabel: "Next",
  effectIdle: "Move a control: this line names the parts that answered.",
  contents: "What is in this lesson",
  theme: "Dark theme",
  source: "Source",
};

/* ------------------------------------------------------------------- prose */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const cite = (text) => `<p class="cite">${text}</p>`;

function problemBlock({
  id, chapter, number, page, title, hint, statement, predictQ, predictA,
  figure, keys, caption, theory, presets = "", extras = "", quiz, recap, next,
}) {
  const fig = FIGURES[figure]();
  const svg = k.figureSvg({
    width: fig.width, height: fig.height, label: fig.label, body: fig.svg,
  });
  const plate = k.plateHtml({
    // The corner label is the figure's number on this page; the full book
    // reference sits in the citation line above it.
    fig: "Fig " + (BLOCKS.length + 1), title, hint, readout: "", keys, caption,
    body: `<div class="iso-stage">${svg}</div>`,
  });
  return `
<section class="problem" id="${id}">
  <h3>${title}</h3>
  ${cite(`${chapter} &middot; ${number} &middot; ${page}`)}
  <div class="statement">
    <h4>${UI.problemLabel}</h4>
    ${statement}
  </div>
  <div class="predict">
    <h4>${UI.predictLabel}</h4>
    <p>${predictQ}</p>
    <button type="button" data-show="${UI.predictShow}" data-hide="${UI.predictHide}"
      aria-expanded="false">${UI.predictShow}</button>
    <div class="predict-answer" hidden>${predictA}</div>
  </div>
  <div class="iso machine" data-theme="light">
    ${plate}
    <div class="panel">
      <p class="sr-only" data-readout-sr role="status" aria-live="polite"></p>
      <div class="controls"></div>
      ${presets}
      <div class="panel-actions">
        <button type="button" data-reset>${UI.reset}</button>
        <button type="button" data-compare aria-pressed="false">${UI.compare}</button>
      </div>
      <p class="effect" role="status" aria-live="polite">${UI.effectIdle}</p>
    </div>
  </div>
  ${extras}
  <div class="theory">
    <h4>${UI.theoryLabel}</h4>
    ${theory}
  </div>
  <div class="work">
    <h4>${UI.workLabel}</h4>
    <div class="working"></div>
  </div>
  <div class="quiz">
    <h4>${UI.checkLabel}</h4>
    <p>${quiz.question}</p>
    <div class="quiz-options">
      ${quiz.options.map((o) => `<button type="button" data-correct="${o.correct ? "yes" : "no"}"
        data-why="${esc(o.why)}">${o.label}</button>`).join("")}
    </div>
    <p class="quiz-feedback" role="status" aria-live="polite"></p>
  </div>
  ${recap ? `<div class="recap"><h4>${UI.recapLabel}</h4>${recap}
    ${next ? `<p class="next"><b>${UI.nextLabel}:</b> ${next}</p>` : ""}</div>` : ""}
</section>`;
}

/* --------------------------------------------------------- the eight blocks */

const BLOCKS = [];

/* ---- Chapter 3, problem 1: Mendelian ratios ---- */
BLOCKS.push(problemBlock({
  id: "fig-segregation",
  figure: "segregation",
  chapter: "Chapter 3, Mendelism",
  number: "Problem 3.5",
  page: "problem on p. 59, answer on p. 698",
  title: "Two genes in a pigeon loft",
  hint: "Change a parent and watch the tray",
  statement: `
    <p>Pigeon feathers carry a checkered pattern when a bird has at least one copy of
    the allele <b>C</b>; birds with two copies of <b>c</b> are plain. A second gene,
    which sits on a different chromosome and so assorts independently, sets the
    colour: <b>B</b> gives red feathers and <b>b</b> gives brown.</p>
    <p>A true-breeding checkered red variety is crossed with a true-breeding plain
    brown one. The problem asks what the first generation looks like, and then what
    appears, and in what proportions, when those birds are crossed with each other.</p>
    <p class="book">The book's answer: the first generation is all checkered red, and
    the second is 9/16 checkered red, 3/16 plain red, 3/16 checkered brown and 1/16
    plain brown.</p>`,
  predictQ: `The bench starts with both parents heterozygous at both genes, which is the
    second cross. Suppose you change one parent's comb gene to <b>cc</b>, plain. Will
    the tray still hold four phenotypes? Will the commonest class still be 9/16?`,
  predictA: `<p>No and no. With one parent <b>cc</b>, every offspring gets a <b>c</b>
    from it, so half of them are plain: the tray falls to a 3:3:1:1 pattern and the
    tallest pin is 3/8, not 9/16. The colour gene has not been touched, and its own
    3:1 split is untouched too. That is the point of independent assortment: each gene
    keeps its own ratio, and the joint ratio is their product.</p>`,
  keys: [
    { mark: "lit", label: "Pins in the phenotype class the dial is watching" },
    { mark: "raised", label: "A pin per well; its height is that genotype's share" },
    { mark: "edge", label: "Grooves marking the four phenotype blocks" },
  ],
  caption: "Each hopper is a parent, and the pair of pucks on top is its pair of gene "
    + "copies. The sixteen wells are the sixteen ways a pollen grain and an ovule can "
    + "meet; a pin's height is the share of offspring with that genotype, so counting "
    + "pins of equal height gives the ratio.",
  theory: `
    <p>Two principles are doing the work. <b>Segregation</b>: the two copies of a gene
    in a parent separate from each other, so a gamete carries one of them, and each
    copy has an equal chance of being the one carried. That is why a heterozygous
    hopper sends half <b>C</b> and half <b>c</b> down the chute.</p>
    <p><b>Independent assortment</b>: which allele of the comb gene goes into a gamete
    says nothing about which allele of the colour gene goes with it. The two hoppers
    empty into one tray, and the sixteen wells are every combination.</p>
    <p>Because the genes are independent, the probability of any joint outcome is the
    product of the separate probabilities: (3/4 checkered) &times; (3/4 red) = 9/16.
    That multiplication is the probability method of p. 47, and it is quicker than the
    square once there are more than two genes. For <i>n</i> independent heterozygous
    genes, a cross gives 2<sup>n</sup> kinds of gamete, 3<sup>n</sup> genotypes and
    2<sup>n</sup> phenotypes (problem 3.9, p. 60; answer p. 698).</p>`,
  quiz: {
    question: `Rabbits: <b>B</b> gives black fur and <b>b</b> brown; a second
      independent gene has <b>R</b> for long fur and <b>r</b> for short. A rabbit
      homozygous for long black fur is crossed with a short brown one, and the
      offspring are crossed with each other. Among the second-generation rabbits with
      long black fur, what fraction are homozygous at both genes? (Problem 3.7, p. 59.)`,
    options: [
      { label: "1/16", correct: false,
        why: "1/16 is the share of all the offspring that are BB RR. The question asks "
          + "for the share among the long black ones only, which is a smaller pool." },
      { label: "1/9", correct: true,
        why: "9/16 of the offspring are long and black, and 1/16 of all of them are "
          + "BB RR, so BB RR is (1/16) / (9/16) = 1/9 of the long black ones. Set both "
          + "parents heterozygous on the bench and count: the long black block has nine "
          + "wells, and only one of them holds the double homozygote." },
      { label: "1/4", correct: false,
        why: "1/4 would be right for one gene on its own. With two genes the chance "
          + "that both are homozygous dominant, given that both show the dominant "
          + "phenotype, is (1/3) x (1/3)." },
    ],
  },
  recap: `<p>A gene's two copies separate; independent genes assort without reference to
    each other; and probabilities multiply. The 9:3:3:1 pattern is just (3:1) &times;
    (3:1), which is why it survives in any cross where both genes are heterozygous in
    both parents.</p>`,
  next: `Real counts never land exactly on 9:3:3:1. The next bench decides how far off a
    count may be before the hypothesis is in trouble.`,
}));

/* ---- Chapter 3, problem 2: the chi-square test ---- */
BLOCKS.push(problemBlock({
  id: "fig-chi",
  figure: "chiSquare",
  chapter: "Chapter 3, Mendelism",
  number: "Problems 3.3, 3.11, 3.13 and Figure 3.11",
  page: "problems on pp. 59-60, figure on p. 51, answers on pp. 697-698",
  title: "How far off is too far off",
  hint: "Drag a count and watch the needle",
  statement: `
    <p>A geneticist crosses wild grey mice with white albino mice. Every offspring is
    grey. Those offspring are crossed with each other and give <b>198 grey and 72
    white</b>. If coat colour is one gene with a dominant grey allele, the second
    generation should be 3 grey : 1 white, which for 270 mice means 202.5 and 67.5.
    The counts are close but not exact. Is the hypothesis in trouble?</p>
    <p class="book">The book's answer: chi-square is 0.496 on one degree of freedom,
    which is not significant at the five percent level, so the data are consistent with
    the hypothesis.</p>
    <p class="note">The bench works with the exact expected numbers, 202.5 and 67.5,
    and gets <b>0.40</b>. The printed 0.496 comes from rounding the expected numbers to
    whole mice, 203 and 67, first. Both are far below the critical value of 3.841, so
    the verdict is the same; the lesson keeps the exact figure.</p>`,
  predictQ: `The bench starts on the mouse data. Suppose you raise the white count from
    72 towards 120 while leaving the grey count alone. Two things change at once: the
    gap between observed and expected, and the expected numbers themselves. Which way
    does the needle move, and does it move smoothly?`,
  predictA: `<p>The needle climbs, slowly at first and then much faster, because every
    deviation is squared. It passes the stop pin at 86 white, where chi-square reaches 3.841, and by 120 white it reads 27.5. Note what did not
    change: the number of classes, so the degrees of freedom and the stop pin stay
    exactly where they were.</p>`,
  keys: [
    { mark: "lit", label: "What was counted: the height in each glass column" },
    { mark: "raised", label: "What the hypothesis expects: the pointer beside each column" },
    { mark: "edge", label: "The stop pin on the dial: the five percent critical value" },
  ],
  caption: "Each column holds one phenotype class. The pointer on the post beside it "
    + "marks the number the hypothesis expects. The dial adds one term per class, each "
    + "a squared gap divided by its own expected number, and the stop pin on the face "
    + "is the five percent critical value for the current degrees of freedom.",
  presets: `<div class="presets">
      <span>Load a count from the book:</span>
      <button type="button" data-preset='{"ratio":"3:1","n0":198,"n1":72,"n2":0,"n3":0}'>Mice, 3.3</button>
      <button type="button" data-preset='{"ratio":"1:1","n0":30,"n1":20,"n2":0,"n3":0}'>Peas, 3.13</button>
      <button type="button" data-preset='{"ratio":"9:3:3:1","n0":315,"n1":108,"n2":101,"n3":32}'>Mendel's dihybrid, Fig 3.11</button>
      <button type="button" data-preset='{"ratio":"9:3:3:1","n0":70,"n1":23,"n2":46,"n3":19}'>DeVries's campion, Fig 3.11</button>
      <button type="button" data-preset='{"ratio":"1:1:1:1","n0":31,"n1":26,"n2":27,"n3":26}'>Mendel's testcross, 3.12</button>
      <button type="button" data-preset='{"ratio":"2:1","n0":54,"n1":30,"n2":0,"n3":0}'>Yellow mice, p. 59</button>
      <button type="button" data-preset='{"ratio":"3:1","n0":72,"n1":8,"n2":0,"n3":0}'>Shepherd's purse, 3.14</button>
    </div>`,
  extras: `<p class="verdict good" data-verdict></p>`,
  theory: `
    <p>The statistic is</p>
    <p class="eq">&chi;&sup2; = &sum; (observed &minus; expected)&sup2; / expected</p>
    <p>summed over the classes (p. 52). Squaring stops a shortfall in one class
    cancelling a surplus in another. Dividing by the expected number scales each term,
    so that being eight mice short of ten matters far more than being eight short of a
    thousand.</p>
    <p>The <b>degrees of freedom</b> are the number of classes minus one, because once
    you know the total and all but one class, the last one is fixed. Each number of
    degrees of freedom has its own five percent critical value (Table 3.2, p. 52): 3.841
    for one, 5.991 for two, 7.815 for three. A chi-square above the critical value means
    results this far off would turn up by chance less than one time in twenty, which is
    the point at which you look for a mistake in the experiment, or doubt the
    hypothesis.</p>
    <p>Two things the test does not do. It never proves a hypothesis; a small
    chi-square only says the data are consistent with it. And it rejects a true
    hypothesis one time in twenty by construction, so a single significant result is a
    reason to look harder, not a verdict.</p>
    <p>Load DeVries's campion data and the needle swings past the pin: chi-square is
    about 23 on three degrees of freedom. DeVries presented those numbers in 1905 as
    support for Mendel's ideas, without running the test. The book's comment is that he
    reached the right conclusion for the wrong reason.</p>
    <p>Two of the presets show the test earning its keep. The yellow-mouse count,
    54 yellow to 30 agouti, fails against 3:1 but fits 2:1 once you allow that the
    homozygous yellow embryos die (p. 59). The shepherd's purse count, 72 triangular to
    8 ovoid, fails 3:1 and fits 15:1, which is the clue that two genes, not one, control
    the capsule, as Chapter 4 explains.</p>`,
  quiz: {
    question: `A cross is tested against 9:3:3:1 and gives a chi-square of 5.0. Another
      is tested against 3:1 and also gives 5.0. Which hypotheses survive?
      (Problem 3.11, p. 60.)`,
    options: [
      { label: "Both survive", correct: false,
        why: "The 9:3:3:1 test has three degrees of freedom and a critical value of "
          + "7.815, so 5.0 survives. The 3:1 test has one degree of freedom and a "
          + "critical value of 3.841, so 5.0 does not." },
      { label: "Only the 9:3:3:1 hypothesis survives", correct: true,
        why: "The same chi-square means different things at different degrees of "
          + "freedom. Four classes give three degrees of freedom and a critical value "
          + "of 7.815; two classes give one degree of freedom and 3.841. Switch the "
          + "ratio selector on the bench and watch the stop pin move while the counts "
          + "stay put." },
      { label: "Only the 3:1 hypothesis survives", correct: false,
        why: "It is the other way round. More classes means a larger critical value, "
          + "because there are more terms for chance to act on." },
      { label: "Neither survives", correct: false,
        why: "5.0 is below 7.815, the critical value for three degrees of freedom, so "
          + "the four-class hypothesis is not rejected." },
    ],
  },
  recap: `<p>Square the gaps, scale each by what was expected, add them up, and compare
    with the critical value for the number of classes minus one. Nothing about the test
    is specific to genetics; what is specific is that Mendelian hypotheses predict exact
    ratios, which is what makes them testable at all.</p>`,
  next: `Chapter 4 is full of crosses whose ratios are not 9:3:3:1 at all: 9:7, 15:1,
    12:3:1. The next bench shows where those come from.`,
}));

/* ---- Chapter 4, problem 1: epistasis ---- */
BLOCKS.push(problemBlock({
  id: "fig-pigment",
  figure: "pigment",
  chapter: "Chapter 4, Extensions of Mendelism",
  number: "Problems 4.19, 4.21 and 4.27, with the worked cases on pp. 73-75",
  page: "problems on pp. 86-87, answers on p. 699",
  title: "When one gene stands over another",
  hint: "Change a genotype and watch the gates",
  statement: `
    <p>Summer squash: a plant carrying the dominant allele <b>C</b> bears white fruit.
    A plant homozygous for <b>c</b> bears coloured fruit, and then a second,
    independently assorting gene decides the colour: with <b>G</b> the fruit is yellow,
    and with <b>gg</b> it is green. Cross two plants heterozygous at both genes. What
    appears, and in what proportions?</p>
    <p class="book">The book's answer: 12/16 white, 3/16 yellow and 1/16 green.</p>
    <p>The explanation is a pathway. A colourless precursor is turned into yellow
    pigment, and the yellow pigment is turned into green. The <b>C</b> allele blocks the
    first step and the <b>G</b> allele blocks the second. Block the first step and
    nothing is made at all, whatever the second gene says: that is why twelve of the
    sixteen are white.</p>`,
  predictQ: `The flume starts on the squash pathway with both genes heterozygous, so both
    steps are blocked and the fruit is white. Set the first gene to two recessive
    alleles. Which gates move, and does the ratio in the pans change?`,
  predictA: `<p>The first gate lifts, because nothing is blocking the first step any
    more, and the precursor now reaches the second channel. The second gate is still
    held shut by the dominant allele of the second gene, so the run stops there and the
    plant is yellow. The pans are not set by this one plant: they show the ratio in the
    whole second generation, which stays 12 : 3 : 1 because that depends on the pathway,
    not on which single plant is on the bench.</p>`,
  keys: [
    { mark: "lit", label: "A gate that is open, and the pan this plant fills" },
    { mark: "raised", label: "The pair of pucks beside each gate: that gene's two alleles" },
    { mark: "edge", label: "The inhibitor bar on its guides" },
  ],
  caption: "Each gene controls one step of a pathway. Where a dominant allele makes an "
    + "enzyme, the gate opens; where a dominant allele makes an inhibitor, the bar "
    + "drops and blocks the step. Which pan fills is what the plant on the bench shows; "
    + "the ratio under the figure is the whole second generation from the same rules.",
  theory: `
    <p>Epistasis is one gene standing over another: an allele of one gene decides the
    phenotype whatever the other gene is carrying (p. 72). It is not a new kind of
    inheritance. Every cross here still segregates and still assorts independently, and
    the underlying genotypes are still in a 9:3:3:1 pattern. What changes is how many of
    those sixteen cells look alike.</p>
    <table class="ratios">
      <thead><tr><th>Pathway</th><th>F2 ratio</th><th>Why</th></tr></thead>
      <tbody>
        <tr><td>Sweet pea, p. 73</td><td>9 : 7</td>
          <td>Two steps in one line. A dominant allele of each gene is needed, so the
          three classes that lack either one look the same.</td></tr>
        <tr><td>Shepherd's purse, p. 74</td><td>15 : 1</td>
          <td>Two pathways that do the same job. Either one is enough, so only the
          double recessive is different.</td></tr>
        <tr><td>Summer squash, pp. 74-75</td><td>12 : 3 : 1</td>
          <td>A dominant inhibitor on the first step. Twelve of the sixteen carry it
          and all look alike.</td></tr>
        <tr><td>Fruit fly eyes, problem 4.21</td><td>9 : 3 : 3 : 1</td>
          <td>Two separate pigments, both visible. No gene stands over the other, so
          nothing collapses.</td></tr>
      </tbody>
    </table>
    <p>Read it the other way round and the ratio becomes evidence. In problem 4.27
    (p. 87) two true-breeding white-flowered strains give an all-red first generation
    and then <b>177 red : 142 white</b>. Against 3:1 that count is hopeless; against 9:7
    it fits comfortably. So flower colour needs a dominant allele at each of two genes,
    and each white strain was homozygous recessive at a different one: a pathway with
    two steps. The chi-square bench will test either reading.</p>
    <p>Problem 4.23 (pp. 86-87; answer p. 699) adds a third gene and gives <b>9 black :
    39 gray : 16 white</b> out of 64. The pattern holds: the first gene makes grey
    pigment from white, the second makes black from grey, and a dominant allele of the
    third blocks the second step.</p>`,
  quiz: {
    question: `A cross between two plants heterozygous at two genes gives a second
      generation in which 15 of every 16 plants look alike and 1 in 16 is different.
      What does that say about the two genes?`,
    options: [
      { label: "One gene is epistatic to the other through an inhibitor", correct: false,
        why: "A dominant inhibitor on the first step gives 12 : 3 : 1, because the "
          + "twelve that carry it look alike and the other four split 3 : 1." },
      { label: "Either gene alone is enough to produce the phenotype", correct: true,
        why: "15 : 1 means two pathways that do the same job. Only a plant homozygous "
          + "recessive at both, one well out of sixteen, has neither pathway and shows "
          + "the other phenotype. That is the shepherd's purse case on p. 74." },
      { label: "Both genes are needed, one after the other", correct: false,
        why: "That gives 9 : 7, because the seven that lack a dominant allele at either "
          + "gene all look the same." },
      { label: "The two genes are linked", correct: false,
        why: "Linkage changes the proportions of gametes, not how many genotype classes "
          + "look alike. A clean ratio out of sixteen is a sign of independent "
          + "assortment, not of linkage." },
    ],
  },
  recap: `<p>The underlying Mendelian machinery never changes. Epistasis only changes
    which genotypes end up looking the same, and the ratio tells you where in the
    pathway each gene acts.</p>`,
  next: `Chapter 4 also treats pedigrees, and with them the question of how closely two
    parents are related. The next bench measures that.`,
}));

/* ---- Chapter 4, problem 2: the inbreeding coefficient ---- */
BLOCKS.push(problemBlock({
  id: "fig-inbreeding",
  figure: "inbreeding",
  chapter: "Chapter 4, Extensions of Mendelism",
  number: "Problems 4.29, 4.31 and 4.33",
  page: "problems on pp. 87-88, answers on p. 699",
  title: "Counting the steps between two relatives",
  hint: "Change the pedigree and watch the carriages",
  statement: `
    <p>When two parents share an ancestor, their child can carry two copies of a gene
    that are the same copy twice over, passed down both sides of the family from that
    ancestor. The inbreeding coefficient <b>F</b> is the probability that this has
    happened at a given gene.</p>
    <p>Problem 4.29 gives three pedigrees and asks for F in each: a child of first
    cousins once removed, a child of second cousins, and a child of half first
    cousins.</p>
    <p class="book">The book's answers: 1/32, 1/32 and 1/64.</p>`,
  predictQ: `The staircase starts on one loop of five individuals, the first of those
    three pedigrees. Add a second loop of the same length. Does F double, and does the
    left-hand staircase move at all?`,
  predictA: `<p>F doubles, from 1/32 to 1/16, because each loop contributes its own
    (1/2)<sup>n</sup> and they add. The left-hand staircase does not move: the two loops
    are independent paths and neither changes the other's length. Two common ancestors
    is exactly what distinguishes full siblings from half siblings, and it is why their
    children differ by a factor of two.</p>`,
  keys: [
    { mark: "lit", label: "The carriage on each staircase, and the blocks it loads on the beam" },
    { mark: "raised", label: "Treads that halve in height: one per individual in the loop" },
    { mark: "edge", label: "The pre-load knob for a common ancestor who is inbred too" },
  ],
  caption: "Every step down a staircase halves the height, because every transmission "
    + "from parent to child halves the chance that a particular gene copy is the one "
    + "passed on. A loop with n individuals puts the carriage at one half to the power "
    + "of n. The beam adds the loops; the dial reads F.",
  theory: `
    <p>Draw the pedigree so that each individual is two dots, its two gene copies, and
    find the <b>common ancestor</b>: someone who reaches the child down both of its
    parents. The two paths from that ancestor to the child form an <b>inbreeding
    loop</b>. Count the individuals in the loop, not counting the child itself, and call
    it <i>n</i>. Then</p>
    <p class="eq">F = &sum; (1/2)<sup>n</sup> &times; (1 + F<sub>CA</sub>)</p>
    <p>with one term per loop (pp. 79-81). Each (1/2) is one transmission: the chance
    that a particular copy, rather than the other one, is the one handed on. The sum is
    over loops because a child may have more than one common ancestor. A child of full
    siblings has two loops of three, so F = 1/8 + 1/8 = 1/4; a child of half siblings has
    one loop of three, so F = 1/8.</p>
    <p>The correction (1 + F<sub>CA</sub>) is for a common ancestor who is itself inbred.
    Its own two copies may already be identical, which gives another route to the same
    outcome. The book's worked case on p. 81 has F<sub>CA</sub> = 1/8, so
    F = (1/8)(1 + 1/8) = 9/64.</p>
    <p>F is not a curiosity. In the United States the incidence of phenylketonuria is
    about 1 in 10,000 among the children of unrelated parents and about 7 in 10,000
    among the children of first cousins, whose F is 1/16 (p. 81). The reason appears in
    Chapter 23: inbreeding changes genotype frequencies to p&sup2; + pqF, 2pq &minus;
    2pqF and q&sup2; + pqF, so every rare recessive homozygote becomes commoner by the
    same pqF. The gamete pool bench below has that clamp on it.</p>
    <p>F has a close relative. The <b>coefficient of relationship</b> between two
    individuals is twice the inbreeding coefficient of an imaginary child of theirs.
    Problem 4.31 (p. 88; answer p. 699) sets up two couples of unrelated half-sibling
    pairs and asks what their children share: two loops of five give F = 1/16, so the
    coefficient of relationship is <b>1/8</b>, which is half of what first cousins
    share.</p>
    <p>And inbreeding has a measurable cost. In problem 4.33 (p. 88; answer p. 699) a
    randomly pollinated maize strain has ears 24 cm long; after one generation of
    self-fertilisation, where F = 1/2, they are 20 cm. Ear length falls as a straight
    line in F, so the slope is 4 cm per half, that is 8 cm per unit of F. A second
    generation of selfing takes F to (1/2)(1 + 1/2) = 3/4 &mdash; the same correction
    term, because the parent is now inbred itself &mdash; and predicts ears of
    <b>18 cm</b>.</p>`,
  quiz: {
    question: `A child of first cousins has F = 1/16, from two loops of five. What is F
      for a child of double first cousins, whose parents are first cousins through both
      sets of grandparents and so share four common ancestors?`,
    options: [
      { label: "1/16, unchanged", correct: false,
        why: "Each common ancestor adds its own loop, and the loops add. Four of them "
          + "cannot give the same answer as two." },
      { label: "1/8", correct: true,
        why: "Four loops of five give 4 x (1/2)^5 = 4/32 = 1/8, twice the first-cousin "
          + "figure. Set the staircase to five steps with two loops to see 1/16, then "
          + "read off what doubling the loops again would do." },
      { label: "1/32", correct: false,
        why: "1/32 is one loop of five. Adding ancestors raises F, it does not lower "
          + "it." },
      { label: "1/4", correct: false,
        why: "1/4 would need eight loops of five, or two loops of three. Double first "
          + "cousins have four loops of five." },
    ],
  },
  recap: `<p>Find the common ancestors, count the individuals in each loop, take one half
    to that power, correct for an inbred ancestor, and add. That number predicts how much
    commoner homozygotes will be, and how far a trait that suffers from inbreeding will
    fall.</p>`,
  next: `So far every pair of genes has assorted independently. Chapter 7 asks what
    happens when two genes ride the same chromosome.`,
}));

/* ---- Chapter 7: three-point mapping ---- */
BLOCKS.push(problemBlock({
  id: "fig-mapping",
  figure: "mapping",
  chapter: "Chapter 7, Linkage, crossing over and chromosome mapping",
  number: "Figures 7.12-7.13 and problems 7.21, 7.23 and 7.29",
  page: "figures on pp. 142-145, problems on pp. 160-161, answers on p. 701",
  title: "Three genes on one chromosome",
  hint: "Change a bin and watch the shuttles",
  statement: `
    <p>C. B. Bridges and T. M. Olbrycht crossed wild-type fruit flies with females
    carrying three recessive mutations on the X chromosome: <b>scute</b> bristles,
    <b>echinus</b> eyes and <b>crossveinless</b> wings. The offspring were crossed in a
    way equivalent to a testcross, and 3248 of the next generation were sorted into
    eight classes.</p>
    <p>Two classes were large, 1158 and 1455, and matched the chromosomes the mothers
    had started with. Four were moderate: 163, 130, 192 and 148. Two held a single fly
    each. From these eight numbers, the problem is to work out which gene sits in the
    middle, how far apart the genes are, and whether one crossover affects the chance of
    another nearby.</p>
    <p class="book">The book's answer: the order is scute, echinus, crossveinless;
    scute to echinus is 9.1 cM and echinus to crossveinless is 10.5 cM, so scute to
    crossveinless is 19.6 cM. Double crossovers were expected at 0.0095 and seen at
    0.0006, so the coefficient of coincidence is 0.063 and interference is 0.937.</p>`,
  predictQ: `The bench starts on Bridges and Olbrycht's counts, with one fly in each
    double crossover bin. Raise both of those bins to 30 flies each. What happens to the
    two cM dials, and what happens to the small coincidence dial?`,
  predictA: `<p>Both cM dials rise a little, 9.1 to 10.7 and 10.5 to 12.1, because each double crossover carries one exchange in each region and so counts towards both distances. The small dial rises a great deal, from 0.06 to about 1.4: the two rare classes are the only evidence about interference, so they dominate it, and above 1 they would be saying that crossovers in the two regions encourage each other rather than suppressing each other. The gene order does not change, because the
    double crossover classes are still the smallest two and still have echinus swapped.
    This is why a three-point cross is worth running: the two rarest flies in 3248 carry
    nearly all the information about whether crossovers are independent.</p>`,
  keys: [
    { mark: "lit", label: "The two double crossover bins, and the shuttles on the rail" },
    { mark: "raised", label: "Eight bins: two parental, four single crossover, two double" },
    { mark: "edge", label: "Knurled marker posts at the three gene positions" },
  ],
  caption: "The rail is the chromosome and the three knurled posts are the genes. The "
    + "shuttle in each region sits as far along as that region's recombinants are "
    + "frequent, which is the region's length in centiMorgans. The small dial compares "
    + "the double crossovers seen with the number two independent crossovers would give.",
  extras: `<div class="side">
      <div class="plot-host"></div>
      <p class="plot-note">Why a long map and a recombination frequency part company
      (p. 146). Map distance counts crossovers; recombination counts only whether the
      end markers changed sides, and a second crossover puts them back. Past about 50 cM
      the measured frequency flattens at 0.5, which is why Bridges and Olbrycht's scute
      and forked, 66.8 cM apart on the map, recombined at exactly 50 percent. The marker
      on the curve is the current map distance between the outside genes.</p>
    </div>`,
  theory: `
    <p>Two genes on the same chromosome travel together unless a crossover separates
    them, so a testcross gives two common classes, the parental ones, and two rare
    recombinant ones. The <b>map distance</b> between two points is the average number
    of crossovers between them (p. 141), and one map unit, the centiMorgan, is one
    crossover per hundred chromosomes coming out of meiosis.</p>
    <p>With three genes, two things come free.</p>
    <p><b>The order.</b> A double crossover swaps the middle gene with respect to the two
    outside ones and leaves the outside pair as they were. Compare a double crossover
    class with a parental one: whichever gene has changed sides is the one in the
    middle. On Bridges and Olbrycht's data the two single-fly classes have echinus
    swapped, so echinus is in the middle.</p>
    <p><b>Interference.</b> If crossovers in neighbouring regions happened
    independently, double crossovers would turn up at the product of the two region
    frequencies: 0.091 &times; 0.105 = 0.0095, which over 3248 flies is about 31. Two
    were seen. The <b>coefficient of coincidence</b> c is seen divided by expected, and
    <b>interference</b> is I = 1 &minus; c. Here c = 0.063, so a crossover suppresses
    another nearby almost completely. Interference is strong under about 20 cM and
    weakens over longer stretches (p. 145).</p>
    <p>Both double crossover classes count towards both distances, because each of them
    carries one exchange in region I and one in region II. Leave them out and both
    distances come out short.</p>
    <p>Load the other three datasets to see the method hold. Problem 7.21 gives a very
    tight map, y &mdash; 1.5 &mdash; w &mdash; 4.1 &mdash; ec, where the two double
    crossover classes were not seen at all, which is itself the evidence for the order.
    Problem 7.23 gives st &mdash; 16.3 &mdash; ss &mdash; 14.0 &mdash; e with c = 0.789,
    so over 30 cM interference has almost gone. Problem 7.29 gives b &mdash; 20.6
    &mdash; a &mdash; 14.0 &mdash; c.</p>
    <p class="note">On problem 7.23 the book asks for the scarlet-to-ebony distance and
    prints 30.3 cM, which is the sum of the two regions with the double crossovers
    counted twice, exactly as the bench computes it. Its region I figure, 16.3 cM, is
    not printed separately in the answer, but it follows from the same numbers and from
    the answer's own coefficient of coincidence, 0.018 / (0.163 &times; 0.140) = 0.789.</p>`,
  quiz: {
    question: `In a three-point testcross the two rarest classes are found to carry the
      same alleles as the two commonest ones at the outside genes, but the opposite
      allele at the gene you had assumed sits on the left. What should you conclude?`,
    options: [
      { label: "The data are faulty", correct: false,
        why: "Nothing is wrong with the data. This is the normal signature of a double "
          + "crossover, and it is telling you the order." },
      { label: "The gene you put on the left is really in the middle", correct: true,
        why: "A double crossover switches the middle gene and leaves the outside pair "
          + "alone, so the gene whose allele swapped is the middle one. Load problem "
          + "7.21 on the bench: the two unseen classes establish that white sits "
          + "between yellow and echinus." },
      { label: "The three genes are on different chromosomes", correct: false,
        why: "Genes on different chromosomes would give eight classes of roughly equal "
          + "size. Two very large classes mean the genes travel together." },
      { label: "Interference is complete", correct: false,
        why: "Complete interference would mean no double crossovers at all. Here they "
          + "exist, which is how the order was read in the first place." },
    ],
  },
  recap: `<p>Rank the eight classes. The two biggest are parental; the two smallest are
    double crossovers, and they name the middle gene. Each region's distance is its
    recombinants, the double crossovers included, over the total. Compare the double
    crossovers seen with the product of the two frequencies and you have interference.</p>`,
  next: `Chapters 3 to 7 follow genes through families. Chapter 23 asks what the same
    genes do across a whole population.`,
}));

/* ---- Chapter 23, problem 1: Hardy-Weinberg ---- */
BLOCKS.push(problemBlock({
  id: "fig-pool",
  figure: "pool",
  chapter: "Chapter 23, Population genetics",
  number: "The M-N worked case on p. 637, with problems 23.1 to 23.23",
  page: "worked case on pp. 635-639, problems on pp. 653-654, answers on pp. 737-738",
  title: "Genotypes from allele frequencies",
  hint: "Drag the vane and watch the wells",
  statement: `
    <p>A sample of 6129 people was typed for the M-N blood group, which is one gene with
    two codominant alleles. The counts were <b>1787 M, 3039 MN and 1303 N</b>. Every
    genotype is visible here, so the allele frequencies can simply be counted: each M
    person carries two copies of the M allele and each MN person carries one.</p>
    <p>The question is whether the three genotype numbers are the ones random mating
    would produce from those allele frequencies.</p>
    <p class="book">The book's answer: p = 0.5395 and q = 0.4605; the principle predicts
    about 1784, 3045 and 1300 people; chi-square is 0.0223 on one degree of freedom,
    far below 3.841, so the sample is consistent with random mating.</p>
    <p class="note">The bench computes chi-square from the exact predicted numbers and
    gets <b>0.027</b>. The printed 0.0223 comes from rounding the genotype frequencies
    to four decimals before scaling them to the sample. The conclusion is identical.</p>`,
  predictQ: `The bench starts on the M-N sample with the clamp open. Close the clamp to
    F = 0.5. Which pins rise, which fall, and what happens to the vane?`,
  predictA: `<p>The two heterozygote pins fall by half and both homozygote pins rise;
    each homozygote gains exactly half of what the heterozygotes lost, so the four pins
    still add to one. The vane does not move at all, because inbreeding does not change
    allele frequencies. That is the whole point: the same alleles, differently packaged.
    Only selection, mutation, migration and drift move the vane.</p>`,
  keys: [
    { mark: "lit", label: "The two heterozygote wells, which the clamp squeezes" },
    { mark: "raised", label: "A pin per well: that genotype's frequency" },
    { mark: "edge", label: "The vane across the tank, standing at the allele frequency p" },
  ],
  caption: "The tank holds the population's gametes and the vane divides them between "
    + "the two alleles. The four wells are the four ways a sperm and an egg can meet. "
    + "The clamp across the heterozygote wells is the inbreeding coefficient: what it "
    + "takes from them it gives to the homozygotes, half to each.",
  extras: `<div class="side">
      <div class="plot-host"></div>
      <p class="plot-note">The frequency of heterozygotes against p. It peaks at
      p = 0.5, where 2pq = 0.5, and falls away on both sides: the most variable
      population is the most evenly balanced one (problem 23.11, p. 654). Closing the
      clamp lowers the whole curve in proportion to F. The marker shows where the vane
      currently stands.</p>
    </div>
    <p class="caution">The square root that turns one in ten thousand into a carrier
      frequency of one in fifty is a statement about a whole population, not about any
      person in it. It assumes random mating with respect to that gene, and it says
      nothing about whether a particular individual carries the allele. A real carrier
      question is answered by testing that person, not by this arithmetic.</p>`,
  theory: `
    <p>Let the two alleles have frequencies p and q, with p + q = 1. If the population
    mates at random with respect to this gene, the next generation's genotypes are the
    random union of gametes:</p>
    <p class="eq">p&sup2; : 2pq : q&sup2;</p>
    <p>which is the expansion of (p + q)&sup2; (p. 636). There are two ways to make a
    heterozygote, which is where the 2 comes from. If those zygotes all survive equally,
    the frequencies stay put, generation after generation: the <b>Hardy-Weinberg
    equilibrium</b>.</p>
    <p>Run it backwards and it becomes useful. Phenylketonuria affects about 1 in 10,000
    people in the United States (p. 637). Carriers and normal homozygotes cannot be told
    apart, so the alleles cannot be counted; but the affected people are the q&sup2;
    class, so q = &radic;0.0001 = 0.01, and carriers are 2pq = 2(0.99)(0.01) = 0.0198.
    About one person in fifty carries the allele, five hundred times as many as are
    affected by it. That is the general lesson about rare recessives: nearly all the
    copies are hidden in heterozygotes, which is why selection against the affected
    homozygotes barely touches the allele frequency (problem 23.21, p. 654).</p>
    <p>For an X-linked gene the allele frequencies are read off the males, who carry one
    copy, and then applied to the females (p. 638). In northern European populations
    about 12 percent of men are colour blind, so q = 0.12 and q&sup2; = 0.0144 of women
    are, about one in seventy: a rare phenotype in one sex and a common one in the
    other, from one allele frequency.</p>
    <p class="note">The book's own table on p. 638 prints that last figure as 0.02. But
    0.12&sup2; = 0.0144. The three printed female frequencies, 0.77, 0.21 and 0.02, were
    each rounded so that they would add to 1.00. This lesson keeps 0.0144.</p>
    <p>Mating is only random with respect to the gene in question, and plenty of things
    break the assumption (p. 638): consanguineous mating, unequal survival, a population
    that is really several partly separate ones, and recent migration between
    populations with different frequencies. Consanguineous mating is the one with a
    number attached. With an inbreeding coefficient F, the frequencies become
    p&sup2; + pqF, 2pq &minus; 2pqF and q&sup2; + pqF: homozygotes up, heterozygotes
    down, by the same pqF each way, and allele frequencies unchanged. At F = 1 the
    heterozygotes are gone and the two homozygotes are simply p and q.</p>`,
  quiz: {
    question: `In a population at Hardy-Weinberg equilibrium, 0.0004 of people have a
      recessive condition. How common are carriers? (Problem 23.3, p. 653.)`,
    options: [
      { label: "About 0.02, the same as the allele frequency", correct: false,
        why: "0.02 is q, the allele frequency, which is the square root of 0.0004. "
          + "Carriers are 2pq, which is about twice that." },
      { label: "About 0.04", correct: true,
        why: "q = sqrt(0.0004) = 0.02, so carriers are 2pq = 2(0.98)(0.02) = 0.0392, "
          + "about one person in twenty-five. Nearly a hundred times as many people "
          + "carry the allele as show the condition. Set the vane to p = 0.98 on the "
          + "bench and read the heterozygote pins." },
      { label: "About 0.0008, twice the frequency of affected people", correct: false,
        why: "That would be true if carriers were somehow proportional to the affected. "
          + "They are not: the affected are q squared and carriers are 2pq, so as q "
          + "falls the ratio between them grows." },
      { label: "It cannot be worked out without counting carriers", correct: false,
        why: "That is exactly what the principle buys you. One observable frequency, "
          + "the recessive homozygotes, gives q, and q gives everything else, as long "
          + "as mating is random with respect to the gene." },
    ],
  },
  recap: `<p>Square the allele frequencies to get the genotype frequencies; take a square
    root to go back. Inbreeding repacks the same alleles into more homozygotes without
    changing p. Everything in this chapter that does change p is a force: selection,
    mutation, migration, drift.</p>`,
  next: `The next bench puts those forces to work.`,
}));

/* ---- Chapter 23, problem 2: selection, drift, equilibria ---- */
BLOCKS.push(problemBlock({
  id: "fig-selection",
  figure: "selection",
  chapter: "Chapter 23, Population genetics",
  number: "The worked case on p. 643, with problems 23.21, 23.27 and 23.29",
  page: "worked case on pp. 641-650, problems on pp. 654-655, answers on pp. 737-738",
  title: "What moves an allele frequency",
  hint: "Drag a weight or the generation count",
  statement: `
    <p>An insect species has a gene with two alleles. The dominant allele <b>A</b> makes
    the insect dark and the recessive <b>a</b> makes it light. In a forest, the dark
    form survives better, so the light homozygotes are at a disadvantage: their relative
    fitness is 1 &minus; s, with s = 0.1, against 1 for the other two genotypes.</p>
    <p>Starting from p = q = 0.5 and Hardy-Weinberg frequencies, what is the frequency of
    the recessive allele after one generation of selection?</p>
    <p class="book">The book's answer: average fitness is 0.975; the three genotypes
    contribute 0.256, 0.513 and 0.231 of the next generation; and q falls from 0.500 to
    <b>0.487</b>.</p>`,
  predictQ: `The engine starts on that case. Now lower the heterozygote's weight too, to
    the same 0.9 as the recessive homozygote, so that only AA is fully fit. Does the
    allele disappear faster, and by how much?`,
  predictA: `<p>Very much faster. Selecting against the heterozygote as well means
    selection can reach every copy of the allele, not just the ones that happen to be
    paired up. In the original case q takes 207 generations to fall below 0.05, because once the allele is rare almost every copy of it is hidden in a heterozygote where selection cannot see it. With the heterozygote penalised too it takes 37. Drag the generation control to compare the two traces.</p>`,
  keys: [
    { mark: "lit", label: "The three fitness weights, the pawl and the pen" },
    { mark: "raised", label: "A weight hangs lower the less fit its genotype is" },
    { mark: "edge", label: "The ratchet wheel: one tooth a generation" },
  ],
  caption: "Three weights set the relative fitnesses of the three genotypes; the ratchet "
    + "turns one tooth a generation, and the pen draws the frequency of the recessive "
    + "allele across the chart. Watch it fall to nothing, climb to fixation, or settle "
    + "part way and stay there.",
  presets: `<div class="presets">
      <span>Load a case from the book:</span>
      <button type="button" data-preset='{"p":0.5,"wAA":1,"wAa":1,"waa":0.9,"gens":1}'>Forest habitat, p. 643</button>
      <button type="button" data-preset='{"p":0.5,"wAA":0.9,"wAa":0.9,"waa":1,"gens":1}'>Field habitat, p. 643</button>
      <button type="button" data-preset='{"p":0.98,"wAA":1,"wAa":1,"waa":0,"gens":1}'>Cystic fibrosis, 23.21</button>
      <button type="button" data-preset='{"p":0.8,"wAA":0.75,"wAa":1,"waa":0,"gens":60}'>Sickle cell, 23.27</button>
      <button type="button" data-preset='{"p":0.5,"wAA":0,"wAa":1,"waa":0.5,"gens":60}'>Heterozygote advantage, p. 648</button>
    </div>`,
  extras: `<div class="side">
      <div class="plot-host"></div>
      <p class="plot-note">The frequency of the recessive allele over 200 generations,
      from the current fitnesses. The marker is the generation the ratchet has reached.</p>
    </div>`,
  theory: `
    <p><b>Fitness</b> is the ability to survive and reproduce, written w. Only the ratios
    matter, so the fittest genotype is given w = 1 and the others are written 1 &minus; s,
    where s is the <b>selection coefficient</b> (p. 642). Each generation, a genotype
    contributes gametes in proportion to its frequency times its fitness; divide those
    contributions by their sum, the average fitness, and read the new allele frequency
    off the shares.</p>
    <p>Three outcomes, and the engine shows each.</p>
    <p><b>One allele is driven out.</b> With the recessive homozygote at a disadvantage
    the allele falls towards zero, but slowly, and slower the rarer it gets. Problem
    23.21 (p. 654; answer pp. 737-738) is the extreme case: cystic fibrosis, where the
    affected homozygotes historically did not reproduce at all, so s = 1. With q = 0.02,
    one full generation of the strongest selection there is takes the incidence from
    0.000400 to 0.000384. Almost every copy of the allele is in a heterozygote, where
    selection cannot reach it.</p>
    <p><b>Both alleles are kept.</b> If the heterozygote is the fittest genotype, with
    AA at 1 &minus; s and aa at 1 &minus; t, selection pulls both ways at once and
    settles at p = t / (s + t) and q = s / (s + t) (p. 648). Sickle-cell disease is the
    standard case. The HBB<sup>S</sup> homozygotes historically did not survive, so
    s = 1, yet in parts of West Africa the allele sits at 0.2, because heterozygotes
    resist malaria better than the other homozygotes do. Problem 23.27 (p. 655; answer
    p. 738) asks what that implies about the ordinary homozygotes, and the answer is
    t = 0.25: they are 25 percent less fit than heterozygotes where malaria is endemic.
    The book's own worked version on p. 649 uses p = 0.1 and gets t = 0.11.</p>
    <p><b>Mutation keeps replacing what selection removes.</b> Mutation introduces a
    deleterious recessive at rate u and selection removes it at rate sq&sup2;. Setting
    the two equal gives q = &radic;(u / s) (p. 650). For a recessive lethal with
    u = 10<sup>-6</sup>, that is q = 0.001 (problem 23.29, p. 655). And the same
    arithmetic answers what would become of the sickle-cell allele in a malaria-free
    world: with u = 10<sup>-8</sup> and s = 1, q settles at 0.0001, a thousandfold lower
    than its present frequency in malarious regions (p. 653).</p>
    <p>There is a fourth force the chart cannot draw, because it is not a direction but a
    noise. <b>Random genetic drift</b> is sampling error in who happens to reproduce.
    Each generation a randomly mating population of size N loses a fraction 1/(2N) of
    its heterozygotes, so a population of 50 loses one percent a generation (problem
    23.24, p. 654). Under drift alone, the chance that a neutral allele is the one
    eventually fixed is simply its current frequency (problem 23.25; answer p. 738).</p>
    <p class="caution">The fitnesses in these examples are the book's own historical
    figures, chosen because they make the arithmetic legible. The cystic fibrosis
    case uses s = 1 because affected people before modern treatment rarely had
    children; that is a fact about the past, not about anyone living with the
    condition now, whose life expectancy and prospects are different.</p>`,
  quiz: {
    question: `A recessive allele is lethal in homozygotes, so s = 1, and it arises by
      mutation at 10<sup>-6</sup> per generation. At mutation-selection balance, how
      common is it?`,
    options: [
      { label: "10<sup>-6</sup>, the mutation rate itself", correct: false,
        why: "That would be the answer if selection removed every new copy at once. It "
          + "cannot: a new copy sits in a heterozygote, where it is invisible to "
          + "selection, and it accumulates until homozygotes start appearing." },
      { label: "0.001", correct: true,
        why: "Mutation adds the allele at u and selection removes it at sq squared. "
          + "Setting u = sq squared gives q = sqrt(u/s) = sqrt(10^-6) = 0.001, a "
          + "thousand times the mutation rate. Even lethal recessives sit at "
          + "frequencies far above their mutation rates." },
      { label: "0.5, because mutation and selection cancel out", correct: false,
        why: "They balance, which is not the same as cancelling. The balance point "
          + "depends on both rates, and for these values it is near zero." },
      { label: "Zero: selection removes it completely", correct: false,
        why: "Selection can only act on homozygotes, and mutation keeps supplying new "
          + "copies. An equilibrium is reached, not extinction." },
    ],
  },
  recap: `<p>Weight each genotype by its fitness, renormalise, and read off the new
    allele frequency. Selection against a recessive is slow because the allele hides in
    heterozygotes; heterozygote advantage keeps both alleles for good; mutation sets a
    floor that selection cannot push through; and in a small population, chance does
    some of the work too.</p>`,
  next: `Height, yield and maturation time are not two-class traits at all. The last
    bench asks how much of their variation is inherited.`,
}));

/* ---- Chapter 22: variance and heritability ---- */
BLOCKS.push(problemBlock({
  id: "fig-variance",
  figure: "variance",
  chapter: "Chapter 22, Inheritance of complex traits",
  number: "Figure 22.4 and problems 22.11, 22.15, 22.17 and 22.19",
  page: "figure on p. 612, worked on pp. 614-619, problems on p. 632, answers on p. 737",
  title: "Splitting a trait's variation",
  hint: "Drag the gate or the parents",
  statement: `
    <p>Four populations of wheat were grown in one season and their time to maturity
    recorded: two inbred strains A and B, the hybrids made by crossing them, and the
    next generation from crossing those hybrids with each other. The variances were
    <b>1.92</b>, <b>2.05</b>, <b>2.88</b> and <b>14.26</b> days squared.</p>
    <p>The first three populations are each genetically uniform: the inbred strains
    because they are inbred, and the hybrids because every one of them is heterozygous
    in the same way. So whatever variation they show must come from their surroundings.
    The fourth is genetically mixed, because the hybrids' genes segregated and assorted
    when they reproduced. How much of its much larger variance is genetic?</p>
    <p class="book">The book's answer: the environmental variance is the average of the
    first three, 2.28; the genetic variance is 14.26 &minus; 2.28 = 11.98; and the
    broad-sense heritability is 11.98 / 14.26 = 0.84.</p>`,
  predictQ: `The column starts split at 2.28 out of 14.26. Suppose you raise the
    environmental variance to 7, as it might be in a worse-controlled trial, without
    touching the total. Does the heritability halve?`,
  predictA: `<p>It falls from 0.84 to 0.51. The total is held fixed here, so every unit added to Ve is taken straight out of Vg: the top of the fraction falls while the bottom stays put. What this makes plain is that a heritability is a statement about one population in one set of conditions, not a property of the trait. The same wheat in
    a rougher field would be measured as less heritable, with no gene having
    changed.</p>`,
  keys: [
    { mark: "lit", label: "The genetic part, above the gate" },
    { mark: "raised", label: "The environmental part, below it" },
    { mark: "edge", label: "The lever: the parents' deviation, stepped down by h squared" },
  ],
  caption: "The column holds a trait's whole variance. The gate splits it: below the "
    + "gate is what the surroundings contribute, above it what genetic differences do, "
    + "and the dial reads the share above. The lever on the right takes how far the "
    + "chosen parents sit from the population mean and steps it down by the "
    + "narrow-sense heritability.",
  presets: `<div class="presets">
      <span>Load a case from the book:</span>
      <button type="button" data-preset='{"VT":14.26,"Ve":2.28,"h2":0.4,"mean":100,"p1":110,"p2":120,"gens":1}'>Wheat maturity, Fig 22.4</button>
      <button type="button" data-preset='{"VT":26.4,"Ve":9.4,"h2":0.4,"mean":100,"p1":110,"p2":120,"gens":1}'>Corn ear length, 22.11</button>
      <button type="button" data-preset='{"VT":6.08,"Ve":2.91,"h2":0.3,"mean":12,"p1":10,"p2":20,"gens":1}'>Fly bristles, 22.9 and 22.15</button>
      <button type="button" data-preset='{"VT":5.44,"Ve":3.33,"h2":0.4,"mean":100,"p1":130,"p2":90,"gens":1}'>Fly bristles, p. 632</button>
      <button type="button" data-preset='{"VT":14.26,"Ve":2.28,"h2":0.5,"mean":10,"p1":15,"p2":15,"gens":6}'>Fish fingerlings, 22.17</button>
    </div>`,
  extras: `<div class="side">
      <div class="plot-host"></div>
      <p class="plot-note">The population mean under repeated selection, R = h&sup2;S a
      generation. It is a straight line only while the additive variation lasts: Enfield's
      flour beetles tracked the prediction for about 40 generations and then slowed
      (p. 619). The marker is the generation you have set.</p>
    </div>`,
  theory: `
    <p>R. A. Fisher's move was to split a trait's variance rather than its mean
    (pp. 613-614):</p>
    <p class="eq">V<sub>T</sub> = V<sub>g</sub> + V<sub>e</sub></p>
    <p>and then to split the genetic part again, into the part due to the separate
    effects of individual alleles, V<sub>a</sub>, the part due to dominance,
    V<sub>d</sub>, and the part due to interactions between genes, V<sub>i</sub>.</p>
    <p>That gives two heritabilities, and they answer different questions.</p>
    <ul>
      <li><b>Broad sense</b>, H&sup2; = V<sub>g</sub> / V<sub>T</sub>: how much of the
      spread in this population is down to genetic differences at all. It is what the
      gate on the column reads.</li>
      <li><b>Narrow sense</b>, h&sup2; = V<sub>a</sub> / V<sub>T</sub>: how much of it
      can be predicted from parents. Dominance and gene interaction are real genetic
      causes but carry no predictive power, because a parent passes on alleles, not
      genotypes. Two type A parents can have a type O child.</li>
    </ul>
    <p>H&sup2; is always at least as large as h&sup2;, since V<sub>a</sub> is part of
    V<sub>g</sub>. Problem 22.13 (p. 632) is a one-line check of exactly that: anyone
    reporting h&sup2; = 0.7 with H&sup2; = 0.3 has made an error.</p>
    <p>The narrow-sense heritability is what lets you predict. For an offspring of two
    known parents (p. 617):</p>
    <p class="eq">T<sub>O</sub> = &mu; + h&sup2;(T<sub>P</sub> &minus; &mu;)</p>
    <p>where T<sub>P</sub> is the midparent value, the average of the two parents. The
    lever on the bench is that equation: the long arm carries the parents' deviation and
    the short arm delivers h&sup2; of it.</p>
    <p>Replace the two parents with a whole selected group and the same equation becomes
    the breeder's rule (p. 619): the <b>response to selection</b> R is the
    <b>selection differential</b> S stepped down by h&sup2;,</p>
    <p class="eq">R = h&sup2;S</p>
    <p>which also runs backwards as a way to measure h&sup2;. In problem 22.17 (p. 632;
    answer p. 737) a fish breeder's six-week fingerlings average 10 cm; he breeds from
    adults that had averaged 15 cm, and their offspring average 12.5 cm. So
    h&sup2; = R / S = 2.5 / 5 = <b>0.5</b>, and the plan is worth continuing.</p>
    <p>Correlations between relatives give another route. Half-siblings share a quarter
    of their genes by descent, so a correlation of 0.14 between half-siblings reared
    apart puts a ceiling of 0.14 / 0.25 = <b>0.56</b> on the narrow-sense heritability of
    height in that population (problem 22.19, p. 632; answer p. 737).</p>
    <p class="note">The book's worked answer on p. 632 computes V<sub>g</sub> = 5.44
    &minus; 3.33 = 2.11 and then writes H&sup2; = 2.11 / 5.44 = 0.37. The division is
    wrong: 2.11 / 5.44 = <b>0.39</b>. Its two variances are right, and the bench
    reproduces them; the preset for that case shows 0.39. Load it and check the
    arithmetic yourself.</p>
    <p class="caution">Chapter 22 ends with behavioural traits in people, and the
    book's own h&sup2; of 0.4 for IQ appears above as a worked number. Read what a
    heritability is and what it is not. It is the share of the <i>spread</i> of a
    trait, within one population, under one set of conditions, that tracks genetic
    differences. It is not the share of any individual's score that is genetic; it
    does not say what that individual's score would have been in other conditions;
    and it says nothing whatever about differences between groups, which it was never
    measured across. A high heritability is also perfectly compatible with a large
    environmental effect: the wheat above is 0.84 heritable for maturation time and
    would still ripen late in a cold field.</p>`,
  quiz: {
    question: `Two inbred corn varieties have ear-length variances of 9.2 and 9.6 cm
      squared. A randomly pollinated population made from a cross between them has a
      variance of 26.4. What is the broad-sense heritability of ear length?
      (Problem 22.11, p. 632.)`,
    options: [
      { label: "0.36", correct: false,
        why: "0.36 is 9.4 / 26.4, the environmental share. The heritability is the "
          + "other part of the column, above the gate." },
      { label: "0.64", correct: true,
        why: "The inbred varieties are genetically uniform, so the average of their "
          + "variances, 9.4, estimates Ve. Then Vg = 26.4 - 9.4 = 17.0 and "
          + "H squared = 17.0 / 26.4 = 0.64. The preset for this case sets the column "
          + "to exactly these numbers." },
      { label: "0.84, as for the wheat", correct: false,
        why: "0.84 is the wheat figure. Heritability is specific to a population and "
          + "its conditions: this corn has much more environmental variance relative to "
          + "its total, so its heritability is lower." },
      { label: "It cannot be found without measuring the hybrids", correct: false,
        why: "The two inbred varieties are enough. Any genetically uniform population "
          + "estimates Ve, and the hybrids would simply be a third such estimate, as "
          + "they are in the wheat case." },
    ],
  },
  recap: `<p>Split the variance, not the mean. The broad sense says how much of the
    spread is genetic; the narrow sense says how much of it can be predicted. Both are
    properties of one population in one set of conditions, and both change when the
    conditions do.</p>`,
  next: `That closes the quantitative core of the book. The chapters left to build are
    listed in the README, with the order they are best taken in.`,
}));

/* -------------------------------------------------------------- the page */

const geoms = {};
for (const [name, fn] of Object.entries(FIGURES)) geoms[name] = fn().geom;

const modelSource = readFileSync(join(HERE, "model.mjs"), "utf8")
  .replace(/^export /gm, "")
  .replace(/^import[^;]*;$/gm, "");

const LESSON_CSS = `
*{box-sizing:border-box}
html{color-scheme:light;background:var(--pg-page)}
html[data-theme="dark"]{color-scheme:dark}
:root{
  --pg-page:#f2f2ef;--pg-card:#fbfbfa;--pg-ink:#2a2a2d;--pg-dim:#63636a;
  --pg-rule:#dededa;--pg-accent:#2f5d50;--pg-warn:#8a5a12;--pg-good:#1f6b43;--pg-bad:#9a2f33;
  --pg-note:#f6f1e4;--pg-book:#eef2f0;
}
html[data-theme="dark"]{
  --pg-page:#0b0b0b;--pg-card:#141414;--pg-ink:#d6d6d6;--pg-dim:#8d8d92;
  --pg-rule:#262626;--pg-accent:#7fc0ab;--pg-warn:#d6a85a;--pg-good:#6fc794;--pg-bad:#e08a8d;
  --pg-note:#1b1a15;--pg-book:#15191a;
}
body{margin:0;background:var(--pg-page);color:var(--pg-ink);
  font:16px/1.65 ui-serif,Georgia,"Iowan Old Style","Palatino Linotype",serif;
  -webkit-font-smoothing:antialiased}
.wrap{width:min(960px,100% - 40px);margin:0 auto;padding:56px 0 96px}
h1{font-size:2rem;line-height:1.2;margin:0 0 .4em;letter-spacing:-.01em}
h2{font-size:1.4rem;margin:3.5rem 0 .2rem;letter-spacing:-.005em;
  padding-bottom:.35rem;border-bottom:1px solid var(--pg-rule)}
h3{font-size:1.18rem;margin:0 0 .15rem}
h4{font:italic 400 .92rem/1.4 inherit;color:var(--pg-dim);margin:0 0 .4rem}
p{margin:0 0 .85em}
a{color:var(--pg-accent)}
ul,ol{margin:0 0 .9em;padding-left:1.2em}
li{margin-bottom:.3em}
.lede{font-size:1.08rem;color:var(--pg-dim)}
.topbar{display:flex;justify-content:flex-end;margin-bottom:1.5rem}
button{font:inherit;font-family:ui-sans-serif,system-ui,sans-serif;font-size:.84rem;
  color:var(--pg-ink);background:var(--pg-card);border:1px solid var(--pg-rule);
  border-radius:7px;padding:.36em .8em;cursor:pointer}
button:hover{border-color:var(--pg-dim)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--pg-accent);outline-offset:2px}
button[aria-pressed="true"]{background:var(--pg-book);border-color:var(--pg-accent)}
.contents ol{columns:2;column-gap:28px;font-family:ui-sans-serif,system-ui,sans-serif;font-size:.9rem}
.problem{margin:2.5rem 0 0;padding-top:1.5rem;border-top:1px solid var(--pg-rule)}
.cite{font:.78rem/1.5 ui-sans-serif,system-ui,sans-serif;color:var(--pg-dim);
  letter-spacing:.02em;margin-bottom:1.2rem}
.statement,.predict,.theory,.work,.quiz,.recap{margin:1.5rem 0}
.statement{border-left:2px solid var(--pg-rule);padding-left:1.1rem}
.statement p:last-child,.predict-answer p:last-child{margin-bottom:0}
p.book{background:var(--pg-book);border-left:3px solid var(--pg-accent);
  padding:.6em .8em;margin:.9em 0 0;font-size:.95rem}
p.note,.note{background:var(--pg-note);border-left:3px solid var(--pg-warn);
  padding:.6em .8em;margin:.9em 0 0;font-size:.95rem}
p.caution{border:1px solid var(--pg-warn);border-radius:8px;padding:.75em .9em;
  margin:1.2em 0;font-size:.95rem;background:var(--pg-note)}
.predict button{margin-top:.2rem}
.predict-answer{margin-top:.9rem;padding-left:.9rem;border-left:3px solid var(--pg-rule)}
.machine{margin:1.8rem 0;background:var(--pg-card);border:1px solid var(--pg-rule);
  border-radius:12px;padding:14px}
.iso-figure{margin:0}
.panel{margin-top:14px;border-top:1px solid var(--pg-rule);padding-top:12px}
.controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px 18px}
.ctl{display:grid;grid-template-columns:1fr auto;gap:2px 10px;
  font-family:ui-sans-serif,system-ui,sans-serif;font-size:.8rem}
.ctl-wide{grid-column:1/-1}
.ctl-head{color:var(--pg-dim)}
.ctl-sym{font-family:var(--anatomy-mono,monospace);color:var(--pg-ink);font-weight:600}
.ctl-unit{color:var(--pg-dim);font-style:normal;font-size:.9em}
.ctl-val{font-family:var(--anatomy-mono,monospace);font-size:.8rem;text-align:right;
  color:var(--pg-ink);align-self:center}
.ctl input[type=range],.ctl select{grid-column:1/-1;width:100%;accent-color:var(--pg-accent)}
.ctl input[type=range]{height:22px}
.ctl select{font:inherit;font-size:.8rem;padding:.25em;border:1px solid var(--pg-rule);
  border-radius:6px;background:var(--pg-page);color:var(--pg-ink)}
.ctl-switch input{grid-column:1/-1;justify-self:start;width:auto;transform:scale(1.2);
  transform-origin:left center;accent-color:var(--pg-accent)}
.ctl-moved .ctl-val{color:var(--pg-accent);font-weight:700}
.show-book .ctl-moved::after{content:"the book: " attr(data-book);grid-column:1/-1;
  font-size:.72rem;color:var(--pg-dim);text-align:right}
.pig-allele.is-recessive{opacity:.42}
.presets{margin-top:12px;display:flex;flex-wrap:wrap;gap:7px;align-items:center;
  font:.78rem ui-sans-serif,system-ui,sans-serif;color:var(--pg-dim)}
.panel-actions{margin-top:12px;display:flex;gap:8px;flex-wrap:wrap}
.effect{margin:12px 0 0;font:.84rem/1.5 ui-sans-serif,system-ui,sans-serif;color:var(--pg-dim);
  min-height:1.5em}
.verdict{font:600 .9rem ui-sans-serif,system-ui,sans-serif;margin:1rem 0}
.verdict.good,.quiz-feedback.good{color:var(--pg-good)}
.verdict.bad,.quiz-feedback.bad{color:var(--pg-bad)}
.eq{font-family:var(--anatomy-mono,monospace);font-size:.95rem;text-align:center;
  background:var(--pg-card);border:1px solid var(--pg-rule);border-radius:8px;
  padding:.7em .5em;margin:1em 0}
table{border-collapse:collapse;width:100%;margin:1em 0;
  font:.85rem/1.5 ui-sans-serif,system-ui,sans-serif}
th,td{text-align:left;padding:.42em .6em;border-bottom:1px solid var(--pg-rule);vertical-align:top}
th{font-weight:600;color:var(--pg-dim);font-size:.78rem;letter-spacing:.03em;text-transform:uppercase}
.calc td:not(:first-child),.calc th:not(:first-child){text-align:right;
  font-family:var(--anatomy-mono,monospace)}
.calc tr.sum td{border-top:2px solid var(--pg-rule);border-bottom:none;font-weight:600}
.working{min-height:2em}
.side{display:grid;grid-template-columns:320px 1fr;gap:18px;align-items:start;margin:1.5rem 0}
.plot{width:100%;height:auto;background:var(--pg-card);border:1px solid var(--pg-rule);border-radius:8px}
.plot-grid{stroke:var(--pg-rule);stroke-width:.6}
.plot-axis{stroke:var(--pg-dim);stroke-width:.8}
.plot-line{fill:none;stroke:var(--pg-accent);stroke-width:1.6;stroke-linejoin:round}
.plot-mark{stroke:var(--pg-dim);stroke-width:.8;stroke-dasharray:2 3}
.plot-dot{fill:var(--pg-accent)}
.plot-tick,.plot-label{fill:var(--pg-dim);font:9px ui-sans-serif,system-ui,sans-serif}
.plot-note{font-size:.88rem;color:var(--pg-dim);margin:0}
.quiz-options{display:flex;flex-direction:column;gap:6px;align-items:flex-start;margin-bottom:.8rem}
.quiz-options button{text-align:left;max-width:60ch}
.quiz-options button.picked{border-color:var(--pg-accent);background:var(--pg-book)}
.quiz-feedback{font-size:.95rem;min-height:1.5em;margin:0}
.recap{border-top:1px solid var(--pg-rule);padding-top:1rem}
.recap p:last-child{margin-bottom:0}
.next{font-size:.92rem;color:var(--pg-dim)}
.ratios td:first-child{white-space:nowrap}
footer{margin-top:4rem;padding-top:1.5rem;border-top:1px solid var(--pg-rule);
  font-size:.88rem;color:var(--pg-dim)}
.iso-stage{touch-action:pan-y}
.sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;
  clip:rect(0 0 0 0);white-space:nowrap;border:0}
/* A long readout or title has to wrap inside its corner, not run off the plate. */
.iso-plate-corner{max-width:46%;white-space:normal;overflow-wrap:anywhere}
.iso-plate-corner[data-corner="readout"]{text-align:right}
@media (max-width:760px){
  .wrap{padding-top:32px}
  h1{font-size:1.5rem}
  .side{grid-template-columns:1fr}
  .contents ol{columns:1}
  .machine{padding:9px}
  .statement{padding-left:.8rem}
  .iso-plate-corner{font-size:.58rem;max-width:49%}
  .quiz-options button{max-width:100%}
  .controls{grid-template-columns:1fr}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

const page = `<!doctype html>
<html lang="${UI.lang}" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(UI.title)}</title>
<meta name="description" content="An interactive lesson built from the problems in
Snustad and Simmons, Principles of Genetics, 6th edition: Mendelian ratios and the
chi-square test, epistasis, inbreeding, three-point mapping, Hardy-Weinberg, selection
and heritability.">
<!--
  The isometric figures are built with the Anatomy kit, MIT licensed, copyright (c) 2026
  Ryan. The kit's source is inlined in the script below and its licence is in
  LICENSE-anatomy-kit.txt beside this file.
-->
<style>${k.ISO_CSS}${LESSON_CSS}</style>
</head>
<body>
<main class="wrap">

<div class="topbar">
  <button type="button" id="theme">${UI.theme}</button>
</div>

<h1>Principles of Genetics, worked from the book's own problems</h1>
<p class="lede">Eight machines built from D. P. Snustad and M. J. Simmons,
<i>Principles of Genetics</i>, 6th edition (Wiley). Each one starts from a problem in the
book, set to the book's own numbers. Predict what a control will do, move it, watch which
parts answer, and only then meet the law that explains what you saw. Every number on
every figure comes from a model that is tested against the book's printed answers.</p>

<p class="caution"><b>For learning only.</b> This lesson covers human genetics because the
book does. Nothing here is medical advice or genetic counselling, and nothing here is an
assessment of any person or family. Carrier frequencies, disease risks and heritabilities
on this page are textbook teaching examples. For a real question about a real family,
see a clinical geneticist or a genetic counsellor.</p>

<div class="contents">
  <h4>${UI.contents}</h4>
  <ol>
    <li><a href="#fig-segregation">Two genes in a pigeon loft</a> &mdash; segregation,
      independent assortment and the probability method (Ch. 3)</li>
    <li><a href="#fig-chi">How far off is too far off</a> &mdash; the chi-square test
      (Ch. 3)</li>
    <li><a href="#fig-pigment">When one gene stands over another</a> &mdash; epistasis
      and modified ratios (Ch. 4)</li>
    <li><a href="#fig-inbreeding">Counting the steps between two relatives</a> &mdash;
      the inbreeding coefficient (Ch. 4)</li>
    <li><a href="#fig-mapping">Three genes on one chromosome</a> &mdash; linkage,
      recombination, mapping and interference (Ch. 7)</li>
    <li><a href="#fig-pool">Genotypes from allele frequencies</a> &mdash; the
      Hardy-Weinberg principle (Ch. 23)</li>
    <li><a href="#fig-selection">What moves an allele frequency</a> &mdash; selection,
      drift and genetic equilibria (Ch. 23)</li>
    <li><a href="#fig-variance">Splitting a trait's variation</a> &mdash; variance,
      heritability and the response to selection (Ch. 22)</li>
  </ol>
</div>

<h2>Chapter 3 &middot; Mendelism</h2>
${BLOCKS[0]}
${BLOCKS[1]}

<h2>Chapter 4 &middot; Extensions of Mendelism</h2>
${BLOCKS[2]}
${BLOCKS[3]}

<h2>Chapter 7 &middot; Linkage, crossing over and chromosome mapping</h2>
${BLOCKS[4]}

<h2>Chapter 23 &middot; Population genetics</h2>
${BLOCKS[5]}
${BLOCKS[6]}

<h2>Chapter 22 &middot; Inheritance of complex traits</h2>
${BLOCKS[7]}

<footer>
  <p><b>${UI.source}.</b> D. P. Snustad and M. J. Simmons,
  <i>Principles of Genetics</i>, 6th edition, Wiley. Problems are restated in other
  words with the book's own values; chapter, problem number and printed page are given
  for each. No passage or figure of the book is reproduced here, and the book is not
  distributed with this lesson.</p>
  <p>Where the book's printed value and correct working disagree, this lesson keeps the
  correct result and says so on the page: the colour-vision frequency on p. 638, the
  heritability division on p. 632, and four places where the book rounds expected
  numbers before computing a chi-square.</p>
  <p>The isometric figures are drawn with the Anatomy kit (MIT, copyright (c) 2026
  Ryan); its licence is in <code>LICENSE-anatomy-kit.txt</code>. The models are in
  <code>build/model.mjs</code> and their tests against the book's answers in
  <code>tests/model.test.mjs</code>.</p>
</footer>

</main>
<script type="module">
${[kitScript(), modelSource, pageScript(geoms)].join("\n").replace(/<\/(script)/gi, "<\\/$1")}
</script>
</body>
</html>`;

writeFileSync(OUT, page);
console.log("wrote", OUT, (page.length / 1024).toFixed(0) + " KB");
