/* Fig — The capsid packing gauge.  Ch. 8, Sect. 1 and Figs. 2-3, pp. 111-115.

   The object: a loading channel marked in kilobases, with a hard stop at
   the capsid's limit. Each piece of the cargo is a block seated in the
   channel. Push past the stop and the overflow flag lifts: the genome
   will not package. A second stop, nearer, is the self-complementary
   limit. Beside the channel stands a three-lane gel where a T7E1 digest
   shows the two fragments a cut leaves. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 680, HEIGHT = 420;

export const KB_SPAN = 172;              // world units for 6 kb of channel
export const KB_MAX = 6;
export const kbToX = (kb) => CH_X0 + (kb / KB_MAX) * KB_SPAN;
const CH_X0 = -152, CH_Y = 18, CH_D = 34, CH_Z = 6;
const GEL = [-6, -42], GEL_W = 52, GEL_D = 34;
export const GEL_AT = GEL, GEL_WIDTH = GEL_W, GEL_DEPTH = GEL_D;
export const GEL_TOP = 50;               // the well line
export const GEL_RUN = 34;               // how far a band can travel

const PLATE = { x: CH_X0 - 26, y: -66, w: KB_SPAN + 160, d: 142, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [CH_X0, CH_Y, 44], [CH_X0 + KB_SPAN, CH_Y, 44],
   [GEL[0], GEL[1], GEL_TOP + 10], [kbToX(KB_MAX) + 66, CH_Y, 50]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the loading channel, ruled in kilobases ---- */
