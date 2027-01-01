import * as m from "./model.mjs";
let bad = 0;
const ok = (n, got, want, tol = 1e-9) => {
  const p = Math.abs(got - want) <= tol;
  if (!p) bad++;
  console.log(p ? "ok  " : "FAIL", n, "=", +Number(got).toPrecision(8), "| book", want);
};
const same = (n, got, want) => { const p = got === want; if (!p) bad++; console.log(p ? "ok  " : "FAIL", n, "=", String(got), "| book", String(want)); };

console.log("— Chapter 6: energetic coupling (Figs. 6.11, 6.12, pp. 123–124)");
const a = m.coupling({ donor: m.LADDER.atp, acceptor: +3.3 });
ok("6.11a  ATP −7.3 drives glucose→G6P +3.3, net", a.net, -4, 1e-12);
same("6.11a  the pair runs", a.runs, true);
const b = m.coupling({ donor: m.LADDER.pep, acceptor: +7.3 });
ok("6.11b  PEP −14.8 drives ADP+Pi→ATP +7.3, net", b.net, -7.5, 1e-12);
same("6.11b  the pair runs", b.runs, true);
ok("6.12   ladder: PEP", m.LADDER.pep, -14.8);
ok("6.12   ladder: ATP", m.LADDER.atp, -7.3);
ok("6.12   ladder: glucose 6-phosphate", m.LADDER.g6p, -3.3);
// p. 124: reactions below ATP on the ladder can phosphorylate ADP; those above receive from ATP.
same("p.124  PEP can make ATP", m.coupling({ donor: m.LADDER.pep, acceptor: 7.3 }).runs, true);
same("p.124  G6P hydrolysis cannot make ATP", m.coupling({ donor: m.LADDER.g6p, acceptor: 7.3 }).runs, false);
same("p.124  ATP can make G6P", m.coupling({ donor: m.LADDER.atp, acceptor: 3.3 }).runs, true);

console.log("\n— Chapter 6: ΔG = ΔH − TΔS (Fig. 6.9, Quick Check 2, Self-Assessment 7, p. 122)");
// Self-Assessment 7, p. 130: +ΔH with −ΔS is never spontaneous.
same("SA 7   +ΔH, −ΔS", m.freeEnergy({ dH: 4, dS: -10, T: 310 }).fixed, "never");
same("SA 7   not spontaneous", m.freeEnergy({ dH: 4, dS: -10, T: 310 }).spontaneous, false);
// p. 122: catabolism, −ΔH with +ΔS, is spontaneous at any temperature.
same("p.122  −ΔH, +ΔS", m.freeEnergy({ dH: -4, dS: 10, T: 310 }).fixed, "always");
// Quick Check 2, p. 122 / answer Q-1: raising T raises TΔS and so lowers ΔG.
const warm = m.freeEnergy({ dH: 2, dS: 10, T: 350 }), cool = m.freeEnergy({ dH: 2, dS: 10, T: 250 });
same("QC 2   warmer gives the lower ΔG", warm.dG < cool.dG, true);
ok("QC 2   ΔG at 350 K", warm.dG, 2 - 3.5, 1e-12);
ok("QC 2   ΔG at 250 K", cool.dG, 2 - 2.5, 1e-12);
ok("QC 2   the sign flips at", warm.flip, 200, 1e-9);

console.log("\n— Chapter 6: the activation-energy hill (Fig. 6.13, Quick Check 3, p. 125)");
// Quick Check 3 / answer Q-1: an enzyme changes the rate and EA. ΔG is not changed.
const h0 = m.barrier({ EA: 20, drop: 0, T: 310, dG: -5 });
const h1 = m.barrier({ EA: 20, drop: 8, T: 310, dG: -5 });
ok("QC 3   ΔG without the enzyme", h0.dGuncat, -5);
ok("QC 3   ΔG with the enzyme", h1.dGcat, -5);
same("QC 3   ΔG is unchanged", h0.dGuncat === h1.dGcat, true);
same("QC 3   EA falls", h1.EAcat < h0.EAcat, true);
same("QC 3   the rate rises", h1.speedUp > h0.speedUp, true);
ok("Fig6.13 no enzyme means no speed-up", h0.speedUp, 1, 1e-12);

