/* Fig 5 — The titration bench.
   Ch. 7, Sects. 3.4 steps 12-13, 3.5 and 3.8, pp. 99-101.

   The object: two column gauges feeding a ratio linkage. The left column
   stands for the WPRE signal, the right for the albumin signal. A walking
   beam rides on both floats; because the human genome carries two albumin
   copies per cell, the beam's output arm is twice as long as its input
   arm, and its pointer reads vector copies per cell straight off the
   dial. Below it a counting drum holds the cells at day two and a
   graduated syringe holds the volume of virus, and the two together turn
   copies per cell into a titre. A detent wheel at the front marks the
   band of multiplicity the book builds Cas9 lines at. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, columnBody, S, L, D } from "./common.mjs";

export const WIDTH = 660, HEIGHT = 430;

export const COL_H = 86;                 // full height of a column gauge
const WP = [-78, 10], AL = [-34, 10];    // the two columns
const COL_W = 13, COL_D = 11;
const DIAL = [34, 4], DIAL_R = 19, DIAL_Z = 62, DIAL_H = 9;
export const DIAL_TOP = DIAL_Z + DIAL_H, DIAL_RADIUS = DIAL_R, DIAL_AT = DIAL;
const SYR = [86, 22];                    // the syringe barrel
export const SYR_LEN = 60;
const WHEEL = [34, -34];                 // the multiplicity detent wheel
export const WHEEL_R = 15;

const PLATE = { x: -120, y: -56, w: 232, d: 124, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [WP[0], WP[1], COL_H + 22], [AL[0], AL[1], COL_H + 22],
   [DIAL[0], DIAL[1], DIAL_TOP + 6], [SYR[0] + SYR_LEN / 2, SYR[1], 40]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- one column gauge: a slotted body with a scale and a float ---- */
function gauge([x, y], text) {
  const out = [];
  const foot = { x: x - COL_W / 2 - 4, y: y - COL_D / 2 - 4, w: COL_W + 8, d: COL_D + 8, r: 2 };
  out.push(S(k.slabOf(foot, 0, 6, P, 3, 0.5), { tone: "mid" }));
  out.push(D(k.corners(foot, 3).map(([cx, cy]) => at([cx, cy, 6])), { size: 0.42, tone: "lo" }));
  out.push(columnBody(P, { x: x - COL_W / 2, y: y - COL_D / 2, w: COL_W, d: COL_D, from: 6, to: 6 + COL_H }));
  // the read scale, on a strip beside the column
  const strip = { x: x + COL_W / 2 + 1, y: y - 1.4, w: 2.8, d: 2.8, r: 0.5 };
  out.push(S(k.slabOf(strip, 6, COL_H, P, 2, 0.3), { tone: "lo" }));
  // scale notches cut across the strip, every 1/20 of its height
  for (let i = 0; i <= 20; i++) {
    const z = 6 + (COL_H * i) / 20;
    out.push(L(k.sideSeam(strip, z, P, 2), { tone: i % 5 === 0 ? "mid" : "lo" }));
  }
  out.push(D([at([x + COL_W / 2 + 2.4, y, 6]), at([x + COL_W / 2 + 2.4, y, 6 + COL_H])], { size: 0.45, tone: "lo" }));
  // a cap on top so the column does not end in the air
  out.push(S(k.slabOf({ x: x - COL_W / 2 - 1.6, y: y - COL_D / 2 - 1.6, w: COL_W + 3.2, d: COL_D + 3.2, r: 1.4 },
    6 + COL_H, 3, P, 3, 0.4), { tone: "mid" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 1.2], 6 + COL_H + 3, P, "x"), text,
    { size: 2.6, tone: "lo", anchor: "middle" }));
  return out.join("");
}

/* A float riding in a column: live code sets its height. */
export function floatSvg([x, y], z) {
  const plan = { x: x - COL_W / 2 - 1.2, y: y - COL_D / 2 - 1.2, w: COL_W + 2.4, d: COL_D + 2.4, r: 1 };
  return S(k.slabOf(plan, z, 5, P, 3, 0.4), { tone: "hi", lit: true, crease: "lo" }) +
    L(k.sideSeam(plan, z + 2.5, P, 3), { tone: "lit" });
}

