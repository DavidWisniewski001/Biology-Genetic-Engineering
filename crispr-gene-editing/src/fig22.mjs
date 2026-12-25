/* Fig — The coverage ledger.  Ch. 21, Subheading 3.4 and Notes 10-11, pp. 341-348.

   The object: a hopper of cells pouring through a transduction gate onto a coverage
   beam. The gate only lets through the share of cells that actually take up a vector,
   and some of those take up more than one — a second comb at the front counts them.
   The beam carries a fixed datum at the chapter's 500× baseline: the block either
   reaches it or it does not, and no amount of cells seeded instead of transduced
   will move it. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, columnBody, binRow, S, L, D } from "./common.mjs";

export const WIDTH = 710, HEIGHT = 440;

export const HOP = [-166, -52], HOP_W = 26, HOP_D = 22, HOP_Z = 80;
export const CELL_MAX = 3.2e8;
export const cellZ = (n) => 6 + Math.min(1, Math.max(0, n / CELL_MAX)) * (HOP_Z - 14);

export const GATE_X = -112, GATE_Y = -56, GATE_W = 56, GATE_D = 30, GATE_Z = 46;
export const SIEVE = 7;                       // slots in the gate

export const BEAM_X0 = -40, BEAM_Y = -52, BEAM_W = 184, BEAM_D = 24, BEAM_Z = 7;
export const COV_MAX = 1400;
export const covToLen = (c) => Math.max(1.5, Math.min(1, c / COV_MAX) * BEAM_W);
export const DATUM = 500;

export const COMB_X0 = -40, COMB_Y = 40, COMB_N = 5, COMB_P = 24, COMB_H = 40;
export const combX = (i) => COMB_X0 + i * COMB_P;

export const DIAL_AT = [128, 48], DIAL_R = 17, DIAL_Z = 34;

const PLATE = { x: HOP[0] - 28, y: GATE_Y - 28, w: 380, d: 184, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [HOP[0], HOP[1], HOP_Z + 12], [HOP[0] + HOP_W, HOP[1] + HOP_D, HOP_Z + 12],
   [GATE_X, GATE_Y, GATE_Z + 10], [BEAM_X0 + BEAM_W, BEAM_Y, 26],
   [COMB_X0 + (COMB_N - 1) * COMB_P, COMB_Y, COMB_H + 12],
   [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1], DIAL_Z + 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the cell hopper ---- */
function hopper() {
  const out = [];
  out.push(S(k.slabOf({ x: HOP[0] - 7, y: HOP[1] - 6, w: HOP_W + 14, d: HOP_D + 12, r: 3 },
    0, 6, P, 3, 0.6), { tone: "lo" }));
  out.push(columnBody(P, { x: HOP[0], y: HOP[1], w: HOP_W, d: HOP_D, from: 6, to: HOP_Z }));
  for (let g = 1; g <= 7; g++) {
    out.push(L(k.sideSeam({ x: HOP[0], y: HOP[1], w: HOP_W, d: HOP_D, r: 1.4 },
      6 + (HOP_Z - 6) * g / 8, P, 3), { tone: g % 2 ? "faint" : "lo" }));
  }
  // the spout, reaching the gate
  out.push(S(k.slabOf({ x: HOP[0] + HOP_W - 2, y: HOP[1] + HOP_D / 2 - 4, w: 22, d: 8, r: 1.5 },
    14, 6, P, 2, 0.4), { tone: "mid" }));
  out.push(D([at([HOP[0] + HOP_W + 20, HOP[1] + HOP_D / 2, 20])], { size: 0.5, tone: "mid" }));
  out.push(labelPlate(P, { x: HOP[0] - 6, y: HOP[1] + HOP_D + 10, w: 50, d: 12, text: "CELLS" }));
  return out.join("");
}
export function hopperFill(n, lit) {
  const z = cellZ(n);
  const plan = { x: HOP[0] - 2.4, y: HOP[1] - 2, w: HOP_W + 4.8, d: HOP_D + 4, r: 1.2 };
  return [S(k.slabOf(plan, z, 4, P, 2, 0.4), { tone: lit ? "lit" : "hi" }),
          D([at([HOP[0] + HOP_W / 2, HOP[1] + HOP_D + 2, z + 4])], { size: 0.5, tone: "hi" })].join("");
}

