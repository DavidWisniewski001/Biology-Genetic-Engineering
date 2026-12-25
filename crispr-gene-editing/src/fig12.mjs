/* Fig — The repair template bench.  Ch. 11, Sect. 3 and Notes, pp. 153-184.

   The object: a short length of target on a rail, with the protospacer
   clamped and the PAM in a lit window. A carriage runs along the rail
   carrying the change you want to make. Two lamps stand beside it: one
   says the repaired allele is safe from being cut again, the other says
   Cas9 will come straight back. A block of ninety-six wells at the
   front fills with the clones the chapter says you should expect. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 690, HEIGHT = 420;

export const NBASE = 26;                 // bases on the rail
export const CELL = 9.4;
const RAIL_X0 = -NBASE * CELL / 2 - 34, RAIL_Y = 22, RAIL_D = 24, RAIL_Z = 4;
export const xOfBase = (i) => RAIL_X0 + i * CELL;
export const xMid = (i) => RAIL_X0 + (i + 0.5) * CELL;
export const PAM_AT = 20;                // the PAM occupies bases 20,21,22 (0-based)
const CARR_Z = 26;
const LAMP_OK = [96, -8], LAMP_BAD = [96, -40], LAMP_R = 12;
export const LAMP_GOOD = LAMP_OK, LAMP_RECUT = LAMP_BAD, LAMP_RAD = LAMP_R;
export const PCOLS = 12, PROWS = 8, PW = 7.2;
const P_X0 = -116, P_Y0 = -50;
export const pwX = (c) => P_X0 + (c + 0.5) * PW;
export const pwY = (r) => P_Y0 + (r + 0.5) * PW;

const PLATE = { x: RAIL_X0 - 24, y: -62, w: NBASE * CELL + 180, d: 126, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [RAIL_X0, RAIL_Y, CARR_Z + 26],
   [LAMP_OK[0], LAMP_OK[1], 36], [P_X0 + PCOLS * PW, P_Y0 + PROWS * PW, 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the target rail ---- */
function rail() {
  const out = [];
  const chan = { x: RAIL_X0 - 3, y: RAIL_Y - 3, w: NBASE * CELL + 6, d: RAIL_D + 6, r: 1.6 };
  out.push(S(k.slabOf(chan, 0, RAIL_Z, P, 3, 0.5), { tone: "lo" }));
  for (let i = 0; i < NBASE; i++) {
    const inPam = i >= PAM_AT && i < PAM_AT + 3;
    const plan = { x: xOfBase(i) + 0.5, y: RAIL_Y + 0.6, w: CELL - 1, d: RAIL_D - 1.2, r: 0.6 };
    out.push(S(k.slabOf(plan, RAIL_Z, inPam ? 10 : 7, P, 2, 0.35), { tone: inPam ? "hi" : "mid", crease: "lo" }));
    if (inPam) out.push(L(k.sideSeam(plan, RAIL_Z + 7, P, 2), { tone: "lit" }));
  }
  // the clamp bar along the protospacer
  const bar = { x: xOfBase(0), y: RAIL_Y + RAIL_D + 2, w: PAM_AT * CELL, d: 5, r: 1.2 };
  out.push(S(k.slabOf(bar, 14, 4, P, 3, 0.4), { tone: "mid" }));
  out.push(L(k.sideSeam(bar, 16, P, 3), { tone: "faint" }));
  for (let i = 0; i < PAM_AT; i++) {
    out.push(S(k.cylinder(xMid(i), RAIL_Y + RAIL_D + 1, 1, RAIL_Z + 7, 7, P, 10), { tone: "mid", crease: "none" }));
    out.push(D([at([xMid(i), RAIL_Y + RAIL_D + 1, RAIL_Z + 7])], { size: 0.38, tone: "lo" }));
  }
  // a base ruler
  const t = k.topTicks(xMid(0), xMid(NBASE - 1), CELL, 5, RAIL_Y - 5.2, RAIL_Z, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([RAIL_X0 - 1, RAIL_Y - 3.4, RAIL_Z]), at([RAIL_X0 + NBASE * CELL + 1, RAIL_Y - 3.4, RAIL_Z])],
    { size: 0.45, tone: "lo" }));
  // the gantry the carriage runs on
  for (const px of [RAIL_X0 - 8, RAIL_X0 + NBASE * CELL + 8]) {
    out.push(post(P, [px, RAIL_Y + RAIL_D / 2], { from: 0, to: CARR_Z + 18, r: 2.8 }));
  }
  const beam = { x: RAIL_X0 - 11, y: RAIL_Y + RAIL_D / 2 - 3, w: NBASE * CELL + 22, d: 6, r: 1.3 };
  out.push(S(k.slabOf(beam, CARR_Z + 18, 4.6, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at([RAIL_X0 - 7, RAIL_Y + RAIL_D / 2, CARR_Z + 22.6]),
              at([RAIL_X0 + NBASE * CELL + 7, RAIL_Y + RAIL_D / 2, CARR_Z + 22.6])], { size: 0.45, tone: "lo" }));
  out.push(knob(P, [RAIL_X0 + NBASE * CELL + 8, RAIL_Y + RAIL_D / 2], CARR_Z + 22.6, { r: 4.4, h: 3.4 }));
  return out.join("");
}

