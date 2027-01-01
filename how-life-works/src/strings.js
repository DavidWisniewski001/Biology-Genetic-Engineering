// Every word on the page. Add another language by adding a sibling of `en` and calling setLang.
const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const dG = "Δ<i>G</i>", dH = "Δ<i>H</i>", dS = "Δ<i>S</i>", EA = "<i>E</i><sub>A</sub>";
const kc = "kcal/mol";
const ALL = {
en: {
  ui: {
    doc: "Energy and populations, worked from ten problems",
    kicker: "From chapters 6, 7, 8 and 46 of Morris, Hartl, Knoll and others, Biology: How Life Works, 2nd edition",
    lead: "Ten machines, each built from a figure, a table or a worked example in the book. Every one opens at the book’s own numbers, and the arithmetic behind it is tested against the book’s answers. Move a control, watch which parts move with it, and read the law afterwards.",
    need: "You need a little algebra and powers of ten. No chemistry or ecology is assumed. Page numbers are the book’s printed pages.",
    notMedical: "This lesson is for learning. Human biology and disease appear in the book and are touched on here; nothing on this page is medical advice.",
    contents: "Problems", problem: "Problem", predict: "Predict first", interact: "Try it", theory: "What you just saw", steps: "Work it through", stepsNote: "These lines use the current settings.",
    check: "Check", reset: "Reset to the book’s values", resetAdded: "Reset to the starting values",
    quantity: "Quantity", now: "Now", book: "Book", start: "Start",
    limits: "Where this stops being true", added: "Added problem, using the book’s numbers", show: "Set the machine to this case",
    right: "Yes.", wrong: "Not quite.", idle: "Move a control to see what it changes.", up: "up", down: "down", next: "Next",
    ghost: "Dashed line: where the {ref} setting sits", refBook: "book’s", refStart: "starting",
    yes: "yes", no: "no, it stalls", exergonic: "exergonic", endergonic: "endergonic", balanced: "at equilibrium",
    never2: "no temperature flips it", downhill: "downhill", uphill: "uphill", noRecap: "no recaptures: no estimate",
  },
  cause: (name, dir, ups, downs, same) => {
    const list = (a) => (a.length < 2 ? a[0] : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
    const bits = []; if (ups.length) bits.push(list(ups) + " up"); if (downs.length) bits.push(list(downs) + " down"); if (same.length) bits.push(list(same) + " unchanged");
    return `${name}${dir ? " " + dir : " changed"}: ${bits.join("; ")}.`;
  },
  problems: {

    // ── 1 ────────────────────────────────────────────────────────────────
    coupling: {
      part: "Part one. The cell’s energy currency, chapter 6",
      title: "A reaction that cannot pay for itself", ref: "Ch. 6, Figs. 6.11 and 6.12, pp. 123–124", figTitle: "Escapement press",
      story: `<p>A cell has to attach a phosphate group to glucose, making glucose 6-phosphate. On its own that reaction is uphill: it needs <b>+3.3 ${kc}</b>. Splitting ATP into ADP and phosphate is downhill by <b>−7.3 ${kc}</b>. The book runs the two together, because they share the same phosphate group, and asks what the pair does.</p><p>The same figure runs it the other way round. Splitting phosphoenolpyruvate releases <b>−14.8 ${kc}</b>, enough to push ADP and phosphate back together into ATP, which costs <b>+7.3</b>.</p>`,
      predict: { q: "Put the two reactions together. What does the pair need?", o: [
        ["Nothing. 3.3 is smaller than 7.3, so there is energy to spare", "The two numbers do add, and the sum is negative, so the pair runs on its own and still has energy left over. Watch the press.", 1],
        ["An extra push from outside, because one half is uphill", "A pair runs on the sum, not on its worst half. Here the downhill half is more than twice the uphill half.", 0],
        ["They cancel, so nothing happens", "They would cancel only if the two numbers were equal and opposite. −7.3 and +3.3 leave −4.0.", 0]] },
      labels: { donor: "Downhill reaction, Δ<i>G</i><sub>1</sub>", acceptor: "Second reaction, Δ<i>G</i><sub>2</sub>" },
      plain: { donor: "The downhill reaction", acceptor: "The second reaction" },
      presets: ["ATP drives glucose", "PEP makes ATP", "G6P tries to make ATP"],
      outs: { donor: "Downhill reaction, kcal/mol", acceptor: "Second reaction, kcal/mol", net: "Net for the pair, kcal/mol", runs: "Does the pair run?", spare: "Energy left over, kcal/mol" },
      outsPlain: { donor: "the downhill half", acceptor: "the second half", net: "the net", spare: "the spare energy" },
      keys: [["flat", "Left rack: the downhill reaction, its blocks the energy it gives up"], ["lit", "Right rack: the second reaction, its blocks the energy it needs"], ["raised", "Gear pair: the shared phosphate group that ties them together"], ["lit", "Pawl: drops into the teeth when the net is uphill, and the press stalls"]],
      caption: "Height on each rack is free energy, one block and one scale division per kilocalorie per mole. The gears turn only when the two heights together fall. The number of blocks is rounded to whole kilocalories.",
      theory: `<p>What you just saw is <b>energetic coupling</b>. Two reactions that share an intermediate run as one reaction, and one number decides it:</p><div class="eq">${dG}<sub>net</sub> = ${dG}<sub>1</sub> + ${dG}<sub>2</sub></div><dl>
        <dt>${dG}</dt><dd>the change in <b>Gibbs free energy</b>: the energy available to do work. Negative means the reaction releases energy and goes on its own (<b>exergonic</b>); positive means it needs a sustained input (<b>endergonic</b>).</dd>
        <dt>the shared group</dt><dd>the phosphate, drawn as the gear pair. Without it the two reactions would happen in the same beaker and ignore each other. Coupling needs both a negative sum <i>and</i> a physical link.</dd></dl>
        <p>“Spontaneous” here means only that energy is released. It says nothing about speed: that is Problem 3.</p>
        <p>The third preset shows why ATP sits where it does. The book ranks hydrolysis reactions by their ${dG} (Fig. 6.12, p. 124): phosphoenolpyruvate at −14.8, ATP at −7.3, glucose 6-phosphate at −3.3. Anything below ATP on that ladder can hand its phosphate to ADP and make ATP. Anything above it can take a phosphate from ATP. Glucose 6-phosphate, at −3.3, cannot make ATP: the press stalls. ATP is in the middle of the ladder, which is exactly what a currency has to be.</p>`,
      steps: (s, o) => [
        `The downhill half gives up <b>${s.donor.toFixed(1)} ${kc}</b>`,
        `The second half needs <b>${s.acceptor > 0 ? "+" : "−"}${Math.abs(s.acceptor).toFixed(1)} ${kc}</b>`,
        `Add them: ${s.donor.toFixed(1)} ${s.acceptor >= 0 ? "+ " + s.acceptor.toFixed(1) : "− " + Math.abs(s.acceptor).toFixed(1)} = <b>${o.net > 0 ? "+" : "−"}${Math.abs(o.net).toFixed(1)} ${kc}</b>`,
        o.runs ? `The sum is negative, so the pair runs, with ${o.spare.toFixed(1)} ${kc} to spare` : `The sum is positive, so the pair cannot run: it is short by ${o.shortfall.toFixed(1)} ${kc}`,
      ],
      note: (o) => (o.runs ? null : `<b>The press is locked.</b> The pawl has dropped into the teeth: at these two values the pair needs ${o.shortfall.toFixed(1)} ${kc} from somewhere else.`),
      check: { q: "A cell is short of ATP, so ADP builds up. The book notes that raising the concentration of a reactant pushes a reaction forward (p. 121). What does that do to the cell’s ability to make ATP from phosphoenolpyruvate?", o: [
        ["Nothing: ΔG is a fixed property of the molecules", "The −7.3 figure is a standard value, measured with reactants and products at equal concentrations. The book says so on p. 122, and that in a cell the figure is nearer −12.", 0],
        ["It helps, because more ADP pushes the ATP-making half forward", "More of a reactant drives a reaction toward its products. This is why the cell makes ATP fastest when it most needs it.", 1],
        ["It stops it, because ADP is a product of ATP splitting", "ADP is the product of one reaction and a reactant of the other. Which it is depends on the direction you are running.", 0]] },
      limits: "The figures are standard values, measured with reactants and products at equal concentrations, at one pressure and pH. The book says ATP hydrolysis in a living cell is nearer −12 kcal/mol (p. 122), so treat every number here as a comparison between reactions, not a measurement inside a cell. Coupling also needs an enzyme that holds both halves: the sum alone is not enough.",
      bridge: "The press takes ΔG as given. Where does it come from?",
    },

    // ── 2 ────────────────────────────────────────────────────────────────
    spont: {
      title: "Heat on one pan, disorder on the other", ref: "Ch. 6, Fig. 6.9 and Quick Check 2, p. 122", figTitle: "Spontaneity beam",
      story: `<p>The book splits free energy into two parts: the heat held in bonds (<b>enthalpy</b>, <i>H</i>) and disorder (<b>entropy</b>, <i>S</i>), with entropy mattering more the hotter it is. Breaking a molecule down lowers the bond energy and raises the disorder, and the book says such reactions always run. Building one up does the opposite, and never runs on its own.</p><p>The beam weighs the two against each other. The book gives the signs but no numbers for ΔH and ΔS, <b>so the values on the three buttons were chosen for this lesson</b>. What they show about direction is the book’s.</p>`,
      predict: { q: "A reaction takes in heat (ΔH positive) but makes more disorder (ΔS positive). You turn the furnace up. What happens to ΔG?", o: [
        ["It rises, because heat is being added to the system", "The furnace raises <i>T</i>, and <i>T</i> only appears beside ΔS in the equation, with a minus sign in front.", 0],
        ["It falls, because the disorder pan counts for more when it is hot", "That is the book’s own answer to Quick Check 2: a higher temperature raises TΔS, which lowers ΔG, so a warmer reaction is more likely to run on its own.", 1],
        ["Nothing: temperature changes the rate, not the direction", "Temperature does both. It raises the rate (Problem 3) and, through TΔS, it shifts the direction too.", 0]] },
      labels: { dH: "Bond energy change, Δ<i>H</i>", dS: "Disorder change, Δ<i>S</i>", T: "Furnace, <i>T</i>" },
      plain: { dH: "The bond energy change", dS: "The disorder change", T: "The temperature" },
      presets: ["Breaking down", "Building up", "Heat in, disorder up"],
      outs: { dH: "Δ<i>H</i>, kcal/mol", tds: "<i>T</i>Δ<i>S</i>, kcal/mol", dG: "Δ<i>G</i>, kcal/mol", kind: "What the reaction is", flip: "Temperature where the sign flips" },
      outsPlain: { dH: "ΔH", tds: "TΔS", dG: "ΔG", flip: "the flip temperature" },
      keys: [["flat", "Left pan: ΔH, one block per kilocalorie per mole"], ["lit", "Right pan: TΔS. Its blocks grow taller as the furnace heats"], ["lit", "Pointer: which way ΔG leans. Right of zero means the reaction runs on its own"], ["raised", "Knife edge: the zero of the scale"]],
      caption: "Block count is the size of each term and block height on the right pan is the temperature, so the right pan’s total area is TΔS. The tilt is drawn at 1.5° per kilocalorie per mole of ΔG and is capped at 26°.",
      theory: `<p>The equation under the beam is the chapter’s central one:</p><div class="eq">${dG} = ${dH} − <i>T</i>${dS}</div><dl>
        <dt>${dH}</dt><dd>the change in <b>enthalpy</b>: the total energy, mostly in chemical bonds. Negative when the products’ bonds are more stable than the reactants’.</dd>
        <dt>${dS}</dt><dd>the change in <b>entropy</b>: how much more disorder the products have. One molecule splitting into two is a rise, because the pieces have more places to be and more ways to move.</dd>
        <dt><i>T</i></dt><dd>the temperature in kelvin. Warmer molecules move more, so the same change in disorder is worth more energy.</dd>
        <dt>${dG}</dt><dd>what is left over to do work.</dd></dl>
        <p>Because ΔS carries a minus sign, the two pans pull opposite ways, and four cases follow (p. 122):</p>
        <ul><li>ΔH negative, ΔS positive: both terms push ΔG down. <b>It always runs.</b> This is catabolism, breaking molecules down.</li>
        <li>ΔH positive, ΔS negative: both push it up. <b>It never runs on its own.</b> This is anabolism, building proteins and nucleic acids from their parts, and it has to be coupled to something like ATP, as in Problem 1.</li>
        <li>Both positive, or both negative: the sizes decide, and so does the temperature. The “flip” row gives the temperature where the sign changes.</li></ul>
        <p>The book is careful about one trap: anabolism builds order, which looks like a breach of the second law. It is not, because the law applies to the whole universe. The heat a cell gives off to its surroundings raises entropy outside by more than the cell lowers it inside (p. 120).</p>`,
      steps: (s, o) => [
        `Disorder term: <i>T</i>Δ<i>S</i> = ${s.T} × ${s.dS} cal/mol·K = ${(s.T * s.dS).toFixed(0)} cal/mol = <b>${o.tds.toFixed(2)} ${kc}</b>`,
        `Free energy: Δ<i>G</i> = ${s.dH.toFixed(1)} − (${o.tds.toFixed(2)}) = <b>${o.dG > 0 ? "+" : "−"}${Math.abs(o.dG).toFixed(2)} ${kc}</b>`,
        o.dG < 0 ? "Negative, so the reaction releases energy and runs on its own" : "Positive, so it needs a sustained input of energy",
        o.fixed === "always" ? "Lower bond energy and more disorder: no temperature can stop it" : o.fixed === "never" ? "Higher bond energy and less disorder: no temperature can start it" : `The two terms fight, and the sign flips at <b>${o.flip.toFixed(0)} K</b>`,
      ],
      check: { q: "Cold air has less entropy than warm air, and an air conditioner makes cold air. Does it break the second law of thermodynamics? (Quick Check 1, p. 120)", o: [
        ["Yes, which is why air conditioners need power", "They need power, but that is not a breach. The book’s own answer is that you have to count the heat dumped outdoors as well.", 0],
        ["No, because the second law is about the whole universe, and the unit dumps more heat outside than it removes inside", "That is the book’s answer. Entropy falls in the room and rises more outside, so the total rises.", 1],
        ["No, because entropy is not really disorder", "Disorder is one way to describe entropy; the book also offers a count of the positions and motions available to a molecule. Either way, the answer turns on the total, not the room.", 0]] },
      limits: "The book gives the signs of ΔH and ΔS for catabolism and anabolism, not their sizes, so the numbers on the sliders are added. ΔH and ΔS are themselves slightly temperature-dependent, which this beam ignores. The equation uses standard conditions; in a cell, concentrations shift every figure, as Problem 1 notes.",
      bridge: "A reaction can be downhill and still take a million years.",
    },

    // ── 3 ────────────────────────────────────────────────────────────────
    barrier: {
      title: "The enzyme changes the road, not the destination", ref: "Ch. 6, Fig. 6.13 and Quick Check 3, p. 125", figTitle: "Hill track",
      story: `<p>Burning glucose to carbon dioxide and water releases energy: ΔG is negative. Left in a jar, glucose does nothing at all. The book’s explanation is a hill between the reactant and the product, the <b>transition state</b>, which every reaction has to climb over before it can roll down the other side. An enzyme lowers that hill.</p><p>The track has two rails: the back one with no enzyme, the front one with the press bearing down on its hump. <b>The barrier height and the rate law on this bench are added</b>; the book gives the shape of the curve and the direction, not the numbers.</p>`,
      predict: { q: "The press lowers the front hump. What else about the front rail changes?", o: [
        ["The product ends up lower, so more energy is released", "The destination does not move. The book makes this the point of the figure: the enzyme changes the path, not the start or the end.", 0],
        ["Only the hill. The two ends stay exactly where they are", "That is the book’s answer to Quick Check 3: an enzyme changes the rate and the activation energy, and nothing else.", 1],
        ["The products change, because the enzyme joins the reaction", "An enzyme does form a complex with the reactant, but it comes out unchanged and the products are the same.", 0]] },
      labels: { EA: "Barrier without the enzyme, <i>E</i><sub>A</sub>", drop: "How far the press lowers it", dG: "Drop from reactant to product, Δ<i>G</i>", T: "Temperature, <i>T</i>" },
      plain: { EA: "The bare barrier", drop: "The press", dG: "The drop to the product", T: "The temperature" },
      presets: ["No enzyme", "Enzyme on"],
      outs: { EA: "Barrier without the enzyme, kcal/mol", EAcat: "Barrier with it, kcal/mol", speedUp: "How much faster", dG: "Δ<i>G</i>, kcal/mol", dir: "Which way the reaction runs" },
      outsPlain: { EA: "the bare barrier", EAcat: "the lowered barrier", speedUp: "the speed-up", dG: "ΔG" },
      keys: [["flat", "Back rail: the uncatalysed path, its hump the full barrier"], ["lit", "Front rail: the catalysed path, its hump pressed down"], ["lit", "Press: the enzyme. It bears on the hump and nothing else"], ["dim", "Right-hand gauge: the drop from reactant to product. It never moves"]],
      caption: "Height is free energy at 3 units per kilocalorie per mole. The hump is drawn as a bell curve, which is a shape for reading, not a measured reaction coordinate. The balls sit on the rails at the reactant shelf.",
      theory: `<p>The hill is the <b>activation energy</b>.</p><div class="eq">reactant → transition state → product</div><dl>
        <dt>${EA}</dt><dd>the energy a reactant has to absorb from its surroundings to reach the transition state: the height of the hump above the reactant shelf. The lower it is, the faster the reaction.</dd>
        <dt>transition state</dt><dd>the brief arrangement in which old bonds are breaking and new ones forming. It is unstable, so its free energy is high.</dd>
        <dt>${dG}</dt><dd>the drop from reactant to product, unchanged by any enzyme. The right-hand gauge reads it and does not move when you work the press.</dd></dl>
        <p>An enzyme does not supply heat. It binds the substrate in an <b>active site</b> where a few precisely placed amino acids stabilise the transition state, which lowers its free energy and so lowers ${EA} (p. 125). It also holds two substrates in the right relative position, which saves them finding each other by chance. It comes out unchanged, which is what makes it a catalyst rather than a reactant.</p>
        <p>The active site is tiny next to the enzyme. The book asks why enzymes are so large, and answers that the catalytic amino acids are often far apart in the chain and only folding brings them into the exact positions the reaction needs (Fig. 6.15, p. 126).</p>
        <p>The speed-up on this bench comes from the Arrhenius relation, exp(ΔEᴀ ⁄ <i>RT</i>), <b>which is not in the book</b>. The book states only the direction: a lower barrier is a faster reaction.</p>`,
      steps: (s, o) => [
        `Bare barrier: <b>${o.EA.toFixed(1)} ${kc}</b>`,
        `The press takes off ${o.drop.toFixed(1)}, leaving <b>${o.EAcat.toFixed(1)} ${kc}</b>`,
        o.drop > 0 ? `Rate ratio (added): exp(${o.drop.toFixed(1)} ⁄ (0.0019872 × ${s.T})) = <b>about ${o.speedUp < 1e4 ? o.speedUp.toFixed(0) : o.speedUp.toPrecision(2)} times faster</b>` : "With no enzyme there is nothing to compare: the rate ratio is 1",
        `Δ<i>G</i> is <b>${o.dGcat > 0 ? "+" : "−"}${Math.abs(o.dGcat).toFixed(1)} ${kc}</b> on both rails, with and without the enzyme`,
      ],
      check: { q: "Which of these does an enzyme change: ΔG, the reaction rate, the kinds of product, the activation energy, or the laws of thermodynamics? (Quick Check 3, p. 125)", o: [
        ["The rate and the activation energy only", "The book’s own answer. Everything else on the list is untouched.", 1],
        ["The rate, the activation energy and ΔG", "ΔG is the difference between the reactant and the product, and the enzyme moves neither. The same glucose burnt in a flame and broken down in a cell have the same ΔG.", 0],
        ["All five, since catalysis is a special case", "Nothing suspends the laws of thermodynamics. An enzyme works inside them.", 0]] },
      limits: "The bell-shaped hump is drawn for reading, not measured: a real reaction coordinate has a shape of its own. The rate ratio uses the Arrhenius relation, which the book does not give, and it assumes nothing else changes with temperature — in a cell, too much heat unfolds the enzyme and the rate collapses instead of rising. An enzyme also saturates once every active site is busy, which this bench does not model.",
      bridge: "That is the machinery. Now put it to work on a molecule of sugar.",
    },

    // ── 4 ────────────────────────────────────────────────────────────────
    ledger: {
      part: "Part two. Taking a sugar apart, chapter 7",
      title: "Where do 32 ATP come from?", ref: "Ch. 7, Table 7.1 and Fig. 7.13, p. 144", figTitle: "Tally rack",
      story: `<p>One molecule of glucose, fully oxidised, yields about <b>32 ATP</b>. The book sets that out as a table with three rows. <b>Glycolysis</b> makes 2 ATP directly and 2 NADH. <b>Pyruvate oxidation</b> makes no ATP directly and 2 more NADH. The <b>citric acid cycle</b>, turning twice, makes 2 ATP and 6 NADH and 2 FADH₂. The electron carriers are then cashed in at the electron transport chain: about <b>2.5 ATP per NADH</b> and <b>1.5 per FADH₂</b>.</p><p>The rack holds the whole tally. The two wheels set the exchange rate, and the valve takes the oxygen away.</p>`,
      predict: { q: "Shut the oxygen valve. Glycolysis does not need oxygen, so it carries on. How much ATP is left?", o: [
        ["About 7, the whole glycolysis row", "The 5 ATP in that row come from cashing in NADH at the electron transport chain, and without oxygen there is nothing to cash it in on. Only the 2 direct ATP survive.", 0],
        ["2, the ATP glycolysis makes directly", "That is the book’s figure for fermentation on p. 146. Sixteen times less than with oxygen, which is why organisms living this way have to eat so much.", 1],
        ["16, about half", "Oxygen is the final electron acceptor for the whole chain, not for half of it. Without it the carriers stay loaded and the cycle stops too.", 0]] },
      labels: { perNADH: "ATP per NADH", perFADH2: "ATP per FADH₂", oxygen: "Oxygen" },
      plain: { perNADH: "The NADH exchange rate", perFADH2: "The FADH₂ exchange rate", oxygen: "The oxygen valve" },
      opts: { oxygen: ["open", "shut"] },
      presets: ["With oxygen", "Fermentation"],
      outs: { gly: "Glycolysis, ATP", pyr: "Pyruvate oxidation, ATP", cac: "Citric acid cycle, ATP", substrate: "By substrate-level phosphorylation", oxidative: "By oxidative phosphorylation", total: "Total ATP per glucose", share: "Share made directly" },
      outsPlain: { gly: "glycolysis", pyr: "pyruvate oxidation", cac: "the citric acid cycle", substrate: "the direct ATP", oxidative: "the ATP from carriers", total: "the total", share: "the direct share" },
      keys: [["lit", "Wide tubes: ATP made directly, one disc per molecule"], ["raised", "Middle tubes: NADH. Narrow tubes: FADH₂"], ["lit", "Right-hand column: the running total, one disc per two ATP"], ["dim", "Wheels: how much ATP each carrier is worth. Lever: the oxygen valve"]],
      caption: "Each bay is one stage of cellular respiration. Disc counts are the book’s own, per molecule of glucose. With the valve shut the last two bays go dark and their carriers earn nothing.",
      theory: `<p>ATP is made two ways, and the rack keeps them apart.</p>
        <p><b>Substrate-level phosphorylation</b> moves a phosphate group straight from an organic molecule to ADP, by exactly the coupling you worked in Problem 1. It is the wide tubes, and it accounts for only 4 of the 32: about 12% of the total when the fuel is glucose (p. 133).</p>
        <p><b>Oxidative phosphorylation</b> is the other 28, about 88%. The energy is first put into NADH and FADH₂, then those carriers drop their electrons into the <b>electron transport chain</b>, which uses the energy released to pump protons across the inner mitochondrial membrane. The resulting gradient drives <b>ATP synthase</b>, which turns like a motor. Oxygen is the final electron acceptor, becoming water.</p>
        <p>That chain is the reason the valve is so brutal. Shut the oxygen off and the electrons have nowhere to go, the carriers stay loaded, NAD⁺ is not regenerated, and both the citric acid cycle and the whole chain stop. Only glycolysis’s two direct ATP survive, and the cell must regenerate NAD⁺ another way, by <b>fermentation</b>, reducing pyruvate to lactic acid or ethanol (p. 146).</p>
        <p>The book notes that the carriers really do work through a gradient and not a direct chemical link, citing the experiment of Racker and Stoeckenius: a membrane carrying only a light-driven proton pump and ATP synthase made ATP in the light and not in the dark, with relative ATP of 594 against 23 (Fig. 7.12, p. 143).</p>`,
      steps: (s, o) => [
        `Glycolysis: ${o.rows[0].atp} direct + ${o.rows[0].nadh} NADH × ${s.perNADH.toFixed(1)} = <b>${o.rows[0].total.toFixed(1)} ATP</b>`,
        `Pyruvate oxidation: ${o.rows[1].atp} direct + ${o.rows[1].nadh} NADH × ${s.perNADH.toFixed(1)} = <b>${o.rows[1].total.toFixed(1)} ATP</b>`,
        `Citric acid cycle: ${o.rows[2].atp} direct + ${o.rows[2].nadh} NADH × ${s.perNADH.toFixed(1)} + ${o.rows[2].fadh} FADH₂ × ${s.perFADH2.toFixed(1)} = <b>${o.rows[2].total.toFixed(1)} ATP</b>`,
        `Total: ${o.substrate.toFixed(1)} direct + ${o.oxidative.toFixed(1)} from carriers = <b>${o.total.toFixed(1)} ATP per glucose</b>`,
      ],
      note: (o) => (o.carriersIdle ? `<b>The valve is shut.</b> ${o.nadh} NADH sit loaded in the first bay with nothing to unload onto, so they earn nothing. Only the ${o.substrate} direct ATP are left.` : null),
      check: { q: "Some poisons make the inner mitochondrial membrane leaky to protons. What happens to ATP production, and where does the energy go? (Quick Check 5, p. 143)", o: [
        ["ATP production rises, because protons move more freely", "They do move more freely, but not through ATP synthase. A gradient that leaks away cannot turn the motor.", 0],
        ["ATP production falls, and the energy leaves as heat", "The book’s own answer. The gradient is the store, and a leak spends it as heat instead of on ATP. Brown fat in mammals does this deliberately, to keep warm.", 1],
        ["Nothing changes, because the citric acid cycle still runs", "The cycle supplies the carriers, but their energy is only converted into ATP through the gradient.", 0]] },
      errata: `The book’s table counts every NADH at 2.5 ATP. The two NADH from glycolysis are made in the cytosol, and getting their electrons into the mitochondrion costs something, which is why other texts put the total at 30 rather than 32. The book says “about 32” and “approximately 2.5”, so the rack keeps its numbers and the wheels let you try others.`,
      limits: "Every figure is an approximation, as the book’s own table title says. The real ATP per NADH depends on how many protons the chain pumps and how many ATP synthase needs per turn, and neither is a whole number. Different fuels give different tallies: the book notes that fatty acids yield far more ATP per molecule than glucose.",
      bridge: "A cell that burns sugar has to get it from somewhere. Most of it is built in a leaf.",
    },

    // ── 5 ────────────────────────────────────────────────────────────────
    calvin: {
      part: "Part three. Building a sugar in a leaf, chapter 8",
      title: "Three ATP and two NADPH for every carbon", ref: "Ch. 8, Fig. 8.5 and text, p. 158", figTitle: "Six-slot carousel",
      story: `<p>In the <b>Calvin cycle</b>, the enzyme rubisco attaches a molecule of CO₂ to a 5-carbon sugar, and the result splits at once into two 3-carbon molecules of 3-PGA. Reducing those two costs <b>2 ATP and 2 NADPH</b>. Rebuilding the 5-carbon starting material costs <b>1 more ATP</b>, so the total is <b>3 ATP and 2 NADPH per CO₂</b>.</p><p>The catch is what the cycle can keep. The book says that for every six 3-carbon triose phosphates the cycle makes, <b>only one</b> can be taken out; the other five go back into rebuilding the starting material. The carousel runs that accounting.</p>`,
      predict: { q: "The carousel is set to three CO₂, which makes six triose phosphates and exports one. Double the CO₂ to six. What happens to the number exported?", o: [
        ["It stays at one, because only one slot in six can ever leave", "The one-in-six rule is a ratio, not a fixed number. Twice the CO₂ makes twice the triose, so twice as much can leave.", 0],
        ["It doubles to two, which is enough carbon for one glucose", "Six CO₂ make twelve triose phosphates, two of which leave. Two 3-carbon molecules are the six carbons of a glucose, at a cost of 18 ATP and 12 NADPH.", 1],
        ["It goes up six-fold, because every extra CO₂ frees a whole slot", "Each CO₂ adds two triose phosphates, and one in six of those can leave. The ratio does not change.", 0]] },
      labels: { co2: "CO₂ fixed", perExport: "Triose phosphates per one exported" },
      plain: { co2: "The CO₂ taken in", perExport: "The export rule" },
      presets: ["One triose out", "One glucose’s worth"],
      outs: { triose: "Triose phosphates made", exported: "Taken out of the cycle", recycled: "Returned to rebuild RuBP", atp: "ATP spent", nadph: "NADPH spent", atpPer: "ATP per triose exported" },
      outsPlain: { triose: "the triose made", exported: "the triose exported", recycled: "the triose recycled", atp: "the ATP", nadph: "the NADPH", atpPer: "the ATP per export" },
      keys: [["lit", "Filled cups on the table: triose phosphates this turn"], ["raised", "Front chute and column: what leaves the chloroplast"], ["raised", "Back drum: the five in six that rebuild the 5-carbon starting material"], ["lit", "Left columns: ATP and NADPH spent, against a 24-unit scale"]],
      caption: "The table carries six cups, one per triose phosphate of a three-CO₂ turn; beyond six CO₂ the cups stay full and the columns keep climbing. Cup count is rounded to whole triose phosphates.",
      theory: `<p>Three steps, in order, and each one costs something:</p><ol>
        <li><b>Carboxylation.</b> Rubisco joins CO₂ to ribulose 1,5-bisphosphate (RuBP), a 5-carbon sugar. The 6-carbon result is unstable and breaks immediately into two molecules of 3-phosphoglycerate (3-PGA). This step is free: rubisco adds the carbon but no energy.</li>
        <li><b>Reduction.</b> ATP puts a phosphate on each 3-PGA, then NADPH hands over two electrons and a proton. Two 3-PGA per CO₂ means <b>2 ATP and 2 NADPH</b>. NADPH supplies most of the energy that ends up in the sugar’s bonds; ATP mainly prepares the molecule to receive it.</li>
        <li><b>Regeneration.</b> Twelve of the cycle’s fifteen reactions are here, rearranging five 3-carbon triose phosphates into three 5-carbon RuBP. That costs <b>1 more ATP</b> per CO₂.</li></ol>
        <p>So <b>3 ATP and 2 NADPH per CO₂</b>, and the carbon books balance: three CO₂ carry in three carbon atoms, and one triose phosphate carries three out.</p>
        <p>Both ATP and NADPH come from the light reactions. That is why the Calvin cycle, which needs no light itself, only runs in the light: several of its enzymes are switched on by the electron transport chain as well. The book notes that calling these the “dark reactions” is misleading for exactly this reason.</p>`,
      steps: (s, o) => [
        `${s.co2} CO₂ fixed makes ${s.co2} × 2 = <b>${o.triose} triose phosphates</b>`,
        `One in ${s.perExport} leaves: ${o.triose} ÷ ${s.perExport} = <b>${o.exported.toFixed(2)}</b>, and ${o.recycled.toFixed(2)} go back to rebuild ${o.rubp.toFixed(2)} RuBP`,
        `ATP: ${s.co2} × 3 = <b>${o.atp}</b>. NADPH: ${s.co2} × 2 = <b>${o.nadph}</b>`,
        `Per triose phosphate exported: <b>${o.atpPerExport.toFixed(1)} ATP and ${o.nadphPerExport.toFixed(1)} NADPH</b>`,
      ],
      check: { q: "You want to find out which oxygen atoms in a sugar came from where. Should you label the oxygen in the CO₂ or in the water? (Quick Check 1, p. 157)", o: [
        ["The water, since photosynthesis splits water", "Splitting water is where the O₂ comes from, not where the sugar’s atoms come from. Water donates only the electron used in the reduction step.", 0],
        ["The CO₂, because the whole molecule is built into the carbohydrate", "The book’s own answer. The CO₂ goes in entire; water contributes an electron, and its own oxygen leaves as O₂.", 1],
        ["Either: the two exchange oxygen atoms freely in solution", "They do not exchange in a way that would confuse the experiment, which is what makes the label informative.", 0]] },
      limits: "The one-in-six rule is the book’s steady state. A real chloroplast changes it with the light and with how much sugar the rest of the plant is asking for, and the cycle also loses carbon to photorespiration, which is the next problem. The slider lets you break the rule to see what happens; below one in six the cycle cannot rebuild its own starting material and would run down.",
      bridge: "All of this rests on rubisco getting the right molecule into its active site.",
    },

    // ── 6 ────────────────────────────────────────────────────────────────
    rubisco: {
      title: "The enzyme that cannot tell CO₂ from O₂", ref: "Ch. 8, p. 169", figTitle: "Sorting gate",
      story: `<p>Rubisco’s full name is RuBP <b>carboxylase oxygenase</b>, and the second half is the problem. If O₂ reaches the active site instead of CO₂, the enzyme uses it, and the product is a 2-carbon molecule the Calvin cycle cannot use. Recycling it costs ATP and gives back some of the carbon as CO₂. That is <b>photorespiration</b>.</p><p>The book gives three numbers. Offered equal concentrations, land-plant rubisco picks CO₂ over O₂ about <b>80 to 1</b>. In air, O₂ is about <b>500 times</b> more abundant than CO₂. And the enzyme manages only about <b>3 reactions a second</b>, where many metabolic enzymes do tens of thousands.</p>`,
      predict: { q: "Rubisco is 80 times better at picking CO₂. Why would a plant make so much of it — up to half the protein in a leaf?", o: [
        ["Because 80 to 1 is not very selective", "It is remarkably selective for two molecules that similar. The problem is elsewhere.", 0],
        ["Because it is extremely slow, so a leaf needs huge numbers of copies to fix carbon fast enough", "Three reactions a second against tens of thousands for a typical enzyme. The book connects the two: high selectivity is bought with speed, because telling CO₂ from O₂ means binding the transition state very tightly.", 1],
        ["Because most copies are damaged by oxygen and have to be replaced", "Oxygen does get used by rubisco, but it damages the product of the reaction, not the enzyme.", 0]] },
      labels: { specificity: "Preference for CO₂ at equal concentrations", ratio: "O₂ to CO₂ at the active site", rate: "Turnover" },
      plain: { specificity: "The preference for CO₂", ratio: "The O₂ to CO₂ ratio", rate: "The turnover" },
      presets: ["Equal concentrations", "500:1, as in air", "53:1, which gives one quarter"],
      outs: { vcvo: "Carboxylations per oxygenation", oxyShare: "Share of reactions using O₂", carb: "Carboxylations per second", lost: "Share of fixed carbon given back", net: "Net carbon fixed per second" },
      outsPlain: { vcvo: "the CO₂-to-O₂ ratio", oxyShare: "the oxygenase share", carb: "the carboxylations", lost: "the carbon given back", net: "the net fixation" },
      keys: [["lit", "Gate block: the active site. Its two slots share the width between them"], ["raised", "Left chute and column: carbon fixed into the cycle"], ["red", "Right chute and column: carbon handed back as CO₂"], ["dim", "Hopper: the mixture arriving, O₂ marked"]],
      caption: "The slot widths are the share of reactions each molecule wins, so the cam is the specificity and the dial is the mixture. Fourteen balls stand for the mixture, rounded. Each oxygenation is taken to give back half a carbon: that figure is added, not the book’s.",
      theory: `<p>Which reaction a molecule of rubisco runs is settled by two things multiplied together:</p><div class="eq">${frac("v<sub>c</sub>", "v<sub>o</sub>")} = ${frac("<i>S</i>", "[O₂] ⁄ [CO₂]")}</div><dl>
        <dt><i>S</i></dt><dd>the specificity: how many times more likely a CO₂ is to be used than an O₂, when both are offered at the same concentration. For land plants the book gives about 80.</dd>
        <dt>[O₂] ⁄ [CO₂]</dt><dd>how many O₂ molecules there are for each CO₂, <i>where the enzyme is</i>. This is not a property of the enzyme.</dd></dl>
        <p>Selectivity costs speed, and the book explains why. CO₂ and O₂ are nearly the same size and shape, so the only way to tell them apart is to bind the transition state of the carboxylase reaction very tightly, which means a high energy barrier — exactly the barrier you were lowering in Problem 3. A high barrier is a slow enzyme. Rubisco is the extreme case of a trade-off every enzyme faces.</p>
        <p>So a leaf compensates with sheer quantity: up to <b>half</b> of the protein in a leaf is rubisco, which is thought to make it the most abundant protein on Earth.</p>
        <p>Photorespiration drains the plant twice: it hands back carbon the cycle had already fixed, and it spends ATP doing it. The Calvin cycle evolved long before there was oxygen in the atmosphere, which is the book’s explanation for why an enzyme with this weakness exists at all.</p>`,
      steps: (s, o) => [
        `Carboxylations per oxygenation: ${s.specificity} ÷ ${s.ratio} = <b>${o.vcOverVo < 10 ? o.vcOverVo.toFixed(3) : o.vcOverVo.toFixed(1)}</b>`,
        `So ${(o.oxyShare * 100).toFixed(1)}% of reactions use O₂, which at ${s.rate.toFixed(1)} a second is <b>${o.perSecond.carboxyl.toFixed(2)} carboxylations and ${o.perSecond.oxygen.toFixed(2)} oxygenations per second</b>`,
        `Each pair of oxygenations gives back one carbon (added), so <b>${(o.lostShare * 100).toFixed(1)}%</b> of the carbon taken in is handed back`,
        `Net fixation: ${o.perSecond.carboxyl.toFixed(2)} − ${o.perSecond.oxygen.toFixed(2)} ⁄ 2 = <b>${o.netFixedPerSecond.toFixed(2)} carbons per second</b>`,
      ],
      errata: `<b>The book’s three numbers do not multiply together.</b> Page 169 gives 80 to 1 at equal concentrations, O₂ about 500 times more abundant than CO₂ in the atmosphere, and “as much as one-quarter” of the fixed carbon lost to photorespiration. Put the first two together and you get 80 ÷ 500 = 0.16 carboxylations per oxygenation, which would hand back about three-quarters of the carbon, not a quarter. The missing step is that rubisco works in water, not air: CO₂ is far more soluble than O₂, so the ratio <i>at the enzyme</i> is much smaller than the ratio in the atmosphere. The third preset sets the dial to about 53 to 1, the ratio that reproduces the book’s own one-quarter. Each figure is right about something; they are not three links of one chain.`,
      check: { q: "C4 plants concentrate CO₂ around their rubisco before the Calvin cycle runs. Using the equation above, why does that help?", o: [
        ["It raises the specificity S, so rubisco gets better at choosing", "S is a property of the enzyme and the temperature, not of the mixture. C4 plants do not change their rubisco.", 0],
        ["It lowers [O₂]/[CO₂] at the active site, which raises the ratio of carboxylations to oxygenations", "The second half of the equation is the only half a plant can move quickly, and moving it is what the whole C4 apparatus is for. The book takes this up in Chapter 29.", 1],
        ["It speeds rubisco up past three reactions a second", "The turnover is set by the barrier, and more CO₂ does not lower it. C4 plants get more net fixation out of the same slow enzyme.", 0]] },
      limits: "The specificity figure is for land plants at the book’s unstated temperature; it falls as a leaf warms, which is one reason photorespiration gets worse in hot weather. The half-carbon returned per oxygenation is added, not the book’s. The bench ignores diffusion into the leaf, so the dial is the ratio at the active site, which in a real leaf is not the ratio in the air outside it.",
      bridge: "Step back from the enzyme and weigh the whole leaf against the sun.",
      chart: { x: "O₂ molecules per CO₂ at the active site", y: "carbon given back", note: "The curve is the share of fixed carbon handed back at the current specificity; the flat line is the book’s “as much as one-quarter”. It crosses at about 53 to 1, not at 500. Move the pointer across to read any ratio.", series: ["lost"] },
    },

    // ── 7 ────────────────────────────────────────────────────────────────
    budget: {
      title: "Where the sunlight on a leaf goes", ref: "Ch. 8, Fig. 8.18, pp. 169–170", figTitle: "Stepped sluice",
      story: `<p>A leaf in full sun turns about <b>1% to 2%</b> of the energy falling on it into carbohydrate. The book asks whether that means photosynthesis is wasteful, and answers by working out the ceiling.</p><p>Of the sun’s output, about <b>60%</b> is outside the visible range and cannot raise an electron in chlorophyll at all. About <b>8%</b> of what is left is reflected or passes through the leaf, and another <b>8%</b> is absorbed but given off as heat before reaching a reaction centre. Building carbohydrate from CO₂ loses the equivalent of a further <b>20%</b> of the original sunlight.</p>`,
      predict: { q: "The book puts the theoretical maximum at about 4%, yet high-performance solar panels manage far more. Where does photosynthesis spend most of what it loses?", o: [
        ["On reflection: leaves are shiny", "About 8% is reflected or passes through, which is the smallest of the four losses.", 0],
        ["On light it cannot use at all, before anything biological happens", "About 60% of the sun’s output lies outside the visible range. The book notes that what is left, the 24% the electron transport chain can capture, is on a par with a good solar panel.", 1],
        ["On photorespiration", "Photorespiration is part of the 20% lost in building carbohydrate, not the largest loss overall.", 0]] },
      labels: { invisible: "Outside the visible range", reflected: "Reflected or transmitted", heat: "Given off as heat", synthesis: "Lost building carbohydrate" },
      plain: { invisible: "The invisible share", reflected: "The reflected share", heat: "The heat loss", synthesis: "The synthesis loss" },
      presets: ["The book’s figures", "Raise the synthesis loss"],
      outs: { visible: "Visible light reaching the leaf", absorbed: "Absorbed by the leaf", captured: "Captured by electron transport", yield: "Ends up as carbohydrate" },
      outsPlain: { visible: "the visible light", absorbed: "the absorbed light", captured: "the captured energy", yield: "the yield" },
      keys: [["lit", "Levels in the basins: what is still left, out of 100 units"], ["lit", "Gates: how much each step takes out. Raise one and less goes on"], ["raised", "Dotted curtains: the light each gate spills"], ["raised", "Jar at the end: carbohydrate, on a 0 to 10% scale"]],
      caption: "One hundred units of sunlight enter at the top left. Basin level is the share still in the chain, gate height is the share that step removes. The staircase is drawn with the taller basins further back so a near one never hides a far one.",
      theory: `<p>Each step is a subtraction from the same hundred units, and that is the only arithmetic here:</p><div class="eq">100 − 60 − 8 − 8 = 24 &nbsp;&nbsp;→&nbsp;&nbsp; 24 − 20 = 4%</div><dl>
        <dt>outside the visible range</dt><dd>chlorophyll absorbs between about 400 and 700 nm; a photon outside that band cannot raise its electrons to a higher energy state.</dd>
        <dt>reflected or transmitted</dt><dd>some visible light bounces off the leaf or passes through it. Green dominates, because chlorophyll absorbs green least, which is why leaves look green.</dd>
        <dt>given off as heat</dt><dd>energy absorbed by an antenna chlorophyll that is re-emitted before it reaches a reaction centre. In bright light the plant does this on purpose, with xanthophyll pigments, to protect itself.</dd>
        <dt>building carbohydrate</dt><dd>the free energy lost in reducing CO₂ all the way to sugar, photorespiration included.</dd></dl>
        <p>So the ceiling is about 4%, and the book makes a point of what that means. The electron transport chain itself captures about <b>24%</b> of the sunlight reaching the leaf, which is comparable with a high-performance photovoltaic cell — and the leaf builds and repairs its own machinery out of the same supply. Real yields of 1% to 2% sit below the ceiling because of everything else a plant has to cope with: drought, shade, cold, and nights.</p>`,
      steps: (s, o) => [
        `Of 100 units, ${s.invisible} are outside the visible range: <b>${o.visible} left</b>`,
        `${s.reflected} reflected or transmitted: <b>${o.absorbed} absorbed</b>`,
        `${s.heat} given off as heat: <b>${o.captured}% captured by electron transport</b>`,
        `${Math.min(s.synthesis, Math.max(0, o.captured))} lost building carbohydrate: <b>${o.yield.toFixed(1)}% ends up as sugar</b>${Math.abs(o.yield - 4) < .05 ? " — the book’s ceiling" : ""}`,
      ],
      note: (o) => (o.spent ? "<b>The chain has run dry.</b> These four losses together take more than all the light there is, so nothing reaches the jar." : null),
      check: { q: "A shade plant on a forest floor receives a tenth of the light a canopy leaf does. Does its percentage efficiency have to be lower?", o: [
        ["Yes, since it has far less light to work with", "Efficiency is a share of the light that arrives, not an amount. Less light does not have to mean a smaller share of it.", 0],
        ["No. Efficiency is a share, and shade plants often convert a larger share, because less of their light is wasted as protective heat", "In full sun a leaf throws a great deal of absorbed light away as heat to avoid damage. A shade leaf has no surplus to throw away, so its share can be higher even though its total is far lower.", 1],
        ["It is the same, because the 4% ceiling is fixed", "The 4% is a ceiling, not a value every leaf hits. Real leaves sit below it by different amounts.", 0]] },
      limits: "The four shares are rounded and depend on the leaf, the light and the plant. The 60% is measured against the sun's total output; the other three are shares of the same hundred units, which is why they subtract so simply. Pushing the sliders past the book's figures leaves the arithmetic sound but the biology behind it: beyond about 24% of combined reflection and heat loss there is no energy left to lose on synthesis, and the sluice says so.",
      bridge: "Energy is one currency. The other is the number of individuals it keeps alive.",
    },

    // ── 8 ────────────────────────────────────────────────────────────────
    recapture: {
      part: "Part four. Counting a population, chapter 46",
      title: "Counting butterflies you cannot count", ref: "Ch. 46, Fig. 46.3, p. 1006", figTitle: "Ratio beam",
      story: `<p>You cannot count every butterfly in a valley, so you take two samples. On the first day you catch <b>100</b>, mark their wings and let them go. On the second day you catch <b>120</b>, and <b>30</b> of them carry your mark.</p><p>A quarter of the second catch was marked, so your 100 marked butterflies are about a quarter of the population. The beam does that reasoning as a lever: the short arm is the recaptures, the long arm the whole second catch.</p>`,
      predict: { q: "On the second day you catch the same 120 butterflies but 60 of them are marked, not 30. What happens to your estimate of the population?", o: [
        ["It doubles, because you found twice as many marked ones", "More recaptures means your marked butterflies were a bigger share of the population, so the population is smaller, not larger.", 0],
        ["It halves, to about 200", "Half the second catch was marked, so your 100 marked butterflies are about half the population. More recaptures, smaller population.", 1],
        ["It stays at 400, since you marked the same 100", "The estimate rests on the share of the second catch that is marked, which is what changed.", 0]] },
      labels: { M: "Marked on day 1, <i>M</i>", C: "Caught on day 2, <i>C</i>", R: "Of those, marked, <i>R</i>", area: "Area searched" },
      plain: { M: "The number marked", C: "The second catch", R: "The recaptures", area: "The area" },
      presets: ["The book’s sample", "Twice the recaptures"],
      outs: { ratio: "<i>C</i> ÷ <i>R</i>", markedShare: "Marked share of the second catch", N: "Estimated population, <i>N</i>", density: "Density" },
      outsPlain: { ratio: "the C-to-R ratio", markedShare: "the marked share", N: "the estimate", density: "the density" },
      keys: [["lit", "Marked butterflies: pale discs with a ring"], ["flat", "Unmarked: plain discs"], ["raised", "Beam: the short arm is <i>R</i>, the long arm <i>C</i>. Their ratio scales <i>M</i> up"], ["raised", "Column on the right: the estimate, on a 0 to 1200 scale"]],
      caption: "Each disc in a tray stands for eight butterflies, rounded, and a tray holds at most eighteen. The arm lengths are the real ratio R ⁄ C; the beam’s tilt is a reading aid, not a measurement.",
      theory: `<p>The whole method rests on one assumption: that your marked butterflies mixed back in, so the share of marked individuals in the second catch is the share in the population.</p><div class="eq">${frac("<i>R</i>", "<i>C</i>")} = ${frac("<i>M</i>", "<i>N</i>")} &nbsp;&nbsp;→&nbsp;&nbsp; <i>N</i> = ${frac("<i>C</i>", "<i>R</i>")} × <i>M</i></div><dl>
        <dt><i>M</i></dt><dd>how many you marked on the first day.</dd>
        <dt><i>C</i></dt><dd>how many you caught on the second day, marked and unmarked together.</dd>
        <dt><i>R</i></dt><dd>how many of the second catch were already marked: the recaptures.</dd>
        <dt><i>N</i></dt><dd>the estimated population size. Divide it by the area and you have the <b>population density</b>, which is what you usually want.</dd></dl>
        <p>The book is explicit about the assumptions. The population must not change between the two days, and the marked animals must mix back in and not learn to avoid the net. Both can fail, and both make the estimate too large when they do: a marked butterfly that avoids you lowers <i>R</i>, which raises <i>N</i>.</p>
        <p>For things that do not move, the book uses a simpler method. Throw a one-square-metre hoop in three places in a field and count 4, 5 and 3 milkweeds: an average of 4 per square metre, which you multiply by the area (pp. 1005–1006). The beam is the version for animals that walk away.</p>`,
      steps: (s, o) => (o.valid ? [
        `Marked share of the second catch: ${s.R} ÷ ${s.C} = <b>${(o.markedShare * 100).toFixed(1)}%</b>`,
        `So the ${s.M} marked butterflies are about ${(o.markedShare * 100).toFixed(1)}% of the whole population`,
        `<i>N</i> = (${s.C} ÷ ${s.R}) × ${s.M} = ${(s.C / s.R).toFixed(2)} × ${s.M} = <b>about ${Math.round(o.N)} butterflies</b>`,
        `Over ${s.area} ha that is <b>${o.density.toFixed(1)} per hectare</b>`,
      ] : [`With ${s.R} recaptures out of ${s.C} caught, the sum has no answer: you cannot recapture more than you marked or more than you caught.`]),
      note: (o) => (o.valid ? null : "<b>No estimate.</b> The recaptures cannot exceed either the number marked or the number caught on the second day."),
      check: { q: "Your marked butterflies have a sticker on one wing, and you later find that stickered butterflies are slightly easier for birds to spot. Which way is your estimate wrong?", o: [
        ["Too low, because there are fewer butterflies left than you think", "Fewer marked butterflies survive, so you recapture fewer, and a smaller R makes N larger, not smaller.", 0],
        ["Too high, because losing marked butterflies lowers R, and N goes up as R goes down", "N = (C ⁄ R) × M, so anything that removes marks inflates the estimate. Try it: halve R on the slider.", 1],
        ["Unaffected, because the bird takes marked and unmarked alike", "The premise is that it does not: the sticker makes marked ones easier to see. That is what breaks the method.", 0]] },
      limits: "The estimate assumes a closed population over two days, marks that stay on and do not change behaviour or survival, and a second catch that samples everyone equally. The book notes that refinements exist for animals moving in and out, using more than two samples. A small number of recaptures makes the estimate very unstable: drag R down and watch how far N swings.",
      bridge: "Now that you can count them, watch the number move.",
    },

    // ── 9 ────────────────────────────────────────────────────────────────
    growth: {
      title: "From 80 to 2273, and why it stops", ref: "Ch. 46, pp. 1007–1009, Figs. 46.5 and 46.6", figTitle: "Counter column",
      story: `<p>A population of <b>80</b> grows to <b>120</b> in two years. That is 40 individuals in 2 years, or 20 a year, which per individual is 20 ÷ 80 = <b>0.25 a year</b>. The book asks what happens if that rate keeps up, and answers <b>745</b> after ten years and <b>2273</b> after fifteen.</p><p>It then says that cannot last, because resources run out. Above the column hangs a plate at the <b>carrying capacity</b>, <i>K</i>, and the governor beside it reads how much room is left.</p>`,
      predict: { q: "Switch the lever to logistic, with K at 2000, and run it out to 40 years. What does the column do?", o: [
        ["It climbs past the plate, since growth does not stop by itself", "The plate is the point: growth slows as the population nears it, because each individual is competing with more others for the same resources.", 0],
        ["It rises steeply at first, then levels off just under the plate", "The S-shaped logistic curve. Early on there is plenty of room and growth is nearly exponential; as N approaches K the room left, (K − N) ⁄ K, falls toward zero and so does the growth.", 1],
        ["It rises in a straight line to the plate and stops", "The slowing is gradual, not sudden. The growth rate falls in proportion to how full the habitat already is.", 0]] },
      labels: { mode: "Model", N1: "Starting number, <i>N</i>₁", r: "Per capita growth rate, <i>r</i>", t: "Years, <i>t</i>", K: "Carrying capacity, <i>K</i>" },
      plain: { mode: "The model", N1: "The starting number", r: "The growth rate", t: "The number of years", K: "The carrying capacity" },
      opts: { mode: ["exponential", "logistic"] },
      presets: ["Ten years", "Fifteen years", "Logistic, forty years", "A muskrat’s rate"],
      outs: { N: "Population after <i>t</i> years", added: "Added in the last year", perCapita: "Growth rate per individual now", room: "Room left, (<i>K</i> − <i>N</i>) ⁄ <i>K</i>", doubling: "Years to double" },
      outsPlain: { N: "the population", added: "last year’s increase", perCapita: "the per-individual rate", room: "the room left", doubling: "the doubling time" },
      keys: [["lit", "Discs in the column: the population, one disc per <i>K</i>/26"], ["lit", "Plate above: the carrying capacity <i>K</i>"], ["raised", "Governor arm: it rides the top of the stack, and the gap above it is the room left"], ["dim", "Dial: the year. Lever at the left: exponential or logistic"]],
      caption: "Column height is N as a share of K, so the plate is always at the top of the scale and the discs rise toward it. Above K the stack is capped; discs are rounded.",
      theory: `<p>Start with the rate itself:</p><div class="eq"><i>r</i> = (Δ<i>N</i> ⁄ Δ<i>t</i>) ⁄ <i>N</i>₁</div>
        <p>The change per year, divided by the number you started with. It matters because the same 20 extra individuals mean something very different to a population of 80 and one of 10 000.</p>
        <p>If <i>r</i> holds steady, every individual added also reproduces, and the population grows <b>exponentially</b>:</p><div class="eq"><i>N</i><sub>t</sub> = <i>N</i>₁ (1 + <i>r</i>)<sup>t</sup></div>
        <p>The per capita rate stays the same but the number added each year rises, which is why the curve bends upward. The book’s illustration is a chessboard with one grain on the first square, doubling each square: by the 64th there are 18 446 744 073 709 551 615 grains, about a million times the stars in the Milky Way.</p>
        <p>In nature it cannot last. Crowding lowers birth rates and raises death rates, until births equal deaths at the <b>carrying capacity</b> <i>K</i>. The share of the habitat still available is (<i>K</i> − <i>N</i>) ⁄ <i>K</i>, and multiplying the growth by it gives <b>logistic</b> growth:</p><div class="eq"><i>N</i><sub>t</sub> = <i>N</i>₁ + <i>r N</i>₁ [(<i>K</i> − <i>N</i>₁) ⁄ <i>K</i>]</div>
        <p>At small <i>N</i> that bracket is nearly 1 and growth is nearly exponential. At <i>N</i> = <i>K</i>/2 it is 0.5. At <i>N</i> = <i>K</i> it is 0, and growth stops. That is the S-shape of Fig. 46.6.</p>
        <p>The book calls <i>r</i> the <b>intrinsic growth rate</b>: the fastest a population can grow when nothing limits it. In mammals it ranges from 0.82 a year in muskrats through 0.50 in snowshoe hares to 0.10 in moose. The fourth preset uses the muskrat’s.</p>
        <p>Not everything that limits a population depends on its density. A drought or a cold snap cuts numbers whatever the density: the book’s example is Song Sparrows, whose territories collapse after a dry spring regardless of how many there were the year before (Fig. 46.7, p. 1010).</p>`,
      steps: (s, o) => (s.mode === "exponential" ? [
        `(1 + <i>r</i>) = 1 + ${s.r.toFixed(2)} = <b>${(1 + s.r).toFixed(2)}</b>`,
        `Raised to the power ${s.t}: ${(1 + s.r).toFixed(2)}<sup>${s.t}</sup> = <b>${((1 + s.r) ** s.t).toPrecision(4)}</b>`,
        `<i>N</i><sub>${s.t}</sub> = ${s.N1} × ${((1 + s.r) ** s.t).toPrecision(4)} = <b>${Math.round(o.N)}</b>`,
        o.doubling ? `At this rate the population doubles every <b>${o.doubling.toFixed(1)} years</b>` : "At r = 0 the population never doubles",
      ] : [
        `Room left at the start: (${s.K} − ${s.N1}) ⁄ ${s.K} = <b>${((s.K - s.N1) / s.K).toFixed(3)}</b>`,
        `First year’s increase: ${s.r.toFixed(2)} × ${s.N1} × ${((s.K - s.N1) / s.K).toFixed(3)} = <b>${(s.r * s.N1 * (s.K - s.N1) / s.K).toFixed(1)}</b>`,
        `Applying that step year by year for ${s.t} years gives <b>${Math.round(o.N)}</b>`,
        `Room left now: <b>${(o.room * 100).toFixed(1)}%</b>, so the effective growth rate has fallen from ${s.r.toFixed(2)} to <b>${o.perCapita.toFixed(3)}</b>`,
      ]),
      note: (o) => (o.broke ? "<b>The step has broken down.</b> At this growth rate one year’s step overshoots the carrying capacity so far that the number goes negative, and the formula stops describing anything. Real populations oscillate or crash here; the book’s one-step form cannot follow them." : o.atCeiling ? "<b>At the ceiling.</b> The governor has closed: births match deaths and the column has stopped climbing." : null),
      check: { q: "A population triples in size in one year. What is its per capita growth rate? (Quick Check 1, p. 1008)", o: [
        ["3 per year, since it tripled", "r is the increase per individual, not the multiplier. Starting at 100 and ending at 300 is an increase of 200, not 300.", 0],
        ["2 per year", "The book’s own answer. ΔN ⁄ N₁ = 200 ⁄ 100 = 2, and (1 + 2) = 3 is the tripling. Set r to 2 and t to 1 to see it.", 1],
        ["0.33 per year", "That is the reverse: it would be the rate for a population falling to a third.", 0]] },
      errata: `The book writes the logistic as a single step from <i>N</i>₁, so applying it once only takes you one year forward. This column applies it year by year, which is what draws the S-shaped curve of Fig. 46.6. The two agree for the first year and then part company.`,
      limits: "The one-step logistic breaks down at high r: a single year’s step can overshoot K far enough to send the number negative, and above about r = 2 it stops meaning anything. The slider stops short of that and the readout says when the step has broken. Both models also assume a closed population with no immigration or emigration, a constant K, and no age structure — which is the next problem.",
      bridge: "These models treat every individual alike. They are not.",
      chart: { x: "years", y: "N", note: "The curve is the model at the current settings; the flat line is K. Move the pointer across to read any year.", series: ["N"] },
    },

    // ── 10 ───────────────────────────────────────────────────────────────
    lifetable: {
      title: "Why the pupa is the dangerous stage", ref: "Ch. 46, Figs. 46.10 and 46.11, p. 1012", figTitle: "Cascade of hoppers",
      story: `<p>A cohort of <b>250</b> Lime Swallowtail eggs is followed through its life. <b>170</b> hatch into larvae, <b>158</b> of those reach the pupal stage, and <b>71</b> pupae become adults. The stages last about <b>5, 18, 15 and 5 days</b>.</p><p>Read as shares, 68% of eggs survive, 93% of larvae, and only 45% of pupae. But read as losses per day, the ranking changes completely, and that is the book’s point.</p>`,
      predict: { q: "Pupae have the worst survivorship, at 45%. Which stage loses the most individuals per day?", o: [
        ["The pupal stage, since it kills more than half of them", "It kills the largest share, but over 15 days and from only 158 individuals. Work out the loss per day for each stage.", 0],
        ["The egg stage: 80 eggs lost over 5 days is 16 a day, against about 6 a day for pupae", "The book’s own arithmetic. Shares and rates rank the stages differently, and a short stage can be the most dangerous per day while losing a smaller share.", 1],
        ["The larval stage, because it is much the longest", "The larval stage is the longest and the safest: 12 lost over 18 days, well under one a day.", 0]] },
      labels: { cohort: "Eggs laid", s0: "Eggs that hatch", s1: "Larvae that pupate", s2: "Pupae that emerge", d2: "Days as a pupa" },
      plain: { cohort: "The cohort", s0: "Egg survivorship", s1: "Larval survivorship", s2: "Pupal survivorship", d2: "The pupal stage" },
      presets: ["The book’s cohort", "Protect the pupae"],
      outs: { larvae: "Larvae", pupae: "Pupae", adults: "Adults", overall: "Share of the cohort reaching adulthood", eggDay: "Eggs lost per day", pupaDay: "Pupae lost per day", perFemale: "Adults from one female’s 30 eggs" },
      outsPlain: { larvae: "the larvae", pupae: "the pupae", adults: "the adults", overall: "the overall survival", eggDay: "the egg losses per day", pupaDay: "the pupal losses per day", perFemale: "the adults per female" },
      keys: [["lit", "Gates at each hopper floor: how wide they open is the survivorship"], ["raised", "Beads: pale ones go on, marked ones are lost in that stage"], ["raised", "Spouts on the near side: their mouths are as wide as the loss per day"], ["flat", "Scale on the left: individuals alive, 0 to 250"]],
      caption: "Each hopper is one stage of the life cycle, standing on a step of its own height so a near hopper never hides a far one. Twenty-five beads stand for the whole cohort, so one bead is a fortieth of 250; counts are rounded.",
      theory: `<p>A <b>cohort</b> is a group born at the same time. Following one through its life gives a <b>life table</b>, and plotting the share still alive gives a <b>survivorship curve</b>.</p><div class="eq">survivorship = ${frac("number reaching the next stage", "number entering this one")}</div><div class="eq">loss per day = ${frac("number lost in the stage", "days the stage lasts")}</div>
        <p>The two tell different stories, and a plan to help the species depends on which you read. Pupal survivorship is the worst share, and the book explains why: a pupa is large and immobile, and heavily parasitised by a particular wasp. Of the eggs, 32% are removed by parasites and other causes; of the pupae, 55%. Because pupae are the few survivors of everything that came before, the book notes that losses there weigh more heavily on the population than the same share would earlier.</p>
        <p>Read per day, the egg stage is the worst: 80 lost over 5 days is 16 a day, against about 6 a day for pupae and well under one for larvae. That is why, as the book puts it, there is strong selective pressure to get through each stage quickly, and especially the dangerous ones.</p>
        <p>Overall, 71 of 250 eggs become adults, under a third. That sounds disastrous until you remember that each female lays 30 or more eggs, and in the Caribbean may do so eight or nine times a year. Only a few need to survive for the population to grow — and if many more did, the book notes, resources would soon run out.</p>
        <p>This shape, heavy mortality early and then a slower decline, is a <b>Type III survivorship curve</b>, typical of insects, small herbaceous plants and mice. Humans in wealthy countries show <b>Type I</b>, most mortality late in life; many birds show <b>Type II</b>, a steady rate throughout (Fig. 46.12, p. 1013).</p>`,
      steps: (s, o) => [
        `Eggs: ${Math.round(o.cohort)} × ${(o.rows[0].survive * 100).toFixed(0)}% = <b>${Math.round(o.alive[1])} larvae</b>, so ${Math.round(o.rows[0].lost)} lost over ${o.rows[0].days} days = <b>${o.rows[0].perDay.toFixed(1)} a day</b>`,
        `Larvae: ${Math.round(o.alive[1])} × ${(o.rows[1].survive * 100).toFixed(0)}% = <b>${Math.round(o.alive[2])} pupae</b>, so ${Math.round(o.rows[1].lost)} lost over ${o.rows[1].days} days = <b>${o.rows[1].perDay.toFixed(1)} a day</b>`,
        `Pupae: ${Math.round(o.alive[2])} × ${(o.rows[2].survive * 100).toFixed(0)}% = <b>${Math.round(o.adults)} adults</b>, so ${Math.round(o.rows[2].lost)} lost over ${o.rows[2].days} days = <b>${o.rows[2].perDay.toFixed(1)} a day</b>`,
        `Overall: ${Math.round(o.adults)} ⁄ ${Math.round(o.cohort)} = <b>${(o.overall * 100).toFixed(1)}%</b>, so one female’s 30 eggs yield about <b>${o.perFemale.toFixed(1)} adults</b>`,
      ],
      errata: `Page 1012 gives the larval stage as losing “only 0.6” per day. Twelve larvae lost over 18 days is 0.667 a day. The point the figure makes is unaffected: the larval rate is more than twenty times lower than the egg rate either way. The pupal figure of “6 per day” is 5.8 on the same arithmetic.`,
      check: { q: "A conservation programme can either double egg survivorship or double pupal survivorship, but not both. Using the book’s cohort, which saves more adults?", o: [
        ["Doubling egg survivorship, because eggs die fastest", "Egg survivorship is already 68%, so it cannot double: it would have to exceed 100%. Try the slider.", 0],
        ["Doubling pupal survivorship, because 45% has room to double and every pupa saved is already past the earlier filters", "Pupal survivorship can nearly double, to 90%, and that takes the adults from 71 to about 142. The same attempt on eggs is impossible, since 68% cannot double. The second preset does exactly this.", 1],
        ["Neither: the overall survival is fixed by the species", "Survivorship is a property of the circumstances as much as the species, which is why the parasitism figures differ between host plants and places.", 0]] },
      limits: "The numbers are one study, on one host plant, reported in the book from Pathak and Rivsi (2002). Survivorship varies with host, climate and which parasites are present. The table follows one cohort and says nothing about how many eggs the adults then lay, so it is not a population model on its own: joining it to Problem 9 would need the birth rate as well. The adult row has no survivorship of its own, because the study stops there.",
      bridge: "",
    },
  },
  recap: {
    title: "What the ten machines add up to",
    items: [
      "A reaction runs on the <b>sum</b> of the free-energy changes of everything coupled to it, not on its worst half. ATP sits in the middle of the ladder of phosphate-transfer reactions, which is what lets it both pay and be paid.",
      "<b>ΔG = ΔH − TΔS.</b> Bond energy and disorder pull opposite ways, and temperature decides how much the disorder term is worth. Two of the four sign combinations settle the answer by themselves.",
      "An enzyme changes only <b>the barrier and the rate</b>. It never moves ΔG, the products or the laws. Lowering the barrier is bought by binding the transition state tightly, which is slow — and that is rubisco’s whole problem.",
      "Of the <b>32 ATP</b> a glucose yields, only 4 come straight off a substrate; 28 come from cashing in NADH and FADH₂ at the electron transport chain. Take the oxygen away and 30 of the 32 vanish.",
      "The Calvin cycle spends <b>3 ATP and 2 NADPH per carbon</b>, and can only take one triose phosphate in six out, because the rest must rebuild its own starting material.",
      "A leaf’s <b>4% ceiling</b> is four subtractions from a hundred, and the largest one happens before biology gets involved: most of the sun’s output is light chlorophyll cannot use.",
      "<b>N = (C ⁄ R) × M.</b> The share of a second sample that is already marked is the share of the population you marked — which is only true if the marks stay on and the animals mix back in.",
      "Exponential growth keeps <i>r</i> constant and so adds more individuals every year. Logistic growth multiplies <i>r</i> by the room left, <b>(K − N) ⁄ K</b>, which closes the gap and flattens the curve.",
      "<b>Shares and rates rank differently.</b> The pupal stage loses the largest share; the egg stage loses the most per day. Which one you read decides what you would do about it.",
    ],
    next: "The thread through all ten is the same: energy comes in as light, is banked in bonds, is spent in ATP, and ends up as individuals in a population. Each step loses most of what it was given, and what survives is what the next step has to work with.",
  },
  notes: {
    title: "Source, and where the book and the lesson differ",
    intro: "The source is J. Morris, D. Hartl, A. Knoll, R. Lue and M. Michael, <i>Biology: How Life Works</i>, 2nd edition (W. H. Freeman / Macmillan). Problems are restated in new words with the book’s own values; no passage is copied and no figure from it is reproduced. Page numbers are the book’s printed pages. The book is not in this repository. Every model here is tested against the book’s own answers, and these are the places where they part:",
    items: [
      "<b>Rubisco, p. 169.</b> The book’s 80-to-1 specificity, its 500-fold excess of O₂ in air, and its “as much as one-quarter” of carbon lost do not combine. 80 ÷ 500 implies about three-quarters lost. The missing step is that rubisco works in water, where CO₂ is far more soluble than O₂, so the ratio at the enzyme is much lower than the ratio in the atmosphere. About 53 to 1 reproduces the book’s own quarter.",
      "<b>Life table, p. 1012.</b> The larval stage is given as losing “only 0.6” per day. Twelve larvae over 18 days is 0.667. The pupal “6 per day” is 5.8 on the same numbers. Neither affects the point.",
      "<b>ATP yield, Table 7.1, p. 144.</b> The table values all NADH at 2.5 ATP, including the two made in the cytosol by glycolysis, whose electrons cost something to move into the mitochondrion. Counting that gives 30 rather than 32. The book says “about 32”, and the lesson keeps its figure with the wheels free to try others.",
      "<b>Logistic growth, p. 1009.</b> The book gives the logistic as one step from <i>N</i>₁. Applied once it advances one year, not <i>t</i> years. The lesson iterates it, which is what produces the S-shaped curve the book’s own figure shows.",
      "<b>Added values.</b> Problem 2’s ΔH and ΔS, Problem 3’s barrier heights and its Arrhenius rate law, and the half-carbon returned per oxygenation in Problem 6 are not in the book. Each is marked on its own page.",
    ],
    use: "This lesson is for learning. It is not medical, agricultural or clinical advice.",
  },
  left: {
    title: "What is left to build",
    intro: "This book runs to 1 240 pages and 49 chapters. Four of them are built here in full, chosen because they carry numbers you can check and systems you can draw. The rest are proposed in this order, each for the same reason:",
    items: [
      "<b>Ch. 5, Organizing Principles: lipids, membranes and cell compartments</b> (pp. 89–114). Diffusion, osmosis, tonicity, primary and secondary active transport. The chapter is almost entirely qualitative, so a lesson would have to add its own numbers; worth doing, and worth saying so on the page.",
      "<b>Ch. 11, Cell Division</b> (pp. 219–243). Cell-cycle durations are given (12 h, 24 h, 90 min in yeast, 30 min in frog embryos, a year in G₀ for liver cells), but no phase lengths, so a cycle clock would need added values.",
      "<b>Ch. 39, Animal Cardiovascular and Respiratory Systems</b> (pp. 827–850). Cardiac output, partial pressures and the oxygen-haemoglobin curve, which the book itself calls a logistic curve while discussing Chapter 46.",
      "<b>Ch. 41, Animal Renal Systems</b> (pp. 875–896). Filtration, reabsorption and the countercurrent multiplier: a genuinely quantitative system with a drawable mechanism.",
      "<b>Ch. 25, Cycling Carbon</b> (pp. 509–524) and <b>Ch. 47–49</b>, which carry the ecosystem budgets that the leaf budget in Problem 7 feeds into.",
      "<b>Ch. 3, 4 and 12, the molecular biology of the gene</b> (pp. 49–88, 247–270). Replication, transcription and translation. Drawable and central, but the sibling lesson on Snustad’s <i>Principles of Genetics</i> and the existing CRISPR lesson both work this ground, so it is deliberately left until those are merged.",
    ],
  },
},
};
let LANG = "en";
let STR = ALL[LANG];