/* ---- the walking beam: input arm over the two floats, output arm to the dial ---- */
export function beamSvg(zWpre, zAlb) {
  const out = [];
  // the beam is a straight bar from the WPRE float to the dial hub
  const a = [WP[0], WP[1], zWpre + 5], b = [DIAL[0] - DIAL_R - 6, WP[1], zAlb + 5];
  const steps = 18;
  for (let i = 0; i < steps; i++) {
    const t0 = i / steps, t1 = (i + 1) / steps;
    const x = a[0] + (b[0] - a[0]) * t0, w = (b[0] - a[0]) / steps + 0.6;
    const z = a[2] + (b[2] - a[2]) * t0;
    out.push(S(k.slabOf({ x, y: WP[1] - 1.6, w, d: 3.2, r: 0.3 }, z, 2.6, P, 2), { tone: "hi", crease: "lo" }));
    void t1;
  }
  // pivot rollers on each float
  for (const [p, z] of [[WP, zWpre], [AL, zAlb]]) {
    out.push(S(k.cylinder(p[0], WP[1], 2.4, z + 5, 2.6, P, 16), { tone: "mid" }));
    out.push(D([at([p[0], WP[1], z + 7.6])], { size: 0.45, tone: "hi" }));
  }
  return out.join("");
}

/* ---- the cell counter drum and the syringe ---- */
function counter() {
  const out = [], c = [-88, -36];
  out.push(S(k.slabOf({ x: c[0] - 16, y: c[1] - 9, w: 32, d: 18, r: 2 }, 0, 13, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan({ x: c[0] - 16, y: c[1] - 9, w: 32, d: 18, r: 2 }, 3), 13, P, 3), { tone: "faint" }));
  out.push(S(k.cylinder(c[0], c[1], 6.4, 13, 7, P, 28), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(c[0], c[1], 6.4, 13, 20, 32, P), { tone: "lo" }));
  out.push(L(k.radialTicks(c[0], c[1], 4.6, 10, 5, 20, [1.2, 2.4], P).major, { tone: "mid" }));
  out.push(D([at([c[0], c[1], 20])], { size: 0.5, tone: "hi" }));
  out.push(D(k.corners({ x: c[0] - 16, y: c[1] - 9, w: 32, d: 18, r: 2 }, 3).map(([x, y]) => at([x, y, 13])),
    { size: 0.42, tone: "lo" }));
  return out.join("");
}

function syringe() {
  const out = [];
  const [x, y] = SYR;
  // two saddles holding the barrel off the bench
  for (const sx of [x - SYR_LEN / 2 + 6, x + SYR_LEN / 2 - 6]) {
    out.push(S(k.slabOf({ x: sx - 3, y: y - 6, w: 6, d: 12, r: 1.2 }, 0, 16, P, 2, 0.4), { tone: "mid" }));
    out.push(D([at([sx, y, 16])], { size: 0.42, tone: "lo" }));
  }
  const barrel = { x: x - SYR_LEN / 2, y: y - 5, w: SYR_LEN, d: 10, r: 2.4 };
  out.push(S(k.slabOf(barrel, 16, 9, P, 4, 0.5), { tone: "mid" }));
  const t = k.topTicks(x - SYR_LEN / 2 + 4, x + SYR_LEN / 2 - 4, SYR_LEN / 20, 5, y - 5.4, 25, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([x - SYR_LEN / 2 + 2, y - 3.6, 25]), at([x + SYR_LEN / 2 - 2, y - 3.6, 25])], { size: 0.45, tone: "lo" }));
  // the nozzle and the flange at the plunger end
  out.push(S(k.slabOf({ x: x - SYR_LEN / 2 - 6, y: y - 2, w: 6, d: 4, r: 1 }, 18.5, 4, P, 2), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + SYR_LEN / 2, y: y - 8, w: 3, d: 16, r: 1 }, 16, 9, P, 2, 0.4), { tone: "mid" }));
  out.push(D([at([x + SYR_LEN / 2 + 1.5, y - 6, 25]), at([x + SYR_LEN / 2 + 1.5, y + 6, 25])], { size: 0.42, tone: "lo" }));
  return out.join("");
}