function channel() {
  const out = [];
  const bed = { x: CH_X0 - 5, y: CH_Y - 5, w: KB_SPAN + 10, d: CH_D + 10, r: 2 };
  out.push(S(k.slabOf(bed, 0, CH_Z, P, 3, 0.6), { tone: "lo" }));
  for (const y of [CH_Y - 4, CH_Y + CH_D]) {
    out.push(S(k.slabOf({ x: CH_X0 - 4, y, w: KB_SPAN + 8, d: 4, r: 0.8 }, CH_Z, 4, P, 2, 0.3),
      { tone: "lo", crease: "none" }));
  }
  const t = k.topTicks(CH_X0, CH_X0 + KB_SPAN, KB_SPAN / KB_MAX / 5, 5, CH_Y + CH_D + 5.2, CH_Z, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([CH_X0, CH_Y + CH_D + 7, CH_Z]), at([CH_X0 + KB_SPAN, CH_Y + CH_D + 7, CH_Z])],
    { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* A hard stop standing across the channel at a limit. */
export function stopSvg(kb, lit) {
  const x = kbToX(kb);
  const plan = { x: x - 1.8, y: CH_Y - 6, w: 3.6, d: CH_D + 12, r: 0.6 };
  return S(k.slabOf(plan, CH_Z, lit ? 26 : 16, P, 2, 0.4), { tone: lit ? "hi" : "lo", lit, crease: "lo" }) +
    D([at([x, CH_Y - 5, CH_Z + (lit ? 26 : 16)]), at([x, CH_Y + CH_D + 5, CH_Z + (lit ? 26 : 16)])],
      { size: 0.45, tone: lit ? "hi" : "lo" });
}

/* One cargo block, seated in the channel from kb0 to kb1. */
export function blockSvg(kb0, kb1, over) {
  const x0 = kbToX(kb0), x1 = kbToX(kb1);
  const plan = { x: x0 + 0.8, y: CH_Y + 1.6, w: Math.max(2, x1 - x0 - 1.6), d: CH_D - 3.2, r: 1 };
  return S(k.slabOf(plan, CH_Z, 11, P, 2, 0.4), { tone: over ? "mid" : "hi", crease: "lo" }) +
    L(k.sideSeam(plan, CH_Z + 8, P, 2), { tone: over ? "faint" : "lit" }) +
    D([at([x0 + 2.4, CH_Y + CH_D / 2, CH_Z + 11]), at([x1 - 2.4, CH_Y + CH_D / 2, CH_Z + 11])],
      { size: 0.4, tone: "lo" });
}

/* The overflow flag on its mast, over the far end of the channel. */
export function flagSvg(up) {
  const x = kbToX(KB_MAX) + 12, y = CH_Y + CH_D / 2;
  const z = up ? 40 : 16;
  return S(k.slabOf({ x: x - 1.4, y: y - 1.4, w: 2.8, d: 2.8, r: 0.5 }, CH_Z, 42, P, 2), { tone: "mid", crease: "none" }) +
    S(k.slabOf({ x: x + 1.4, y: y - 5, w: 13, d: 10, r: 1 }, z, 2.4, P, 2, 0.4),
      { tone: up ? "hi" : "lo", lit: up, crease: "lo" }) +
    D([at([x, y, CH_Z]), at([x, y, 48])], { size: 0.45, tone: "lo" });
}

/* ---- the gel: three lanes, wells at the top ---- */
function gel() {
  const [x, y] = GEL, out = [];
  out.push(S(k.slabOf({ x: x - GEL_W / 2 - 5, y: y - 5, w: GEL_W + 10, d: GEL_D + 10, r: 2 }, 0, 6, P, 3, 0.6),
    { tone: "mid" }));
  out.push(D(k.corners({ x: x - GEL_W / 2 - 5, y: y - 5, w: GEL_W + 10, d: GEL_D + 10, r: 2 }, 3.4)
    .map(([cx, cy]) => at([cx, cy, 6])), { size: 0.42, tone: "lo" }));
  for (const px of [x - GEL_W / 2 - 3, x + GEL_W / 2 + 3]) {
    out.push(post(P, [px, y + GEL_D / 2], { from: 6, to: GEL_TOP + 6, r: 2.4 }));
  }
  // the gel slab itself, standing between the posts
  out.push(S(k.slabOf({ x: x - GEL_W / 2, y: y + GEL_D / 2 - 3, w: GEL_W, d: 6, r: 1 }, 6, GEL_TOP, P, 3, 0.5),
    { tone: "lo" }));
  // three wells at the top
  for (let i = 0; i < 3; i++) {
    const wx = x - GEL_W / 2 + (i + 0.5) * (GEL_W / 3);
    out.push(S(k.slabOf({ x: wx - 5, y: y + GEL_D / 2 - 4, w: 10, d: 8, r: 0.8 }, 6 + GEL_TOP, 3, P, 2),
      { tone: "mid" }));
    out.push(D([at([wx, y + GEL_D / 2, 6 + GEL_TOP + 3])], { size: 0.45, tone: "lo" }));
  }
  // a run ruler down the left post
  for (let i = 0; i <= 8; i++) {
    out.push(L(k.sideArc(x - GEL_W / 2 - 3, y + GEL_D / 2, 2.4, 10 + i * (GEL_RUN / 8), P, 12),
      { tone: i % 4 === 0 ? "mid" : "lo" }));
  }
  out.push(knob(P, [x + GEL_W / 2 + 3, y + GEL_D / 2], GEL_TOP + 6, { r: 4.4, h: 3.4 }));
  return out.join("");
}

/* A band in one lane: larger fragments run less far. */
export function bandSvg(lane, bp, maxBp, lit) {
  const [x, y] = GEL;
  const wx = x - GEL_W / 2 + (lane + 0.5) * (GEL_W / 3);
  const travel = GEL_RUN * (1 - Math.min(1, Math.max(0.05, bp / maxBp)));
  const z = 6 + GEL_TOP - 6 - travel;
  const plan = { x: wx - 5.5, y: y + GEL_D / 2 - 3.6, w: 11, d: 7.2, r: 0.6 };
  return S(k.slabOf(plan, z, 2.4, P, 2, 0.3), { tone: lit ? "hi" : "mid", lit, crease: "none" }) +
    D([at([wx - 4, y + GEL_D / 2, z + 2.4]), at([wx + 4, y + GEL_D / 2, z + 2.4])], { size: 0.38, tone: "lo" });
}

/* The capsid at the end of the channel: a shell in stacked courses with
   a loading port facing the channel, and a bolt circle round its equator. */
function capsid() {
  const x = kbToX(KB_MAX) + 50, y = CH_Y + CH_D / 2, out = [];
  out.push(S(k.slabOf({ x: x - 24, y: y - 24, w: 48, d: 48, r: 4 }, 0, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(D(k.corners({ x: x - 24, y: y - 24, w: 48, d: 48, r: 4 }, 4).map(([cx, cy]) => at([cx, cy, 6])),
    { size: 0.45, tone: "lo" }));
  const courses = [[6, 7, 13], [13, 9, 11], [22, 11, 9], [31, 9, 11], [40, 7, 13]];
  for (const [z, h, r] of courses) {
    out.push(S(k.cylinder(x, y, r + 5, z, h, P, 36, 0.5), { tone: "hi", crease: "lo" }));
    out.push(L(k.sideArc(x, y, r + 5, z + h / 2, P, 20), { tone: "faint" }));
  }
  // facet seams and a bolt circle round the equator
  out.push(L(k.ring(x, y, 12, 33, P, 30), { tone: "lo" }));
  out.push(D(k.corners({ x: x - 11, y: y - 11, w: 22, d: 22, r: 4 }, 0).map(([cx, cy]) => at([cx, cy, 33])),
    { size: 0.42, tone: "lo" }));
  // the loading port, facing back down the channel
  out.push(S(k.slabOf({ x: x - 20, y: y - 4, w: 8, d: 8, r: 1.4 }, 18, 8, P, 2, 0.4), { tone: "mid" }));
  out.push(D([at([x - 16, y, 26])], { size: 0.5, tone: "hi" }));
  out.push(L(k.ring(x, y, 5, 47, P, 20), { tone: "lo" }));
  out.push(D([at([x, y, 47])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 44, text: "AAV CARGO" }));
  body.push(capsid());
  body.push(channel());
  body.push(`<g data-part="stops"></g>`);
  body.push(`<g data-part="blocks"></g>`);
  body.push(`<g data-part="flag"></g>`);
  body.push(gel());
  body.push(`<g data-part="bands"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A loading channel ruled in kilobases, with cargo blocks seated along it and two hard stops " +
      "standing across it: one at the self-complementary limit and one at the single-stranded limit. A flag " +
      "on a mast at the far end lifts when the cargo runs past the stop in force. Beside the channel, a small " +
      "gel on two posts with three wells shows the two fragments a T7 endonuclease digest leaves.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const CH_X0 = ${CH_X0}, CH_Y = ${CH_Y}, CH_D = ${CH_D}, CH_Z = ${CH_Z};
const KB_SPAN = ${KB_SPAN}, KB_MAX = ${KB_MAX};
const kbToX = (kb) => CH_X0 + (kb / KB_MAX) * KB_SPAN;
const GEL = ${JSON.stringify(GEL)}, GEL_W = ${GEL_W}, GEL_D = ${GEL_D}, GEL_TOP = ${GEL_TOP}, GEL_RUN = ${GEL_RUN};
const stopSvg = ${strip(stopSvg)};
const blockSvg = ${strip(blockSvg)};
const flagSvg = ${strip(flagSvg)};
const bandSvg = ${strip(bandSvg)};
`;
}
