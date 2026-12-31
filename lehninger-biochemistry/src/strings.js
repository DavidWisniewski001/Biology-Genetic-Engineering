// Every word on the page. Add another language by adding a sibling of `en` and calling setLang.
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
// Symbols that appear inside equations built with frac().
const KM = "<i>K</i><sub>m</sub>", VM = "<i>V</i><sub>max</sub>", V0S = "<i>V</i><sub>0</sub>";
const ET = "[E<sub>t</sub>]", AP = "<i>α</i>′";

const ALL = {
en: {
  ui: {
    doc: "Lehninger biochemistry, worked from ten problems",
    kicker: "Nelson & Cox, Lehninger Principles of Biochemistry, 7th ed. · Chapters 3, 6, 11, 13 and 19",
    lead: "Ten machines, each built from a problem or a worked example in the book. Every one opens at the book’s own numbers. Decide what you think will happen, move a control, watch which parts answer — and the equation comes afterwards, as the explanation.",
    need: "You need logarithms, powers of ten and a little algebra. The chemistry is explained as it is used. Page numbers are those of the PDF edition; chapter and problem numbers are the book’s own.",
    contents: "Problems", problem: "Problem", predict: "Predict first", interact: "Try it",
    theory: "What you just saw", steps: "Work it through", stepsNote: "These lines use the current settings.",
    check: "Check", reset: "Reset to the book’s values", resetAdded: "Reset to the starting values",
    quantity: "Quantity", now: "Now", book: "Book", start: "Start",
    limits: "Where this stops being true", added: "Added problem, using the book’s numbers",
    show: "Set the machine to this case",
    right: "Yes.", wrong: "Not quite.", idle: "Move a control to see what it changes.",
    up: "up", down: "down", same: "unchanged", next: "Next",
    ghost: "Grey hand or short mark: where the book’s setting sits", refBook: "book’s", refStart: "starting",
    yes: "Yes", no: "No", vmaxShort: "Vmax", kmShort: "Km",
  },
  cause: (name, dir, ups, downs, same) => {
    const list = (a) => a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
    const bits = []; if (ups.length) bits.push(list(ups) + " up"); if (downs.length) bits.push(list(downs) + " down"); if (same.length) bits.push(list(same) + " unchanged");
    return `${name}${dir ? " " + dir : " changed"}: ${bits.join("; ")}.`;
  },
  problems: {

    // ── 1 ────────────────────────────────────────────────────────────────────
    purify: {
      title: "Six steps, and what each one was worth",
      ref: "Chapter 3, Problem 15, p. 338", figTitle: "Purification train",
      story: `<p>A biochemist purifies a new enzyme in six stages and writes down two numbers after each: how much <b>total protein</b> is left, in milligrams, and how much <b>enzyme activity</b> is left, in units. The crude extract holds 20,000 mg of protein and 4,000,000 units. After the last stage, 45 mg and 675,000 units remain.</p><p>Nearly all the protein is gone, and so is five-sixths of the activity. Which stage actually did the purifying — and how would you know when the enzyme is pure?</p>`,
      predict: {
        q: "Stage 3 drops the protein from 5,000 mg to 4,000 mg and the activity from 3,000,000 units to 1,000,000. What does it do to the purity?",
        o: [["Purity rises, because protein was thrown away", "Protein was thrown away, but far more activity went with it. Purity is activity per milligram, and that ratio falls.", 0],
            ["Purity falls, because it loses more activity than protein", "It keeps 80% of the protein and only 33% of the activity, so activity per milligram drops from 600 to 250. It is the least effective stage in the table.", 1],
            ["Purity is unchanged, because both numbers fell", "They fell by very different factors. What matters is the ratio between them.", 0]],
      },
      labels: { step: "Stage to change", keepProtein: "Protein this stage keeps", keepActivity: "Activity this stage keeps" },
      plain: { step: "the stage", keepProtein: "protein kept", keepActivity: "activity kept" },
      opts: { step: ["2 · salt precipitation", "3 · pH precipitation", "4 · ion exchange", "5 · affinity", "6 · size exclusion"] },
      presets: ["The book’s table", "A better stage 3", "Affinity that leaks"],
      outs: { specific: "Specific activity after this stage", stepFold: "Purification by this stage alone", finalFold: "Total purification, end to end", finalYield: "Activity still there at the end", best: "Most effective stage", worst: "Least effective stage" },
      outsPlain: { specific: "specific activity", stepFold: "this stage’s purification", finalFold: "total purification", finalYield: "final yield", best: "the best stage", worst: "the worst stage" },
      keys: [["dim", "The outlined station is the stage you are changing"], ["red", "Column height: total protein left, one mark per power of ten"], ["blue", "Lamp fill: specific activity, units per milligram"], ["dark", "Yield tower at the right: the share of the original activity still there"]],
      caption: "Each vessel is one stage. The column shows how much protein is left on a logarithmic scale, so 20,000 mg and 45 mg both fit. The lamp beside it fills with specific activity. The pointer on the end tower is the share of the original 4,000,000 units that survives.",
      theory: `<p>Two numbers are measured; the useful one is their ratio.</p>
        <div class="eq">specific activity = ${frac("activity (units)", "total protein (mg)")}</div>
        <div class="eq">purification = ${frac("specific activity now", "specific activity in the crude extract")}</div>
        <div class="eq">yield = ${frac("activity now", "activity in the crude extract")} × 100%</div>
        <dl><dt>activity, in units</dt><dd>how much reaction the sample catalyses. A unit is whatever the assay defines it to be; only ratios of units matter here.</dd>
        <dt>total protein, in mg</dt><dd>every protein in the sample, wanted or not. A purification step is a way of removing the unwanted ones.</dd>
        <dt>specific activity</dt><dd>activity per milligram. This is the measure of purity. It can only rise if a step removes proportionally more other protein than enzyme.</dd></dl>
        <p>Specific activity has a ceiling: once nothing but the enzyme is left, removing more protein removes enzyme too, and the ratio stops climbing. That is what stage 6 shows in the book’s table — 15,000 units/mg both times. A flat step is the first hint of a pure protein, and the book’s answer names the test that settles it: <b>SDS polyacrylamide gel electrophoresis</b>, which separates the denatured chains by size. One band means one kind of chain.</p>
        <p>Purification and yield pull against each other. Affinity chromatography, which binds the enzyme through the very site that does its chemistry, is the stage that can do both: in the book’s table it multiplies purity by 3.75 while losing only 6% of the activity.</p>`,
      steps: (s, o) => [
        `Protein after stage ${s.step}: ${fmtN(o.prevProtein)} mg × ${fmt(s.keepProtein, 1)}% = <b>${fmtN(o.protein)} mg</b>`,
        `Activity after stage ${s.step}: ${fmtN(o.prevActivity)} units × ${fmt(s.keepActivity, 1)}% = <b>${fmtN(o.activity)} units</b>`,
        `Specific activity: ${fmtN(o.activity)} ÷ ${fmtN(o.protein)} = <b>${fmtN(o.specific)} units/mg</b>`,
        `Against the stage before (${fmtN(o.prevSpecific)} units/mg): <b>×${fmt(o.stepFold, 2)}</b>`,
        `End to end: ${fmtN(o.rows[5].specific)} ÷ 200 = <b>×${fmtN(o.finalFold)}</b>, with <b>${fmt(o.finalYield, 1)}%</b> of the activity left`,
      ],
      check: {
        q: "Stage 6 leaves the specific activity exactly where stage 5 left it: 15,000 units/mg. What does that tell you?",
        o: [["The enzyme is certainly pure", "It is the right suspicion, but not proof. A step can also fail to separate anything, or lose enzyme and contaminant in the same proportion.", 0],
            ["Nothing useful — the step simply failed", "A failed step is one explanation, but a flat specific activity is exactly what a pure preparation looks like. The book asks you to go and check.", 0],
            ["It is a hint that nothing more is left to remove, and a gel would settle it", "That is the book’s answer: no further rise suggests purity, and SDS polyacrylamide gel electrophoresis shows whether one kind of chain or several are present.", 1]],
      },
      limits: "Specific activity compares a sample only with itself. Units differ between assays, so the fold numbers here cannot be compared with another laboratory’s. The model also assumes the assay stays linear — if the crude extract contains an inhibitor, removing it can make the activity rise, and the arithmetic here has no room for that.",
      bridge: "The table never says how heavy the enzyme is. One rare amino acid can tell you.",
    },

    // ── 2 ────────────────────────────────────────────────────────────────────
    onetrp: {
      title: "Weighing a protein by its rarest residue",
      ref: "Chapter 3, Problem 9, p. 337", figTitle: "Composition balance",
      story: `<p>Hydrolyse bovine serum albumin completely and measure what comes out. Tryptophan accounts for <b>0.58% of the protein by weight</b>. Free tryptophan has <i>M</i><sub>r</sub> 204.</p>
        <p>If a molecule of albumin held exactly one tryptophan, how heavy would it have to be for that one residue to be 0.58% of it? Size-exclusion chromatography puts the real molecule near 70,000. So how many tryptophans does it actually carry?</p>`,
      predict: {
        q: "When an amino acid joins a chain it loses the elements of water, 18 g/mol. If you divide by 204 instead of 186, is the answer too big or too small?",
        o: [["Too big", "204 ÷ 0.0058 is about 35,200, against 32,100 for the residue weight of 186. Using the free amino acid overstates the protein.", 1],
            ["Too small", "Dividing by a larger number than the residue actually weighs makes the protein look heavier, not lighter.", 0],
            ["It makes no difference at this precision", "It is a 10% error on a number the book gives to two significant figures, so it does change the answer.", 0]],
      },
      labels: { pct: "Tryptophan by weight", measuredMr: "Measured <i>M</i><sub>r</sub>", water: "Weight to divide by" },
      plain: { pct: "the percentage", measuredMr: "the measured mass", water: "the weight used" },
      opts: { water: ["Residue, 204 − 18", "Free amino acid, 204"] },
      presets: ["Serum albumin, as measured", "If the water were ignored", "Half as much tryptophan"],
      outs: { residueMr: "Weight of one residue", minimum: "Minimum <i>M</i><sub>r</sub>, one residue per molecule", copies: "Residues in the real molecule", rounded: "Rounded to whole residues" },
      outsPlain: { residueMr: "the residue weight", minimum: "the minimum mass", copies: "the count", rounded: "the whole-residue count" },
      keys: [["red", "Pan: the whole protein"], ["blue", "Small pan: the tryptophan in it"], ["dark", "Tower: minimum <i>M</i><sub>r</sub>, one mark per 10,000"], ["dim", "Rack: one token per whole tryptophan residue the measured mass allows"]],
      caption: "The beam leans by the measured percentage. The tower reads the mass a molecule would need if it held exactly one tryptophan. Tokens appear when the measured mass is a whole multiple of that minimum.",
      theory: `<p>A percentage by weight is a ratio of masses, so it can be turned into a mass.</p>
        <div class="eq">minimum <i>M</i><sub>r</sub> = ${frac("<i>M</i><sub>r</sub> of one residue", "fraction by weight")}</div>
        <div class="eq">residue <i>M</i><sub>r</sub> = <i>M</i><sub>r</sub> of the free amino acid − 18</div>
        <dl><dt>fraction by weight</dt><dd>0.58% written as 0.0058</dd>
        <dt>residue</dt><dd>what is left of an amino acid once it is in a chain. Making a peptide bond releases one water molecule, 18 g/mol, so a tryptophan residue weighs 204 − 18 = 186, not 204.</dd>
        <dt>minimum</dt><dd>it is a minimum because the method cannot tell one residue from two: a protein twice as heavy with two tryptophans gives exactly the same 0.58%.</dd></dl>
        <p>This is the oldest way of sizing a protein, and it needs no column and no gel — only a hydrolysis and an accurate analysis. It works best on a residue that is rare, because a rare residue gives a large and well-separated minimum. Tryptophan, cysteine and methionine are the usual choices.</p>
        <p>The second measurement closes it. 70,000 ÷ 32,000 is 2.2, so there are <b>two</b> tryptophans. The count has to be a whole number, which is also a check on the chromatography: a ratio near 2.5 would mean one of the two measurements is wrong.</p>`,
      steps: (s, o) => [
        `Residue weight: ${s.water === "residue" ? "204 − 18 = <b>186</b>" : "<b>204</b>, water not subtracted"}`,
        `Fraction by weight: ${fmt(s.pct, 2)}% = <b>${fmt(s.pct / 100, 4)}</b>`,
        `Minimum <i>M</i><sub>r</sub>: ${fmtN(o.residueMr)} ÷ ${fmt(s.pct / 100, 4)} = <b>${fmtN(o.minimum)}</b>`,
        `Residues in a molecule of ${fmtN(s.measuredMr)}: ${fmtN(s.measuredMr)} ÷ ${fmtN(o.minimum)} = <b>${fmt(o.copies, 2)}</b>, so <b>${o.rounded}</b>`,
      ],
      check: {
        q: "Another protein gives 0.29% tryptophan by weight and a measured <i>M</i><sub>r</sub> of 64,000. How many tryptophan residues does it have?",
        o: [["One", "0.29% gives a minimum of 64,000, and the molecule weighs 64,000. One residue.", 1],
            ["Two", "Halving the percentage doubles the minimum, to 64,000 — the same as the measured mass, so one residue, not two.", 0],
            ["Four", "That would need a percentage four times smaller than the minimum allows. Work out 186 ÷ 0.0029 first.", 0]],
      },
      limits: "The method assumes the analysis is accurate and that no tryptophan was destroyed. In practice acid hydrolysis destroys much of the tryptophan in a protein, which is why the book poses the problem with the figure already given rather than asking you to measure it. The rounding to whole residues is only trustworthy when the measured mass is accurate to a few per cent.",
      bridge: "Having the enzyme pure and weighed, the next question is how fast it works — and what sets the limit.",
    },

    // ── 3 ────────────────────────────────────────────────────────────────────
    saturate: {
      title: "Why more substrate stops helping",
      ref: "Chapter 6, Problems 9 and 12, pp. 671–672", figTitle: "Saturation bench",
      story: `<p>An enzyme converts X to Y. Its <i>K</i><sub>m</sub> for X is 4 μM and its <i>k</i><sub>cat</sub> is 20 min<sup>−1</sup>. In one run the substrate was at 6 mM — more than a thousand times <i>K</i><sub>m</sub> — and the rate came out at 480 nM min<sup>−1</sup>. From that alone you can say how much enzyme was in the tube.</p>
        <p>The same two constants answer a harder question. Some enzymes are so fast that the only thing holding them back is how often substrate bumps into them. Is this one of them?</p>`,
      predict: {
        q: "At 6 mM the substrate is over a thousand times <i>K</i><sub>m</sub>. Doubling it to 12 mM would change the rate by how much?",
        o: [["It would roughly double", "That is what happens far below <i>K</i><sub>m</sub>, where almost every active site is empty. At 1,500 × <i>K</i><sub>m</sub> nearly every site is already full.", 0],
            ["By almost nothing: under a tenth of a per cent", "At 1,500 × <i>K</i><sub>m</sub> the enzyme is at 99.93% of <i>V</i><sub>max</sub>. There is nowhere left to go.", 1],
            ["It would rise by about half", "Halfway between the two wrong pictures. Work out [S]/([S] + <i>K</i><sub>m</sub>) at both concentrations and compare.", 0]],
      },
      labels: { Et: "Enzyme, [E<sub>t</sub>]", lkcat: "Turnover number, <i>k</i><sub>cat</sub>", lKm: "<i>K</i><sub>m</sub>", lS: "Substrate, [S]" },
      plain: { Et: "the enzyme", lkcat: "<i>k</i><sub>cat</sub>", lKm: "<i>K</i><sub>m</sub>", lS: "the substrate" },
      presets: ["Problem 12, saturating X", "Problem 12, half rate", "Problem 9, [A] = 2 μM", "Problem 9, [A] = 30 μM"],
      outs: { Vmax: "<i>V</i><sub>max</sub>", V0: "Rate now, <i>V</i><sub>0</sub>", fraction: "<i>V</i><sub>0</sub> as a share of <i>V</i><sub>max</sub>", occupancy: "[S] ÷ <i>K</i><sub>m</sub>", kcatOverKm: "<i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub>", perfect: "Catalytically perfect?" },
      outsPlain: { Vmax: "<i>V</i><sub>max</sub>", V0: "the rate", fraction: "the share of <i>V</i><sub>max</sub>", occupancy: "[S] ÷ <i>K</i><sub>m</sub>", kcatOverKm: "<i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub>", perfect: "perfection" },
      keys: [["red", "Hopper: substrate waiting, on a logarithmic scale"], ["red", "Rotor: six active sites. A filled one is carrying substrate"], ["dark", "Riser bar and tachometer: the rate now, against the full-speed mark"], ["dim", "Ceiling bar: <i>V</i><sub>max</sub>, which the rate can approach but never pass"]],
      caption: "The share of rotor sites drawn as filled is [S]/([S] + <i>K</i><sub>m</sub>), the same fraction the equation uses. The tachometer needle is <i>V</i><sub>0</sub>. The ceiling bar does not move when you change [S], and that is the point of the figure.",
      theory: `<p>The <b>Michaelis-Menten equation</b> says the whole thing:</p>
        <div class="eq"><i>V</i><sub>0</sub> = ${frac(`<i>V</i><sub>max</sub> [S]`, `<i>K</i><sub>m</sub> + [S]`)}</div>
        <div class="eq"><i>V</i><sub>max</sub> = <i>k</i><sub>cat</sub> [E<sub>t</sub>]</div>
        <dl><dt><i>V</i><sub>0</sub></dt><dd>the initial rate, before enough product has built up to matter</dd>
        <dt><i>V</i><sub>max</sub></dt><dd>the rate when every active site is occupied. The ceiling bar. It depends on how much enzyme is present, so it is not a property of the enzyme alone.</dd>
        <dt><i>K</i><sub>m</sub></dt><dd>the substrate concentration that gives half of <i>V</i><sub>max</sub>. It is a property of the enzyme and that substrate, and it does not change when you add more enzyme.</dd>
        <dt><i>k</i><sub>cat</sub></dt><dd>the turnover number: product molecules made per enzyme molecule per second when the enzyme is saturated. <i>V</i><sub>max</sub> divided by the total enzyme.</dd>
        <dt>[E<sub>t</sub>]</dt><dd>total enzyme, counted as molecules, not by mass</dd></dl>
        <p>The fraction [S]/([S] + <i>K</i><sub>m</sub>) is the share of active sites holding substrate. At [S] = <i>K</i><sub>m</sub> it is a half; at 10 <i>K</i><sub>m</sub> it is 0.91; at 1,500 <i>K</i><sub>m</sub> it is 0.9993. That is why a saturating run measures <i>V</i><sub>max</sub> directly, and why the enzyme concentration falls straight out of it: [E<sub>t</sub>] = <i>V</i><sub>0</sub> ÷ <i>k</i><sub>cat</sub>, near enough.</p>
        <p><i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub> is the one number that ranks enzymes against each other. It is the second-order rate constant for enzyme meeting free substrate, so it is the figure that matters at the low substrate concentrations cells usually work at. It cannot exceed the rate at which the two can diffuse together, 10<sup>8</sup> to 10<sup>9</sup> M<sup>−1</sup> s<sup>−1</sup>. An enzyme at that limit is called <b>catalytically perfect</b>. This one is at about 8 × 10<sup>4</sup> M<sup>−1</sup> s<sup>−1</sup>, four orders of magnitude short.</p>`,
      steps: (s, o) => [
        `<i>V</i><sub>max</sub> = <i>k</i><sub>cat</sub> × [E<sub>t</sub>] = ${sig(o.kcat)} s⁻¹ × ${sig(o.Et)} μM = <b>${sig(o.Vmax)} μM s⁻¹</b>`,
        `Share of sites filled: ${sig(o.S)} ÷ (${sig(o.S)} + ${sig(o.Km)}) = <b>${pct(o.saturation)}</b>`,
        `<i>V</i><sub>0</sub> = ${sig(o.Vmax)} × ${fmt(o.saturation, 4)} = <b>${sig(o.V0)} μM s⁻¹</b>`,
        `<i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub> = ${sig(o.kcat)} ÷ ${sci(o.Km * 1e-6)} M = <b>${sci(o.kcatOverKm)} M⁻¹ s⁻¹</b>, ${o.perfect ? "at the diffusion limit" : "below the diffusion limit"}`,
      ],
      check: {
        q: "Two bacterial species make the same enzyme at the same concentration, with the same <i>V</i><sub>max</sub>. Species A has <i>K</i><sub>m</sub> = 2.0 μM, species B has <i>K</i><sub>m</sub> = 0.5 μM. At [X] = 1 μM, which one is faster? (Problem 8c, p. 671)",
        o: [["A, because a larger <i>K</i><sub>m</sub> means more substrate is bound", "A larger <i>K</i><sub>m</sub> means weaker apparent binding: more substrate is needed to half-fill the sites.", 0],
            ["B, because 1 μM is already twice its <i>K</i><sub>m</sub>", "At [X] = 1 μM, B is at 1/(1 + 0.5) = 67% of <i>V</i><sub>max</sub>, while A is at 1/(1 + 2) = 33%. B runs faster and reaches the plateau sooner.", 1],
            ["They are the same, since <i>V</i><sub>max</sub> is the same", "They reach the same ceiling, but not at the same substrate concentration. <i>K</i><sub>m</sub> decides how quickly.", 0]],
      },
      chart: { x: "[S], μM", y: "<i>V</i><sub>0</sub>, μM s⁻¹", series: ["rate"], note: "The hyperbola on a logarithmic substrate axis. The dot is the current setting; the curve flattens against V<sub>max</sub> about two decades above K<sub>m</sub>." },
      limits: "The equation assumes one substrate, no product yet, and a steady state in which the enzyme-substrate complex forms and breaks down at the same rate. It describes the initial rate only. At very high enzyme concentrations the assumption that free substrate is near its total concentration also fails, and the curve flattens earlier than the equation says.",
      bridge: "The same curve answers a different question when something else is in the tube competing for the enzyme.",
    },

    // ── 4 ────────────────────────────────────────────────────────────────────
    inhibit: {
      title: "Two places an inhibitor can bind",
      ref: "Chapter 6, Problem 11, p. 672", figTitle: "Inhibitor bench",
      story: `<p>A group describes a new enzyme they call happyase*, which turns HAPPY into SAD. With 4 nM enzyme they measure <i>V</i><sub>max</sub> = 1.6 μM s<sup>−1</sup>. With 1 nM enzyme and 30 μM HAPPY they measure <i>V</i><sub>0</sub> = 300 nM s<sup>−1</sup>, which makes <i>K</i><sub>m</sub> 10 μM.</p>
        <p>Then they find the preparation was contaminated all along with a reversible inhibitor they name ANGER. With ANGER removed, <i>V</i><sub>max</sub> is 4.8 μM s<sup>−1</sup> and <i>K</i><sub>m</sub> is 15 μM. Both numbers moved. What kind of inhibitor is ANGER?</p>`,
      predict: {
        q: "With ANGER present the apparent <i>K</i><sub>m</sub> was 10 μM; clean, the real <i>K</i><sub>m</sub> is 15 μM. The inhibitor made <i>K</i><sub>m</sub> look <i>smaller</i>. Is that possible?",
        o: [["No, an inhibitor can only raise <i>K</i><sub>m</sub>", "A competitive inhibitor raises it. One that also binds the enzyme-substrate complex pulls it the other way.", 0],
            ["Yes, if the inhibitor also binds the enzyme with substrate already on it", "Binding the ES complex pulls the reaction towards ES, which looks like tighter binding. Apparent <i>K</i><sub>m</sub> is <i>α</i><i>K</i><sub>m</sub>/<i>α</i>′, and here <i>α</i>′ (3) is bigger than <i>α</i> (2).", 1],
            ["Only if the enzyme was denatured", "Nothing here is irreversible. Removing ANGER restored the enzyme fully.", 0]],
      },
      labels: { alpha: "Binds free enzyme, <i>α</i>", alphaP: "Binds the ES complex, <i>α</i>′", lS: "Substrate, [S]" },
      plain: { alpha: "<i>α</i>", alphaP: "<i>α</i>′", lS: "the substrate" },
      presets: ["No inhibitor", "ANGER", "Competitive, <i>α</i> = 10", "Uncompetitive, <i>α</i>′ = 2", "Noncompetitive"],
      outs: { appVmax: "Apparent <i>V</i><sub>max</sub>", appKm: "Apparent <i>K</i><sub>m</sub>", V0: "Rate now, <i>V</i><sub>0</sub>", share: "Rate as a share of the clean enzyme", kind: "Kind of inhibition" },
      outsPlain: { appVmax: "apparent <i>V</i><sub>max</sub>", appKm: "apparent <i>K</i><sub>m</sub>", V0: "the rate", share: "the share of the clean rate", kind: "the kind" },
      keys: [["red", "Rotor: a filled active site is carrying substrate"], ["red", "Left valve: inhibitor reaching the free enzyme, which sets <i>α</i>"], ["blue", "Right valve: inhibitor reaching the enzyme-substrate complex, which sets <i>α</i>′"], ["dark", "Rail marks: the clean <i>K</i><sub>m</sub> and the apparent <i>K</i><sub>m</sub> the inhibitor produces"]],
      caption: "The two valves are the two binding events. Opening the left one only pushes the apparent <i>K</i><sub>m</sub> right along the rail and leaves the ceiling where it is. Opening the right one lowers the ceiling and pulls the mark back left.",
      theory: `<p>One equation covers every reversible inhibitor (Equation 6-30):</p>
        <div class="eq"><i>V</i><sub>0</sub> = ${frac(`<i>V</i><sub>max</sub> [S]`, `<i>α</i><i>K</i><sub>m</sub> + <i>α</i>′[S]`)}</div>
        <div class="eq"><i>α</i> = 1 + ${frac("[I]", "<i>K</i><sub>I</sub>")} &nbsp;&nbsp; <i>α</i>′ = 1 + ${frac("[I]", "<i>K</i>′<sub>I</sub>")}</div>
        <dl><dt><i>α</i></dt><dd>how much the inhibitor hinders the <b>free</b> enzyme. 1 means it does not bind free enzyme at all.</dd>
        <dt><i>α</i>′</dt><dd>how much it hinders the <b>enzyme-substrate complex</b>. 1 means it does not bind ES.</dd>
        <dt><i>K</i><sub>I</sub>, <i>K</i>′<sub>I</sub></dt><dd>the dissociation constants for the inhibitor at those two places. Both <i>α</i> and <i>α</i>′ rise as you add more inhibitor.</dd></dl>
        <p>Rearranging gives the two numbers an experiment actually reports:</p>
        <div class="eq">apparent <i>V</i><sub>max</sub> = ${frac(VM, AP)} &nbsp;&nbsp;&nbsp; apparent <i>K</i><sub>m</sub> = ${frac(`<i>α</i>${KM}`, AP)}</div>
        <p>That is the whole classification. <i>α</i>′ = 1 and <i>α</i> &gt; 1 is <b>competitive</b>: the ceiling is untouched, because enough substrate always wins, but more of it is needed. <i>α</i> = 1 and <i>α</i>′ &gt; 1 is <b>uncompetitive</b>: both the ceiling and the apparent <i>K</i><sub>m</sub> fall by the same factor. Both above 1 is <b>mixed</b>, and the special case <i>α</i> = <i>α</i>′ is <b>noncompetitive</b>, where <i>K</i><sub>m</sub> appears not to move at all.</p>
        <p>ANGER is mixed. <i>α</i>′ = 4.8/1.6 = 3, and <i>α</i> = (10 × 3)/15 = 2. It binds the free enzyme and the complex, and it binds the complex more tightly.</p>`,
      steps: (s, o) => [
        `Apparent <i>V</i><sub>max</sub> = ${sig(o.Vmax)} ÷ ${fmt(s.alphaP, 2)} = <b>${sig(o.appVmax)} μM s⁻¹</b>`,
        `Apparent <i>K</i><sub>m</sub> = ${fmt(s.alpha, 2)} × ${sig(o.Km)} ÷ ${fmt(s.alphaP, 2)} = <b>${sig(o.appKm)} μM</b>`,
        `<i>V</i><sub>0</sub> = ${sig(o.appVmax)} × ${sig(o.S)} ÷ (${sig(o.appKm)} + ${sig(o.S)}) = <b>${sig(o.V0)} μM s⁻¹</b>`,
        `Against the clean enzyme at the same [S]: <b>${pct(o.share)}</b> of the rate`,
      ],
      check: {
        q: "Acetazolamide inhibits carbonic anhydrase. Its curve of <i>V</i><sub>0</sub> against [S] has a lower plateau than the uninhibited one, and <i>K</i><sub>m</sub> looks much the same. Which kind is it? (Problem 21, p. 676)",
        o: [["Competitive", "A competitive inhibitor leaves the plateau alone and pushes <i>K</i><sub>m</sub> up. Here the plateau fell.", 0],
            ["Mixed, and probably the noncompetitive special case", "A lower ceiling means <i>α</i>′ &gt; 1. <i>K</i><sub>m</sub> barely moving means <i>α</i> and <i>α</i>′ are close, which is noncompetitive inhibition — the book’s answer.", 1],
            ["Irreversible", "An irreversible inhibitor would simply remove enzyme, and the remaining enzyme would show normal kinetics with a lower <i>V</i><sub>max</sub> that no amount of substrate recovers. The curves here are still Michaelis-Menten.", 0]],
      },
      chart: { x: "[S], μM", y: "<i>V</i><sub>0</sub>, μM s⁻¹", series: ["clean", "inhibited"], note: "The clean enzyme and the inhibited one on the same axes. A competitive inhibitor leaves the two curves meeting at the right; an uncompetitive one lowers the whole ceiling." },
      limits: "This treatment assumes the inhibitor binds and releases fast compared with catalysis, and that it is present in enough excess that [I] hardly changes. It cannot describe irreversible inhibitors, which destroy enzyme rather than slow it, or tight-binding inhibitors whose free concentration falls as they bind.",
      bridge: "Both of those were read off curves. Turning the curve into a straight line is what makes the reading possible.",
    },

    // ── 5 ────────────────────────────────────────────────────────────────────
    plot: {
      title: "Turning the curve into a straight line",
      ref: "Chapter 6, Problems 13, 14 and 15, pp. 673–674", figTitle: "Double-reciprocal plotter",
      story: `<p>Prostaglandin endoperoxide synthase makes the precursor of the prostaglandins that produce fever, inflammation and pain. Five rates were measured at five concentrations of its substrate, arachidonic acid, and then measured again with 10 mg/mL of ibuprofen in the tube.</p>
        <p>A hyperbola is hard to read: the plateau is somewhere off the right of the graph and you have to guess it. Plot the reciprocals and the same data become a straight line whose two intercepts are the two constants.</p>`,
      predict: {
        q: "On the double-reciprocal plot, the ibuprofen line is steeper than the uninhibited one but meets the vertical axis at the same place. What does that say?",
        o: [["<i>V</i><sub>max</sub> unchanged, <i>K</i><sub>m</sub> larger: competitive inhibition", "The vertical intercept is 1/<i>V</i><sub>max</sub>. Sharing it means the ceiling is untouched; the steeper slope means more substrate is needed. That is competitive inhibition, and the book’s answer.", 1],
            ["Both constants fell — uncompetitive inhibition", "Uncompetitive inhibition lowers <i>V</i><sub>max</sub>, which would raise the vertical intercept. The intercepts here coincide.", 0],
            ["The enzyme was partly destroyed", "Destroying enzyme lowers <i>V</i><sub>max</sub> and would lift the intercept. It also would not be reversed by washing the ibuprofen out.", 0]],
      },
      labels: { set: "Experiment", n: "Points used, from the highest [S] down", inhibitor: "Second line" },
      plain: { set: "the experiment", n: "the number of points", inhibitor: "the second line" },
      opts: { set: ["Problem 14 · prostaglandin synthase", "Problem 15 · intestinal peptidase", "Problem 13 · the eight-point table"],
              inhibitor: ["Hide", "Show"] },
      presets: ["Problem 14, all five points", "Problem 14 with ibuprofen", "Problem 15, peptidase", "Problem 13, by inspection"],
      outs: { slope: "Slope of the line, <i>K</i><sub>m</sub>/<i>V</i><sub>max</sub>", intercept: "Where it meets the vertical axis, 1/<i>V</i><sub>max</sub>", Vmax: "<i>V</i><sub>max</sub>", KmOut: "<i>K</i><sub>m</sub>", kind: "What the second line says" },
      outsPlain: { slope: "the slope", intercept: "the intercept", Vmax: "<i>V</i><sub>max</sub>", KmOut: "<i>K</i><sub>m</sub>", kind: "the reading" },
      keys: [["dark", "Pen carriage: it is drawing the fitted line"], ["red", "Points without inhibitor"], ["blue", "Points with ibuprofen"], ["dim", "Left post: where the line meets the vertical axis, which is 1/<i>V</i><sub>max</sub>"]],
      caption: "The carriage runs along 1/[S] and the pen rises with 1/<i>V</i><sub>0</sub>. The two posts read the intercepts: the one on the vertical axis gives <i>V</i><sub>max</sub>, and where the line crosses zero gives −1/<i>K</i><sub>m</sub>. Dropping the low-[S] points moves the fit, which is the honest weakness of this plot.",
      theory: `<p>Take the reciprocal of both sides of the Michaelis-Menten equation and it becomes the equation of a line — the <b>Lineweaver-Burk</b> or double-reciprocal form (Box 6-1):</p>
        <div class="eq">${frac("1", V0S)} = ${frac(KM, VM)} · ${frac("1", "[S]")} + ${frac("1", VM)}</div>
        <dl><dt>vertical intercept</dt><dd>1/<i>V</i><sub>max</sub>, read where 1/[S] is zero — that is, at infinite substrate, where you can never actually measure</dd>
        <dt>slope</dt><dd><i>K</i><sub>m</sub>/<i>V</i><sub>max</sub></dd>
        <dt>horizontal intercept</dt><dd>−1/<i>K</i><sub>m</sub></dd></dl>
        <p>An inhibitor shows itself in which intercept moves. A <b>competitive</b> inhibitor multiplies the slope by <i>α</i> and leaves the vertical intercept alone: all the lines meet on the vertical axis. An <b>uncompetitive</b> inhibitor raises the intercept and leaves the slope alone: the lines are parallel. A <b>mixed</b> inhibitor moves both.</p>
        <p>Ibuprofen leaves the intercept where it was. Both fits give <i>V</i><sub>max</sub> near 51 mM min<sup>−1</sup>; <i>K</i><sub>m</sub> goes from 0.59 mM to about 1.0. Competitive inhibition.</p>
        <p>The plot has a real fault, and the <b>points used</b> control shows it. Taking reciprocals turns the smallest, least accurate rates into the largest, most influential points on the plot, so the fit is dominated by exactly the measurements you trust least. The book’s Problem 16 offers the <b>Eadie-Hofstee</b> form, <i>V</i><sub>0</sub> against <i>V</i><sub>0</sub>/[S], as one alternative; non-linear fitting of the original hyperbola is the modern answer. Problem 13 shows a third: when the data run far enough, you can read <i>V</i><sub>max</sub> as the plateau and <i>K</i><sub>m</sub> as the concentration that reaches half of it, with no plot at all.</p>`,
      steps: (s, o) => {
        const u = o.data.unit, r = o.data.rate;
        const l = [`Points used, highest [S] first: <b>${o.used} of ${o.available}</b>`,
          `Each point becomes (1/[S], 1/${V0S}): the lowest [S] here, ${sig(o.free[0][0])} ${u}, becomes <b>${sig(1 / o.free[0][0])}</b> on the horizontal axis`,
          `Least squares through them: slope <b>${sig(o.slope)}</b>, intercept <b>${sig(o.intercept)}</b>`,
          `<i>V</i><sub>max</sub> = 1 ÷ ${sig(o.intercept)} = <b>${sig(o.Vmax)} ${r}</b>`,
          `<i>K</i><sub>m</sub> = slope × <i>V</i><sub>max</sub> = <b>${sig(o.KmOut)} ${u}</b>`];
        if (o.fitI) l.push(`With the inhibitor: <i>V</i><sub>max</sub> <b>${sig(o.fitI.Vmax)}</b>, <i>K</i><sub>m</sub> <b>${sig(o.fitI.Km)}</b> — <b>${o.kind === "competitive" ? "the ceiling is unchanged" : "both intercepts moved"}</b>`);
        else if (o.insp.Km) l.push(`By inspection instead: the plateau is <b>${sig(o.insp.Vmax)} ${r}</b>, and half of it is reached at <b>${sig(o.insp.Km)} ${u}</b>`);
        return l;
      },
      check: {
        q: "In the eight-point table of Problem 13 the rate climbs to 140 μM/min and stops. At 1 × 10<sup>−5</sup> M it is 70. What are <i>V</i><sub>max</sub> and <i>K</i><sub>m</sub>?",
        o: [["<i>V</i><sub>max</sub> = 140 μM/min, <i>K</i><sub>m</sub> = 1 × 10<sup>−5</sup> M", "140 is the plateau, and 70 is half of it, so the concentration that reaches 70 is <i>K</i><sub>m</sub> by definition.", 1],
            ["<i>V</i><sub>max</sub> = 70 μM/min, <i>K</i><sub>m</sub> = 1 × 10<sup>−5</sup> M", "70 is half the maximum, not the maximum. The last three rows are all near 140.", 0],
            ["<i>V</i><sub>max</sub> = 140 μM/min, <i>K</i><sub>m</sub> = 2 × 10<sup>−3</sup> M", "2 × 10<sup>−3</sup> M is where the curve has already flattened. <i>K</i><sub>m</sub> is where it is at half height.", 0]],
      },
      limits: "A least-squares fit on reciprocals weights the points wrongly, so the numbers here are the ones the plot gives, not the best estimate of the constants. The by-inspection method needs data that reach the plateau; on the five-point prostaglandin set it would not work at all. Neither method can tell you anything about an enzyme that does not obey Michaelis-Menten kinetics.",
      bridge: "The plateau of the curve has one more thing in it: how many molecules a single enzyme handles per second.",
    },

    // ── 6 ────────────────────────────────────────────────────────────────────
    turnover: {
      title: "Counting what one molecule does in a minute",
      ref: "Chapter 6, Problem 17, p. 675", figTitle: "Turnover counter",
      story: `<p>Carbonic anhydrase moves CO₂ out of the tissues and into the lungs by hydrating it to bicarbonate and back again. It has one of the highest turnover numbers known.</p>
        <p>Take <b>10.0 μg</b> of the pure enzyme, <i>M</i><sub>r</sub> 30,000. Saturated with substrate at 37 °C, it hydrates <b>0.30 g of CO₂ in one minute</b>. How many CO₂ molecules does that make each enzyme molecule handle?</p>`,
      predict: {
        q: "The enzyme weighs 10 μg and the CO₂ it handles in a minute weighs 0.30 g — 30,000 times as much. Will <i>k</i><sub>cat</sub> be larger or smaller than 30,000 per minute?",
        o: [["About 30,000, the mass ratio", "The mass ratio is a start, but each molecule weighs a different amount. One enzyme molecule is 680 times heavier than one CO₂ molecule.", 0],
            ["Much larger, because CO₂ molecules are tiny next to the enzyme", "30,000 by mass, multiplied by the 682-fold difference in molecular weight, gives about 2 × 10⁷ molecules per minute.", 1],
            ["Much smaller, because most enzyme molecules are idle", "At <i>V</i><sub>max</sub> every molecule is working. That is what makes the number a property of the enzyme.", 0]],
      },
      labels: { enzymeUg: "Enzyme in the tube", enzymeMr: "Enzyme <i>M</i><sub>r</sub>", substrateG: "CO₂ hydrated", minutes: "Time taken" },
      plain: { enzymeUg: "the enzyme", enzymeMr: "the enzyme’s mass", substrateG: "the CO₂", minutes: "the time" },
      presets: ["Carbonic anhydrase, as measured", "A tenth of the enzyme", "A heavier enzyme"],
      outs: { enzymeMol: "Enzyme, in moles", substrateMol: "CO₂, in moles", perEnzyme: "CO₂ molecules per enzyme molecule", kcatOut: "<i>k</i><sub>cat</sub>, per minute", perSecond: "<i>k</i><sub>cat</sub>, per second" },
      outsPlain: { enzymeMol: "the moles of enzyme", substrateMol: "the moles of CO₂", perEnzyme: "molecules handled", kcatOut: "<i>k</i><sub>cat</sub> per minute", perSecond: "<i>k</i><sub>cat</sub> per second" },
      keys: [["red", "Left pan: the enzyme, in micrograms"], ["blue", "Right pan: the CO₂, in grams"], ["dark", "Counter wheels: <i>k</i><sub>cat</sub>, in events per enzyme molecule per minute"], ["dim", "Shaft and escapement: one tooth per power of ten"]],
      caption: "Two weighings and two molecular weights become one count. The wheels show <i>k</i><sub>cat</sub> to two significant figures, which is as far as the measurement goes.",
      theory: `<p>A turnover number is a count per molecule, so both masses have to be turned into numbers of molecules first.</p>
        <div class="eq"><i>k</i><sub>cat</sub> = ${frac("moles of product per minute", "moles of enzyme")} = ${frac(VM, ET)}</div>
        <dl><dt>moles of enzyme</dt><dd>10.0 μg ÷ 30,000 g/mol = 3.33 × 10<sup>−10</sup> mol</dd>
        <dt>moles of CO₂</dt><dd>0.30 g ÷ 44 g/mol = 6.8 × 10<sup>−3</sup> mol</dd>
        <dt><i>k</i><sub>cat</sub></dt><dd>their ratio, per minute. Avogadro’s number cancels out, which is why the answer needs no count of actual molecules.</dd></dl>
        <p>The answer is about <b>2 × 10<sup>7</sup> per minute</b>, which is 3 × 10<sup>5</sup> every second: one CO₂ molecule every three microseconds, by each enzyme molecule, without pause. Compare the enzyme in Problem 12, with a <i>k</i><sub>cat</sub> of 20 per minute.</p>
        <p><i>k</i><sub>cat</sub> is the plateau of the saturation curve divided by the enzyme present, so it only means anything when the enzyme really is saturated. It is also the number that makes <i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub> large: carbonic anhydrase sits close to the diffusion limit, which is why the book calls its turnover number one of the highest known.</p>`,
      steps: (s, o) => [
        `Enzyme: ${fmt(s.enzymeUg, 1)} μg ÷ ${fmtN(s.enzymeMr)} g/mol = <b>${sci(o.enzymeMol)} mol</b>`,
        `CO₂: ${fmt(s.substrateG, 2)} g ÷ 44 g/mol = <b>${sci(o.substrateMol)} mol</b>`,
        `Per enzyme molecule: ${sci(o.substrateMol)} ÷ ${sci(o.enzymeMol)} = <b>${sci(o.perEnzyme)}</b>`,
        `Per minute: ÷ ${fmt(s.minutes, 2)} min = <b>${sci(o.kcat)} min⁻¹</b>, which is ${sci(o.perSecond)} s⁻¹`,
      ],
      check: {
        q: "An investigator titrates the sulfhydryl groups of 10.0 mL of a 1.0 mg/mL enzyme with Ag⁺ and finds 0.342 μmol are needed. What is the minimum molecular weight, and why only the minimum? (Problem 19, p. 676)",
        o: [["29,000, and only a minimum because the enzyme may have more than one essential cysteine", "10 mg ÷ 0.342 μmol = 29,000 g/mol. If each molecule carried two essential cysteines, the real molecular weight would be twice that. It is the same logic as the tryptophan problem.", 1],
            ["29,000, and it is exact because silver binds cysteine quantitatively", "The titration is quantitative, but it counts cysteines, not molecules. The number of cysteines per molecule is unknown.", 0],
            ["3,420, from the micromoles alone", "The micromoles of silver have to be divided into the mass of protein, not used on their own.", 0]],
      },
      limits: "The calculation assumes every enzyme molecule in the sample is active and saturated, and that the preparation is pure. Any inactive enzyme makes the measured <i>k</i><sub>cat</sub> too low. It also takes the whole 0.30 g of CO₂ as enzyme-catalysed; the uncatalysed reaction is slow enough here to ignore, but that is not true of every enzyme.",
      bridge: "Enough about rates. Nothing in a cell runs at all unless something pays for it, and in a cell that something is almost always ATP.",
    },

    // ── 7 ────────────────────────────────────────────────────────────────────
    atp: {
      title: "What ATP is actually worth in a cell",
      ref: "Chapter 13, Worked Example 13-2, p. 1375", figTitle: "Phosphorylation potential bench",
      story: `<p>Tables give the standard free energy of ATP hydrolysis as <b>−30.5 kJ/mol</b>. That number is for 1 M ATP, 1 M ADP and 1 M P<sub>i</sub>, which no cell has ever contained.</p>
        <p>A human erythrocyte holds ATP at 2.25 mM, ADP at 0.25 mM and P<sub>i</sub> at 1.65 mM, at 37 °C. What is a mole of ATP worth there — and how much does it therefore cost to make one?</p>`,
      predict: {
        q: "All three are in the millimolar range, far below the 1 M of standard conditions. Does that make ATP hydrolysis release more energy than −30.5 kJ/mol, or less?",
        o: [["Less, since everything is more dilute", "Dilution does not act on all three equally. Two of them are products and only one is a reactant.", 0],
            ["More, because the two products together are far below the one reactant", "The mass-action term is RT ln([ADP][P<sub>i</sub>]/[ATP]). Two millimolar products in the numerator against one in the denominator makes the ratio about 1.8 × 10⁻⁴, and its logarithm is large and negative.", 1],
            ["Exactly the same — Δ<i>G</i>′° is a constant", "Δ<i>G</i>′° is a constant, but the actual Δ<i>G</i> is not. That is the whole distinction this problem makes.", 0]],
      },
      labels: { atp: "ATP", adp: "ADP", pi: "P<sub>i</sub>", T: "Temperature" },
      plain: { atp: "ATP", adp: "ADP", pi: "P<sub>i</sub>", T: "the temperature" },
      presets: ["Human erythrocyte", "Rat hepatocyte", "Rat myocyte", "E. coli", "Erythrocyte, free ADP 25 μM"],
      outs: { Q: "Mass-action ratio, <i>Q</i>", term: "<i>RT</i> ln <i>Q</i>", dGout: "Δ<i>G</i><sub>p</sub>, the actual free energy", synthesis: "Cost of making one mole of ATP", ratio: "[ATP] ÷ [ADP]" },
      outsPlain: { Q: "the mass-action ratio", term: "the mass-action term", dGout: "Δ<i>G</i><sub>p</sub>", synthesis: "the cost of making ATP", ratio: "the ATP/ADP ratio" },
      keys: [["red", "Left standpipe: ATP"], ["blue", "Middle and right standpipes: ADP and P<sub>i</sub>"], ["dark", "Dial: Δ<i>G</i><sub>p</sub>, in kJ/mol"], ["ghost", "Ghost mark at −30.5: the standard free-energy change, which never moves"]],
      caption: "The beam leans with ln <i>Q</i>: the single reactant on one side, the two products on the other. The dial adds the lean to the fixed −30.5 engraved on the frame. Standpipe heights are logarithmic, one mark per power of ten.",
      theory: `<p>The actual free-energy change of any reaction is its standard value plus a term for how far the concentrations are from 1 M (Equation 13-4):</p>
        <div class="eq">Δ<i>G</i><sub>p</sub> = Δ<i>G</i>′° + <i>RT</i> ln ${frac("[ADP][P<sub>i</sub>]", "[ATP]")}</div>
        <dl><dt>Δ<i>G</i>′°</dt><dd>−30.5 kJ/mol for ATP + H₂O → ADP + P<sub>i</sub>, at pH 7, 25 °C and 1 M everything. A constant.</dd>
        <dt><i>R</i></dt><dd>8.315 J/mol·K</dd>
        <dt><i>T</i></dt><dd>absolute temperature. At 37 °C, <i>RT</i> is 2.58 kJ/mol.</dd>
        <dt><i>Q</i></dt><dd>the mass-action ratio, products over reactants with each raised to its coefficient. Water does not appear: in dilute solution its concentration is treated as constant.</dd>
        <dt>Δ<i>G</i><sub>p</sub></dt><dd>the <b>phosphorylation potential</b>: what ATP is actually worth in that cell at that moment</dd></dl>
        <p>In the erythrocyte, <i>Q</i> is 1.8 × 10<sup>−4</sup> and the term comes to about −22 kJ/mol, so Δ<i>G</i><sub>p</sub> is near −53 kJ/mol — well over half as much again as the standard figure. And by the same equation run backwards, <b>making</b> one mole of ATP in that cell costs about 53 kJ.</p>
        <p>This is not an accident of the numbers. Cells spend a great deal of regulation keeping [ATP] high and [ADP] low, precisely because the fuel loses its potency when the ratio falls. When ATP runs down, each remaining molecule is also worth less.</p>
        <p>Even these figures overstate the free concentrations. Much of the ATP, ADP and P<sub>i</sub> in a cell is bound to protein, and only the free fraction counts. The book notes that with free [ADP] taken as 25 μM instead of 250, Δ<i>G</i><sub>p</sub> comes out near −58 kJ/mol — which is the figure Chapter 11 then uses when it asks how much ATP a pump costs.</p>`,
      steps: (s, o) => [
        `<i>Q</i> = (${fmt(s.adp, 3)} mM × ${fmt(s.pi, 2)} mM) ÷ ${fmt(s.atp, 2)} mM = <b>${sci(o.Q)}</b>`,
        `<i>RT</i> at ${fmt(s.T, 0)} K = 8.315 × ${fmt(s.T, 0)} = <b>${fmt(o.RTkJ, 3)} kJ/mol</b>`,
        `<i>RT</i> ln <i>Q</i> = ${fmt(o.RTkJ, 2)} × ${fmt(Math.log(o.Q), 2)} = <b>${fmt(o.term, 1)} kJ/mol</b>`,
        `Δ<i>G</i><sub>p</sub> = −30.5 ${o.term < 0 ? "−" : "+"} ${fmt(Math.abs(o.term), 1)} = <b>${fmt(o.dG, 1)} kJ/mol</b>`,
        `So making one mole of ATP here costs <b>${fmt(o.synthesis, 1)} kJ</b>`,
      ],
      errata: `<b>Two things to watch on p. 1375.</b> The displayed equation prints the mass-action ratio as [ATP][P<sub>i</sub>]/[ATP]; the first term should read [ADP], and the substitution on the next line uses 0.25 mM correctly. The same line also writes <i>R</i> as 8.315 kJ/mol·K, where it is 8.315 <i>joules</i> per mol·K. Worked through without rounding at each step, Δ<i>G</i><sub>p</sub> is −52.7 kJ/mol; the book rounds <i>RT</i> ln <i>Q</i> to −22 and reaches −52.5, printed as −52. The machine keeps the unrounded value.`,
      check: {
        q: "A rat myocyte holds ATP at 8.05 mM, ADP at 0.93 mM and P<sub>i</sub> at 8.05 mM. Its ATP/ADP ratio is 8.7, against 9.0 in the erythrocyte. Is its Δ<i>G</i><sub>p</sub> larger or smaller in magnitude than the erythrocyte’s?",
        o: [["Smaller, because its P<sub>i</sub> is five times higher", "P<sub>i</sub> is in the numerator of <i>Q</i>, so raising it raises <i>Q</i>, makes ln <i>Q</i> less negative, and leaves Δ<i>G</i><sub>p</sub> closer to −30.5. Set the machine to each cell and compare.", 1],
            ["Larger, because it holds more ATP", "More ATP alone would help, but the P<sub>i</sub> rose by a larger factor than the ATP did, and it is in the numerator.", 0],
            ["The same, because the ATP/ADP ratios are nearly equal", "The ATP/ADP ratio is not the whole of <i>Q</i>. P<sub>i</sub> matters as much as either.", 0]],
      },
      chart: { x: "ln <i>Q</i>", y: "Δ<i>G</i><sub>p</sub>, kJ/mol", series: ["Δ<i>G</i>"], note: "A straight line of slope <i>RT</i>, crossing −30.5 kJ/mol where <i>Q</i> is 1. Cells sit far to the left of that crossing, which is where the extra 20 kJ/mol comes from." },
      limits: "The concentrations in Table 13-5 are totals, not free concentrations, and the true substrate of most kinases is MgATP²⁻ rather than ATP, with its own Δ<i>G</i>′°. The equation also assumes dilute ideal solution, which the inside of a cell is not. Read these numbers as the right order of magnitude and the right direction, not as four-figure measurements.",
      bridge: "Something has to be bought with all that ATP. The commonest purchase in any cell is a concentration difference across a membrane.",
    },

    // ── 8 ────────────────────────────────────────────────────────────────────
    pump: {
      title: "The price of a gradient",
      ref: "Chapter 11, Worked Examples 11-1 and 11-2 and Problems 16 and 17, pp. 1128, 1129 and 1180", figTitle: "Pump bench",
      story: `<p>Parietal cells in the lining of the stomach make gastric juice at <b>pH 1.5</b> out of blood plasma at <b>pH 7.4</b>. That is a 790,000-fold difference in H⁺, built and held by a pump. What does a mole of protons cost, and how many moles of ATP is that?</p>
        <p>The same arithmetic prices everything else a membrane does. Pushing Na⁺ out of a cell at 12 mM into blood at 145 mM, across a membrane that sits at −70 mV, is a second question with the same two terms — except that this time the charge matters.</p>`,
      predict: {
        q: "Na⁺ leaving the cell crosses a membrane whose inside is 70 mV negative. Does the voltage help or hinder?",
        o: [["It helps — opposite charges attract, so the positive ion is pulled out", "A negative interior attracts a positive ion <i>inward</i>. Taking it out means working against that attraction as well as against the concentration difference.", 0],
            ["It hinders, and it costs about as much as the concentration difference does", "The chemical term is 6.4 kJ/mol and the electrical term is 6.8 kJ/mol — roughly equal. Together about 13 kJ/mol.", 1],
            ["It makes no difference, since Na⁺ carries only one charge", "One charge across 70 mV is 6.8 kJ/mol, which is half the total here. One charge is not a small charge.", 0]],
      },
      labels: { lRatio: "Concentration ratio across the membrane", Z: "Charge on the ion, <i>Z</i>", dPsi: "Membrane potential, Δ<i>ψ</i>", T: "Temperature" },
      plain: { lRatio: "the ratio", Z: "the charge", dPsi: "the voltage", T: "the temperature" },
      presets: ["Uncharged, 10,000-fold", "Ca²⁺ out of the cytosol", "H⁺ into gastric juice", "Na⁺ out of the cell"],
      outs: { ratio: "Ratio, destination over source", chemical: "Concentration term, <i>RT</i> ln(<i>C</i>₂/<i>C</i>₁)", electrical: "Electrical term, <i>ZF</i>Δ<i>ψ</i>", dGout: "Total, Δ<i>G</i><sub>t</sub>", atp: "Moles of ATP per mole pumped" },
      outsPlain: { ratio: "the ratio", chemical: "the concentration term", electrical: "the electrical term", dGout: "the total cost", atp: "the ATP needed" },
      keys: [["dim", "The wall across the bench: the membrane"], ["red", "Left standpipe: the source side"], ["blue", "Right standpipe: the destination side"], ["dark", "Dial: Δ<i>G</i><sub>t</sub> in kJ/mol, with the ATP tray beneath it"]],
      caption: "Standpipe heights are logarithmic, so a 790,000-fold difference fits on the bench. The stack of cells beside the wall is the membrane potential; turn the charge to zero and the stack stops doing anything, which is the difference between the two equations.",
      theory: `<p>Moving a solute makes and breaks no bonds, so Δ<i>G</i>′° is zero and only the concentrations are left (Equation 11-3):</p>
        <div class="eq">Δ<i>G</i><sub>t</sub> = <i>RT</i> ln ${frac("<i>C</i>₂", "<i>C</i>₁")}</div>
        <p>If the solute carries a charge, moving it also moves charge across a voltage, and a second term appears (Equation 11-4):</p>
        <div class="eq">Δ<i>G</i><sub>t</sub> = <i>RT</i> ln ${frac("<i>C</i>₂", "<i>C</i>₁")} + <i>ZF</i>Δ<i>ψ</i></div>
        <dl><dt><i>C</i>₁, <i>C</i>₂</dt><dd>where the solute starts and where it ends up. Only their ratio matters.</dd>
        <dt><i>Z</i></dt><dd>the charge on the ion: +1 for H⁺ and Na⁺, +2 for Ca²⁺, 0 for glucose</dd>
        <dt><i>F</i></dt><dd>the Faraday constant, 96,500 J/V·mol</dd>
        <dt>Δ<i>ψ</i></dt><dd>the potential difference the ion crosses. A cell interior is typically 50 to 70 mV negative, so taking a positive ion <b>out</b> means climbing 50 to 70 mV.</dd></dl>
        <p>A positive Δ<i>G</i><sub>t</sub> is uphill and has to be paid for. Dividing by the free energy of ATP hydrolysis under cellular conditions — about −58 kJ/mol, the figure Chapter 13 arrives at — turns the cost into moles of ATP.</p>
        <p>The gastric pump is uncharged in this calculation only because it moves Cl⁻ alongside the H⁺, so the problem says to ignore Δ<i>ψ</i>: 5.9 pH units is 35 kJ/mol, or 0.60 mol of ATP per mole of protons. A litre of gastric juice holds 0.032 mol of H⁺, so a litre costs roughly 1.1 kJ. The Na⁺K⁺ ATPase costs 13 kJ per mole of Na⁺, and kidney tissue spends about two-thirds of all its respiratory energy running it (Problem 18, p. 1180).</p>
        <p class="caution">This page explains the chemistry of a pump. It is for learning only and is not medical advice.</p>`,
      steps: (s, o) => [
        `Ratio across the membrane: <b>${o.ratio >= 1000 ? sci(o.ratio) : fmtN(o.ratio)}</b>`,
        `<i>RT</i> ln(<i>C</i>₂/<i>C</i>₁) = ${fmt(8.315 * s.T / 1000, 3)} × ${fmt(Math.log(o.ratio), 2)} = <b>${fmt(o.chemical, 1)} kJ/mol</b>`,
        `<i>ZF</i>Δ<i>ψ</i> = ${fmt(s.Z, 0)} × 96,500 × ${fmt(s.dPsi, 3)} V = <b>${fmt(o.electrical, 1)} kJ/mol</b>`,
        `Total: <b>${fmt(o.dG, 1)} kJ/mol</b>, which is ${o.uphill ? "uphill" : "downhill"}`,
        `At 58 kJ per mole of ATP: <b>${fmt(Math.abs(o.atp), 2)} mol of ATP</b> per mole pumped`,
      ],
      check: {
        q: "A cell accumulates glucose 25-fold using a symport driven by a Na⁺ gradient that is only 10-fold. Does that break the second law? (Problem 19, p. 1181)",
        o: [["Yes — you cannot get a 25-fold gradient out of a 10-fold one", "You cannot, from one Na⁺. But nothing says only one Na⁺ comes in per glucose.", 0],
            ["No, if more than one Na⁺ comes in for each glucose", "Two Na⁺ supply twice the energy, and energy adds while ratios multiply: a 10-fold gradient used twice over can support 100-fold. That is the book’s answer.", 1],
            ["No, because the membrane potential supplies the rest", "The potential does help, and the problem gives no value for it — but the answer the book gives is about the stoichiometry.", 0]],
      },
      chart: { x: "Ratio across the membrane", y: "Δ<i>G</i><sub>t</sub>, kJ/mol", series: ["with charge", "uncharged"], note: "The concentration term alone is a straight line against the logarithm of the ratio. The electrical term shifts the whole line up or down without bending it." },
      limits: "The equation prices the gradient, not the pump. A real pump has a fixed stoichiometry, leaks and a turnover rate, and never reaches the thermodynamic limit. Treating the H⁺ transport as electrically neutral is an approximation the problem states explicitly. Concentrations stand in for activities throughout, which at 145 mM is already a noticeable simplification.",
      bridge: "Running the same sum backwards shows what a gradient can buy once you have one.",
    },

    // ── 9 ────────────────────────────────────────────────────────────────────
    symport: {
      title: "Paying for glucose with sodium",
      ref: "Chapter 11, Worked Example 11-3, pp. 1150–1152", figTitle: "Symport winch",
      story: `<p>An epithelial cell lining the intestine has to take glucose out of the gut even when the gut has less glucose than the cell does. It has no pump for glucose. What it has is a Na⁺ gradient, built and held by the Na⁺K⁺ ATPase on the other face of the cell: <b>145 mM</b> outside, <b>12 mM</b> inside, across a membrane at <b>−50 mV</b>.</p>
        <p>A symporter lets two Na⁺ in for every glucose it carries in. How far above the gut can the cell push its own glucose before the deal stops being worth taking?</p>`,
      predict: {
        q: "Carrying two Na⁺ per glucose instead of one — what does that do to the maximum glucose ratio?",
        o: [["It doubles it, from about 3,000 to 6,000", "Energies add, and ratios are exponentials of energies. Doubling the energy squares the ratio.", 0],
            ["It squares it, from about 77-fold to about 6,000-fold", "Two ions give twice the energy, and the ratio is e raised to that energy, so it goes up as the square.", 1],
            ["It makes no difference — only the gradient matters", "The gradient sets the energy per ion. How many ions you spend per glucose sets how much energy you can bring to bear.", 0]],
      },
      labels: { naOut: "[Na⁺] outside", naIn: "[Na⁺] inside", dPsi: "Membrane potential", n: "Na⁺ per glucose" },
      plain: { naOut: "the outside sodium", naIn: "the inside sodium", dPsi: "the voltage", n: "the stoichiometry" },
      presets: ["The book’s cell", "One Na⁺ per glucose", "Membrane at 0 mV", "A collapsing gradient"],
      outs: { chemical: "Concentration part, per Na⁺", electrical: "Electrical part, per Na⁺", perIon: "Energy per mole of Na⁺", available: "Energy available per mole of glucose", maxRatio: "Maximum [glucose]<sub>in</sub> ÷ [glucose]<sub>out</sub>" },
      outsPlain: { chemical: "the concentration part", electrical: "the electrical part", perIon: "the energy per Na⁺", available: "the energy available", maxRatio: "the glucose ceiling" },
      keys: [["red", "Falling weights: the Na⁺ coming in, one per unit of the stoichiometry"], ["blue", "Rising weight: glucose, climbing the tower"], ["dark", "Pointer height on the tower, one mark per power of ten"], ["dim", "Chain and pulley: the symporter, which cannot let one side move without the other"]],
      caption: "Each falling weight is one mole of Na⁺ releasing the energy that was put into the gradient by the ATPase elsewhere in the cell. The tower is logarithmic: the top mark is 10⁴.",
      theory: `<p>A gradient is a store of energy, so running one down releases exactly what building it cost. The sign flips; the arithmetic does not.</p>
        <div class="eq">energy per Na⁺ = <i>RT</i> ln ${frac("[Na⁺]<sub>out</sub>", "[Na⁺]<sub>in</sub>")} + <i>ZF</i>Δ<i>ψ</i></div>
        <div class="eq">available = <i>n</i> × energy per Na⁺</div>
        <div class="eq">${frac("[glucose]<sub>in</sub>", "[glucose]<sub>out</sub>")} = exp ${frac("available", "<i>RT</i>")}</div>
        <dl><dt><i>n</i></dt><dd>how many Na⁺ the symporter carries per glucose. For this transporter, two.</dd>
        <dt>available</dt><dd>what the Na⁺ release as they come in. Because they are coupled to the glucose by the protein itself, this energy has nowhere else to go.</dd>
        <dt>the exponential</dt><dd>energies add; concentration ratios multiply. Doubling <i>n</i> squares the ratio the cell can reach.</dd></dl>
        <p>With the book’s numbers, one Na⁺ carries 11.2 kJ/mol — 6.4 from the concentration difference and 4.8 from the voltage. Two of them give 22.4 kJ per mole of glucose, which is a ceiling of about <b>6,000-fold</b>.</p>
        <p>That is a thermodynamic ceiling, not a measurement: it assumes perfectly tight coupling, no leak and no limit on time. Real transporters fall well short. But it explains how an intestinal cell can strip the last of the glucose out of a meal, and it is also the reason this transporter is a drug target — the <b>gliflozins</b> block the related Na⁺-glucose symporter in the kidney, so glucose is not reabsorbed and leaves in the urine.</p>
        <p>Turn the voltage down to zero and watch the ceiling fall by more than an order of magnitude. The membrane potential is not a detail here; it is nearly half the energy.</p>
        <p class="caution">The clinical note is here because the book raises it. This page is for learning only and is not medical advice.</p>`,
      steps: (s, o) => [
        `Concentration part: ${fmt(8.315 * 310 / 1000, 3)} × ln(${fmt(s.naOut, 0)} ÷ ${fmt(s.naIn, 0)}) = <b>${fmt(o.chemical, 1)} kJ/mol</b>`,
        `Electrical part: 96,500 × ${fmt(s.dPsi, 3)} V = <b>${fmt(o.electrical, 1)} kJ/mol</b>`,
        `Per mole of Na⁺: <b>${fmt(o.perIon, 1)} kJ/mol</b>`,
        `With ${s.n} Na⁺ per glucose: ${s.n} × ${fmt(o.perIon, 1)} = <b>${fmt(o.available, 1)} kJ/mol</b>`,
        `Ceiling: exp(${fmt(o.available, 1)} ÷ ${fmt(8.315 * 310 / 1000, 2)}) = <b>${o.maxRatio >= 1000 ? sci(o.maxRatio) : fmtN(o.maxRatio)}-fold</b>`,
      ],
      check: {
        q: "You add a Na⁺ ionophore, which carries Na⁺ freely across the membrane, to a preparation taking up leucine by Na⁺ symport. What happens to <i>V</i><sub>max</sub> and to the transporter’s <i>K</i><sub>t</sub>? (Problem 22, p. 1181)",
        o: [["Both fall", "<i>K</i><sub>t</sub> describes how tightly the transporter holds leucine. The ionophore does not touch the binding site.", 0],
            ["<i>V</i><sub>max</sub> falls, <i>K</i><sub>t</sub> is unaffected", "The ionophore collapses the gradient, so the driving force goes and uptake slows — but how well leucine binds is unchanged. That is the book’s answer.", 1],
            ["Neither changes, since the transporter is intact", "The transporter is intact and useless. It needs the gradient, and the ionophore has just discharged it.", 0]],
      },
      limits: "This is the maximum a perfectly coupled transporter could reach at equilibrium, with no leak pathway and unlimited time. It says nothing about how fast the cell gets there. Real symporters slip, membranes leak glucose back, and the Na⁺ gradient is being spent on many things at once.",
      bridge: "One last gradient, and the machine that turns it into ATP — with a gear ratio that differs from species to species.",
    },

    // ── 10 ───────────────────────────────────────────────────────────────────
    cring: {
      title: "The gearbox at the end of the chain",
      ref: "Chapter 19, Worked Example 19-2, pp. 1963–1964, and Table 19-5, p. 1970", figTitle: "c-ring gearbox",
      story: `<p>The respiratory chain spends the energy of NADH on pushing protons out of the mitochondrial matrix: <b>10 protons per NADH</b>, and 6 per FADH₂, which enters further along. ATP synthase lets them back in through a rotor made of <b>c subunits</b>, and one full turn of the rotor makes <b>3 ATP</b>.</p>
        <p>A bovine rotor has 8 c subunits. A yeast rotor has 10. Across species the ring runs from 8 to 15. Does the size of the ring change how much ATP a cell gets from a molecule of glucose?</p>`,
      predict: {
        q: "A larger c ring means more protons per turn, and a turn still makes 3 ATP. Does a larger ring give more ATP per NADH or less?",
        o: [["More, because more protons flow through it", "The protons flow either way; what changes is how many are spent per ATP. A larger ring spends more of them per turn for the same 3 ATP.", 0],
            ["Less, because each ATP costs more protons", "8 subunits give 3.7 protons per ATP and 2.7 ATP per NADH; 10 subunits give 4.3 and 2.3. The ring is a gear ratio, and a bigger ring is a lower gear.", 1],
            ["The same — the ring only sets the speed", "It sets the ratio, not the speed. The number of protons per ATP is exactly the ring size plus the P<sub>i</sub> cost, divided by 3.", 0]],
      },
      labels: { c: "c subunits in the ring", hNADH: "Protons pumped per NADH", shuttle: "Shuttle for cytosolic NADH", basis: "Numbers used for the ledger" },
      plain: { c: "the ring", hNADH: "the protons per NADH", shuttle: "the shuttle", basis: "the basis" },
      opts: { shuttle: ["Malate-aspartate", "Glycerol 3-phosphate"], basis: ["This ring", "The book’s 2.5 and 1.5"] },
      presets: ["Bovine, 8 subunits", "Yeast, 10 subunits", "A 15-subunit ring", "The book’s working figures"],
      outs: { protonsPerTurn: "Protons per full turn", perATP: "Protons per ATP", pNADH: "ATP per NADH", pFADH2: "ATP per FADH₂", total: "ATP per glucose" },
      outsPlain: { protonsPerTurn: "the protons per turn", perATP: "the protons per ATP", pNADH: "the ATP per NADH", pFADH2: "the ATP per FADH₂", total: "the ATP per glucose" },
      keys: [["red", "Bucket wheel: protons coming back into the matrix"], ["dark", "c ring: one tooth per subunit. One full turn is one cycle of the crank"], ["blue", "Crank with three lobes: the three catalytic β subunits, 3 ATP per turn"], ["dim", "Side tap: one more proton per ATP, spent bringing P<sub>i</sub> into the matrix"]],
      caption: "The ring and the three-lobed crank are a gear pair: protons in, ATP out. The side tap takes its share before the count, which is why the protons per ATP are always a little more than the ring size divided by three.",
      theory: `<p>Two stoichiometries, multiplied together, give the P/O ratio.</p>
        <div class="eq">protons per ATP = ${frac("<i>c</i> + 3", "3")}</div>
        <div class="eq">ATP per NADH = ${frac("protons pumped per NADH", "protons per ATP")}</div>
        <dl><dt><i>c</i></dt><dd>subunits in the rotor ring. One full turn carries one proton through each, and the central stalk turns inside the three αβ pairs of F₁, so one turn is one round of three ATP.</dd>
        <dt>the extra 3</dt><dd>one proton per ATP, spent by the phosphate translocase bringing one H₂PO₄⁻ into the matrix alongside an H⁺. The ATP itself also leaves in exchange for ADP, which the membrane potential drives.</dd>
        <dt>protons per NADH</dt><dd>10 across Complexes I, III and IV; 6 for FADH₂, which enters at ubiquinone and skips Complex I</dd></dl>
        <p>So a bovine ring: (8 + 3)/3 = 3.7 protons per ATP, and 10/3.7 = <b>2.7 ATP per NADH</b>. A yeast ring: (10 + 3)/3 = 4.3, and 10/4.3 = <b>2.3</b>. For FADH₂, 6 protons give 1.6 and 1.4.</p>
        <p>Those two brackets, 2.3 to 2.7 and 1.4 to 1.6, contain the measured values of 2.5 and 1.5, which is why the book adopts those and uses them throughout. With them, one glucose yields <b>32 ATP</b> if the cytosolic NADH gets into the matrix by the malate-aspartate shuttle, and <b>30</b> if it uses the glycerol 3-phosphate shuttle, which delivers its electrons to ubiquinone and so is worth only an FADH₂.</p>
        <p>This is why the old textbook figure of 36 to 38 ATP per glucose is gone. The yield is not a whole number and never was: it is a ratio of two stoichiometries, neither of which has to divide the other, and one of which varies between species.</p>`,
      steps: (s, o) => [
        `One turn: <b>${s.c} protons</b> in, <b>3 ATP</b> out`,
        `P<sub>i</sub> for those 3 ATP: 3 more protons, so ${s.c} + 3 = ${s.c + 3} protons per 3 ATP = <b>${fmt(o.perATP, 1)} per ATP</b>`,
        `ATP per NADH: ${fmt(s.hNADH, 0)} ÷ ${fmt(o.perATP, 1)} = <b>${fmt(o.pNADH, 1)}</b>`,
        `ATP per FADH₂: 6 ÷ ${fmt(o.perATP, 1)} = <b>${fmt(o.pFADH2, 1)}</b>`,
        `One glucose, ${s.shuttle === "malate" ? "malate-aspartate" : "glycerol 3-phosphate"} shuttle, on ${s.basis === "book" ? "the book’s 2.5 and 1.5" : "this ring"}: <b>${fmt(o.total, 1)} ATP</b>`,
      ],
      check: {
        q: "Why does the glycerol 3-phosphate shuttle cost a cell two ATP per glucose against the malate-aspartate shuttle?",
        o: [["It consumes ATP to move the electrons", "Neither shuttle hydrolyses ATP. The difference is where the electrons are handed over.", 0],
            ["It delivers the electrons to ubiquinone, so they skip Complex I and only 6 protons are pumped", "Entering at ubiquinone forfeits Complex I’s 4 protons for each of the two cytosolic NADH, which is about 2 ATP across the glucose. Hence 30 rather than 32.", 1],
            ["It only moves one of the two cytosolic NADH", "Both are moved. What changes is how much each is worth once it is in.", 0]],
      },
      limits: "The yields are upper bounds on an idealised set of stoichiometries. The proton count per NADH is itself an estimate, the inner membrane leaks protons, and some of the proton-motive force is spent on transport that has nothing to do with ATP. Measured P/O ratios are also sensitive to how the mitochondria were prepared. Treat 30 to 32 as an accounting figure, not a measurement.",
    },
  },

  recap: {
    title: "What the ten machines add up to",
    items: [
      "<b>Purity is a ratio.</b> Activity per milligram is the only number that says whether a step helped, and it stops rising when nothing is left to remove.",
      "<b>A percentage by weight is a mass.</b> One rare residue sizes a protein, and the answer is a minimum because the method cannot count copies.",
      "<b>Saturation is a fraction of occupied sites.</b> [S]/([S] + <i>K</i><sub>m</sub>) explains the hyperbola, the meaning of <i>K</i><sub>m</sub>, and why a saturating run measures the enzyme itself.",
      "<b>One rate equation covers every reversible inhibitor.</b> <i>α</i> for the free enzyme, <i>α</i>′ for the complex, and the four named kinds are just the four corners of those two numbers.",
      "<b>Reciprocals straighten the curve and distort the weighting.</b> The intercepts give the constants; the smallest rates dominate the fit.",
      "<b><i>k</i><sub>cat</sub> is a count per molecule per second.</b> Two weighings and two molecular weights, with Avogadro’s number cancelling out.",
      "<b>Δ<i>G</i>′° is a constant; Δ<i>G</i> is not.</b> The mass-action term is what makes ATP worth 50-odd kJ/mol in a cell rather than 30.5.",
      "<b>A gradient has a price and a value, and they are the same number with opposite signs.</b> Add <i>ZF</i>Δ<i>ψ</i> whenever the solute carries charge.",
      "<b>Energies add; ratios multiply.</b> Spending two ions instead of one squares what a symporter can reach.",
      "<b>Yields are gear ratios.</b> The c ring, the three β subunits and the P<sub>i</sub> proton set the ATP per NADH, and nothing requires the answer to be a whole number.",
    ],
    next: "The chapters not built here are listed in the README, with the order they would be built in. The strongest next step is Chapter 14 and Chapter 16: the step-by-step free-energy ledger of glycolysis and the citric acid cycle, which is where the NADH counted in the last machine actually comes from.",
  },
  notes: {
    title: "Where the book and the lesson differ",
    intro: "Every model here was run on the book’s own numbers and checked against its printed answer. Fifty-eight checks pass. Three differ, all by rounding, and in each case the lesson keeps the unrounded result and says so:",
    items: [
      "<b>Chapter 13, Worked Example 13-2, p. 1375.</b> Worked through without rounding, Δ<i>G</i><sub>p</sub> for the human erythrocyte is −52.7 kJ/mol. The book rounds <i>RT</i> ln <i>Q</i> to −22 kJ/mol, reaches −52.5, and prints −52. The same page prints the mass-action ratio as [ATP][P<sub>i</sub>]/[ATP], where the first term should be [ADP], and gives <i>R</i> as 8.315 kJ/mol·K instead of joules.",
      "<b>Chapter 13, p. 1376.</b> With free [ADP] taken as 25 μM, Δ<i>G</i><sub>p</sub> is −58.6 kJ/mol. The book prints −58.",
      "<b>Chapter 6, Problem 12(d), p. 672.</b> <i>k</i><sub>cat</sub>/<i>K</i><sub>m</sub> is 8.33 × 10⁴ M⁻¹ s⁻¹. The book prints 8.25 × 10⁴, having first rounded <i>k</i><sub>cat</sub> from 0.333 s⁻¹ to 0.33. The conclusion is the same either way: four orders of magnitude below the diffusion limit.",
      "<b>Chapter 11, Worked Example 11-1, p. 1128.</b> The second line of the worked solution drops the logarithm and reads <i>RT</i>(1.0 × 10⁴). The line above it and the printed answer, 23 kJ/mol, are both right.",
    ],
    use: "This lesson is for learning only. The clinical examples — gastric acid, the Na⁺K⁺ ATPase, ibuprofen, the gliflozins — are in the book and are kept here because the chemistry needs them. None of it is medical advice.",
  },
},
};

let LANG = "en";
let STR = ALL[LANG];
const setLang = (code) => { if (ALL[code]) { LANG = code; STR = ALL[code]; } };