/* ---- the transduction gate ---- */
function gate() {
  const out = [];
  const base = { x: GATE_X - 6, y: GATE_Y - 6, w: GATE_W + 12, d: GATE_D + 12, r: 3 };
  out.push(S(k.slabOf(base, 0, 6, P, 3, 0.6), { tone: "lo" }));
  for (const x of [GATE_X - 3, GATE_X + GATE_W + 3]) {
    out.push(post(P, [x, GATE_Y + GATE_D / 2], { from: 6, to: GATE_Z, r: 3 }));
  }
  const head = { x: GATE_X - 5, y: GATE_Y - 2, w: GATE_W + 10, d: GATE_D + 4, r: 2 };
  out.push(S(k.slabOf(head, GATE_Z - 10, 9, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.sideSeam(head, GATE_Z - 5.5, P, 3), { tone: "faint" }));
  // the sieve slots, closed slots so no line end floats
  for (let i = 0; i < SIEVE; i++) {
    const x = GATE_X + 2 + i * (GATE_W - 4) / SIEVE;
    out.push(L(k.planOutline({ x, y: GATE_Y + 2, w: (GATE_W - 4) / SIEVE - 3, d: GATE_D, r: 0.8 },
      GATE_Z - 1, P, 3), { tone: "faint" }));
  }
  out.push(labelPlate(P, { x: GATE_X, y: base.y + base.d + 3, w: 56, d: 12, text: "MOI" }));
  return out.join("");
}
/* The share of cells getting through, as blocks under the open slots. Rebuilt live. */
export function throughGate(frac, multiple) {
  const open = Math.round(Math.max(0, Math.min(1, frac)) * SIEVE);
  const multi = Math.round(Math.max(0, Math.min(1, multiple)) * open);
  const out = [];
  for (let i = 0; i < open; i++) {
    const x = GATE_X + 2 + i * (GATE_W - 4) / SIEVE;
    const plan = { x, y: GATE_Y + 2, w: (GATE_W - 4) / SIEVE - 3, d: GATE_D, r: 0.8 };
    out.push(S(k.slabOf(plan, 6, i < open - multi ? 10 : 18, P, 1.5, 0.3),
      { tone: i < open - multi ? "lit" : "hi" }));
    out.push(D([at([x + plan.w / 2, GATE_Y + 2 + GATE_D / 2, 6 + (i < open - multi ? 10 : 18)])],
      { size: 0.42, tone: "lo" }));
  }
  return out.join("");
}

/* ---- the coverage beam, with the 500x datum ---- */
function coverageBeam() {
  const out = [];
  const bed = { x: BEAM_X0 - 7, y: BEAM_Y - 6, w: BEAM_W + 14, d: BEAM_D + 12, r: 3 };
  out.push(S(k.slabOf(bed, 0, BEAM_Z, P, 3, 0.6), { tone: "lo" }));
  for (const y of [BEAM_Y - 5, BEAM_Y + BEAM_D + 1]) {
    out.push(S(k.slabOf({ x: BEAM_X0 - 6, y, w: BEAM_W + 12, d: 4, r: 0.8 }, BEAM_Z, 4, P, 1.5, 0.3),
      { tone: "lo", crease: "none" }));
  }
  const t = k.topTicks(BEAM_X0, BEAM_X0 + BEAM_W, BEAM_W / 28, 4, bed.y + bed.d - 3.4, BEAM_Z,
    [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([BEAM_X0, bed.y + bed.d - 1.4, BEAM_Z]),
              at([BEAM_X0 + BEAM_W, bed.y + bed.d - 1.4, BEAM_Z])], { size: 0.45, tone: "lo" }));
  // the datum: a fixed stop standing across the beam at 500x
  const dx = BEAM_X0 + covToLen(DATUM);
  out.push(S(k.slabOf({ x: dx - 2, y: BEAM_Y - 5, w: 4, d: BEAM_D + 10, r: 0.6 }, BEAM_Z, 20, P, 1.5, 0.4),
    { tone: "mid" }));
  out.push(L(k.sideSeam({ x: dx - 2, y: BEAM_Y - 5, w: 4, d: BEAM_D + 10, r: 0.6 }, BEAM_Z + 10, P, 3),
    { tone: "faint" }));
  out.push(D([at([dx, BEAM_Y - 5, BEAM_Z + 20]), at([dx, BEAM_Y + BEAM_D + 5, BEAM_Z + 20])],
    { size: 0.5, tone: "mid" }));
  out.push(labelPlate(P, { x: BEAM_X0, y: bed.y + bed.d + 3, w: 74, d: 12, text: "COVERAGE" }));
  return out.join("");
}
export function coverageBlock(cov, meets) {
  const len = covToLen(cov);
  const body = { x: BEAM_X0, y: BEAM_Y, w: len, d: BEAM_D, r: 1.2 };
  const out = [S(k.slabOf(body, BEAM_Z, 9, P, 2, 0.5), { tone: meets ? "lit" : "hi" })];
  for (let r = 1; r <= 3; r++) {
    const ry = BEAM_Y + BEAM_D * r / 4;
    out.push(L(k.lineOnTop([body.x, ry], [body.x + body.w, ry], BEAM_Z + 9, P), { tone: "faint" }));
  }
  return out.join("");
}

