/* Fig — The layer-by-layer assembly bench.  Ch. 6, Sects. 3.3-3.4, pp. 85-88.

   The object: a mixing station with two gauges. Three vessels feed one
   tube: plasmid in buffer, the fluorinated polymer, and the RRPH coat.
   A caliper over the tube opens to the particle's measured diameter,
   and a centre-zero meter beside it swings to the zeta potential. Run
   the assembly and the caliper opens while the needle crosses zero —
   the charge changing sign is what tells you the coat went on. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, S, L, D } from "./common.mjs";

export const WIDTH = 660, HEIGHT = 420;

const TUBE = [-6, 10], TUBE_R = 13, TUBE_Z = 8, TUBE_H = 44;
export const CAL_Z = 74;                 // the caliper beam
export const CAL_MAX = 200;              // nm at full jaw opening
export const CAL_SPAN = 54;              // world units the jaws can cover
const V1 = [-96, 24], V2 = [-96, -20], V3 = [-50, -34], VES_R = 11;
const METER = [62, 4], MET_R = 19, MET_Z = 56, MET_H = 9;
export const METER_TOP = MET_Z + MET_H, METER_R = MET_R, METER_AT = METER;
export const TUBE_AT = TUBE;

const PLATE = { x: -120, y: -62, w: 218, d: 130, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [TUBE[0], TUBE[1], CAL_Z + 20], [METER[0], METER[1], METER_TOP + 6],
   [V1[0], V1[1], 34]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- a reagent vessel on a collar, with a graduated neck ---- */
