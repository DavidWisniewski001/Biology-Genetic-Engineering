/* Fig — The zygote bench.  Ch. 15, Subheadings 3.1-3.3 and Notes 7-11, pp. 249-253.

   The object: one mixing manifold feeding two routes. Three graduated vessels pour
   into a mixing tube; from the tube a needle reaches a zygote on the left, and a pair
   of electrode blades reaches a second zygote on the right. A concentration ladder
   stands behind the tube, and a pulse gauge on a post reads what the embryo feels:
   not the voltage on the dial, but the field across the gap. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, columnBody, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 440;

export const VESSELS = 3, VES_R = 13, VES_H = 34, VES_PITCH = 34;
export const V_X = -150, V_Y = -52;
export const vesselAt = (i) => [V_X, V_Y + i * VES_PITCH];
export const FILL_H = 27;

export const TUBE = [-76, 6], TUBE_R = 17, TUBE_H = 52, TUBE_FILL = 44;

export const LADDER_X = -30, LADDER_Y = -56, LADDER_Z = 78;   // concentration ladder
export const UM_MAX = 60;
export const umToZ = (uM) => 8 + Math.min(1, uM / UM_MAX) * (LADDER_Z - 16);

export const NEEDLE_AT = [26, 44], DROP_A = [74, 52], DROP_R = 22;
export const CHAMBER = [66, -46], GAP_UM_SPAN = 26;           // the electrode gap, drawn
export const DROP_B = [66, -46];

export const DIAL_AT = [150, 8], DIAL_R = 17, DIAL_Z = 36;

const PLATE = { x: V_X - 30, y: V_Y - 32, w: 352, d: 176, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [V_X, V_Y, VES_H + 16], [TUBE[0], TUBE[1], TUBE_H + 14],
   [LADDER_X, LADDER_Y, LADDER_Z + 10],
   [DROP_A[0] + DROP_R, DROP_A[1] + DROP_R, 30],
   [CHAMBER[0], CHAMBER[1], 40], [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1], DIAL_Z + 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 47 });

const at = (p) => k.iso(p, P);

/* ---- the three source vessels ---- */
function vessels() {
  const out = [];
  const base = { x: V_X - VES_R - 11, y: V_Y - VES_R - 9, w: (VES_R + 13) * 2,
                 d: (VESSELS - 1) * VES_PITCH + VES_R * 2 + 18, r: 5 };
  out.push(S(k.slabOf(base, 0, 5, P, 3, 0.6), { tone: "lo" }));
  for (let i = VESSELS - 1; i >= 0; i--) {
    const [cx, cy] = vesselAt(i);
    out.push(S(k.cylinder(cx, cy, VES_R, 5, VES_H, P, 36), { tone: "lo" }));
    out.push(L(k.ring(cx, cy, VES_R, 5 + VES_H, P, 36), { tone: "faint" }));
    for (let g = 1; g <= 4; g++) out.push(L(k.sideArc(cx, cy, VES_R, 5 + VES_H * g / 5, P, 22),
      { tone: g % 2 ? "faint" : "lo" }));
    out.push(S(k.cylinder(cx + VES_R - 3, cy, 2, 5, 8, P, 12), { tone: "mid" }));
    out.push(D([at([cx + VES_R - 3, cy, 13])], { size: 0.45, tone: "mid" }));
  }
  out.push(labelPlate(P, { x: V_X - 22, y: base.y + base.d + 3, w: 46, d: 12, text: "MIX" }));
  return out.join("");
}
export function vesselFill(i, frac, lit) {
  const [cx, cy] = vesselAt(i), h = Math.max(0.6, frac * FILL_H);
  return [S(k.cylinder(cx, cy, VES_R - 2.6, 6, h, P, 32), { tone: lit ? "lit" : "hi" }),
          L(k.ring(cx, cy, VES_R - 2.6, 6 + h, P, 32), { tone: "faint" })].join("");
}

