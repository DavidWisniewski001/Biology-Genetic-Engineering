/* Fig — The hydrodynamic dosing bench.  Ch. 20, Subheading 3.3 and Notes 6-7, pp. 328-338.

   The object: a weighing pan on one side and a large graduated syringe lying in a
   cradle on the other, with a stopwatch above it. The mouse's weight sets the volume,
   the volume and the concentration set the dose, and the plunger has to travel the
   whole way in four to seven seconds. A block of liver at the front lights up the
   share of hepatocytes the injection reaches. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 440;

export const PAN = [-150, -40], PAN_R = 30, PAN_Z = 30, MAX_TILT = 0.2;
export const BAR_X0 = -186, BAR_Y = 36, BAR_W = 120, BAR_D = 10;   // the weight scale
export const G_MAX = 40;
export const gToX = (g) => BAR_X0 + Math.min(1, g / G_MAX) * BAR_W;

export const SYR = [-54, -46], SYR_R = 17, SYR_LEN = 150;          // lying along +x
export const ML_MAX = 4;
export const mlToX = (ml) => SYR[0] + 10 + Math.min(1, ml / ML_MAX) * (SYR_LEN - 22);

export const WATCH = [52, 42], WATCH_R = 19, WATCH_Z = 36;

export const LIVER = [-150, 70], LIV_COLS = 8, LIV_ROWS = 3, CELL_P = 13, CELL_R = 5;
export const cellAt = (i) => [LIVER[0] + (i % LIV_COLS) * CELL_P,
                              LIVER[1] + Math.floor(i / LIV_COLS) * CELL_P];

const PLATE = { x: BAR_X0 - 24, y: SYR[1] - 32, w: 360, d: 200, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [PAN[0], PAN[1], PAN_Z + 14], [SYR[0], SYR[1], SYR_R * 2 + 14],
   [SYR[0] + SYR_LEN, SYR[1], SYR_R * 2 + 14],
   [WATCH[0] + WATCH_R + 8, WATCH[1], WATCH_Z + 12],
   [LIVER[0], LIVER[1] + (LIV_ROWS - 1) * CELL_P + CELL_R, 14],
   [BAR_X0 + BAR_W, BAR_Y, 20]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 47 });

const at = (p) => k.iso(p, P);

/* ---- the weighing pan ---- */
function pan() {
  const out = [post(P, PAN, { to: PAN_Z, r: 4, clampAt: PAN_Z - 14 })];
  out.push(S(k.cylinder(PAN[0], PAN[1], PAN_R, PAN_Z, 3, P, 48), { tone: "lo" }));
  out.push(L(k.ring(PAN[0], PAN[1], PAN_R - 4, PAN_Z + 3, P, 48), { tone: "faint" }));
  out.push(L(k.ring(PAN[0], PAN[1], PAN_R - 10, PAN_Z + 3, P, 48), { tone: "faint" }));
  out.push(D(k.corners({ x: PAN[0] - PAN_R + 4, y: PAN[1] - PAN_R + 4, w: (PAN_R - 4) * 2,
    d: (PAN_R - 4) * 2 }, 2).map(([x, y]) => at([x, y, PAN_Z + 3])), { size: 0.45, tone: "lo" }));
  out.push(labelPlate(P, { x: PAN[0] - 24, y: PAN[1] + PAN_R + 5, w: 48, d: 12, text: "WEIGH" }));
  return out.join("");
}
/* The load on the pan, as a stack. Rebuilt live. */
export function load(frac) {
  const h = Math.max(1.2, frac * 20);
  return [S(k.cylinder(PAN[0], PAN[1], PAN_R - 11, PAN_Z + 3, h, P, 36), { tone: "hi" }),
          L(k.ring(PAN[0], PAN[1], PAN_R - 11, PAN_Z + 3 + h, P, 36), { tone: "faint" })].join("");
}

