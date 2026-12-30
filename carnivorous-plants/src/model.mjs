// Pure models. No drawing code. Units are in the names.
// ---------- 1. Flytrap: two touches within 30 s (book p. 75)
export const TRAP = { window: 30, threshold: 1.5 };
export const TAU = TRAP.window / Math.log(2); // chosen so a gap of exactly 30 s just reaches the threshold
export const SEAL_AT = 5; // added value: total touches after which digestion starts
export function trap({ gap, touches }) {
  let c = 0, closeAt = null, peak = 0;
  for (let i = 0; i < touches; i++) {
    if (i) c *= Math.exp(-gap / TAU);
    c += 1; peak = Math.max(peak, c);
    if (closeAt === null && c >= TRAP.threshold - 1e-9) closeAt = i + 1;
  }
  const stage = closeAt === null ? "open" : touches >= SEAL_AT ? "sealed" : "loose";
  const left = Math.exp(-gap / TAU);
  return { closeAt, stage, peak, left, second: 1 + left, closeTime: closeAt === null ? null : (closeAt - 1) * gap, shutFor: { open: 0, loose: 1, sealed: 7 }[stage] };
}
export function calcium({ gap, touches }, t) {
  let c = 0;
  for (let i = 0; i < touches; i++) if (t >= i * gap) c += Math.exp(-(t - i * gap) / TAU);
  return c;
}
// ---------- 2. Bladder: spring-loaded walls (idea p. 38; sizes are added)
export const BLADDER = { volume: 1e-9, door: 0.5e-3, fullOut: 0.4, fullSuction: 15000, rho: 1000 };
export function bladder({ out, prey }) {
  const s = out / 100, B = BLADDER;
  const suction = B.fullSuction * (s / B.fullOut);
  const speed = Math.sqrt((2 * suction) / B.rho);
  const area = (Math.PI * B.door ** 2) / 4;
  const time = speed > 0 ? (2 * s * B.volume) / (area * speed) : 0;
  const energy = 0.5 * suction * s * B.volume;
  return { suctionKpa: suction / 1000, speed, timeMs: time * 1000, gulp: s * B.volume * 1e9, energyUj: energy * 1e6, preyMm: (prey / 100) * B.door * 1000,
    fate: s === 0 ? "none" : prey <= 100 ? "in" : "stuck" };
}
// ---------- 3. Lamps: 6 tubes at 20 cm give 8% of full sun (book p. 171)
export const LAMPS = { half: 0.6, pitch: 0.06, ref: { lamps: 6, dist: 20, pct: 8 }, sunHours: 16 };
function geometry(lamps, distCm) {
  const h = distCm / 100, a = LAMPS.half; let sum = 0;
  for (let i = 0; i < lamps; i++) {
    const y = (i - (lamps - 1) / 2) * LAMPS.pitch, r = Math.hypot(h, y);
    sum += h * (a / (r * (r * r + a * a)) + Math.atan(a / r) / (r * r));
  }
  return sum;
}
const REF = geometry(LAMPS.ref.lamps, LAMPS.ref.dist);
export const lightPct = (lamps, dist) => (LAMPS.ref.pct * geometry(lamps, dist)) / REF;
export const FLOOR = lightPct(4, 20); // dimmest set-up the book vouches for with Dionaea (four lamps, p. 172)
export function lamps({ lamps, dist, hours }) {
  const pct = lightPct(lamps, dist);
  return { pct, day: (pct * hours) / LAMPS.sunHours, need: (100 * LAMPS.sunHours) / pct, ok: (pct * hours) / LAMPS.sunHours >= FLOOR - 1e-9 };
}
// ---------- 4. Tray: evaporation leaves salt behind (limit p. 172; tray sizes are added)
export const TRAY = { litres: 2, limit: 100, low: 50 };
export const TREAT = { none: 1, boil: 1, filter: 1, soften: 1, ro: 0.05 };
export function tray({ ppm, loss, days, treat, flush }) {
  const c0 = ppm * TREAT[treat], rate = (c0 * loss) / TRAY.litres;
  const since = flush ? days % flush : days;
  const now = c0 + rate * since;
  const toLimit = c0 > TRAY.limit ? 0 : rate === 0 ? Infinity : (TRAY.limit - c0) / rate;
  const peak = c0 + rate * (flush ? Math.min(flush, days) : days);
  return { c0, rate, since, now, toLimit, peak, saltMg: now * TRAY.litres, zone: now <= TRAY.low ? "good" : now <= TRAY.limit ? "edge" : "bad" };
}
// ---------- 5. Winter: table 8.1 (book p. 78), monthly means in deg C
export const WILM = { f: [45, 47, 54, 62, 70, 77, 80, 79, 75, 65, 57, 49], c: [7, 8, 12, 17, 21, 25, 27, 26, 24, 18, 14, 9] };
export const YEAR = { lo: 20, hi: 28, cool: 9, fridge: 4 };
export const MEAN = WILM.c.reduce((a, b) => a + b) / 12;
const FRIDGE_ORDER = [0, 11, 1, 10, 2];
export function winter({ shift, swing, fridge }) {
  const cold = FRIDGE_ORDER.slice(0, fridge);
  const outside = WILM.c.map((t) => MEAN + shift + (swing / 100) * (t - MEAN));
  const months = outside.map((t, m) => (cold.includes(m) ? YEAR.fridge : t));
  const grow = months.filter((t) => t >= YEAR.lo - 1e-9 && t <= YEAR.hi + 1e-9).length;
  const cool = months.filter((t) => t <= YEAR.cool + 1e-9).length;
  return { months, outside, cold, grow, cool, hot: Math.max(...months), least: Math.min(...months), rest: cool >= 3 };
}