/* ---- the mixing tube ---- */
function tube() {
  const out = [];
  out.push(S(k.cylinder(TUBE[0], TUBE[1], TUBE_R + 4, 0, 5, P, 40), { tone: "lo" }));
  out.push(S(k.cylinder(TUBE[0], TUBE[1], TUBE_R, 5, TUBE_H, P, 44), { tone: "lo" }));
  out.push(L(k.ring(TUBE[0], TUBE[1], TUBE_R, 5 + TUBE_H, P, 44), { tone: "mid" }));
  for (let g = 1; g <= 7; g++) {
    out.push(L(k.sideArc(TUBE[0], TUBE[1], TUBE_R, 5 + TUBE_H * g / 8, P, 28),
      { tone: g % 2 ? "faint" : "lo" }));
  }
  // the two outlets, one per route
  out.push(S(k.cylinder(TUBE[0] + TUBE_R - 2, TUBE[1] + 8, 2, 5, 7, P, 12), { tone: "mid" }));
  out.push(S(k.cylinder(TUBE[0] + TUBE_R - 2, TUBE[1] - 8, 2, 5, 7, P, 12), { tone: "mid" }));
  out.push(D([at([TUBE[0] + TUBE_R - 2, TUBE[1] + 8, 12]), at([TUBE[0] + TUBE_R - 2, TUBE[1] - 8, 12])],
    { size: 0.45, tone: "mid" }));
  return out.join("");
}
export function tubeFill(frac, lit) {
  const h = Math.max(0.6, frac * TUBE_FILL);
  return [S(k.cylinder(TUBE[0], TUBE[1], TUBE_R - 3, 6, h, P, 40), { tone: lit ? "lit" : "hi" }),
          L(k.ring(TUBE[0], TUBE[1], TUBE_R - 3, 6 + h, P, 40), { tone: "faint" })].join("");
}

/* ---- the concentration ladder: a column gauge with a float ---- */
function ladder() {
  const out = [columnBody(P, { x: LADDER_X, y: LADDER_Y, w: 12, d: 10, from: 0, to: LADDER_Z })];
  for (let i = 0; i <= 6; i++) {
    const z = 8 + i * (LADDER_Z - 16) / 6;
    out.push(L(k.sideSeam({ x: LADDER_X, y: LADDER_Y, w: 12, d: 10, r: 1.4 }, z, P, 3),
      { tone: i % 2 ? "faint" : "lo" }));
  }
  out.push(labelPlate(P, { x: LADDER_X - 14, y: LADDER_Y + 14, w: 40, d: 12, text: "uM" }));
  return out.join("");
}
export function ladderFloat(uM, lit) {
  const z = umToZ(uM);
  const plan = { x: LADDER_X - 2.5, y: LADDER_Y - 2, w: 17, d: 14, r: 1.2 };
  return [S(k.slabOf(plan, z, 4, P, 2, 0.4), { tone: lit ? "lit" : "hi" }),
          D([at([LADDER_X + 6, LADDER_Y + 13, z + 4])], { size: 0.5, tone: "hi" })].join("");
}

/* ---- route one: the injection needle over a drop ---- */
function injection() {
  const out = [];
  out.push(S(k.cylinder(DROP_A[0], DROP_A[1], DROP_R, 0, 4, P, 44), { tone: "lo" }));
  out.push(L(k.ring(DROP_A[0], DROP_A[1], DROP_R, 4, P, 44), { tone: "mid" }));
  out.push(L(k.ring(DROP_A[0], DROP_A[1], DROP_R - 4, 4, P, 44), { tone: "faint" }));
  // the holder arm and the needle, reaching down into the drop
  out.push(post(P, [NEEDLE_AT[0], NEEDLE_AT[1]], { to: 42, r: 3 }));
  out.push(S(k.slabOf({ x: NEEDLE_AT[0] - 3, y: NEEDLE_AT[1] - 3, w: DROP_A[0] - NEEDLE_AT[0] - 8, d: 6, r: 1 },
    38, 5, P, 1.5, 0.4), { tone: "mid" }));
  const tipX = DROP_A[0] - 11;
  out.push(S(k.cylinder(tipX, NEEDLE_AT[1], 1.4, 7, 31, P, 12), { tone: "hi" }));
  out.push(D([at([tipX, NEEDLE_AT[1], 7])], { size: 0.55, tone: "hi" }));
  out.push(labelPlate(P, { x: DROP_A[0] - 24, y: DROP_A[1] + DROP_R + 3, w: 48, d: 12, text: "PN" }));
  return out.join("");
}

/* ---- route two: the fusion chamber, two blades across a gap ---- */
function chamber() {
  const out = [];
  const base = { x: CHAMBER[0] - 34, y: CHAMBER[1] - 20, w: 68, d: 40, r: 3 };
  out.push(S(k.slabOf(base, 0, 5, P, 3, 0.6), { tone: "lo" }));
  for (const dx of [-GAP_UM_SPAN / 2, GAP_UM_SPAN / 2]) {
    out.push(S(k.slabOf({ x: CHAMBER[0] + dx - 2, y: CHAMBER[1] - 15, w: 4, d: 30, r: 0.8 },
      5, 16, P, 2, 0.4), { tone: "mid" }));
    out.push(L(k.sideSeam({ x: CHAMBER[0] + dx - 2, y: CHAMBER[1] - 15, w: 4, d: 30, r: 0.8 }, 13, P, 3),
      { tone: "faint" }));
    out.push(D([at([CHAMBER[0] + dx, CHAMBER[1] - 15, 21]), at([CHAMBER[0] + dx, CHAMBER[1] + 15, 21])],
      { size: 0.42, tone: "lo" }));
  }
  // the gap measure, a seam on each blade's inner face
  out.push(L(k.lineOnTop([CHAMBER[0] - GAP_UM_SPAN / 2 + 2.5, CHAMBER[1] + 12],
    [CHAMBER[0] + GAP_UM_SPAN / 2 - 2.5, CHAMBER[1] + 12], 21, P), { tone: "mid" }));
  out.push(labelPlate(P, { x: CHAMBER[0] - 24, y: CHAMBER[1] + 22, w: 48, d: 12, text: "500 um" }));
  return out.join("");
}

