/* Fig — The USER assembly bench.  Ch. 13, Subheadings 3.3-3.4 and Table 1, pp. 216-222.

   The object: five cradles in a row, one per DNA brick of the donor plasmid, each
   brick as long as its fragment. A beam above the row carries one hanger per brick,
   and the hanger drops by the brick's mass: equal moles, so the longest brick hangs
   lowest. On the right, three vessels split 3.75 µg of DNA into a well of cells. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 430;

export const BRICKS = 5;
export const BP_SPAN = 146, BP_MAX = 3400;
export const bpToLen = (bp) => Math.max(9, (bp / BP_MAX) * BP_SPAN);
export const C_X0 = -170, C_Y0 = -56, PITCH = 27, CR_D = 19;
export const cradleY = (i) => C_Y0 + i * PITCH;

export const BEAM_X = C_X0 - 16, BEAM_Z = 64;
export const MAN_X = 112, MAN_Y = -46, VES_R = 15, VES_H = 36, VES_PITCH = 38, VESSELS = 3;
export const FILL_H = 29;
export const vesselAt = (i) => [MAN_X, MAN_Y + i * VES_PITCH];
export const WELL = [MAN_X + 2, MAN_Y + VESSELS * VES_PITCH + 10], WELL_R = 26;
export const DIAL_AT = [14, 60], DIAL_R = 16, DIAL_Z = 32;

const PLATE = { x: C_X0 - 34, y: C_Y0 - 32, w: 352, d: 200, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [BEAM_X, C_Y0 - 8, BEAM_Z + 12], [BEAM_X, C_Y0 + (BRICKS - 1) * PITCH + 8, BEAM_Z + 12],
   [MAN_X + VES_R + 20, MAN_Y, VES_H + 22], [WELL[0], WELL[1] + WELL_R, 16],
   [14 - 16, 60 + 16, 48],
   [C_X0 + BP_SPAN + 20, C_Y0 + (BRICKS - 1) * PITCH + CR_D, 26]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 47 });

const at = (p) => k.iso(p, P);

/* ---- the row of cradles ---- */
function cradles() {
  const out = [];
  const bed = { x: C_X0 - 11, y: C_Y0 - 10, w: BP_SPAN + 34, d: (BRICKS - 1) * PITCH + CR_D + 20, r: 3 };
  out.push(S(k.slabOf(bed, 0, 4, P, 3, 0.6), { tone: "lo" }));
  const t = k.topTicks(C_X0, C_X0 + BP_SPAN, BP_SPAN / 10, 2, bed.y + bed.d - 4, 4, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([C_X0, bed.y + bed.d - 1.6, 4]), at([C_X0 + BP_SPAN, bed.y + bed.d - 1.6, 4])],
    { size: 0.45, tone: "lo" }));

  for (let i = BRICKS - 1; i >= 0; i--) {           // back to front
    const y = cradleY(i);
    out.push(S(k.slabOf({ x: C_X0 - 6, y, w: BP_SPAN + 14, d: CR_D, r: 1.5 }, 4, 3, P, 2, 0.4),
      { tone: "lo", crease: "none" }));
    for (const sx of [C_X0 - 6, C_X0 + BP_SPAN + 5]) {
      out.push(S(k.slabOf({ x: sx, y: y + 1.5, w: 3, d: CR_D - 3, r: 0.5 }, 7, 6, P, 1.2, 0.3),
        { tone: "mid", crease: "none" }));
      out.push(D([at([sx + 1.5, y + CR_D / 2, 13])], { size: 0.4, tone: "lo" }));
    }
  }
  return out.join("");
}