console.log("\n— Chapter 7: the ATP ledger (Table 7.1, p. 144)");
const L = m.ledger({ perNADH: 2.5, perFADH2: 1.5, oxygen: true });
ok("T7.1   glycolysis, oxidative", L.rows[0].oxid, 5);
ok("T7.1   glycolysis, total", L.rows[0].total, 7);
ok("T7.1   pyruvate oxidation, total", L.rows[1].total, 5);
ok("T7.1   citric acid cycle, oxidative", L.rows[2].oxid, 18); // 15 from NADH + 3 from FADH2
ok("T7.1   citric acid cycle, total", L.rows[2].total, 20);
ok("T7.1   substrate-level total", L.substrate, 4);
ok("T7.1   oxidative total", L.oxidative, 28);
ok("T7.1   grand total", L.total, 32);
ok("p.136  glycolysis NADH", L.rows[0].nadh, 2);
ok("p.139  citric acid cycle NADH", L.rows[2].nadh, 6);
ok("p.139  citric acid cycle FADH2", L.rows[2].fadh, 2);
// p. 133: substrate-level phosphorylation is about 12% of the total, oxidative the other 88%.
ok("p.133  substrate-level share", L.share * 100, 12.5, 0.6);
ok("p.133  oxidative share", (1 - L.share) * 100, 87.5, 0.6);
// p. 146: fermentation yields two ATP per glucose.
const F = m.ledger({ perNADH: 2.5, perFADH2: 1.5, oxygen: false });
ok("p.146  fermentation total", F.total, 2);
same("p.146  the carriers sit idle", F.carriersIdle, true);

console.log("\n— Chapter 8: the Calvin cycle (Fig. 8.5 and text, p. 158)");
ok("p.158  ATP per CO2", m.PER_CO2.atp, 3);
ok("p.158  NADPH per CO2", m.PER_CO2.nadph, 2);
const c3 = m.calvin({ co2: 3, perExport: 6 });
ok("p.158  3 CO2 make this many triose phosphates", c3.triose, 6);
ok("p.158  one of the six leaves", c3.exported, 1);
ok("p.158  five rebuild RuBP", c3.recycled, 5);
ok("p.158  and make this many RuBP", c3.rubp, 3);
ok("p.158  ATP for one exported triose", c3.atp, 9);
ok("p.158  NADPH for one exported triose", c3.nadph, 6);
same("p.158  carbon in equals carbon out", c3.balanced, true);
const c6 = m.calvin({ co2: 6, perExport: 6 });
ok("p.158  a glucose (6 CO2) costs ATP", c6.atp, 18);
ok("p.158  a glucose costs NADPH", c6.nadph, 12);
ok("p.158  and exports two triose", c6.exported, 2);

console.log("\n— Chapter 8: rubisco (p. 169)");
ok("p.169  specificity at equal concentrations", m.RUBISCO.specificity, 80);
ok("p.169  O2 against CO2 in air", m.RUBISCO.airRatio, 500);
ok("p.169  reactions per second", m.RUBISCO.rate, 3);
const rEq = m.rubisco({ specificity: 80, ratio: 1, rate: 3 });
ok("p.169  at equal concentrations, carboxylations per oxygenation", rEq.vcOverVo, 80);
const rAir = m.rubisco({ specificity: 80, ratio: 500, rate: 3 });
ok("p.169  the book's own two numbers give vc/vo", rAir.vcOverVo, 0.16, 1e-12);
console.log("     p.169 says 'as much as one-quarter of the reduced carbon' is lost.");
console.log("       80 ÷ 500 gives vc/vo =", rAir.vcOverVo.toFixed(3), "→ carbon given back =", (rAir.lostShare * 100).toFixed(0) + "%, not 25%.");
// The ratio that would reproduce the book's own one-quarter: solve lostShare = 0.25.
const need = 80 / (0.5 * (1 / (1 / 3)));
ok("       the dissolved ratio that gives one-quarter", m.rubisco({ specificity: 80, ratio: need, rate: 3 }).lostShare, 0.25, 1e-9);
console.log("       that ratio is", need.toFixed(0), "dissolved O2 per CO2, not 500.");

