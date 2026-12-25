/* Fig 6 — The C-Check comparator.
   Ch. 5, Sects. 3.5-3.6 and Fig. 3, pp. 73-75.

   The object: a photometer bench with a broken rail. The reporter's two
   truncated EGFP halves are two rail sections with long overlapping
   tongues, the five hundred bases of homology they share. A cut at the
   surrogate site frees them to be drawn together; when the tongues mesh,
   the rail is whole, a contact closes and the green lamp lights. The red
   lamp beside it runs off its own supply and stays lit whatever the rail
   does, which is what makes it the reference: the comparator divides the
   green reading by the red one, so the dial shows repair and not merely
   how much reporter got in. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, S, L, D } from "./common.mjs";

export const WIDTH = 650, HEIGHT = 420;

export const RAIL_Y = 16, RAIL_D = 18, RAIL_Z = 12;
export const TONGUE = 30;                 // the shared homology, in rail units
export const GAP_MAX = 26;                // how far apart the halves can sit
const RAIL_W = 70;                        // length of one half
const CENTRE = -22;                       // where the two halves meet
const LAMP_G = [20, -30], LAMP_R = [64, -30], LAMP_RAD = 13;
const DIAL = [-66, -30], DIAL_R = 18, DIAL_Z = 56, DIAL_H = 9;
export const DIAL_TOP = DIAL_Z + DIAL_H, DIAL_RADIUS = DIAL_R, DIAL_AT = DIAL;
export const LAMP_GREEN = LAMP_G, LAMP_RED = LAMP_R, LAMP_R_RAD = LAMP_RAD;

const PLATE = { x: -118, y: -58, w: 212, d: 122, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [LAMP_G[0], LAMP_G[1], 44], [DIAL[0], DIAL[1], DIAL_TOP + 6],
   [CENTRE - RAIL_W - 10, RAIL_Y, RAIL_Z + 14]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the bed the two rail halves slide on ---- */
function bed() {
  const out = [];
  const plan = { x: CENTRE - RAIL_W - 16, y: RAIL_Y - 6, w: RAIL_W * 2 + 44, d: RAIL_D + 12, r: 2 };
  out.push(S(k.slabOf(plan, 0, 5, P, 3, 0.5), { tone: "lo" }));
  // two guide ribs the halves ride between
  for (const y of [RAIL_Y - 4, RAIL_Y + RAIL_D + 1]) {
    out.push(S(k.slabOf({ x: plan.x + 2, y, w: plan.w - 4, d: 3, r: 0.6 }, 5, 3, P, 2), { tone: "lo", crease: "none" }));
  }
  const t = k.topTicks(plan.x + 8, plan.x + plan.w - 8, 6, 5, RAIL_Y + RAIL_D + 4.4, 5, [1.6, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([plan.x + 4, RAIL_Y + RAIL_D + 5.5, 5]), at([plan.x + plan.w - 4, RAIL_Y + RAIL_D + 5.5, 5])],
    { size: 0.45, tone: "lo" }));
  // end stops with thumb screws
  for (const x of [plan.x, plan.x + plan.w - 7]) {
    out.push(S(k.slabOf({ x, y: RAIL_Y - 7, w: 7, d: RAIL_D + 14, r: 1.4 }, 5, 15, P, 3, 0.5), { tone: "mid" }));
    out.push(S(k.cylinder(x + 3.5, RAIL_Y + RAIL_D / 2, 2.4, 20, 4.5, P, 16), { tone: "mid" }));
    out.push(L(k.knurl(x + 3.5, RAIL_Y + RAIL_D / 2, 2.4, 20, 24.5, 16, P), { tone: "lo" }));
    out.push(D([at([x + 3.5, RAIL_Y + RAIL_D / 2, 24.5])], { size: 0.45, tone: "lo" }));
  }
  return out.join("");
}

