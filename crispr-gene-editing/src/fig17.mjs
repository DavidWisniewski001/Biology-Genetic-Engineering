/* Fig — The fusion PCR bench.  Ch. 16, Subheading 3.5 and Fig. 2, pp. 262-266.

   The object: three fragment blocks on a rail, each as long as its PCR product.
   Slide them together and the 50-base junctions overlap: a clamp drops over each
   junction and the shared sequence is counted once, not twice. A length gauge behind
   the rail reads the fused fragment. On the right, a balance sets the donor-to-neo
   ratio over a dish of G418-selected colonies. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 430;

export const BP_PER_UNIT = 13;                   // world units per 13 bp
export const bpToLen = (bp) => bp / BP_PER_UNIT;
export const RAIL_X0 = -196, RAIL_Y = 10, RAIL_D = 22, RAIL_W = 250;
export const PIECE_Z = 7, PIECE_H = 11;

export const GAUGE_X0 = -196, GAUGE_Y = -46, GAUGE_W = 250, GAUGE_D = 11;
export const GAUGE_MAX = 3200;
export const gaugeX = (bp) => GAUGE_X0 + Math.min(1, bp / GAUGE_MAX) * GAUGE_W;

export const BAL_AT = [118, 44], ARM = 32, BEAM_Z = 54, MAX_TILT = 0.22, PAN_R = 13;
export const DISH = [100, -36], DISH_R = 30;

const PLATE = { x: RAIL_X0 - 24, y: GAUGE_Y - 30, w: 384, d: 192, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [RAIL_X0, RAIL_Y, 40], [RAIL_X0 + RAIL_W, RAIL_Y + RAIL_D, 40],
   [GAUGE_X0, GAUGE_Y, 30], [BAL_AT[0], BAL_AT[1] - ARM, BEAM_Z + 14],
   [BAL_AT[0], BAL_AT[1] + ARM, BEAM_Z + 14], [DISH[0] + DISH_R, DISH[1], 20]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the assembly rail ---- */
function rail() {
  const out = [];
  const bed = { x: RAIL_X0 - 9, y: RAIL_Y - 8, w: RAIL_W + 18, d: RAIL_D + 16, r: 3 };
  out.push(S(k.slabOf(bed, 0, 5, P, 3, 0.6), { tone: "lo" }));
  const t = k.topTicks(RAIL_X0, RAIL_X0 + RAIL_W, RAIL_W / 20, 5, bed.y + bed.d - 4, 5, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([RAIL_X0, bed.y + bed.d - 1.6, 5]), at([RAIL_X0 + RAIL_W, bed.y + bed.d - 1.6, 5])],
    { size: 0.45, tone: "lo" }));
  for (const y of [RAIL_Y - 6, RAIL_Y + RAIL_D + 2]) {
    out.push(S(k.slabOf({ x: RAIL_X0 - 8, y, w: RAIL_W + 16, d: 4, r: 0.8 }, 5, 4, P, 1.5, 0.3),
      { tone: "lo", crease: "none" }));
  }
  out.push(labelPlate(P, { x: RAIL_X0 + 4, y: bed.y + bed.d + 3, w: 60, d: 12, text: "FUSION" }));
  return out.join("");
}