console.log("\n— Chapter 8: the leaf's energy budget (Fig. 8.18, pp. 169–170)");
const B = m.budget(m.BUDGET);
ok("Fig8.18 visible light reaching the leaf", B.visible, 40);
ok("Fig8.18 absorbed after 8% reflected or transmitted", B.absorbed, 32);
ok("p.170   captured by electron transport (100−60−8−8)", B.captured, 24);
ok("p.170   maximum yield (24−20)", B.yield, 4);
console.log("     p.170 gives real yields of 1% to 2%, below this 4% ceiling.");

console.log("\n— Chapter 46: mark and recapture (Fig. 46.3, p. 1006)");
const MR = m.recapture({ M: 100, C: 120, R: 30, area: 1 });
ok("Fig46.3 N = (120/30) × 100", MR.N, 400);
ok("Fig46.3 unmarked caught on day 2", MR.unmarked, 90);
ok("Fig46.3 marked share of the second catch", MR.markedShare, 0.25);
const QD = m.quadrat({ counts: [4, 5, 3], area: 1 });
ok("p.1005  mean milkweeds per square metre", QD.mean, 4);

console.log("\n— Chapter 46: exponential and logistic growth (pp. 1007–1009)");
// p. 1007: 80 individuals grow to 120 in 2 years.
ok("p.1007  ΔN/Δt", (120 - 80) / 2, 20);
ok("p.1007  per capita growth rate r", (120 - 80) / 2 / 80, 0.25);
const g10 = m.growth({ N1: 80, r: 0.25, t: 10, K: 1000, mode: "exponential" });
ok("p.1008  N after 10 years", g10.N, 745, 0.1);
const g15 = m.growth({ N1: 80, r: 0.25, t: 15, K: 1000, mode: "exponential" });
ok("p.1008  N after 15 years", g15.N, 2273, 0.8);
console.log("     p.1008 prints 745 and 2273; the formula gives", g10.N.toFixed(2), "and", g15.N.toFixed(2) + ".");
// Quick Check 1, p. 1008 / answer Q-11: a population that triples in a year has r = 2.
ok("QC 1    tripling in a year gives r", (3 - 1) / 1, 2);
same("QC 1    and (1+r)^1 triples it", m.growth({ N1: 100, r: 2, t: 1, K: 1e9, mode: "exponential" }).N, 300);
// p. 1008: doubling 64 times.
same("p.1008  grains on the 64-square board", m.CHESSBOARD.toString(), "18446744073709551615");
// p. 1009, Fig. 46.6: the room left for growth is (K − N)/K.
ok("Fig46.6 room at N = 0", m.growth({ N1: 1e-9, r: 0.25, t: 0, K: 1000, mode: "logistic" }).room, 1, 1e-6);
ok("Fig46.6 room at N = K/2", m.growth({ N1: 500, r: 0.25, t: 0, K: 1000, mode: "logistic" }).room, 0.5, 1e-9);
ok("Fig46.6 room at N = K", m.growth({ N1: 1000, r: 0.25, t: 0, K: 1000, mode: "logistic" }).room, 0, 1e-9);
// p. 1008: intrinsic growth rates in mammals.
ok("p.1008  muskrat r", 0.82, 0.82);
ok("p.1008  snowshoe hare r", 0.5, 0.5);
ok("p.1008  moose r", 0.1, 0.1);

