import * as m from "./model.mjs";
let bad = 0; const ok = (n, got, want, tol) => { const p = Math.abs(got - want) <= tol; if (!p) bad++; console.log(p ? "ok  " : "FAIL", n, +got.toPrecision(6), "book", want); };
console.log("— book answers");
ok("Ex1 pH", m.ions({ given: "H", co: 3.2, ex: -4 }).pH, 3.5, .05);
ok("Ex2 pOH", m.ions({ given: "OH", co: 4, ex: -4 }).pOH, 3.4, .05);
ok("Ex2 pH", m.ions({ given: "OH", co: 4, ex: -4 }).pH, 10.6, .05);
ok("Ex2 [H+]", m.ions({ given: "OH", co: 4, ex: -4 }).h, 2.5e-11, 1e-13);
ok("Ex3a total", m.koh({ co: 2, ex: -2, method: "add" }).total, 2.00001e-2, 1e-9);
ok("Ex3b total", m.koh({ co: 2, ex: -6, method: "add" }).total, 2.1e-6, 1e-10);
ok("HH 1:1", m.weak({ pH: 5, pKa: 5 }).ratio, 1, 1e-9); ok("HH 100:1", m.weak({ pH: 7, pKa: 5 }).ratio, 100, 1e-6); ok("HH 1:10", m.weak({ pH: 4, pKa: 5 }).ratio, .1, 1e-9);
for (const [s, p0, p1, r1, dBook] of [[.5, 5, 5.18, 1.5, .18], [.7, 5.37, 5.6, 4, .6], [.8, 5.6, 5.95, 9, .95], [.88, 5.86, 6.69, 49, 1.69]]) {
  const b = m.buffer({ pKa: 5, total: 1, share: s, add: .1 });
  ok(`buffer ${s} pH0`, b.pH0, p0, .0101); ok(`buffer ${s} pH1`, b.pH1, p1, .0101); ok(`buffer ${s} ratio`, b.a1 / b.ha1, r1, .01);
  console.log(`     dpH ${b.d.toFixed(3)}  book's own final-initial ${(p1 - p0).toFixed(2)}  printed ${dBook}`);
}
const q19 = m.polyion({ groups: m.MOLECULES.q19, pH: 7 }); ok("Q19 pI", q19.pI, 7, .02); ok("Q19 net@7", q19.net, 0, .02);
[1, 4.3, 5.45, 7, 8.3, 9.55, 12.5].forEach((p, i) => ok("Q19 step pH " + p, m.netCharge(m.MOLECULES.q19, p), 3 - i, .35));
ok("Q25C net@6.3", m.polyion({ groups: m.MOLECULES.q25, pH: 6.3 }).net, .5, .05);
console.log("     Q25B net@2 =", m.polyion({ groups: m.MOLECULES.q25, pH: 2 }).net.toFixed(2), "printed: minus one");
console.log("     Q25D net@8.5 =", m.polyion({ groups: m.MOLECULES.q25, pH: 8.5 }).net.toFixed(2), "printed: toward the cathode");
console.log("     Ex3b exact total", m.koh({ co: 2, ex: -6, method: "exact" }).total, "pH", m.koh({ co: 2, ex: -6, method: "exact" }).pH, "vs", m.koh({ co: 2, ex: -6, method: "add" }).pH);
console.log("     1 g water molecules", 6.02214e23 / 18.015, "printed 3.46e22");
console.log("     check answers: HCl 1e-8 pH", -Math.log10((1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2), "pH7.4->7.1", 10 ** .3, "lactate", m.weak({ pH: 7.4, pKa: 3.86 }), "force ratio", 78.5 / 1.9);
// range ends: nothing but finite numbers or a declared limit
let n = 0; const fin = (o, allow = []) => { for (const [k, v] of Object.entries(o)) if (typeof v === "number" ? !Number.isFinite(v) : v === null && !allow.includes(k)) { bad++; console.log("BAD", k, v, o); } n++; };
for (const eps of [1, 1.9, 24.3, 78.5]) for (const r of [2, 10]) fin(m.coulomb({ eps, r }));
for (const given of ["H", "OH"]) for (const co of [1, 9.9]) for (let ex = -14; ex <= -1; ex++) fin(m.ions({ given, co, ex }));
for (const method of ["ignore", "add", "exact"]) for (const co of [1, 9.9]) for (let ex = -9; ex <= -1; ex++) fin(m.koh({ co, ex, method }));
for (const pH of [0, 14]) for (const pKa of [2, 12]) fin(m.weak({ pH, pKa }));
for (const pKa of [3, 11]) for (const total of [.5, 4]) for (const share of [.01, .5, .99]) for (const add of [-.5, 0, .5]) { const b = m.buffer({ pKa, total, share, add }); fin(b, b.spent ? ["pH1", "d"] : []); }
for (const g of Object.values(m.MOLECULES)) for (const pH of [0, 7, 14]) for (const shift of [0, 1.5]) { const { each, best, inRange, ...q } = m.polyion({ groups: g, pH, shift }); fin(q, ["pI"]); each.forEach((e) => fin(e)); }
console.log(n, "range checks;", bad, "failures"); process.exit(bad ? 1 : 0);