/* A zygote in a drop or in the gap. Rebuilt live. */
export function zygote(where, lit) {
  const c = where === "pn" ? DROP_A : CHAMBER;
  const z = where === "pn" ? 4 : 5;
  return [S(k.cylinder(c[0], c[1], 6.5, z, 4.2, P, 24), { tone: lit ? "lit" : "hi" }),
          L(k.ring(c[0], c[1], 4.2, z + 4.2, P, 20), { tone: "faint" }),
          D([at([c[0], c[1], z + 4.2])], { size: 0.5, tone: lit ? "lit" : "lo" })].join("");
}

/* The pulse train, as blocks standing on the chamber base. Rebuilt live. */
export function pulses(count, tall, lit) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const x = CHAMBER[0] - 16 + i * 13;
    out.push(S(k.slabOf({ x, y: CHAMBER[1] + 17, w: 6, d: 5, r: 0.6 }, 5, Math.max(2, tall * 22), P, 1.5, 0.3),
      { tone: lit ? "lit" : "hi" }));
    out.push(D([at([x + 3, CHAMBER[1] + 19.5, 5 + Math.max(2, tall * 22)])], { size: 0.4, tone: "lo" }));
  }
  return out.join("");
}

export function fieldNeedle(frac) {
  return needlePath(P, DIAL_AT, DIAL_Z + 9, DIAL_R - 3, frac * 0.75 + 0.125);
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + PLATE.d - 14, w: 150 }));
  body.push(chamber());
  body.push(`<g data-part="pulses"></g>`);
  body.push(ladder());
  body.push(`<g data-part="float"></g>`);
  body.push(vessels());
  body.push(`<g data-part="fills"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "V/cm" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] - DIAL_R - 8, DIAL_AT[1] + 8], DIAL_Z - 10, { r: 5.5 }));
  body.push(tube());
  body.push(`<g data-part="tube"></g>`);
  body.push(injection());
  body.push(`<g data-part="zygotes"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A bench with three graduated vessels on a base at the left, feeding through spouts into a " +
      "larger graduated mixing tube. Behind the tube stands a slotted column gauge with a float. At the " +
      "right rear, two upright blades face each other across a narrow gap on a base, with small blocks " +
      "standing beside them for the pulses. At the right front, a shallow round drop under an arm carrying " +
      "a fine needle, and a dial on a post reading the field.",
    body
  });
}

export function liveSource() {
  return [
    `const VESSELS=${VESSELS}, VES_R=${VES_R}, VES_H=${VES_H}, VES_PITCH=${VES_PITCH}, V_X=${V_X},`,
    `  V_Y=${V_Y}, FILL_H=${FILL_H}, TUBE=${JSON.stringify(TUBE)}, TUBE_R=${TUBE_R}, TUBE_H=${TUBE_H},`,
    `  TUBE_FILL=${TUBE_FILL}, LADDER_X=${LADDER_X}, LADDER_Y=${LADDER_Y}, LADDER_Z=${LADDER_Z},`,
    `  UM_MAX=${UM_MAX}, DROP_A=${JSON.stringify(DROP_A)}, DROP_R=${DROP_R},`,
    `  CHAMBER=${JSON.stringify(CHAMBER)}, DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z};`,
    `const P = ${JSON.stringify(P)};`,
    `const vesselAt = ${vesselAt.toString()};`,
    `const umToZ = ${umToZ.toString()};`,
    `const vesselFill = ${vesselFill.toString().replace(/\bk\./g, "")};`,
    `const tubeFill = ${tubeFill.toString().replace(/\bk\./g, "")};`,
    `const ladderFloat = ${ladderFloat.toString().replace(/\bk\./g, "")};`,
    `const zygote = ${zygote.toString().replace(/\bk\./g, "")};`,
    `const pulses = ${pulses.toString().replace(/\bk\./g, "")};`,
  ].join("\n");
}