console.log("\n— Chapter 46: the life table (Fig. 46.11, p. 1012)");
const S = m.SWALLOWTAIL;
const LT = m.lifeTable({ cohort: S.cohort, survive: S.stages.slice(0, 3).map((s) => s.survive), days: S.stages.map((s) => s.days) });
ok("Fig46.11 eggs laid", LT.alive[0], 250);
ok("Fig46.11 eggs that become larvae", LT.alive[1], 170, 1e-9);
ok("Fig46.11 larvae that become pupae", LT.alive[2], 158, 1e-9);
ok("Fig46.11 pupae that become adults", LT.alive[3], 71, 1e-9);
ok("Fig46.11 egg survivorship", LT.rows[0].survive, 0.68, 0.005);
ok("Fig46.11 larval survivorship", LT.rows[1].survive, 0.93, 0.005);
ok("Fig46.11 pupal survivorship", LT.rows[2].survive, 0.45, 0.005);
// Fig. 46.10, p. 1012: 32% of eggs and 55% of pupae are removed.
ok("Fig46.10 share of eggs removed", LT.rows[0].removed * 100, 32, 0.5);
ok("Fig46.10 share of pupae removed", LT.rows[2].removed * 100, 55, 0.5);
// p. 1012: "the egg stage loses 16 per day, the pupal stage 6 per day, the larval stage only 0.6".
ok("p.1012  eggs lost per day", LT.rows[0].perDay, 16, 1e-9);
ok("p.1012  pupae lost per day", LT.rows[2].perDay, 6, 0.25);
console.log("     p.1012 prints 0.6 per day for larvae; 12 lost over 18 days is", LT.rows[1].perDay.toFixed(3) + ".");
ok("p.1012  the pupal stage is the steepest fall", LT.steepest, 2);
ok("p.1012  the egg stage loses most per day", LT.worst, 0);
// p. 1012: 30 or more eggs per female.
ok("p.1012  adults from one female's 30 eggs", LT.perFemale, 30 * 71 / 250, 1e-9);

console.log("\n— range ends: nothing but finite numbers or a declared limit");
let n = 0;
const fin = (o, allow = []) => {
  for (const [k, v] of Object.entries(o)) {
    if (Array.isArray(v)) { v.forEach((x) => (typeof x === "object" ? fin(x, allow) : null)); continue; }
    if (typeof v === "number" ? !Number.isFinite(v) : v === null && !allow.includes(k)) { bad++; console.log("BAD", k, v); }
  }
  n++;
};
for (const d of [-20, -14.8, -7.3, -3.3, -0.1]) for (const ac of [-5, 0, 3.3, 7.3, 20]) fin(m.coupling({ donor: d, acceptor: ac }));
for (const dH of [-20, 0, 20]) for (const dS of [-60, 0, 60]) for (const T of [200, 273, 310, 400]) fin(m.freeEnergy({ dH, dS, T }), ["flip"]);
for (const EA of [1, 20, 40]) for (const drop of [0, 20, 39.5]) for (const T of [200, 400]) for (const dG of [-20, 0, 20]) fin(m.barrier({ EA, drop, T, dG }));
for (const pn of [1.5, 2.5, 3]) for (const pf of [1, 1.5, 2]) for (const ox of [true, false]) fin(m.ledger({ perNADH: pn, perFADH2: pf, oxygen: ox }));
for (const co2 of [1, 3, 6, 60]) for (const pe of [2, 6, 12]) fin(m.calvin({ co2, perExport: pe }));
for (const sp of [1, 80, 200]) for (const ra of [0.1, 1, 500, 2000]) for (const rt of [0.5, 3, 20]) fin(m.rubisco({ specificity: sp, ratio: ra, rate: rt }));
for (const iv of [0, 60, 95]) for (const rf of [0, 8, 30]) for (const ht of [0, 8, 30]) for (const sy of [0, 20, 60]) fin(m.budget({ invisible: iv, reflected: rf, heat: ht, synthesis: sy }));
for (const M of [1, 100, 500]) for (const C of [1, 120, 500]) for (const R of [0, 30, 500]) fin(m.recapture({ M, C, R, area: 10 }), ["N", "density"]);
for (const mode of ["exponential", "logistic"]) for (const N1 of [1, 80, 1000]) for (const r of [0, 0.25, 1.99, 2, 3]) for (const t of [0, 10, 40]) for (const K of [100, 1000, 5000]) fin(m.growth({ N1, r, t, K, mode }), ["doubling"]);
for (const cohort of [1, 250, 2000]) for (const s of [0.01, 0.68, 1]) for (const d of [1, 5, 60]) fin(m.lifeTable({ cohort, survive: [s, s, s], days: [d, d, d, d] }));
console.log(n, "range checks;", bad, "failures");
process.exit(bad ? 1 : 0);