/* One brick, as long as its base-pair count. Rebuilt live. */
export function brick(i, bp, lit) {
  const y = cradleY(i), len = bpToLen(bp);
  const body = { x: C_X0, y: y + 3, w: Math.max(14, len), d: CR_D - 6, r: 1.2 };
  const out = [S(k.slabOf(body, 7, 9, P, 2, 0.5), { tone: lit ? "lit" : "hi" })];
  for (const ex of [C_X0 - 4, C_X0 + len]) {        // the USER linker overhangs
    out.push(S(k.slabOf({ x: ex, y: y + 7, w: 4, d: CR_D - 14, r: 0.4 }, 12, 2, P, 0.8, 0.2),
      { tone: "mid", crease: "none" }));
  }
  for (let r = 1; r <= 3; r++) {                    // rule lines standing for sequence
    const ry = y + 3 + (CR_D - 6) * r / 4;
    out.push(L(k.lineOnTop([body.x, ry], [body.x + body.w, ry], 16, P), { tone: "faint" }));
  }
  return out.join("");
}

/* ---- the equimolar beam ---- */
function beam() {
  const out = [];
  const top = C_Y0 - 8, bot = C_Y0 + (BRICKS - 1) * PITCH + 8;
  out.push(post(P, [BEAM_X, top], { to: BEAM_Z, r: 4 }));
  out.push(post(P, [BEAM_X, bot], { to: BEAM_Z, r: 4 }));
  out.push(S(k.slabOf({ x: BEAM_X - 4, y: top, w: 8, d: bot - top, r: 1 }, BEAM_Z, 5, P, 2, 0.4),
    { tone: "mid" }));
  out.push(L(k.sideSeam({ x: BEAM_X - 4, y: top, w: 8, d: bot - top, r: 1 }, BEAM_Z + 2.5, P, 3),
    { tone: "faint" }));
  // a mass scale rooted on the near post
  out.push(L(k.sideArc(BEAM_X, bot, 4, 14, P, 18), { tone: "faint" }));
  for (let i = 0; i <= 4; i++) {
    const z = 16 + i * (BEAM_Z - 22) / 4;
    out.push(L(k.sideArc(BEAM_X, bot, 4, z, P, 18), { tone: i % 2 ? "faint" : "lo" }));
  }
  out.push(labelPlate(P, { x: BEAM_X - 12, y: bot + 12, w: 40, d: 13, text: "EQUIMOLAR" }));
  return out.join("");
}

/* A hanger: a rod from the beam down to its brick, as long as the mass. */
export function hanger(i, frac) {
  const y = cradleY(i) + CR_D / 2, drop = 10 + frac * (BEAM_Z - 28);
  const z = BEAM_Z - drop;
  return [
    S(k.cylinder(BEAM_X, y, 1.5, z, drop, P, 14), { tone: "mid" }),
    S(k.cylinder(BEAM_X, y, 4.2, z - 3, 3, P, 20), { tone: "hi" }),
    L(k.ring(BEAM_X, y, 4.2, z, P, 20), { tone: "faint" }),
    D([at([BEAM_X, y, z - 3])], { size: 0.5, tone: "mid" })
  ].join("");
}

