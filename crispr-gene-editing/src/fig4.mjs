/* Fig 4 — The ribonucleoprotein balance.
   Ch. 4, Sect. 3.5 step 4, p. 56.

   The object: an equal-arm balance. The left pan carries guide RNA, the
   right pan Cas9 protein, both in picomoles. A counter drum under the
   column sets how many million cells the mix is for, which scales both
   sides at once. The beam only levels when the pans hold the book's
   five-to-one ratio; change the ratio and the beam tips, because the
   complex has no spare arm to balance on. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, knob, S, L, D } from "./common.mjs";

export const WIDTH = 620, HEIGHT = 420;

export const ARM = 72;                  // half the beam, pivot to stirrup
export const BEAM_Z = 104;
export const MAX_TILT = 0.17;           // radians at full tip
const COL = [0, 6];
const PAN_R = 26;

const PLATE = { x: -118, y: -52, w: 236, d: 116, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [-ARM - PAN_R, COL[1], BEAM_Z + 14], [ARM + PAN_R, COL[1], BEAM_Z + 14],
   [-ARM, COL[1], 20], [ARM, COL[1], 20]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 44 });

const at = (p) => k.iso(p, P);

/* ---- the column: a turned pillar on a plinth, with a counter drum ---- */
function column() {
  const out = [];
  const plinth = { x: COL[0] - 20, y: COL[1] - 16, w: 40, d: 32, r: 4 };
  out.push(S(k.slabOf(plinth, 0, 10, P, 5, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plinth, 4), 10, P, 4), { tone: "faint" }));
  out.push(D(k.corners(plinth, 5).map(([x, y]) => at([x, y, 10])), { size: 0.45, tone: "lo" }));
  out.push(S(k.cylinder(COL[0], COL[1], 10, 10, 5, P, 32, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(COL[0], COL[1], 6, 15, BEAM_Z - 21, P, 28), { tone: "mid", crease: "none" }));
  for (const z of [34, 58, 82]) out.push(L(k.sideArc(COL[0], COL[1], 6, z, P, 16), { tone: "faint" }));
  // the knife-edge block the beam pivots on
  out.push(S(k.slabOf({ x: COL[0] - 7, y: COL[1] - 6, w: 14, d: 12, r: 2 }, BEAM_Z - 6, 6, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.lineOnTop([COL[0] - 6, COL[1]], [COL[0] + 6, COL[1]], BEAM_Z, P), { tone: "hi" }));
  out.push(D([at([COL[0] - 6, COL[1], BEAM_Z]), at([COL[0] + 6, COL[1], BEAM_Z])], { size: 0.5, tone: "hi" }));
  // a counter drum on the plinth: the cell count
  const drum = [COL[0] + 26, COL[1] - 4];
  out.push(S(k.slabOf({ x: drum[0] - 11, y: drum[1] - 8, w: 22, d: 16, r: 2 }, 0, 12, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.cylinder(drum[0], drum[1], 6, 12, 7, P, 28), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(drum[0], drum[1], 6, 12, 19, 30, P), { tone: "lo" }));
  out.push(L(k.radialTicks(drum[0], drum[1], 4.4, 10, 5, 19, [1.2, 2.4], P).major, { tone: "mid" }));
  out.push(D([at([drum[0], drum[1], 19])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---- the pointer scale the beam is read against ---- */
function scale() {
  const out = [];
  const plan = { x: COL[0] - 16, y: COL[1] - 21, w: 32, d: 3, r: 0.6 };
  out.push(S(k.slabOf(plan, BEAM_Z - 34, 26, P, 2, 0.4), { tone: "lo" }));
  const t = k.topTicks(COL[0] - 13, COL[0] + 13, 3.25, 4, COL[1] - 24.4, BEAM_Z - 8, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  // the zero mark, where the beam reads the book ratio
  out.push(L(k.lineOnTop([COL[0], COL[1] - 24.4], [COL[0], COL[1] - 21.8], BEAM_Z - 8, P), { tone: "hi" }));
  out.push(D([at([COL[0], COL[1] - 24.4, BEAM_Z - 8]), at([COL[0], COL[1] - 21.8, BEAM_Z - 8])],
    { size: 0.45, tone: "hi" }));
  out.push(D([at([COL[0] - 14.4, COL[1] - 19.5, BEAM_Z - 8]), at([COL[0] + 14.4, COL[1] - 19.5, BEAM_Z - 8])],
    { size: 0.42, tone: "lo" }));
  return out.join("");
}

/* ---- the beam: built level, then rotated by live code ---- */
export function beamSvg(tilt) {
  const out = [];
  const dz = (x) => Math.tan(tilt) * x;
  const steps = 16;
  // the beam itself, as short segments that follow the tilt
  for (let i = 0; i < steps; i++) {
    const a = -ARM + (2 * ARM * i) / steps, w = (2 * ARM) / steps + 0.6;
    const taper = 4.4 - 1.8 * Math.abs(a) / ARM;
    out.push(S(k.slabOf({ x: a, y: COL[1] - taper / 2, w, d: taper, r: 0.4 }, BEAM_Z + dz(a), 3.2, P, 2),
      { tone: "hi", crease: "lo" }));
  }
  // ticks along the beam, hung from its near edge
  for (let i = -5; i <= 5; i++) {
    if (!i) continue;
    const x = (i / 5) * (ARM - 6);
    out.push(L(k.lineOnTop([x, COL[1] - 2.4], [x, COL[1] - 4.2], BEAM_Z + dz(x) + 3.2, P), { tone: "lo" }));
    out.push(D([at([x, COL[1] - 2.4, BEAM_Z + dz(x) + 3.2]), at([x, COL[1] - 4.2, BEAM_Z + dz(x) + 3.2])],
      { size: 0.35, tone: "lo" }));
  }
  // the pointer hanging from the pivot
  out.push(S(k.slabOf({ x: -0.9 + Math.sin(tilt) * 22, y: COL[1] - 19, w: 1.8, d: 3, r: 0.4 },
    BEAM_Z - 24 + Math.cos(tilt) * 0, 24, P, 2), { tone: "hi", lit: true, crease: "none" }));
  out.push(D([at([Math.sin(tilt) * 22, COL[1] - 17.5, BEAM_Z - 24])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---- a pan: a stirrup, three hangers and a dished tray ---- */
export function panSvg(side, drop, weights, lit) {
  const x = side * ARM, out = [];
  const top = BEAM_Z + drop;
  // stirrup
  out.push(S(k.slabOf({ x: x - 4, y: COL[1] - 4, w: 8, d: 8, r: 1.6 }, top - 4, 5, P, 3, 0.4), { tone: "mid" }));
  out.push(D([at([x, COL[1], top + 1])], { size: 0.5, tone: "hi" }));
  // three hangers down to the tray
  const trayZ = top - 34;
  for (const a of [0, 2.09, 4.19]) {
    const hx = x + Math.cos(a) * (PAN_R - 7), hy = COL[1] + Math.sin(a) * (PAN_R - 7) * 0.8;
    out.push(S(k.slabOf({ x: hx - 0.7, y: hy - 0.7, w: 1.4, d: 1.4, r: 0.3 }, trayZ + 3, top - 4 - trayZ - 3, P, 2),
      { tone: "mid", crease: "none" }));
    out.push(D([at([hx, hy, trayZ + 3])], { size: 0.4, tone: "lo" }));
  }
  // the tray, a shallow dish with a rim
  out.push(S(k.cylinder(x, COL[1], PAN_R, trayZ, 2.4, P, 44, 0.5), { tone: "mid" }));
  out.push(L(k.ring(x, COL[1], PAN_R - 3, trayZ + 2.4, P, 44), { tone: "faint" }));
  out.push(L(k.sideArc(x, COL[1], PAN_R, trayZ + 1.2, P, 28), { tone: "faint" }));
  // the load: a stack of discs, one per unit on this pan
  const perRow = 6;
  for (let i = 0; i < weights; i++) {
    const row = Math.floor(i / perRow), col = i % perRow;
    const wx = x - PAN_R + 7 + col * 6.6, wy = COL[1] - 4 + (row % 2) * 7;
    out.push(S(k.cylinder(wx, wy, 3, trayZ + 2.4 + Math.floor(row / 2) * 2.6, 2.4, P, 18),
      { tone: "hi", lit, crease: "lo" }));
  }
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 44, text: "RNP MIX" }));
  body.push(scale());
  body.push(column());
  body.push(`<g data-part="panL"></g>`);
  body.push(`<g data-part="panR"></g>`);
  body.push(`<g data-part="beam"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "An equal-arm balance on a bench. A turned column on a plinth carries a knife edge; a tapered beam " +
      "rests on it with a pointer hanging over a scale. A pan hangs from each end on three hangers: guide RNA in " +
      "picomoles on the left, Cas9 protein in picomoles on the right, each shown as a stack of disc weights. " +
      "A knurled counter drum on the plinth sets how many million cells the mix is for.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const ARM = ${ARM}, BEAM_Z = ${BEAM_Z}, MAX_TILT = ${MAX_TILT};
const COL = ${JSON.stringify(COL)}, PAN_R = ${PAN_R};
const beamSvg = ${strip(beamSvg)};
const panSvg = ${strip(panSvg)};
`;
}