/* ---- the weight scale bar ---- */
function weightBar() {
  const out = [];
  const bed = { x: BAR_X0 - 6, y: BAR_Y - 5, w: BAR_W + 12, d: BAR_D + 10, r: 2 };
  out.push(S(k.slabOf(bed, 0, 6, P, 3, 0.5), { tone: "lo" }));
  const t = k.topTicks(BAR_X0, BAR_X0 + BAR_W, BAR_W / 16, 4, bed.y + bed.d - 3.4, 6, [2, 4.2], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([BAR_X0, bed.y + bed.d - 1.4, 6]),
              at([BAR_X0 + BAR_W, bed.y + bed.d - 1.4, 6])], { size: 0.45, tone: "lo" }));
  // the stop at 30 g, where the syringe has to change
  out.push(S(k.slabOf({ x: gToX(30) - 1.6, y: BAR_Y - 2, w: 3.2, d: BAR_D + 4, r: 0.5 },
    6, 10, P, 1.2, 0.3), { tone: "mid" }));
  out.push(D([at([gToX(30), BAR_Y + BAR_D / 2, 16])], { size: 0.5, tone: "mid" }));
  out.push(labelPlate(P, { x: BAR_X0, y: bed.y + bed.d + 3, w: 54, d: 12, text: "GRAMS" }));
  return out.join("");
}
export function weightMark(g) {
  const x = gToX(g);
  const plan = { x: x - 2.4, y: BAR_Y, w: 4.8, d: BAR_D, r: 0.6 };
  return [S(k.slabOf(plan, 6, 13, P, 1.5, 0.3), { tone: "lit" }),
          D([at([x, BAR_Y + BAR_D / 2, 19])], { size: 0.55, tone: "lit" })].join("");
}

/* ---- the syringe, lying in its cradle ---- */
function syringe() {
  const out = [];
  // two cradle saddles
  for (const dx of [14, SYR_LEN - 28]) {
    out.push(S(k.slabOf({ x: SYR[0] + dx, y: SYR[1] - SYR_R - 3, w: 10, d: SYR_R * 2 + 6, r: 2 },
      0, SYR_R - 4, P, 3, 0.6), { tone: "lo" }));
  }
  // the barrel, a cylinder lying along x: drawn as a slab with rounded ends
  const barrel = { x: SYR[0] + 6, y: SYR[1] - SYR_R, w: SYR_LEN - 16, d: SYR_R * 2, r: SYR_R };
  out.push(S(k.slabOf(barrel, SYR_R - 4, SYR_R * 1.5, P, 10, 1.2), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(barrel, 3), SYR_R - 4 + SYR_R * 1.5, P, 10), { tone: "faint" }));
  // graduations across the barrel, ending on its own outline
  for (let i = 0; i <= 8; i++) {
    const gx = SYR[0] + 30 + 88 * i / 8;
    out.push(L(k.lineOnTop([gx, SYR[1] - SYR_R], [gx, SYR[1] + SYR_R],
      SYR_R - 4 + SYR_R * 1.5, P), { tone: i % 3 ? "faint" : "lo" }));
  }
  // the flange and the needle hub
  out.push(S(k.slabOf({ x: SYR[0] - 2, y: SYR[1] - SYR_R - 7, w: 8, d: SYR_R * 2 + 14, r: 2 },
    SYR_R - 4, SYR_R * 1.5 + 3, P, 3, 0.6), { tone: "mid" }));
  out.push(S(k.slabOf({ x: SYR[0] + SYR_LEN - 10, y: SYR[1] - 6, w: 16, d: 12, r: 3 },
    SYR_R - 2, SYR_R, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.slabOf({ x: SYR[0] + SYR_LEN + 5, y: SYR[1] - 1.6, w: 26, d: 3.2, r: 0.8 },
    SYR_R + 2, 3, P, 1, 0.3), { tone: "mid", crease: "none" }));
  out.push(D([at([SYR[0] + SYR_LEN + 31, SYR[1], SYR_R + 5])], { size: 0.55, tone: "mid" }));
  out.push(labelPlate(P, { x: SYR[0] + 20, y: SYR[1] + SYR_R + 5, w: 70, d: 12, text: "23 GAUGE" }));
  return out.join("");
}

/* The solution in the barrel, and the plunger behind it. Rebuilt live. */
export function barrelFill(ml, lit) {
  const x1 = mlToX(ml);
  const plan = { x: SYR[0] + 10, y: SYR[1] - SYR_R + 4, w: Math.max(2, x1 - SYR[0] - 10),
                 d: SYR_R * 2 - 8, r: SYR_R - 4 };
  const z = SYR_R - 4 + SYR_R * 1.5;
  const out = [S(k.slabOf(plan, z, 2.4, P, 8, 0.4), { tone: lit ? "lit" : "hi" })];
  out.push(L(k.planOutline(plan, z + 2.4, P, 8), { tone: "faint" }));
  // the plunger seal at the back of the column
  out.push(S(k.slabOf({ x: x1, y: SYR[1] - SYR_R + 2, w: 5, d: SYR_R * 2 - 4, r: 2 },
    SYR_R - 4, SYR_R * 1.5 + 2, P, 3, 0.4), { tone: "mid" }));
  out.push(D([at([x1 + 2.5, SYR[1], z + 2])], { size: 0.5, tone: "mid" }));
  return out.join("");
}

