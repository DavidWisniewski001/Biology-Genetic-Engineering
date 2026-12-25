/* Fig — The deletion screening bench.  Ch. 14, Subheadings 3.9-3.11 and Fig. 3, pp. 238-244.

   The object: a long DNA rail with two cutter posts standing over it, one per guide.
   The piece of rail between them drops out, and the screening PCR shortens by exactly
   that much. A two-lane gel beside the rail carries the wild-type band and the deleted
   band, and the two bands close up as the cutters come together. A selection dial on a
   post sets the puromycin, and a rack of picked colonies stands at the front. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 430;

export const RAIL_X0 = -196, RAIL_Y = -52, RAIL_W = 232, RAIL_D = 20, RAIL_Z = 10;
export const BP_MAX = 900;                                  // the rail spans 900 bp
export const bpToX = (bp) => RAIL_X0 + (bp / BP_MAX) * RAIL_W;
export const CUT_Z = 54;                                    // top of a cutter post

export const GEL = [74, -58], GEL_W = 76, GEL_D = 44, GEL_Z = 8, GEL_H = 50;
export const LANES = 3, LANE_W = GEL_W / LANES;
export const laneX = (i) => GEL[0] + (i + 0.5) * LANE_W;
export const BAND_TOP = GEL_Z + GEL_H - 6, BAND_RUN = 38;   // how far a band can travel down
export const bandZ = (bp) => BAND_TOP - BAND_RUN * (1 - Math.log10(Math.max(60, bp) / 60) / Math.log10(BP_MAX / 60));

export const DIAL_AT = [112, 48], DIAL_R = 17, DIAL_Z = 34;
export const RACK = [-172, 46], RACK_COLS = 6, RACK_ROWS = 2, WELL_P = 17, WELL_R = 6;
export const wellAt = (c, r) => [RACK[0] + c * WELL_P, RACK[1] + r * WELL_P];

const PLATE = { x: RAIL_X0 - 24, y: RAIL_Y - 34, w: 384, d: 182, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [RAIL_X0, RAIL_Y, CUT_Z + 14], [RAIL_X0 + RAIL_W, RAIL_Y, CUT_Z + 14],
   [GEL[0] + GEL_W, GEL[1], GEL_Z + GEL_H + 10], [GEL[0], GEL[1] + GEL_D, GEL_Z],
   [DIAL_AT[0] + DIAL_R + 10, DIAL_AT[1], DIAL_Z + 12],
   [RACK[0] - WELL_R - 6, RACK[1] + (RACK_ROWS - 1) * WELL_P + WELL_R + 6, 14]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the DNA rail, ruled in base pairs ---- */
function rail() {
  const out = [];
  const bed = { x: RAIL_X0 - 8, y: RAIL_Y - 7, w: RAIL_W + 16, d: RAIL_D + 14, r: 3 };
  out.push(S(k.slabOf(bed, 0, 5, P, 3, 0.6), { tone: "lo" }));
  const t = k.topTicks(RAIL_X0, RAIL_X0 + RAIL_W, RAIL_W / 18, 3, bed.y + bed.d - 4, 5, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([RAIL_X0, bed.y + bed.d - 1.6, 5]), at([RAIL_X0 + RAIL_W, bed.y + bed.d - 1.6, 5])],
    { size: 0.45, tone: "lo" }));
  // side rails, so a segment of the strand reads as seated in a channel
  for (const y of [RAIL_Y - 5, RAIL_Y + RAIL_D + 1]) {
    out.push(S(k.slabOf({ x: RAIL_X0 - 7, y, w: RAIL_W + 14, d: 4, r: 0.8 }, 5, 5, P, 1.5, 0.3),
      { tone: "lo", crease: "none" }));
  }
  return out.join("");
}

/* One run of strand between two base positions. Rebuilt live. */
export function strand(fromBp, toBp, tone) {
  const x0 = bpToX(fromBp), x1 = bpToX(toBp);
  if (x1 - x0 < 1) return "";
  const body = { x: x0, y: RAIL_Y, w: x1 - x0, d: RAIL_D, r: 1.2 };
  const out = [S(k.slabOf(body, 5, RAIL_Z, P, 2, 0.5), { tone })];
  for (let r = 1; r <= 3; r++) {
    const ry = RAIL_Y + RAIL_D * r / 4;
    out.push(L(k.lineOnTop([x0, ry], [x1, ry], 5 + RAIL_Z, P), { tone: "faint" }));
  }
  return out.join("");
}