/* The carriage carrying the change, hanging from the beam. */
export function carriageSvg() {
  const y = RAIL_Y + RAIL_D / 2;
  const out = [S(k.slabOf({ x: -6, y: y - 5, w: 12, d: 10, r: 1.4 }, CARR_Z + 12, 7, P, 2, 0.4), { tone: "mid" })];
  out.push(S(k.slabOf({ x: -1.4, y: y - 1.4, w: 2.8, d: 2.8, r: 0.5 }, RAIL_Z + 10, CARR_Z + 2 - RAIL_Z - 10, P, 2),
    { tone: "hi", lit: true, crease: "none" }));
  out.push(S(k.slabOf({ x: -3, y: y - 3, w: 6, d: 6, r: 1 }, RAIL_Z + 10, 4, P, 2, 0.3),
    { tone: "hi", lit: true, crease: "lo" }));
  out.push(D([at([0, y, RAIL_Z + 10]), at([0, y, CARR_Z + 19])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* ---- two verdict lamps ---- */
function lamp([x, y], text) {
  const out = [S(k.slabOf({ x: x - 12, y: y - 10, w: 24, d: 20, r: 2 }, 0, 7, P, 3, 0.5), { tone: "mid" })];
  out.push(D(k.corners({ x: x - 12, y: y - 10, w: 24, d: 20, r: 2 }, 3).map(([cx, cy]) => at([cx, cy, 7])),
    { size: 0.42, tone: "lo" }));
  out.push(S(k.cylinder(x, y, 6, 7, 10, P, 24), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, LAMP_R, 17, 5, P, 44, 0.6), { tone: "mid", crease: "lo" }));
  out.push(L(k.knurl(x, y, LAMP_R, 17, 22, 40, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, LAMP_R - 2.4, 22, P, 40), { tone: "lo" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + LAMP_R + 6], 7, P, "x"), text,
    { size: 2.4, tone: "lo", anchor: "middle" }));
  return out.join("");
}

export function lensSvg([x, y], on, tone) {
  return S(k.cylinder(x, y, LAMP_R - 3.2, 22, 1.6, P, 36), { tone: on ? "hi" : "lo", lit: on, crease: "none" }) +
    L(k.lineOnTop([x - LAMP_R + 5.4, y], [x + LAMP_R - 5.4, y], 23.6, P), { tone: on ? tone : "faint" }) +
    L(k.lineOnTop([x, y - LAMP_R + 5.4], [x, y + LAMP_R - 5.4], 23.6, P), { tone: on ? tone : "faint" }) +
    D([at([x - LAMP_R + 5.4, y, 23.6]), at([x + LAMP_R - 5.4, y, 23.6]),
       at([x, y - LAMP_R + 5.4, 23.6]), at([x, y + LAMP_R - 5.4, 23.6])],
      { size: 0.4, tone: on ? "hi" : "lo" });
}

/* ---- the 96-well block ---- */
function wellBlock() {
  const out = [];
  const bed = { x: P_X0 - 4, y: P_Y0 - 4, w: PCOLS * PW + 8, d: PROWS * PW + 8, r: 2 };
  out.push(S(k.slabOf(bed, 0, 5, P, 3, 0.5), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(bed, 2.4), 5, P, 3), { tone: "faint" }));
  for (let r = 0; r < PROWS; r++) for (let c = 0; c < PCOLS; c++) {
    out.push(L(k.ring(pwX(c), pwY(r), 2.6, 5, P, 12), { tone: "lo" }));
  }
  out.push(D(k.corners(bed, 2.6).map(([cx, cy]) => at([cx, cy, 5])), { size: 0.4, tone: "lo" }));
  return out.join("");
}

export function wellFillSvg(r, c, kind) {
  return S(k.cylinder(pwX(c), pwY(r), 2.2, 5, 3, P, 12),
    { tone: kind === "snv" ? "hi" : "mid", lit: kind === "snv", crease: "lo" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 46, text: "ssODN" }));
  body.push(rail());
  body.push(`<g data-part="carriage"></g>`);
  body.push(wellBlock());
  body.push(`<g data-part="wells"></g>`);
  body.push(lamp(LAMP_OK, "BLOCKED"));
  body.push(`<g data-part="lensOk"></g>`);
  body.push(lamp(LAMP_BAD, "RE-CUT"));
  body.push(`<g data-part="lensBad"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A short length of target on a rail, one block per base, with the three PAM bases standing taller " +
      "and lit, and a clamp of twenty spring fingers over the protospacer. A carriage hangs from a gantry " +
      "above and carries the change being made; it runs along the rail to any base. Two lamps stand at the " +
      "right, one for a repaired allele that is safe and one for one that will be cut again. A block of " +
      "ninety-six wells at the front fills with the clones to expect.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const NBASE = ${NBASE}, CELL = ${CELL}, RAIL_X0 = ${RAIL_X0}, RAIL_Y = ${RAIL_Y}, RAIL_D = ${RAIL_D}, RAIL_Z = ${RAIL_Z};
const PAM_AT = ${PAM_AT}, CARR_Z = ${CARR_Z};
const LAMP_OK = ${JSON.stringify(LAMP_OK)}, LAMP_BAD = ${JSON.stringify(LAMP_BAD)}, LAMP_R = ${LAMP_R};
const PCOLS = ${PCOLS}, PROWS = ${PROWS}, PW = ${PW}, P_X0 = ${P_X0}, P_Y0 = ${P_Y0};
const xOfBase = (i) => RAIL_X0 + i * CELL;
const xMid = (i) => RAIL_X0 + (i + 0.5) * CELL;
const pwX = (c) => P_X0 + (c + 0.5) * PW;
const pwY = (r) => P_Y0 + (r + 0.5) * PW;
const carriageSvg = ${strip(carriageSvg)};
const lensSvg = ${strip(lensSvg)};
const wellFillSvg = ${strip(wellFillSvg)};
`;
}
