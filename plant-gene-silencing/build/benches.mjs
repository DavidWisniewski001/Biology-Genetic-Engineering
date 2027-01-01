// Bench descriptors: the controls, the model call, the readouts and the
// cause-and-effect line for each figure. Shared by Node (tests) and the
// browser (the built page inlines this file with its imports stripped).

import * as M from "./model.mjs";

const fmt = (value, places = 0) =>
  Number(value).toLocaleString("en-GB", { minimumFractionDigits: places, maximumFractionDigits: places });

export const BENCHES = {
  /* ---------------------------------------------------------------- 1 */
  dicing: {
    controls: [
      { key: "length", symbol: "L", label: "double-stranded RNA", unit: "bp", min: 40, max: 1200, step: 1, value: 405 },
      { key: "dicer", symbol: "DCL", label: "Dicer-like enzyme at work", kind: "select", options: ["DCL1", "DCL2", "DCL3", "DCL4"], value: "DCL4" },
      { key: "knockout", symbol: "dcl4", label: "dcl4 mutant: jam the DCL4 head", kind: "switch", value: false },
    ],
    run: (s) => M.dice(s),
    readout: (s, o) => `${o.working} · ${o.size} nt · ${o.pieces} piece${o.pieces === 1 ? "" : "s"}`,
    rows: (s, o) => [
      ["Enzyme actually cutting", o.working + (s.knockout && s.dicer === "DCL4" ? " (DCL4 is knocked out, p. 68)" : "")],
      ["Small RNA length", `${o.size} nt`],
      ["Pieces, cutting end to end", `${s.length} ÷ ${o.size} = ${o.pieces} piece${o.pieces === 1 ? "" : "s"}, with ${o.leftover} nt left over`],
      ["Distinct guides of that length", `${s.length} − ${o.size} + 1 = ${fmt(o.windows)}`],
      ["Cuts homologous mRNA?", o.cleavesMrna ? "yes" : "no — these act through DNA methylation (pp. 8, 69)"],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.dicer !== s.dicer || prev.knockout !== s.knockout)
        return `Enzyme changed, so the piece length went ${o.size > prevOut.size ? "up" : o.size < prevOut.size ? "down" : "nowhere"} to ${o.size} nt and the piece count ${o.pieces > prevOut.pieces ? "rose" : o.pieces < prevOut.pieces ? "fell" : "held"} to ${o.pieces}. The ribbon itself did not change.`;
      if (prev.length !== s.length)
        return `Ribbon ${s.length > prev.length ? "longer" : "shorter"}, so pieces ${o.pieces > prevOut.pieces ? "up" : "down"} to ${o.pieces} and guides ${o.windows > prevOut.windows ? "up" : "down"} to ${fmt(o.windows)}. The blade pitch did not change: still ${o.size} nt.`;
      return "";
    },
  },

  /* ---------------------------------------------------------------- 2 */
  insert: {
    controls: [
      { key: "goi", symbol: "g", label: "fragment homologous to the plant gene", unit: "bp", min: 0, max: 900, step: 1, value: 466 },
      { key: "tag", symbol: "t", label: "GFP tag, no homology to the plant", unit: "bp", min: 0, max: 600, step: 1, value: 250 },
    ],
    run: (s) => M.insert(s),
    readout: (s, o) => `${o.total} bp total · ${o.inWindow ? "in the 500-750 window" : o.overLong ? "over 750" : "under 500"}`,
    rows: (s, o) => [
      ["Total foreign DNA", `${s.goi} + ${s.tag} = ${o.total} bp`],
      ["Against the book's window", o.inWindow ? "inside 500-750 bp (p. 219)" : o.overLong ? `${o.total - 750} bp over the top of the window` : `${500 - o.total} bp under the bottom of the window`],
      ["Homologous part", o.homologousInWindow ? `${s.goi} bp, inside the 200-400 bp the chapter says gives extensive silencing` : `${s.goi} bp, outside 200-400 bp`],
      ["GFP tag as a visual marker", o.tagReadable ? `${s.tag} bp: at or over the 200 bp needed to silence GFP (p. 231)` : `${s.tag} bp: under the 200 bp needed to silence GFP`],
      ["21-nt windows of perfect homology", `${s.goi} − 21 + 1 = ${fmt(o.guides)}`],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.goi !== s.goi)
        return `Homologous fragment ${s.goi > prev.goi ? "up" : "down"}, so guides ${o.guides > prevOut.guides ? "up" : "down"} to ${fmt(o.guides)} and the total moved to ${o.total} bp. The tag did not change.`;
      if (prev.tag !== s.tag)
        return `Tag ${s.tag > prev.tag ? "up" : "down"}, so the total moved to ${o.total} bp. The number of guides against the plant gene did not change: still ${fmt(o.guides)}.`;
      return "";
    },
  },

  /* ---------------------------------------------------------------- 3 */
  hairpin: {
    controls: [
      { key: "armFrom", symbol: "a", label: "arm starts at nucleotide", unit: "nt", min: 1, max: 400, step: 1, value: 128 },
      { key: "armTo", symbol: "b", label: "arm ends at nucleotide", unit: "nt", min: 60, max: 900, step: 1, value: 532 },
      { key: "intronFrom", symbol: "i₁", label: "intron starts at nucleotide", unit: "nt", min: 1800, max: 2100, step: 1, value: 1957 },
      { key: "intronTo", symbol: "i₂", label: "intron ends at nucleotide", unit: "nt", min: 1850, max: 2400, step: 1, value: 2111 },
      { key: "spliced", symbol: "", label: "splice the intron out", kind: "switch", value: false },
    ],
    run: (s) => {
      const base = M.hairpin(s);
      return { ...base, ...M.probeHydrolysis(base.arm / 1000) };
    },
    readout: (s, o) => `arm ${o.arm} nt · spacer ${o.intron} nt · cassette ${o.cassette} bp`,
    rows: (s, o) => [
      ["Arm length", `${s.armTo} − ${s.armFrom} + 1 = ${o.arm} nt`],
      ["Spacer (intron) length", `${s.intronTo} − ${s.intronFrom} + 1 = ${o.intron} nt`],
      ["Whole cassette", `2 × ${o.arm} + ${o.intron} = ${o.cassette} bp`],
      ["Stem after splicing", `${o.duplex} bp of double-stranded RNA`],
      ["Against the optimum trigger", o.armInOptimum ? `${o.arm} nt is inside the 250-400 bp optimum (p. 115)` : `${o.arm} nt is outside the 250-400 bp optimum (p. 115)`],
      ["21-nt guides the stem can give", `${o.arm} − 21 + 1 = ${fmt(o.guides)}`],
      ["Probe hydrolysis to 50 nt", o.valid ? `(${(o.arm / 1000).toFixed(3)} − 0.05) ÷ (0.11 × ${(o.arm / 1000).toFixed(3)} × 0.05) = ${o.minutes} min = ${o.hours} h (p. 114)` : "too short for the book's formula"],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.spliced !== s.spliced)
        return s.spliced
          ? `Intron spliced, so the spacer is gone and the two arms close into a ${o.duplex} bp stem. The arm length did not change.`
          : "Intron back in place, so the arms stand apart again. The stem they would make is unchanged.";
      if (prev.armFrom !== s.armFrom || prev.armTo !== s.armTo)
        return `Arm ${o.arm > prevOut.arm ? "longer" : "shorter"} at ${o.arm} nt, so the cassette moved to ${o.cassette} bp and the guides to ${fmt(o.guides)}. The spacer did not change: still ${o.intron} nt.`;
      if (prev.intronFrom !== s.intronFrom || prev.intronTo !== s.intronTo)
        return `Spacer ${o.intron > prevOut.intron ? "longer" : "shorter"} at ${o.intron} nt, so the cassette moved to ${o.cassette} bp. The stem did not change: still ${o.duplex} bp.`;
      return "";
    },
  },

  /* ---------------------------------------------------------------- 4 */
  sieve: {
    controls: [
      { key: "predicted", symbol: "P", label: "genes a sequence search calls off-targets", unit: "genes", min: 100, max: 12000, step: 1, value: 10752 },
      { key: "validated", symbol: "V", label: "off-targets the microarray actually found", unit: "genes", min: 10, max: 1200, step: 1, value: 347 },
      { key: "common", symbol: "C", label: "genes on both lists", unit: "genes", min: 0, max: 347, step: 1, value: 23 },
    ],
    run: (s) => {
      const common = Math.min(s.common, s.predicted, s.validated);
      return { ...M.prediction({ ...s, common }), clamped: common !== s.common };
    },
    readout: (s, o) => `${o.falsePositive.toFixed(1)} % false positive · ${o.falseNegative.toFixed(1)} % false negative`,
    rows: (s, o) => [
      ["Predicted but never validated", `${fmt(o.predicted)} − ${fmt(o.common)} = ${fmt(o.spurious)}`],
      ["False-positive rate", `${fmt(o.spurious)} ÷ ${fmt(o.predicted)} = ${o.falsePositive.toFixed(2)} %`],
      ["Validated but never predicted", `${fmt(o.validated)} − ${fmt(o.common)} = ${fmt(o.missed)}`],
      ["False-negative rate", `${fmt(o.missed)} ÷ ${fmt(o.validated)} = ${o.falseNegative.toFixed(2)} %`],
      ["On both lists", `${fmt(o.common)} genes`],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.common !== s.common)
        return `Agreement ${s.common > prev.common ? "up" : "down"}, so both error rates fell${s.common > prev.common ? "" : " no further — they rose"}: ${o.falsePositive.toFixed(1)} % and ${o.falseNegative.toFixed(1)} %. Neither list got any longer.`;
      if (prev.predicted !== s.predicted)
        return `More predictions only dilute the agreement: the false-positive rate moved to ${o.falsePositive.toFixed(2)} % while the false-negative rate stayed at ${o.falseNegative.toFixed(2)} %.`;
      if (prev.validated !== s.validated)
        return `The validated list changed, so the false-negative rate moved to ${o.falseNegative.toFixed(2)} %. The false-positive rate did not move off ${o.falsePositive.toFixed(2)} %.`;
      return "";
    },
  },

  /* ---------------------------------------------------------------- 5 */
  dose: {
    controls: [
      { key: "cultureMl", symbol: "V<sub>c</sub>", label: "culture harvested", unit: "mL", min: 5, max: 400, step: 1, value: 200 },
      { key: "odMeasured", symbol: "OD<sub>m</sub>", label: "optical density as harvested", unit: "OD₆₀₀", min: 0.1, max: 2.5, step: 0.05, value: 1.2 },
      { key: "odTarget", symbol: "OD<sub>t</sub>", label: "optical density you want to infiltrate at", unit: "OD₆₀₀", min: 0.1, max: 2.5, step: 0.05, value: 0.7 },
      { key: "plants", symbol: "n", label: "plants to inoculate", unit: "plants", min: 1, max: 200, step: 1, value: 40 },
      { key: "perPlantMl", symbol: "v", label: "mixed suspension per plant", unit: "mL", min: 0.02, max: 1, step: 0.02, value: 0.1 },
    ],
    run: (s) => M.dose(s),
    readout: (s, o) => `${o.resuspendMl} mL at OD ${s.odTarget.toFixed(2)} · ${o.zone}`,
    rows: (s, o) => [
      ["Resuspension volume", `${s.cultureMl} mL × ${s.odMeasured.toFixed(2)} ÷ ${s.odTarget.toFixed(2)} = ${o.resuspendMl} mL`],
      ["Concentration step", `${o.fold}× ${o.fold >= 1 ? "more concentrated" : "more dilute"} than the harvested culture`],
      ["Mixed suspension needed", `${s.plants} × ${s.perPlantMl} mL = ${o.needMl} mL`],
      ["From each of the two cultures", `${o.needMl} ÷ 2 = ${o.perComponentMl} mL (the A and B components go in 1:1)`],
      ["Enough made?", o.enough ? `yes, ${(o.resuspendMl - o.perComponentMl).toFixed(2)} mL to spare` : `no, ${o.shortMl} mL short`],
      ["Against the HIGS band", `${o.zone} (0.5-1.0, optimum 0.6-0.75, p. 186)`],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.odTarget !== s.odTarget)
        return `Target OD ${s.odTarget > prev.odTarget ? "up" : "down"}, so the resuspension volume went ${o.resuspendMl < prevOut.resuspendMl ? "down" : "up"} to ${o.resuspendMl} mL. The culture you harvested did not change.`;
      if (prev.odMeasured !== s.odMeasured)
        return `Denser culture, so ${o.resuspendMl} mL of buffer instead of ${prevOut.resuspendMl}. The dose each plant gets did not change: still ${s.perPlantMl} mL.`;
      if (prev.plants !== s.plants || prev.perPlantMl !== s.perPlantMl)
        return `Dose demand now ${o.needMl} mL, ${o.perComponentMl} mL from each culture. The density you infiltrate at did not change: still OD ${s.odTarget.toFixed(2)}.`;
      return `Harvest volume changed, so the resuspension volume moved to ${o.resuspendMl} mL at the same OD ${s.odTarget.toFixed(2)}.`;
    },
  },

  /* ---------------------------------------------------------------- 6 */
  syringe: {
    controls: [
      { key: "airStartMl", symbol: "V₀", label: "air trapped before you pull", unit: "mL", min: 2, max: 30, step: 1, value: 10 },
      { key: "airPulledMl", symbol: "V₁", label: "air volume after you pull", unit: "mL", min: 2, max: 55, step: 1, value: 20 },
      { key: "broken", symbol: "", label: "break the vacuum: pull the stopper", kind: "switch", value: false },
    ],
    run: (s) => {
      const airPulledMl = Math.max(s.airPulledMl, s.airStartMl);
      return { ...M.syringe({ ...s, airPulledMl }), clamped: airPulledMl !== s.airPulledMl };
    },
    readout: (s, o) => `${o.absoluteKpa} kPa in the barrel · ${o.leafExpansion}× on the air spaces`,
    rows: (s, o) => [
      ["Boyle's law", `P₁ = P₀ × V₀ ÷ V₁ = 101.3 × ${s.airStartMl} ÷ ${Math.max(s.airPulledMl, s.airStartMl)} = ${o.absoluteKpa} kPa`],
      ["How far below the room", `101.3 − ${o.absoluteKpa} = ${o.suctionKpa} kPa of suction`],
      ["Air spaces in the leaf", `${o.leafExpansion}× their volume while the vacuum is held`],
      ["The book's setting", "10 mL of air pulled to 20 mL, held 10 s, then broken quickly (p. 247)"],
      ["Why break it fast", "a slow release lets the air back into the leaf; a fast one lets the Agrobacterium in instead (p. 251)"],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.broken !== s.broken)
        return s.broken
          ? "Stopper out, so the suspension floods the air spaces the vacuum had emptied. The pressure in the barrel is back to the room's."
          : "Stopper back in, so the barrel can hold a vacuum again.";
      return `Pull ${o.ratio > prevOut.ratio ? "deeper" : "shallower"}, so the pressure went ${o.absoluteKpa < prevOut.absoluteKpa ? "down" : "up"} to ${o.absoluteKpa} kPa and the air spaces to ${o.leafExpansion}× their volume. The amount of suspension in the barrel did not change.`;
    },
  },

  /* ---------------------------------------------------------------- 7 */
  gel: {
    controls: [
      { key: "shift", symbol: "n", label: "extra cycles before the silenced band shows", unit: "cycles", min: 0, max: 6, step: 1, value: 3 },
      { key: "goiSilenced", symbol: "G<sub>s</sub>", label: "band density, target gene, silenced", unit: "arb.", min: 1, max: 2000, step: 1, value: 654 },
      { key: "refSilenced", symbol: "R<sub>s</sub>", label: "band density, EIF5, silenced", unit: "arb.", min: 1, max: 2000, step: 1, value: 1000 },
      { key: "goiControl", symbol: "G<sub>c</sub>", label: "band density, target gene, control", unit: "arb.", min: 1, max: 2000, step: 1, value: 1000 },
      { key: "refControl", symbol: "R<sub>c</sub>", label: "band density, EIF5, control", unit: "arb.", min: 1, max: 2000, step: 1, value: 1000 },
    ],
    run: (s) => ({ ...M.cycleShift(s), dens: M.densitometry(s) }),
    readout: (s, o) => `${o.fold}-fold down · ${o.dens.silencedPercent} % silenced by density`,
    rows: (s, o) => [
      ["Cycle-shift rule", `the silenced band shows ${s.shift} cycle${s.shift === 1 ? "" : "s"} late, so 2^${s.shift} = ${o.fold}-fold less mRNA (p. 229)`],
      ["Message left, by cycles", `100 ÷ ${o.fold} = ${o.remainingPercent} %`],
      ["Normalised, silenced", `${s.goiSilenced} ÷ ${s.refSilenced} = ${o.dens.normSilenced}`],
      ["Normalised, control", `${s.goiControl} ÷ ${s.refControl} = ${o.dens.normControl}`],
      ["Relative expression", `${o.dens.normSilenced} ÷ ${o.dens.normControl} = ${o.dens.relative}`],
      ["Read as percentages", `${o.dens.remainingPercent} % of the message present, so silenced by ${o.dens.silencedPercent} % (p. 233)`],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.shift !== s.shift)
        return `Band ${s.shift > prev.shift ? "later" : "earlier"} by ${Math.abs(s.shift - prev.shift)} cycle${Math.abs(s.shift - prev.shift) === 1 ? "" : "s"}, so the fold reduction went ${o.fold > prevOut.fold ? "up" : "down"} to ${o.fold} and the message left to ${o.remainingPercent} %. The band densities did not change.`;
      return `Density changed, so the relative expression moved to ${o.dens.relative} and the knockdown to ${o.dens.silencedPercent} %. The cycle shift did not move off ${s.shift}.`;
    },
  },

  /* ---------------------------------------------------------------- 8 */
  rwc: {
    controls: [
      { key: "fresh", symbol: "M₁", label: "leaf weighed straight off the plant", unit: "g", min: 0.05, max: 1.4, step: 0.01, value: 0.82 },
      { key: "turgid", symbol: "M₂", label: "after 24 h with the petiole in water", unit: "g", min: 0.05, max: 1.6, step: 0.01, value: 1.0 },
      { key: "dry", symbol: "M₃", label: "after drying at 65 °C", unit: "g", min: 0.01, max: 0.6, step: 0.01, value: 0.12 },
      { key: "peg", symbol: "c", label: "PEG-6000 in the 50 mL dose", unit: "% (w/v)", min: 0, max: 45, step: 1, value: 20 },
    ],
    run: (s) => ({ ...M.relativeWaterContent(s), peg: M.pegStrength({ percentWv: s.peg }) }),
    readout: (s, o) =>
      !Number.isFinite(o.rwc)
        ? "not a weighing the formula can take"
        : !o.valid
          ? `RWC off scale at ${o.rwc} % · ${o.peg.gPerL} g/L PEG`
          : `RWC ${o.rwc} % · ${o.peg.gPerL} g/L PEG`,
    rows: (s, o) =>
      Number.isFinite(o.rwc)
        ? [
            ...(o.valid
              ? []
              : [[
                  "Outside the formula's range",
                  s.fresh > s.turgid
                    ? `the leaf as weighed (${s.fresh.toFixed(2)} g) is heavier than it was after 24 h in water (${s.turgid.toFixed(2)} g), so the ratio passes 100 %. In the book's method that cannot happen: Mass₂ is the same leaf at full turgor, so it is the largest of the three. A reading over 100 % means the soak or the weighing went wrong, not that the leaf is over-full.`
                    : `the leaf as weighed (${s.fresh.toFixed(2)} g) is lighter than it was dry (${s.dry.toFixed(2)} g), so the ratio goes negative. A leaf cannot hold less than no water: Mass₁ is at least Mass₃ in any real weighing.`,
                ]]),
            ["Water in the leaf as weighed", `${s.fresh.toFixed(2)} − ${s.dry.toFixed(2)} = ${o.waterG} g`],
            ["Water it holds when full", `${s.turgid.toFixed(2)} − ${s.dry.toFixed(2)} = ${o.capacityG} g`],
            ["Relative water content", `${o.waterG} ÷ ${o.capacityG} × 100 = ${o.rwc} % (p. 249)`],
            ["Water deficit", `100 − ${o.rwc} = ${o.deficit} %`],
            ["PEG dose", `${s.peg} % (w/v) = ${o.peg.gPerL} g/L, ${o.peg.gramsInPot} g in the 50 mL applied to the pot`],
            ["Against the book's range", o.peg.inBookRange ? "inside 5-40 % (w/v) (p. 245)" : s.peg === 0 ? "no PEG: the watered control" : "outside the 5-40 % (w/v) range the chapter gives"],
          ]
        : [
            ["Relative water content", "the turgid mass must be greater than the dry mass, or the ratio has no meaning"],
            ["What the machine shows", "the needle is parked at zero rather than drawn at an impossible value"],
          ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.peg !== s.peg)
        return `PEG ${s.peg > prev.peg ? "up" : "down"} to ${o.peg.gPerL} g/L. Nothing on the balance moved: the dose is what will change the fresh mass at the next weighing, not this one.`;
      if (prev.fresh !== s.fresh)
        return `Fresh mass ${s.fresh > prev.fresh ? "up" : "down"}, so RWC went ${o.rwc > prevOut.rwc ? "up" : "down"} to ${o.rwc} %. The turgid and dry masses did not change, so the denominator held at ${o.capacityG} g.`;
      if (prev.dry !== s.dry)
        return `Dry mass changed, so both the top and the bottom of the ratio moved: RWC is now ${o.rwc} %.`;
      return `Turgid mass ${s.turgid > prev.turgid ? "up" : "down"}, so the capacity went to ${o.capacityG} g and RWC to ${o.rwc} %. The leaf as weighed did not change.`;
    },
  },

  /* ---------------------------------------------------------------- 9 */
  library: {
    controls: [
      { key: "ligations", symbol: "n", label: "ligations done", unit: "ligations", min: 10, max: 600, step: 1, value: 300 },
      { key: "perLigation", symbol: "c", label: "colonies a ligation gives", unit: "colonies", min: 1000, max: 9000, step: 100, value: 6000 },
      { key: "genes", symbol: "g", label: "protein-coding genes in the genome", unit: "genes", min: 20000, max: 80000, step: 500, value: 41000 },
      { key: "perPool", symbol: "p", label: "colonies scraped into one pool", unit: "colonies", min: 2000, max: 60000, step: 500, value: 30000 },
    ],
    run: (s) => ({ ...M.library(s), ledger: M.poolLedger() }),
    readout: (s, o) => `${(o.transformants / 1e6).toFixed(2)}M transformants · ${o.coverage}× the genome`,
    rows: (s, o) => [
      ["Transformants", `${fmt(s.ligations)} × ${fmt(s.perLigation)} = ${fmt(o.transformants)}`],
      ["Coverage of the genome", `${fmt(o.transformants)} ÷ ${fmt(s.genes)} = ${o.coverage}×`],
      ["Pools to store it in", `${fmt(o.transformants)} ÷ ${fmt(s.perPool)} = ${o.pools} pools`],
      ["The book's own ledger", `11 × 2,400 + 40 × 40,000 + 6 × 50,000 = ${fmt(o.ledger.colonies)} colonies in ${o.ledger.pools} pools, ${fmt(o.ledger.average)} a pool (p. 277)`],
      ["The book's stated target", "at least 2 × 10⁶ colonies, about 66 pools (p. 273)"],
    ],
    effect: (s, o, prev, prevOut) => {
      if (!prev) return "";
      if (prev.genes !== s.genes)
        return `Genome ${s.genes > prev.genes ? "bigger" : "smaller"}, so coverage went ${o.coverage < prevOut.coverage ? "down" : "up"} to ${o.coverage}×. The number of transformants did not change: still ${fmt(o.transformants)}.`;
      if (prev.perPool !== s.perPool)
        return `Pool size changed, so ${o.pools} pools instead of ${prevOut.pools}. Coverage did not move off ${o.coverage}×: the same colonies, stored differently.`;
      return `Transformants now ${fmt(o.transformants)}, so coverage ${o.coverage > prevOut.coverage ? "up" : "down"} to ${o.coverage}× and pools to ${o.pools}. The genome did not change.`;
    },
  },
};

export const BOOK_STATE = Object.fromEntries(
  Object.entries(BENCHES).map(([id, bench]) => [id, Object.fromEntries(bench.controls.map((c) => [c.key, c.value]))]),
);
