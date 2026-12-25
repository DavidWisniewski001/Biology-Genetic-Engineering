/* Fig — The outcome board.  Ch. 18, Sects. 2-5, pp. 289-300.

   The object: one column gauge per published study, each float standing at the
   editing rate that study reported. In front of them runs a repopulation track:
   a block whose length is the corrected fraction of the liver, driven by a crank
   that turns the weeks. Where corrected cells grow better than their neighbours,
   a float barely off the floor still fills the track. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, columnBody, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 440;

export const COLS = 9, COL_X0 = -186, COL_Y = -62, COL_P = 26, COL_W = 13, COL_D = 11;
export const COL_Z = 76;
export const colAt = (i) => [COL_X0 + i * COL_P, COL_Y];
export const pctZ = (p) => 6 + Math.min(1, Math.max(0, p / 100)) * (COL_Z - 14);

export const TRACK_X0 = -186, TRACK_Y = 44, TRACK_W = 236, TRACK_D = 26, TRACK_Z = 6;
export const fracToLen = (f) => Math.max(1.5, Math.min(1, f) * TRACK_W);

export const CRANK = [94, -36], CRANK_R = 19, CRANK_Z = 30;
export const DIAL_AT = [94, 30], DIAL_R = 17, DIAL_Z = 34;

const PLATE = { x: COL_X0 - 26, y: COL_Y - 26, w: 346, d: 186, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [COL_X0, COL_Y, COL_Z + 12], [COL_X0 + (COLS - 1) * COL_P + COL_W, COL_Y, COL_Z + 12],
   [TRACK_X0, TRACK_Y + TRACK_D, 20], [TRACK_X0 + TRACK_W, TRACK_Y, 20],
   [CRANK[0] + CRANK_R + 10, CRANK[1], CRANK_Z + 12],
   [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1], DIAL_Z + 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 47 });

const at = (p) => k.iso(p, P);

/* ---- the bank of study gauges ---- */
function gauges() {
  const out = [];
  const bed = { x: COL_X0 - 9, y: COL_Y - 8, w: (COLS - 1) * COL_P + COL_W + 18, d: COL_D + 16, r: 3 };
  out.push(S(k.slabOf(bed, 0, 6, P, 3, 0.6), { tone: "lo" }));
  for (let i = COLS - 1; i >= 0; i--) {
    const [x, y] = colAt(i);
    out.push(columnBody(P, { x, y, w: COL_W, d: COL_D, from: 6, to: COL_Z }));
    // a percentage scale down the near face
    for (let g = 0; g <= 4; g++) {
      out.push(L(k.sideSeam({ x, y, w: COL_W, d: COL_D, r: 1.4 }, pctZ(g * 25), P, 3),
        { tone: g % 2 ? "faint" : "lo" }));
    }
    out.push(D([at([x + COL_W / 2, y + COL_D - 1.6, COL_Z])], { size: 0.45, tone: "lo" }));
  }
  out.push(labelPlate(P, { x: COL_X0 - 4, y: bed.y + bed.d + 3, w: 64, d: 12, text: "% EDITED" }));
  return out.join("");
}

/* One study's float. Rebuilt live. */
export function float(i, percent, lit) {
  const [x, y] = colAt(i), z = pctZ(percent);
  const plan = { x: x - 2.6, y: y - 2.2, w: COL_W + 5.2, d: COL_D + 4.4, r: 1.2 };
  return [S(k.slabOf(plan, z, 4, P, 2, 0.4), { tone: lit ? "lit" : "hi" }),
          D([at([x + COL_W / 2, y + COL_D + 2.2, z + 4])], { size: 0.5, tone: lit ? "lit" : "lo" })].join("");
}

/* ---- the repopulation track ---- */
function track() {
  const out = [];
  const bed = { x: TRACK_X0 - 7, y: TRACK_Y - 6, w: TRACK_W + 14, d: TRACK_D + 12, r: 3 };
  out.push(S(k.slabOf(bed, 0, TRACK_Z, P, 3, 0.6), { tone: "lo" }));
  for (const y of [TRACK_Y - 5, TRACK_Y + TRACK_D + 1]) {
    out.push(S(k.slabOf({ x: TRACK_X0 - 6, y, w: TRACK_W + 12, d: 4, r: 0.8 }, TRACK_Z, 4, P, 1.5, 0.3),
      { tone: "lo", crease: "none" }));
  }
  const t = k.topTicks(TRACK_X0, TRACK_X0 + TRACK_W, TRACK_W / 20, 5, bed.y + bed.d - 3.6,
    TRACK_Z, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([TRACK_X0, bed.y + bed.d - 1.4, TRACK_Z]),
              at([TRACK_X0 + TRACK_W, bed.y + bed.d - 1.4, TRACK_Z])], { size: 0.45, tone: "lo" }));
  out.push(labelPlate(P, { x: TRACK_X0, y: bed.y + bed.d + 3, w: 78, d: 12, text: "CORRECTED LIVER" }));
  return out.join("");
}