/* A cutter post standing over the rail, with a blade reaching down to it. */
export function cutter(bp, lit) {
  const x = bpToX(bp), y = RAIL_Y + RAIL_D / 2, py = y - 20;
  // the column, built from kit primitives so the live page can rebuild it
  const out = [S(k.cylinder(x, py, 4.8, 0, 4, P, 22), { tone: "mid" })];
  out.push(S(k.cylinder(x, py, 3, 4, CUT_Z - 6, P, 22), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(x, py, 3, CUT_Z * 0.4, P, 14), { tone: "faint" }));
  out.push(L(k.sideArc(x, py, 3, CUT_Z * 0.7, P, 14), { tone: "faint" }));
  out.push(S(k.cylinder(x, py, 3.7, CUT_Z - 2, 2, P, 22), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x - 5, y: y - 22, w: 10, d: 22, r: 1.2 }, CUT_Z - 10, 7, P, 2, 0.4),
    { tone: lit ? "lit" : "mid" }));
  // the blade, reaching from the arm down to the strand
  out.push(S(k.slabOf({ x: x - 1.1, y: y - 3, w: 2.2, d: 6, r: 0.3 }, 5 + RAIL_Z, CUT_Z - 10 - 5 - RAIL_Z,
    P, 1, 0.2), { tone: lit ? "lit" : "hi", crease: "none" }));
  out.push(D([at([x, y, 5 + RAIL_Z])], { size: 0.55, tone: lit ? "lit" : "hi" }));
  return out.join("");
}

/* A primer: a small wedge seated on the rail, pointing inwards. */
export function primer(bp, dir) {
  const x = bpToX(bp), y = RAIL_Y + RAIL_D + 3;
  const out = [S(k.slabOf({ x: x - 6, y, w: 12, d: 5, r: 0.8 }, 5, 5, P, 1.2, 0.3), { tone: "mid" })];
  out.push(L(k.lineOnTop([x - 5 * dir, y + 1.2], [x + 5 * dir, y + 2.5], 10, P), { tone: "hi" }));
  out.push(D([at([x + 5 * dir, y + 2.5, 10])], { size: 0.45, tone: "hi" }));
  return out.join("");
}

/* ---- the gel, on two posts, with a size scale up its side ---- */
function gel() {
  const out = [];
  const tank = { x: GEL[0] - 7, y: GEL[1] - 6, w: GEL_W + 14, d: GEL_D + 12, r: 3 };
  out.push(S(k.slabOf(tank, 0, GEL_Z, P, 3, 0.6), { tone: "lo" }));
  const slab = { x: GEL[0] - 2, y: GEL[1] - 2, w: GEL_W + 4, d: GEL_D + 4, r: 2 };
  out.push(S(k.slabOf(slab, GEL_Z, GEL_H, P, 3, 0.8), { tone: "lo" }));
  out.push(L(k.sideSeam(slab, GEL_Z + GEL_H - 6, P, 3), { tone: "faint" }));

  // lane ribs standing proud of the gel face, so no line end floats
  for (let i = 0; i <= LANES; i++) {
    const x = GEL[0] + i * LANE_W;
    out.push(S(k.slabOf({ x: x - 0.9, y: GEL[1] + GEL_D / 2 - 5, w: 1.8, d: 1.6, r: 0.3 },
      GEL_Z, GEL_H, P, 2), { tone: "lo", crease: "none" }));
    out.push(D([at([x, GEL[1] + GEL_D / 2 - 4.2, GEL_Z + GEL_H])], { size: 0.38, tone: "lo" }));
  }
  // the wells along the top
  for (let i = 0; i < LANES; i++) {
    out.push(S(k.slabOf({ x: laneX(i) - 5, y: GEL[1] + 4, w: 10, d: GEL_D - 8, r: 1 },
      GEL_Z + GEL_H, 1.6, P, 1.5, 0.3), { tone: "mid", crease: "none" }));
  }
  // a size scale on a post at the left of the tank
  const sx = GEL[0] - 14, sy = GEL[1] + GEL_D / 2;
  out.push(post(P, [sx, sy], { to: GEL_Z + GEL_H + 4, r: 2.6 }));
  for (const bp of [100, 200, 400, 600, 900]) {
    out.push(L(k.sideArc(sx, sy, 2.6, bandZ(bp), P, 16), { tone: bp === 600 ? "mid" : "lo" }));
  }
  out.push(labelPlate(P, { x: GEL[0] + 8, y: GEL[1] + GEL_D + 8, w: 56, d: 12, text: "SCREEN" }));
  return out.join("");
}