/* One fragment block, seated on the rail. Rebuilt live. */
export function piece(x0, bp, lit) {
  const len = bpToLen(bp);
  const body = { x: x0, y: RAIL_Y, w: len, d: RAIL_D, r: 1.2 };
  const out = [S(k.slabOf(body, PIECE_Z, PIECE_H, P, 2, 0.5), { tone: lit ? "lit" : "hi" })];
  for (let r = 1; r <= 3; r++) {
    const ry = RAIL_Y + RAIL_D * r / 4;
    out.push(L(k.lineOnTop([x0, ry], [x0 + len, ry], PIECE_Z + PIECE_H, P), { tone: "faint" }));
  }
  out.push(D([at([x0 + 1.5, RAIL_Y + RAIL_D / 2, PIECE_Z + PIECE_H]),
              at([x0 + len - 1.5, RAIL_Y + RAIL_D / 2, PIECE_Z + PIECE_H])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* A junction clamp dropping over a 50-base overlap. Rebuilt live. */
export function clamp(x, overlapLen, closed) {
  const w = Math.max(3, overlapLen), z = PIECE_Z + PIECE_H;
  const out = [];
  const jaw = { x: x - w / 2, y: RAIL_Y - 4, w, d: RAIL_D + 8, r: 1 };
  out.push(S(k.slabOf(jaw, closed ? z : z + 10, 5, P, 2, 0.4), { tone: closed ? "lit" : "mid" }));
  out.push(L(k.sideSeam(jaw, (closed ? z : z + 10) + 2.5, P, 3), { tone: "faint" }));
  for (const sy of [RAIL_Y - 4, RAIL_Y + RAIL_D + 2]) {
    out.push(S(k.cylinder(x, sy, 2, closed ? z : z + 10, 7, P, 14), { tone: "mid" }));
    out.push(D([at([x, sy, (closed ? z : z + 10) + 7])], { size: 0.45, tone: "lo" }));
  }
  return out.join("");
}

/* ---- the length gauge behind the rail ---- */
function gauge() {
  const out = [];
  const bar = { x: GAUGE_X0 - 6, y: GAUGE_Y - 5, w: GAUGE_W + 12, d: GAUGE_D + 10, r: 2 };
  out.push(S(k.slabOf(bar, 0, 6, P, 3, 0.5), { tone: "lo" }));
  const t = k.topTicks(GAUGE_X0, GAUGE_X0 + GAUGE_W, GAUGE_W / 32, 4, bar.y + bar.d - 3.4, 6, [2, 4.2], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([GAUGE_X0, bar.y + bar.d - 1.4, 6]), at([GAUGE_X0 + GAUGE_W, bar.y + bar.d - 1.4, 6])],
    { size: 0.45, tone: "lo" }));
  out.push(labelPlate(P, { x: GAUGE_X0 + GAUGE_W - 60, y: GAUGE_Y - 20, w: 60, d: 12, text: "bp" }));
  return out.join("");
}

/* A marker standing on the gauge. Rebuilt live. */
export function gaugeMark(bp, tone, tall) {
  const x = gaugeX(bp);
  const plan = { x: x - 2, y: GAUGE_Y, w: 4, d: GAUGE_D, r: 0.6 };
  return [S(k.slabOf(plan, 6, tall, P, 1.5, 0.3), { tone }),
          D([at([x, GAUGE_Y + GAUGE_D / 2, 6 + tall])], { size: 0.5, tone })].join("");
}

/* ---- the ratio balance over the dish ---- */
function balance() {
  const out = [post(P, BAL_AT, { to: BEAM_Z, r: 4, clampAt: BEAM_Z - 16 })];
  out.push(S(k.cylinder(BAL_AT[0], BAL_AT[1], 5.5, BEAM_Z, 4, P, 24), { tone: "mid" }));
  out.push(labelPlate(P, { x: BAL_AT[0] - 26, y: BAL_AT[1] + ARM + 10, w: 52, d: 12, text: "4 : 1" }));
  return out.join("");
}

/* The beam, its two pans and their loads. Rebuilt live. */
export function beam(tilt) {
  const t = Math.max(-MAX_TILT, Math.min(MAX_TILT, tilt));
  const out = [];
  const za = BEAM_Z + 4 + t * ARM, zb = BEAM_Z + 4 - t * ARM;
  out.push(L(k.segment([BAL_AT[0], BAL_AT[1] - ARM, za], [BAL_AT[0], BAL_AT[1] + ARM, zb], P), { tone: "hi" }));
  for (const [sy, z] of [[-ARM, za], [ARM, zb]]) {
    const cy = BAL_AT[1] + sy;
    out.push(S(k.cylinder(BAL_AT[0], cy, 1.3, z - 13, 13, P, 12), { tone: "mid" }));
    out.push(S(k.cylinder(BAL_AT[0], cy, PAN_R, z - 15, 2.4, P, 32), { tone: "hi" }));
    out.push(L(k.ring(BAL_AT[0], cy, PAN_R - 3, z - 12.6, P, 32), { tone: "faint" }));
    out.push(D([at([BAL_AT[0], cy, z])], { size: 0.5, tone: "hi" }));
  }
  return out.join("");
}
export function pan(side, frac, lit) {
  const cy = BAL_AT[1] + side * ARM, h = Math.max(0.8, frac * 14);
  const z = BEAM_Z + 4 - 15 + 2.4;
  return S(k.cylinder(BAL_AT[0], cy, PAN_R - 5, z, h, P, 28), { tone: lit ? "lit" : "mid" });
}

/* ---- the dish of selected colonies ---- */
function dish() {
  const out = [S(k.cylinder(DISH[0], DISH[1], DISH_R, 0, 7, P, 52), { tone: "lo" })];
  out.push(L(k.ring(DISH[0], DISH[1], DISH_R, 7, P, 52), { tone: "mid" }));
  out.push(L(k.ring(DISH[0], DISH[1], DISH_R - 5, 7, P, 52), { tone: "faint" }));
  out.push(S(k.cylinder(DISH[0], DISH[1], DISH_R - 5, 7, 0.6, P, 52), { tone: "lo", crease: "none" }));
  out.push(labelPlate(P, { x: DISH[0] - 26, y: DISH[1] - DISH_R - 15, w: 52, d: 12, text: "G418" }));
  return out.join("");
}

/* Colonies in the dish, from a fixed scatter. Rebuilt live. */
export function colonies(n, litN) {
  const out = [];
  let seed = 20160921;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
  const pts = [];
  for (let tries = 0; pts.length < 40 && tries < 3000; tries++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (DISH_R - 9);
    const x = DISH[0] + Math.cos(a) * r, y = DISH[1] + Math.sin(a) * r * 0.95;
    if (pts.every((p) => (p[0] - x) ** 2 + (p[1] - y) ** 2 > 46)) pts.push([x, y]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (let i = 0; i < Math.min(n, pts.length); i++) {
    const [x, y] = pts[i], lit = i < litN;
    out.push(S(k.cylinder(x, y, 2.6, 7.6, 1.8, P, 12), { tone: lit ? "lit" : "hi" }));
    out.push(D([at([x, y, 9.4])], { size: 0.4, tone: lit ? "lit" : "lo" }));
  }
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + PLATE.d - 14, w: 150 }));
  body.push(gauge());
  body.push(`<g data-part="marks"></g>`);
  body.push(dish());
  body.push(`<g data-part="colonies"></g>`);
  body.push(rail());
  body.push(`<g data-part="pieces"></g>`);
  body.push(`<g data-part="clamps"></g>`);
  body.push(balance());
  body.push(`<g data-part="pans"></g>`);
  body.push(`<g data-part="beam"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A long channel across a bench holding three blocks of different lengths, with a clamp able to " +
      "drop over each place where two blocks meet. Behind the channel runs a finely ruled gauge bar with " +
      "markers standing on it. At the right, a shallow round dish of small colonies, and a balance on a " +
      "knurled post whose beam carries two pans.",
    body
  });
}

export function liveSource() {
  return [
    `const BP_PER_UNIT=${BP_PER_UNIT}, RAIL_X0=${RAIL_X0}, RAIL_Y=${RAIL_Y}, RAIL_D=${RAIL_D},`,
    `  RAIL_W=${RAIL_W}, PIECE_Z=${PIECE_Z}, PIECE_H=${PIECE_H}, GAUGE_X0=${GAUGE_X0},`,
    `  GAUGE_Y=${GAUGE_Y}, GAUGE_W=${GAUGE_W}, GAUGE_D=${GAUGE_D}, GAUGE_MAX=${GAUGE_MAX},`,
    `  BAL_AT=${JSON.stringify(BAL_AT)}, ARM=${ARM}, BEAM_Z=${BEAM_Z}, MAX_TILT=${MAX_TILT},`,
    `  PAN_R=${PAN_R}, DISH=${JSON.stringify(DISH)}, DISH_R=${DISH_R};`,
    `const P = ${JSON.stringify(P)};`,
    `const bpToLen = ${bpToLen.toString()};`,
    `const gaugeX = ${gaugeX.toString()};`,
    `const piece = ${piece.toString().replace(/\bk\./g, "")};`,
    `const clamp = ${clamp.toString().replace(/\bk\./g, "")};`,
    `const gaugeMark = ${gaugeMark.toString().replace(/\bk\./g, "")};`,
    `const beam = ${beam.toString().replace(/\bk\./g, "")};`,
    `const pan = ${pan.toString().replace(/\bk\./g, "")};`,
    `const colonies = ${colonies.toString().replace(/\bk\./g, "")};`
  ].join("\n");
}