/* The corrected block in the track, and a tick where it started. Rebuilt live. */
export function corrected(frac, start) {
  const len = fracToLen(frac);
  const body = { x: TRACK_X0, y: TRACK_Y, w: len, d: TRACK_D, r: 1.2 };
  const out = [S(k.slabOf(body, TRACK_Z, 9, P, 2, 0.5), { tone: "lit" })];
  for (let r = 1; r <= 3; r++) {
    const ry = TRACK_Y + TRACK_D * r / 4;
    out.push(L(k.lineOnTop([body.x, ry], [body.x + body.w, ry], TRACK_Z + 9, P), { tone: "faint" }));
  }
  // a small post marking where it began
  const sx = TRACK_X0 + fracToLen(start);
  out.push(S(k.cylinder(sx, TRACK_Y + TRACK_D + 4, 1.6, TRACK_Z, 13, P, 12), { tone: "mid" }));
  out.push(D([at([sx, TRACK_Y + TRACK_D + 4, TRACK_Z + 13])], { size: 0.5, tone: "mid" }));
  return out.join("");
}

/* ---- the week crank ---- */
function crank() {
  const out = [S(k.cylinder(CRANK[0], CRANK[1], CRANK_R + 4, 0, 5, P, 44), { tone: "lo" })];
  out.push(S(k.cylinder(CRANK[0], CRANK[1], CRANK_R, 5, CRANK_Z - 5, P, 44), { tone: "mid" }));
  out.push(L(k.knurl(CRANK[0], CRANK[1], CRANK_R, 5, CRANK_Z, 60, P, 0.4), { tone: "lo" }));
  out.push(L(k.sideArc(CRANK[0], CRANK[1], CRANK_R, 5, P, 32), { tone: "faint" }));
  out.push(L(k.ring(CRANK[0], CRANK[1], CRANK_R - 2.4, CRANK_Z, P, 44), { tone: "lo" }));
  out.push(L(k.ring(CRANK[0], CRANK[1], CRANK_R - 3.4, CRANK_Z, P, 44), { tone: "faint" }));
  const t = k.radialTicks(CRANK[0], CRANK[1], CRANK_R - 3.4, 26, 2, CRANK_Z, [1.4, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(L(k.ring(CRANK[0], CRANK[1], 1.6, CRANK_Z, P, 14), { tone: "mid" }));
  out.push(labelPlate(P, { x: CRANK[0] - 24, y: CRANK[1] - CRANK_R - 15, w: 48, d: 12, text: "WEEKS" }));
  return out.join("");
}
export function crankHandle(frac) {
  const a = frac * Math.PI * 2;
  const hx = CRANK[0] + Math.sin(a) * (CRANK_R - 7), hy = CRANK[1] - Math.cos(a) * (CRANK_R - 7);
  return [S(k.cylinder(hx, hy, 3, CRANK_Z, 7, P, 18), { tone: "lit" }),
          L(k.ring(hx, hy, 3, CRANK_Z + 7, P, 18), { tone: "faint" }),
          D([at([hx, hy, CRANK_Z + 7])], { size: 0.55, tone: "lit" })].join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + PLATE.d - 14, w: 150 }));
  body.push(gauges());
  body.push(`<g data-part="floats"></g>`);
  body.push(crank());
  body.push(`<g data-part="handle"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "GROWTH" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1] + 7], DIAL_Z - 10, { r: 5.5 }));
  body.push(track());
  body.push(`<g data-part="track"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A row of nine slotted column gauges on a bed across the back of a bench, each with a float " +
      "standing at a different height and a percentage scale notched down its face. In front runs a long " +
      "ruled track holding a single block, with a small post marking where that block started. To the " +
      "right, a large knurled crank with a handle on its face, and a dial on a post.",
    body
  });
}

export function liveSource() {
  return [
    `const COLS=${COLS}, COL_X0=${COL_X0}, COL_Y=${COL_Y}, COL_P=${COL_P}, COL_W=${COL_W},`,
    `  COL_D=${COL_D}, COL_Z=${COL_Z}, TRACK_X0=${TRACK_X0}, TRACK_Y=${TRACK_Y}, TRACK_W=${TRACK_W},`,
    `  TRACK_D=${TRACK_D}, TRACK_Z=${TRACK_Z}, CRANK=${JSON.stringify(CRANK)}, CRANK_R=${CRANK_R},`,
    `  CRANK_Z=${CRANK_Z}, DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z};`,
    `const P = ${JSON.stringify(P)};`,
    `const colAt = ${colAt.toString()};`,
    `const pctZ = ${pctZ.toString()};`,
    `const fracToLen = ${fracToLen.toString()};`,
    `const float = ${float.toString().replace(/\bk\./g, "")};`,
    `const corrected = ${corrected.toString().replace(/\bk\./g, "")};`,
    `const crankHandle = ${crankHandle.toString().replace(/\bk\./g, "")};`
  ].join("\n");
}