/* A band in a lane. Rebuilt live. */
export function band(lane, bp, lit) {
  if (!bp || bp <= 0) return "";
  const x = laneX(lane), z = bandZ(bp);
  const plan = { x: x - LANE_W / 2 + 3, y: GEL[1] + 3, w: LANE_W - 6, d: GEL_D - 6, r: 0.8 };
  return [
    S(k.slabOf(plan, z, 2.6, P, 1.5, 0.3), { tone: lit ? "lit" : "hi" }),
    L(k.planOutline(plan, z + 2.6, P, 3), { tone: "faint" })
  ].join("");
}

/* ---- the colony rack at the front ---- */
function rack() {
  const out = [];
  const plan = { x: RACK[0] - WELL_R - 5, y: RACK[1] - WELL_R - 5,
                 w: (RACK_COLS - 1) * WELL_P + WELL_R * 2 + 10,
                 d: (RACK_ROWS - 1) * WELL_P + WELL_R * 2 + 10, r: 3 };
  out.push(S(k.slabOf(plan, 0, 7, P, 3, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 3), 7, P, 3), { tone: "faint" }));
  for (let r = RACK_ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < RACK_COLS; c++) {
      const [x, y] = wellAt(c, r);
      out.push(S(k.cylinder(x, y, WELL_R, 7, 0.6, P, 20), { tone: "lo", crease: "none" }));
      out.push(L(k.ring(x, y, WELL_R, 7, P, 20), { tone: "faint" }));
    }
  }
  return out.join("");
}

/* A colony sitting in a well. Rebuilt live. */
export function colony(c, r, lit) {
  const [x, y] = wellAt(c, r);
  return [
    S(k.cylinder(x, y, WELL_R - 2, 7.4, 2.4, P, 18), { tone: lit ? "lit" : "hi" }),
    D([at([x, y, 9.8])], { size: 0.45, tone: lit ? "lit" : "lo" })
  ].join("");
}

export function puroNeedle(frac) {
  return needlePath(P, DIAL_AT, DIAL_Z + 9, DIAL_R - 3, frac * 0.75 + 0.125);
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: -74, y: PLATE.y + PLATE.d - 14, w: 168 }));
  body.push(labelPlate(P, { x: -66, y: 30, w: 58, d: 13, text: "COLONIES" }));
  body.push(labelPlate(P, { x: 6, y: 30, w: 58, d: 13, text: "1 ug/mL" }));
  body.push(rail());
  body.push(`<g data-part="strand"></g>`);
  body.push(`<g data-part="primers"></g>`);
  body.push(`<g data-part="cutters"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "PURO" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1] + 7], DIAL_Z - 10, { r: 5.5 }));
  body.push(gel());
  body.push(`<g data-part="bands"></g>`);
  body.push(rack());
  body.push(`<g data-part="colonies"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A long channel across a bench holding a strand marked off in base pairs, with two posts " +
      "standing over it, each carrying an arm and a blade that reaches down to the strand, and a small " +
      "wedge-shaped primer seated outside each cut. Behind them stands a gel slab on a tank with three " +
      "ribbed lanes, wells along its top edge and a size scale on a post beside it. A dial on a post sets " +
      "the selection drug, and a two-row rack of round wells stands at the front.",
    body
  });
}

export function liveSource() {
  return [
    `const RAIL_X0=${RAIL_X0}, RAIL_Y=${RAIL_Y}, RAIL_W=${RAIL_W}, RAIL_D=${RAIL_D}, RAIL_Z=${RAIL_Z},`,
    `  BP_MAX=${BP_MAX}, CUT_Z=${CUT_Z}, GEL=${JSON.stringify(GEL)}, GEL_W=${GEL_W}, GEL_D=${GEL_D},`,
    `  GEL_Z=${GEL_Z}, GEL_H=${GEL_H}, LANES=${LANES}, LANE_W=${LANE_W}, BAND_TOP=${BAND_TOP},`,
    `  BAND_RUN=${BAND_RUN}, DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z},`,
    `  RACK=${JSON.stringify(RACK)}, RACK_COLS=${RACK_COLS}, RACK_ROWS=${RACK_ROWS},`,
    `  WELL_P=${WELL_P}, WELL_R=${WELL_R};`,
    `const P = ${JSON.stringify(P)};`,
    `const bpToX = ${bpToX.toString()};`,
    `const laneX = ${laneX.toString()};`,
    `const bandZ = ${bandZ.toString()};`,
    `const wellAt = ${wellAt.toString()};`,
    `const strand = ${strand.toString().replace(/\bk\./g, "")};`,
    `const cutter = ${cutter.toString().replace(/\bk\./g, "")};`,
    `const primer = ${primer.toString().replace(/\bk\./g, "")};`,
    `const band = ${band.toString().replace(/\bk\./g, "")};`,
    `const colony = ${colony.toString().replace(/\bk\./g, "")};`,
  ].join("\n");
}