/* One half of the split reporter: a body plus a long thin tongue.
   `side` is -1 for the left half, +1 for the right. */
export function halfSvg(side) {
  const out = [];
  const bodyW = RAIL_W - TONGUE;
  // Left half: body then tongue, the tongue lying in the back half of the
  // channel. Right half: tongue then body, its tongue in the front half.
  // Slide the right half left by the full tongue and the two mesh.
  const bodyX = side < 0 ? CENTRE - RAIL_W : CENTRE + TONGUE;
  const tongueX = side < 0 ? CENTRE - TONGUE : CENTRE;
  const tongueY = side < 0 ? RAIL_Y + RAIL_D / 2 : RAIL_Y;
  const body = { x: bodyX, y: RAIL_Y, w: bodyW, d: RAIL_D, r: 1.4 };
  out.push(S(k.slabOf(body, 8, RAIL_Z, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(body, 8 + RAIL_Z - 3, P, 3), { tone: "faint" }));
  // a label window and two fixing dots on the body, so it is not a bare face
  out.push(L(k.planOutline(k.insetPlan(body, 4), 8 + RAIL_Z, P, 3), { tone: "faint" }));
  out.push(D([at([bodyX + 5, RAIL_Y + 4, 8 + RAIL_Z]), at([bodyX + bodyW - 5, RAIL_Y + 4, 8 + RAIL_Z]),
              at([bodyX + 5, RAIL_Y + RAIL_D - 4, 8 + RAIL_Z]), at([bodyX + bodyW - 5, RAIL_Y + RAIL_D - 4, 8 + RAIL_Z])],
             { size: 0.42, tone: "lo" }));
  // the tongue: the stretch of sequence the two halves share
  const tongue = { x: tongueX, y: tongueY, w: TONGUE, d: RAIL_D / 2, r: 0.8 };
  out.push(S(k.slabOf(tongue, 8, RAIL_Z, P, 2, 0.4), { tone: "hi", crease: "lo" }));
  for (let i = 0; i < 5; i++) {
    const mx = tongueX + 3 + (i * (TONGUE - 6)) / 4;
    out.push(L(k.lineOnTop([mx, tongueY + 1], [mx, tongueY + tongue.d - 1], 8 + RAIL_Z, P), { tone: "lo" }));
    out.push(D([at([mx, tongueY + 1, 8 + RAIL_Z]), at([mx, tongueY + tongue.d - 1, 8 + RAIL_Z])],
      { size: 0.35, tone: "lo" }));
  }
  // a handle at the outer end, to pull the half along the bed
  const hx = side < 0 ? bodyX + 9 : bodyX + bodyW - 9;
  out.push(S(k.slabOf({ x: hx - 2, y: RAIL_Y + RAIL_D / 2 - 2, w: 4, d: 4, r: 1 }, 8 + RAIL_Z, 3, P, 2),
    { tone: "mid", crease: "none" }));
  out.push(knob(P, [hx, RAIL_Y + RAIL_D / 2], 8 + RAIL_Z + 3, { r: 4.4, h: 3.6 }));
  // the contact stud at the inner end of the tongue
  const cx = side < 0 ? tongueX + TONGUE - 2 : tongueX + 2;
  out.push(S(k.cylinder(cx, tongueY + RAIL_D / 4, 1.7, 8 + RAIL_Z, 3, P, 14), { tone: "hi", crease: "none" }));
  out.push(D([at([cx, tongueY + RAIL_D / 4, 8 + RAIL_Z + 3])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---- a lamp: a turned housing on a bracket, with a lens and a filament ---- */
function lamp([x, y], text) {
  const out = [];
  out.push(S(k.slabOf({ x: x - 13, y: y - 11, w: 26, d: 22, r: 2 }, 0, 8, P, 3, 0.5), { tone: "mid" }));
  out.push(D(k.corners({ x: x - 13, y: y - 11, w: 26, d: 22, r: 2 }, 3.4).map(([cx, cy]) => at([cx, cy, 8])),
    { size: 0.42, tone: "lo" }));
  out.push(S(k.cylinder(x, y, 7, 8, 12, P, 28), { tone: "mid" }));
  out.push(L(k.sideArc(x, y, 7, 14, P, 16), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, LAMP_RAD, 20, 6, P, 48, 0.7), { tone: "mid", crease: "lo" }));
  out.push(L(k.knurl(x, y, LAMP_RAD, 20, 26, 44, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, LAMP_RAD - 2.6, 26, P, 48), { tone: "lo" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + LAMP_RAD + 7], 8, P, "x"), text,
    { size: 2.6, tone: "lo", anchor: "middle" }));
  return out.join("");
}

/* The lens of a lamp: live code swaps its tone between dark and lit. */
export function lensSvg([x, y], on, tone) {
  const out = [S(k.cylinder(x, y, LAMP_RAD - 3.4, 26, 1.6, P, 44), { tone: on ? "hi" : "lo", lit: on, crease: "none" })];
  // the filament, a cross of two scored lines on the lens
  out.push(L(k.lineOnTop([x - LAMP_RAD + 6, y], [x + LAMP_RAD - 6, y], 27.6, P), { tone: on ? tone : "faint" }));
  out.push(L(k.lineOnTop([x, y - LAMP_RAD + 6], [x, y + LAMP_RAD - 6], 27.6, P), { tone: on ? tone : "faint" }));
  out.push(D([at([x - LAMP_RAD + 6, y, 27.6]), at([x + LAMP_RAD - 6, y, 27.6]),
              at([x, y - LAMP_RAD + 6, 27.6]), at([x, y + LAMP_RAD - 6, 27.6])],
             { size: 0.42, tone: on ? "hi" : "lo" }));
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 44, text: "C-CHECK" }));
  body.push(bed());
  body.push(`<g data-part="halfL"></g>`);
  body.push(`<g data-part="halfR"></g>`);
  body.push(lamp(LAMP_R, "AsRED"));
  body.push(`<g data-part="lensRon">${lensSvg(LAMP_R, true, "red")}</g>`);
  body.push(`<g data-part="lensRoff" style="display:none">${lensSvg(LAMP_R, false, "red")}</g>`);
  body.push(lamp(LAMP_G, "EGFP"));
  body.push(`<g data-part="lensGon" style="display:none">${lensSvg(LAMP_G, true, "green")}</g>`);
  body.push(`<g data-part="lensGoff">${lensSvg(LAMP_G, false, "green")}</g>`);
  body.push(post(P, [DIAL[0], DIAL[1]], { from: 0, to: DIAL_Z + 2, r: 4, clampAt: 30 }));
  body.push(dialFace(P, DIAL, DIAL_Z, { r: DIAL_R, h: DIAL_H, count: 50, every: 5, label: "ACT" }));
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A photometer bench carrying a broken rail. Two rail halves ride between guide ribs on a ticked bed, " +
      "each ending in a long thin tongue; the tongues are the stretch of sequence the two halves share, and they " +
      "mesh when the halves are drawn together. Two lamps stand at the right, one red and one green, each on a " +
      "bracket with a knurled bezel and a lens. A dial on a post reads the green lamp divided by the red one.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const RAIL_Y = ${RAIL_Y}, RAIL_D = ${RAIL_D}, RAIL_Z = ${RAIL_Z};
const TONGUE = ${TONGUE}, RAIL_W = ${RAIL_W}, CENTRE = ${CENTRE};
const LAMP_G = ${JSON.stringify(LAMP_G)}, LAMP_R = ${JSON.stringify(LAMP_R)}, LAMP_RAD = ${LAMP_RAD};
const DIAL = ${JSON.stringify(DIAL)}, DIAL_TOP = ${DIAL_TOP}, DIAL_R = ${DIAL_R};
`;
}