/* ---- the multiplicity comb ---- */
function comb() {
  const out = [];
  const bed = { x: COMB_X0 - 14, y: COMB_Y - 7, w: (COMB_N - 1) * COMB_P + 28, d: 24, r: 3 };
  out.push(S(k.slabOf(bed, 0, 5, P, 3, 0.6), { tone: "lo" }));
  out.push(binRow(P, { x: COMB_X0 - 12, y: COMB_Y - 4, count: COMB_N, pitch: COMB_P,
                       w: COMB_P, d: 16, h: 5 }));
  const t = k.topTicks(COMB_X0 - 12, COMB_X0 - 12 + COMB_N * COMB_P, COMB_P, 1,
    bed.y + bed.d - 3.4, 5, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([COMB_X0 - 12, bed.y + bed.d - 1.4, 5]),
              at([COMB_X0 - 12 + COMB_N * COMB_P, bed.y + bed.d - 1.4, 5])], { size: 0.45, tone: "lo" }));
  out.push(labelPlate(P, { x: COMB_X0, y: bed.y + bed.d + 3, w: 86, d: 12, text: "VECTORS PER CELL" }));
  return out.join("");
}
export function combBar(i, frac, lit) {
  const x = combX(i), h = Math.max(0.8, frac * COMB_H);
  const plan = { x: x - COMB_P / 2 + 3, y: COMB_Y - 2, w: COMB_P - 6, d: 12, r: 0.6 };
  return [S(k.slabOf(plan, 5, h, P, 1.5, 0.3), { tone: lit ? "lit" : "hi" }),
          D([at([x, COMB_Y + 4, 5 + h])], { size: 0.45, tone: lit ? "lit" : "lo" })].join("");
}

export function moiNeedle(frac) {
  return needlePath(P, DIAL_AT, DIAL_Z + 9, DIAL_R - 3, frac * 0.75 + 0.125);
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + 8, w: 140 }));
  body.push(coverageBeam());
  body.push(`<g data-part="block"></g>`);
  body.push(hopper());
  body.push(`<g data-part="hopper"></g>`);
  body.push(gate());
  body.push(`<g data-part="gate"></g>`);
  body.push(comb());
  body.push(`<g data-part="comb"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "MOI" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] - DIAL_R - 8, DIAL_AT[1] + 7], DIAL_Z - 10, { r: 5.5 }));
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A tall slotted hopper on a base at the back left of a bench, with a float inside it and a " +
      "spout reaching a gate. The gate is a head on two posts over a base, pierced by a row of closed " +
      "slots, with blocks of two different heights standing under the open ones. Behind runs a finely " +
      "ruled beam carrying a single block and a fixed stop standing across it. At the front, a row of " +
      "bins with bars, and a dial on a post.",
    body
  });
}

export function liveSource() {
  return [
    `const HOP=${JSON.stringify(HOP)}, HOP_W=${HOP_W}, HOP_D=${HOP_D}, HOP_Z=${HOP_Z},`,
    `  CELL_MAX=${CELL_MAX}, GATE_X=${GATE_X}, GATE_Y=${GATE_Y}, GATE_W=${GATE_W},`,
    `  GATE_D=${GATE_D}, GATE_Z=${GATE_Z}, SIEVE=${SIEVE}, BEAM_X0=${BEAM_X0}, BEAM_Y=${BEAM_Y},`,
    `  BEAM_W=${BEAM_W}, BEAM_D=${BEAM_D}, BEAM_Z=${BEAM_Z}, COV_MAX=${COV_MAX}, DATUM=${DATUM},`,
    `  COMB_X0=${COMB_X0}, COMB_Y=${COMB_Y}, COMB_N=${COMB_N}, COMB_P=${COMB_P}, COMB_H=${COMB_H},`,
    `  DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z};`,
    `const P = ${JSON.stringify(P)};`,
    `const cellZ = ${cellZ.toString()};`,
    `const covToLen = ${covToLen.toString()};`,
    `const combX = ${combX.toString()};`,
    `const hopperFill = ${hopperFill.toString().replace(/\bk\./g, "")};`,
    `const throughGate = ${throughGate.toString().replace(/\bk\./g, "")};`,
    `const coverageBlock = ${coverageBlock.toString().replace(/\bk\./g, "")};`,
    `const combBar = ${combBar.toString().replace(/\bk\./g, "")};`
  ].join("\n");
}
