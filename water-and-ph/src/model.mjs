// Pure models. Inputs in, every output out. No drawing code here.
export const KW = 1e-14; // (mol/L)^2 at 25 °C
export const lg = Math.log10;

// Problem 1. Two opposite unit charges, r in ångström, eps relative to vacuum. Force in piconewtons.
export const COULOMB_PN = 23070.8; // e^2 / (4 pi eps0) for r in ångström
export function coulomb({ eps, r }) {
  const vacuum = COULOMB_PN / (r * r);
  return { force: vacuum / eps, vacuum, kept: 1 / eps, cancelled: 1 - 1 / eps };
}

// Problem 2. One ion's concentration fixes the other.
export function ions({ given, co, ex }) {
  const known = co * 10 ** ex;
  const other = KW / known;
  const h = given === "H" ? known : other, oh = given === "H" ? other : known;
  return { h, oh, pH: -lg(h), pOH: -lg(oh) };
}

// Problem 3. Strong base in water, three ways of counting OH-.
export function koh({ co, ex, method }) {
  const c = co * 10 ** ex;
  const total = method === "ignore" ? c : method === "add" ? c + 1e-7 : (c + Math.sqrt(c * c + 4 * KW)) / 2;
  const water = method === "ignore" ? 0 : method === "add" ? 1e-7 : KW / total;
  const pOH = -lg(total);
  return { c, total, water, share: water / total, pOH, pH: 14 - pOH };
}

// Problem 4. Henderson-Hasselbalch.
export function weak({ pH, pKa }) {
  const ratio = 10 ** (pH - pKa);
  const a = ratio / (1 + ratio);
  return { ratio, a, ha: 1 - a, charge: -a };
}

// Problem 5. Strong base (add > 0) or strong acid (add < 0), in meq, into a buffer.
export const EDGE = 0.001; // the equation is only used while each form is at least 0.1% of the total
export function buffer({ pKa, total, share, add }) {
  const a0 = total * share, ha0 = total - a0;
  const a1 = a0 + add, ha1 = ha0 - add;
  const pH0 = pKa + lg(a0 / ha0);
  const spent = Math.min(a1, ha1) < EDGE * total;
  const excess = Math.max(0, -Math.min(a1, ha1));
  const pH1 = spent ? null : pKa + lg(a1 / ha1);
  return { a0, ha0, a1, ha1, pH0, pH1, d: spent ? null : pH1 - pH0, spent, excess };
}

// Problem 6. Net charge of a molecule with several groups.
// kind "acid": 0 -> -1 on losing its proton. kind "amine": +1 -> 0.
export function shifted(groups, shift) {
  return groups.map(([pK, kind]) => [Math.min(14, Math.max(0, pK + (kind === "acid" ? shift : -shift))), kind]);
}
export function netCharge(groups, pH) {
  return groups.reduce((sum, [pK, kind]) => {
    const lost = 1 / (1 + 10 ** (pK - pH));
    return sum + (kind === "acid" ? -lost : 1 - lost);
  }, 0);
}
export function polyion({ groups, pH, shift = 0 }) {
  const now = shifted(groups, shift);
  const each = now.map(([pK, kind]) => {
    const lost = 1 / (1 + 10 ** (pK - pH));
    return { pK, kind, lost, q: kind === "acid" ? -lost : 1 - lost, power: 4 * lost * (1 - lost) };
  });
  const net = each.reduce((s, g) => s + g.q, 0);
  const acids = groups.filter((g) => g[1] === "acid").length, amines = groups.length - acids;
  let pI = null;
  if (acids && amines) {
    let lo = -2, hi = 16;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; netCharge(now, m) > 0 ? (lo = m) : (hi = m); }
    pI = (lo + hi) / 2;
  }
  const best = each.reduce((b, g, i) => (Math.abs(g.pK - pH) < Math.abs(each[b].pK - pH) ? i : b), 0);
  return { each, net, pI, best, inRange: Math.abs(each[best].pK - pH) <= 1 };
}
export const MOLECULES = {
  phosphoric: [[2.15, "acid"], [6.82, "acid"], [12.38, "acid"]],
  citric: [[3.08, "acid"], [4.74, "acid"], [5.4, "acid"]],
  ammonium: [[9.25, "amine"]],
  q19: [[4.0, "acid"], [4.6, "acid"], [6.3, "acid"], [7.7, "amine"], [8.9, "amine"], [10.2, "amine"]],
  q25: [[2.0, "acid"], [3.5, "acid"], [6.3, "acid"], [8.0, "amine"], [9.8, "amine"], [10.9, "amine"]],
};