/* ---- the liver block ---- */
function liver() {
  const out = [];
  const plan = { x: LIVER[0] - CELL_R - 6, y: LIVER[1] - CELL_R - 6,
                 w: (LIV_COLS - 1) * CELL_P + CELL_R * 2 + 12,
                 d: (LIV_ROWS - 1) * CELL_P + CELL_R * 2 + 12, r: 4 };
  out.push(S(k.slabOf(plan, 0, 7, P, 4, 0.8), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3.5), 7, P, 4), { tone: "faint" }));
  for (let r = LIV_ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < LIV_COLS; c++) {
      const [x, y] = cellAt(r * LIV_COLS + c);
      out.push(L(k.ring(x, y, CELL_R, 7, P, 16), { tone: "faint" }));
    }
  }
  out.push(labelPlate(P, { x: LIVER[0] - 6, y: plan.y + plan.d + 3, w: 72, d: 12, text: "HEPATOCYTES" }));
  return out.join("");
}
export function hepatocyte(i, state) {
  const [x, y] = cellAt(i);
  const tone = state === "hit" ? "lit" : state === "dead" ? "lo" : "hi";
  const h = state === "dead" ? 1 : 3.2;
  return [S(k.cylinder(x, y, CELL_R - 1, 7, h, P, 16), { tone }),
          D([at([x, y, 7 + h])], { size: 0.42, tone: state === "hit" ? "lit" : "lo" })].join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + 8, w: 140 }));
  body.push(syringe());
  body.push(`<g data-part="fill"></g>`);
  body.push(pan());
  body.push(`<g data-part="load"></g>`);
  body.push(weightBar());
  body.push(`<g data-part="mark"></g>`);
  body.push(post(P, WATCH, { to: WATCH_Z, r: 3.4 }));
  body.push(dialFace(P, WATCH, WATCH_Z, { r: WATCH_R, h: 9, count: 40, every: 5, label: "SECONDS" }));
  body.push(`<g data-part="hand"></g>`);
  body.push(knob(P, [WATCH[0] + WATCH_R + 8, WATCH[1] + 7], WATCH_Z - 10, { r: 5.5 }));
  body.push(liver());
  body.push(`<g data-part="cells"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A bench with a round weighing pan on a knurled post at the back left and a ruled grams bar " +
      "in front of it carrying a marker and a stop. Along the middle lies a large graduated syringe in " +
      "two cradle saddles, with a flange at one end and a long fine needle at the other, and a column of " +
      "liquid inside it behind a plunger seal. A stopwatch dial stands on a post, and a block of round " +
      "cells fills the front of the bench.",
    body
  });
}

export function liveSource() {
  return [
    `const PAN=${JSON.stringify(PAN)}, PAN_R=${PAN_R}, PAN_Z=${PAN_Z}, BAR_X0=${BAR_X0},`,
    `  BAR_Y=${BAR_Y}, BAR_W=${BAR_W}, BAR_D=${BAR_D}, G_MAX=${G_MAX}, SYR=${JSON.stringify(SYR)},`,
    `  SYR_R=${SYR_R}, SYR_LEN=${SYR_LEN}, ML_MAX=${ML_MAX}, WATCH=${JSON.stringify(WATCH)},`,
    `  WATCH_R=${WATCH_R}, WATCH_Z=${WATCH_Z}, LIVER=${JSON.stringify(LIVER)}, LIV_COLS=${LIV_COLS},`,
    `  LIV_ROWS=${LIV_ROWS}, CELL_P=${CELL_P}, CELL_R=${CELL_R};`,
    `const P = ${JSON.stringify(P)};`,
    `const gToX = ${gToX.toString()};`,
    `const mlToX = ${mlToX.toString()};`,
    `const cellAt = ${cellAt.toString()};`,
    `const load = ${load.toString().replace(/\bk\./g, "")};`,
    `const weightMark = ${weightMark.toString().replace(/\bk\./g, "")};`,
    `const barrelFill = ${barrelFill.toString().replace(/\bk\./g, "")};`,
    `const hepatocyte = ${hepatocyte.toString().replace(/\bk\./g, "")};`
  ].join("\n");
}