function vessel([x, y], ticks) {
  const out = [];
  out.push(S(k.slabOf({ x: x - VES_R - 4, y: y - VES_R - 4, w: 2 * VES_R + 8, d: 2 * VES_R + 8, r: 2.5 },
    0, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(D(k.corners({ x: x - VES_R - 4, y: y - VES_R - 4, w: 2 * VES_R + 8, d: 2 * VES_R + 8, r: 2.5 }, 3)
    .map(([cx, cy]) => at([cx, cy, 5])), { size: 0.42, tone: "lo" }));
  out.push(S(k.cylinder(x, y, VES_R, 5, 22, P, 32, 0.5), { tone: "mid" }));
  for (let i = 1; i <= ticks; i++) out.push(L(k.sideArc(x, y, VES_R, 5 + i * (22 / (ticks + 1)), P, 18), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, VES_R - 4, 27, 3, P, 26), { tone: "mid" }));
  out.push(L(k.ring(x, y, VES_R - 6.5, 30, P, 24), { tone: "lo" }));
  out.push(D([at([x, y, 30])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* ---- the mixing tube on its stand ---- */
function tube() {
  const [x, y] = TUBE, out = [];
  out.push(S(k.slabOf({ x: x - 20, y: y - 20, w: 40, d: 40, r: 3 }, 0, 6, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline({ x: x - 15, y: y - 15, w: 30, d: 30, r: 2 }, 6, P, 3), { tone: "faint" }));
  out.push(D(k.corners({ x: x - 20, y: y - 20, w: 40, d: 40, r: 3 }, 4).map(([cx, cy]) => at([cx, cy, 6])),
    { size: 0.45, tone: "lo" }));
  out.push(S(k.cylinder(x, y, TUBE_R + 2, 6, 3, P, 32), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, TUBE_R, TUBE_Z + 1, TUBE_H, P, 36, 0.5), { tone: "mid", crease: "lo" }));
  for (let i = 1; i <= 4; i++) out.push(L(k.sideArc(x, y, TUBE_R, TUBE_Z + 1 + i * (TUBE_H / 5), P, 20), { tone: "faint" }));
  out.push(L(k.ring(x, y, TUBE_R - 2.4, TUBE_Z + 1 + TUBE_H, P, 32), { tone: "lo" }));
  out.push(D([at([x, y, TUBE_Z + 1 + TUBE_H])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* ---- the caliper: a beam on two posts with two sliding jaws ---- */
function caliper() {
  const [x, y] = TUBE, out = [];
  for (const px of [x - CAL_SPAN / 2 - 14, x + CAL_SPAN / 2 + 14]) {
    out.push(post(P, [px, y], { from: 6, to: CAL_Z, r: 3 }));
  }
  const beam = { x: x - CAL_SPAN / 2 - 18, y: y - 3.4, w: CAL_SPAN + 36, d: 6.8, r: 1.4 };
  out.push(S(k.slabOf(beam, CAL_Z, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(beam, CAL_Z + 2.4, P, 3), { tone: "faint" }));
  const t = k.topTicks(x - CAL_SPAN / 2 - 14, x + CAL_SPAN / 2 + 14, CAL_SPAN / 10, 5, y - 3.2, CAL_Z + 5, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([x - CAL_SPAN / 2 - 16, y, CAL_Z + 5]), at([x + CAL_SPAN / 2 + 16, y, CAL_Z + 5])],
    { size: 0.45, tone: "lo" }));
  out.push(knob(P, [x + CAL_SPAN / 2 + 14, y], CAL_Z + 5, { r: 4.6, h: 3.6 }));
  return out.join("");
}

/* One caliper jaw, hanging from the beam. Live code sets its offset. */
export function jawSvg(side) {
  const [x, y] = TUBE;
  const plan = { x: x - 2, y: y - 5, w: 4, d: 10, r: 0.8 };
  return S(k.slabOf(plan, CAL_Z - 20, 20, P, 2, 0.4), { tone: "hi", lit: true, crease: "lo" }) +
    S(k.slabOf({ x: x - 2, y: y - 5, w: 4 + side * 0, d: 10, r: 0.8 }, CAL_Z - 24, 4, P, 2),
      { tone: "hi", lit: true, crease: "none" }) +
    D([at([x, y, CAL_Z - 24])], { size: 0.5, tone: "hi" });
}

/* The particle in the tube: a disc whose radius is its measured size. */
export function particleSvg(radius, charged) {
  const [x, y] = TUBE;
  return S(k.cylinder(x, y, Math.max(1.5, radius), TUBE_Z + 6, 5, P, 32), { tone: "hi", lit: true, crease: "lo" }) +
    L(k.ring(x, y, Math.max(0.8, radius - 2.4), TUBE_Z + 11, P, 28), { tone: charged ? "lit" : "lo" }) +
    D([at([x, y, TUBE_Z + 11])], { size: 0.5, tone: "hi" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 46, text: "RRPHC" }));
  body.push(vessel(V1, 3));
  body.push(vessel(V2, 3));
  body.push(vessel(V3, 2));
  body.push(tube());
  body.push(`<g data-part="particle"></g>`);
  body.push(caliper());
  body.push(`<g data-part="jawL"></g>`);
  body.push(`<g data-part="jawR"></g>`);
  body.push(post(P, [METER[0], METER[1]], { from: 0, to: MET_Z + 2, r: 4, clampAt: 30 }));
  body.push(dialFace(P, METER, MET_Z, { r: MET_R, h: MET_H, count: 50, every: 5, label: "mV" }));
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A layer-by-layer mixing station. Three graduated vessels hold the plasmid in buffer, the " +
      "fluorinated polymer and the coating solution. They feed one tube on a stand, where the particle forms. " +
      "A caliper on a beam above the tube opens its two jaws to the particle's measured diameter, and a " +
      "centre-zero meter on a post beside the bench reads its surface charge, swinging from positive to " +
      "negative as the coat goes on.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const TUBE = ${JSON.stringify(TUBE)}, TUBE_R = ${TUBE_R}, TUBE_Z = ${TUBE_Z}, TUBE_H = ${TUBE_H};
const CAL_Z = ${CAL_Z}, CAL_MAX = ${CAL_MAX}, CAL_SPAN = ${CAL_SPAN};
const METER = ${JSON.stringify(METER)}, METER_TOP = ${METER_TOP}, METER_R = ${METER_R};
const jawSvg = ${strip(jawSvg)};
const particleSvg = ${strip(particleSvg)};
`;
}