/* ---- the transfection manifold ---- */
function manifold() {
  const out = [];
  const base = { x: MAN_X - VES_R - 14, y: MAN_Y - VES_R - 10, w: (VES_R + 16) * 2,
                 d: VESSELS * VES_PITCH + WELL_R + 32, r: 6 };
  out.push(S(k.slabOf(base, 0, 5, P, 3, 0.6), { tone: "lo" }));

  // the well of cells sits nearest the viewer, so it is drawn last of the group
  for (let i = VESSELS - 1; i >= 0; i--) {
    const [cx, cy] = vesselAt(i);
    out.push(S(k.cylinder(cx, cy, VES_R, 5, VES_H, P, 40), { tone: "lo" }));
    out.push(L(k.ring(cx, cy, VES_R, 5 + VES_H, P, 40), { tone: "faint" }));
    for (let g = 1; g <= 5; g++) {
      out.push(L(k.sideArc(cx, cy, VES_R, 5 + VES_H * g / 6, P, 24), { tone: g % 2 ? "faint" : "lo" }));
    }
    out.push(S(k.cylinder(cx + VES_R - 4, cy, 2.2, 5, 9, P, 14), { tone: "mid" }));
    out.push(D([at([cx + VES_R - 4, cy, 14])], { size: 0.45, tone: "mid" }));
  }

  out.push(S(k.cylinder(WELL[0], WELL[1], WELL_R, 5, 10, P, 48), { tone: "lo" }));
  out.push(L(k.ring(WELL[0], WELL[1], WELL_R, 15, P, 48), { tone: "mid" }));
  out.push(S(k.cylinder(WELL[0], WELL[1], WELL_R - 4, 15, 0.6, P, 48), { tone: "lo", crease: "none" }));
  out.push(L(k.ring(WELL[0], WELL[1], WELL_R - 4, 15.6, P, 48), { tone: "faint" }));
  out.push(labelPlate(P, { x: WELL[0] - 20, y: WELL[1] + WELL_R + 3, w: 42, d: 13, text: "CHO-S" }));
  return out.join("");
}

/* The column of DNA standing in a vessel. Rebuilt live. */
export function vesselFill(i, frac, lit) {
  const [cx, cy] = vesselAt(i), h = Math.max(0.6, frac * FILL_H);
  return [
    S(k.cylinder(cx, cy, VES_R - 3, 6, h, P, 36), { tone: lit ? "lit" : "hi" }),
    L(k.ring(cx, cy, VES_R - 3, 6 + h, P, 36), { tone: "faint" })
  ].join("");
}

export function selectNeedle(frac) {
  return needlePath(P, DIAL_AT, DIAL_Z + 9, DIAL_R - 3, frac * 0.75 + 0.125);
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 10, y: PLATE.y + PLATE.d - 12, w: 140 }));
  body.push(cradles());
  body.push(`<g data-part="bricks"></g>`);
  body.push(beam());
  body.push(`<g data-part="hangers"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "SELECT" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1] + 6], DIAL_Z - 8, { r: 5.5 }));
  body.push(labelPlate(P, { x: DIAL_AT[0] - 21, y: DIAL_AT[1] + DIAL_R + 6, w: 42, d: 12, text: "G418" }));
  body.push(manifold());
  body.push(`<g data-part="fills"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "Five cradles in a row on a bench, each holding a block as long as one DNA fragment of the " +
      "donor plasmid, with short overhang stubs at both ends. A beam on two posts stands behind the row, " +
      "with one hanger dropping to each block: the longer the fragment, the lower its hanger hangs. To the " +
      "right, three graduated vessels on a base feed through spouts into a shallow well of cells, with a " +
      "selection dial on a post beside it.",
    body
  });
}

export function liveSource() {
  return [
    `const BRICKS=${BRICKS}, BP_SPAN=${BP_SPAN}, BP_MAX=${BP_MAX}, C_X0=${C_X0}, C_Y0=${C_Y0},`,
    `  PITCH=${PITCH}, CR_D=${CR_D}, BEAM_X=${BEAM_X}, BEAM_Z=${BEAM_Z}, VESSELS=${VESSELS},`,
    `  VES_R=${VES_R}, VES_H=${VES_H}, FILL_H=${FILL_H}, MAN_X=${MAN_X}, MAN_Y=${MAN_Y},`,
    `  VES_PITCH=${VES_PITCH}, DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z};`,
    `const P = ${JSON.stringify(P)};`,
    `const bpToLen = ${bpToLen.toString()};`,
    `const cradleY = ${cradleY.toString()};`,
    `const vesselAt = ${vesselAt.toString()};`,
    `const brick = ${brick.toString().replace(/\bk\./g, "")};`,
    `const hanger = ${hanger.toString().replace(/\bk\./g, "")};`,
    `const vesselFill = ${vesselFill.toString().replace(/\bk\./g, "")};`,
  ].join("\n");
}
