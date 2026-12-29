// Pure models. Inputs in, every output out. No drawing here.
export const M_LE = 229.3;      // g/mol, p. 398
export const F = 96485.33, R = 8.314463, T = 298.15, N = 2;
export const START = {
  p1: { m: 100, w: 89.4, c: 1.21 },
  p2: { S: 21, Km: 21, g: 5 },
  p3: { u: 12.8, h: 30, t: 30, s: 360 },
  p4: { Eg: -0.24, El: -0.06, q: 0 },
};
export function p1({ m, w, c }) {
  const dry = m * (1 - w / 100);
  const mg = dry * c;
  return { dry, water: m - dry, mg, umol: (mg / M_LE) * 1000 };
}
export function p2({ S, Km, g }) {
  const sat = S / (Km + S);           // Km is never 0 on the page
  return { sat: sat * 100, open: g * 20, v: sat * g * 20 };
}
export function p3({ u, h, t, s }) {
  const k = Math.LN2 / h, plateau = u / k;
  const at = (d) => d <= s ? plateau * (1 - Math.exp(-k * d)) : plateau * (1 - Math.exp(-k * s)) * Math.exp(-k * (d - s));
  const A = at(t);
  return { A, plateau, loss: k * A, inflow: t < s ? u : 0, k: k * 100, at };
}
export function p4({ Eg, El, q }) {
  const E = Eg + ((R * T) / (N * F)) * Math.LN10 * q;   // glutathione couple, q = log10([GSSG]/[GSH]^2)
  let dE = El - E;
  if (Math.abs(dE) < 1e-9) dE = 0;
  return { E, dE, dG: (-N * F * dE) / 1000, logK: (N * F * (El - Eg)) / (R * T * Math.LN10) };
}