/* The plunger inside the barrel: live code sets how far in it sits. */
export function plungerSvg(frac) {
  const [x, y] = SYR;
  const px = x + SYR_LEN / 2 - frac * (SYR_LEN - 8);
  return S(k.slabOf({ x: px - 2, y: y - 3.4, w: 4, d: 6.8, r: 1 }, 17, 7, P, 2, 0.3),
    { tone: "hi", lit: true, crease: "lo" }) +
    S(k.slabOf({ x: px, y: y - 1.2, w: SYR_LEN / 2 + 8, d: 2.4, r: 0.6 }, 19, 2.4, P, 2), { tone: "mid", crease: "none" });
}

/* ---- the multiplicity detent wheel, with the book's band scored on it ---- */
function moiWheel() {
  const [x, y] = WHEEL, out = [];
  out.push(S(k.slabOf({ x: x - 18, y: y - 12, w: 36, d: 24, r: 2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, WHEEL_R, 7, 5.5, P, 48, 0.6), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, WHEEL_R, 7, 12.5, 56, P), { tone: "lo" }));
  // the ring the detent ticks hang from, so no tick end floats
  out.push(L(k.ring(x, y, WHEEL_R - 2.6, 12.5, P, 48), { tone: "lo" }));
  const t = k.radialTicks(x, y, WHEEL_R - 2.6, 40, 4, 12.5, [1.2, 2.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // the band the book works in, 0.1 to 0.3: a scored ring with a stop dot
  // at each end of the band, so no line stops in the middle of the face
  out.push(L(k.ring(x, y, WHEEL_R - 6, 12.5, P, 48), { tone: "lit" }));
  const atAng = (a) => at([x + Math.sin(a) * (WHEEL_R - 6), y - Math.cos(a) * (WHEEL_R - 6), 12.5]);
  out.push(D([atAng(Math.PI * 0.18), atAng(Math.PI * 0.26)], { size: 0.8, tone: "hi" }));
  out.push(L(k.ring(x, y, 1.6, 12.5, P, 14), { tone: "lo" }));
  out.push(D([at([x, y, 12.5])], { size: 0.5, tone: "hi" }));
  out.push(D(k.corners({ x: x - 18, y: y - 12, w: 36, d: 24, r: 2 }, 3).map(([cx, cy]) => at([cx, cy, 7])),
    { size: 0.42, tone: "lo" }));
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 46, text: "TITRATION" }));
  body.push(gauge(WP, "WPRE"));
  body.push(gauge(AL, "ALB"));
  body.push(`<g data-part="floatW"></g>`);
  body.push(`<g data-part="floatA"></g>`);
  body.push(`<g data-part="beam"></g>`);
  body.push(counter());
  body.push(moiWheel());
  body.push(`<path data-part="moiMark" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  body.push(syringe());
  body.push(`<g data-part="plunger"></g>`);
  body.push(post(P, [DIAL[0], DIAL[1]], { from: 0, to: DIAL_Z + 2, r: 4, clampAt: 32 }));
  body.push(dialFace(P, DIAL, DIAL_Z, { r: DIAL_R, h: DIAL_H, count: 50, every: 5, label: "VCN" }));
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A titration bench. Two column gauges stand side by side, one for the WPRE signal and one for the " +
      "albumin signal, each with a float riding in it against a ticked scale. A walking beam rests on both floats " +
      "and carries a dial that reads vector copies per cell. A knurled counting drum holds the cells counted at " +
      "day two, a graduated syringe holds the volume of virus, and a detent wheel at the front sets the " +
      "multiplicity of infection, with the band the book uses scored on its face.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const COL_H = ${COL_H}, COL_W = ${COL_W}, COL_D = ${COL_D};
const WP = ${JSON.stringify(WP)}, AL = ${JSON.stringify(AL)};
const DIAL = ${JSON.stringify(DIAL)}, DIAL_TOP = ${DIAL_TOP}, DIAL_R = ${DIAL_R};
const SYR = ${JSON.stringify(SYR)}, SYR_LEN = ${SYR_LEN};
const WHEEL = ${JSON.stringify(WHEEL)}, WHEEL_R = ${WHEEL_R};
const floatSvg = ${strip(floatSvg)};
const beamSvg = ${strip(beamSvg)};
const plungerSvg = ${strip(plungerSvg)};
`;
}
