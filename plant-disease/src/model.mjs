// Pure models. Shares are fractions 0..1 unless a name says pct.
export const HB_TOP = [0, 3, 6, 12, 25, 50, 75, 88, 94, 97, 100, 100];
export function hbGrade(s) { if (s <= 0) return 0; if (s >= 100) return 11; for (let g = 1; g <= 10; g++) if (s <= HB_TOP[g]) return g; }
export function hbRange(g) { return g === 0 ? [0, 0] : g === 11 ? [100, 100] : [HB_TOP[g - 1], HB_TOP[g]]; }
export function fifthGrade(s) { return s <= 0 ? 0 : Math.min(5, Math.ceil(s / 20)); }
export function fifthRange(g) { return g === 0 ? [0, 0] : [(g - 1) * 20, g * 20]; }

export const LESION = 0.000005; // percent of an acre's foliage, one lesion
export function growth({ R, p, day }) {
  const n = Math.floor(day / p + 1e-9), raw = LESION * R ** n;
  const to = (pct) => Math.log(pct / LESION) / Math.log(R);
  return { n, raw, pct: Math.min(100, raw), over: raw > 100, c1: to(1), c100: to(100), d1: to(1) * p, d100: to(100) * p };
}
export const logit = (y) => Math.log(y / (1 - y));
export const logistic = (y0, r, t) => 1 / (1 + Math.exp(-(logit(y0) + r * t)));
export const logisticTime = (y, y0, r) => (logit(y) - logit(y0)) / r;
export const expo = (y0, r, t) => y0 * Math.exp(r * t);
export const mono = (y0, r, t) => 1 - (1 - y0) * Math.exp(-r * t);
export const monoTime = (y, y0, r) => (y <= y0 ? 0 : Math.log((1 - y0) / (1 - y)) / r);
export const K_SOIL = 0.56; // r read from Figure 33.6
export function soil({ y0, Q, t, spread }) {
  const r = K_SOIL * Q, f = spread ? logistic : mono;
  return { r, y: f(y0, r, t), half: y0 >= 0.5 ? 0 : (spread ? logisticTime(0.5, y0, r) : monoTime(0.5, y0, r)), poly: logistic(y0, r, t), mono: mono(y0, r, t) };
}
export const gradient = (a, b, x) => a * Math.exp(-b * x);
export const READINGS = [2, 6, 12, 18, 40, 21, 23, 60, 99, 99, 90]; // read off Figure 33.10, weekly
export function audpc(levels, every = 1, days = 7) {
  const used = levels.map((y, i) => ({ i, y })).filter((q) => q.i % every === 0);
  const parts = [];
  for (let j = 1; j < used.length; j++) {
    const a = used[j - 1], b = used[j], w = (b.i - a.i) * days;
    parts.push({ i0: a.i, i1: b.i, y0: a.y, y1: b.y, w, rect: w * Math.min(a.y, b.y), tri: (w * Math.abs(b.y - a.y)) / 2 });
  }
  const rect = parts.reduce((s, q) => s + q.rect, 0), tri = parts.reduce((s, q) => s + q.tri, 0);
  return { parts, rect, tri, total: rect + tri };
}
