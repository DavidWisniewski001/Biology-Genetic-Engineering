/* Fig 3 — The fragment sorter.
   Ch. 4, Table 1 p. 50 and Fig. 2 p. 48.

   The object: a coin sorter. Each amplicon is a disc whose diameter is
   its length, wild type plus its indel. They roll down a chute over a
   graded slot, and each drops into the bin that matches its size. Above
   the bins stands a three-tooth frame gauge: a bin whose offset divides
   by three lands on a tooth and stays in frame, and any other bin falls
   between teeth and is a frameshift. The tally dial counts what fell
   out of frame. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, S, L, D } from "./common.mjs";

export const WIDTH = 660, HEIGHT = 420;

export const SIZES = [];                 // indel sizes the sorter has bins for
for (let s = -20; s <= 5; s++) SIZES.push(s);
export const BIN = 11.5;
const B_X0 = -SIZES.length * BIN / 2;
export const xOfBin = (size) => B_X0 + (SIZES.indexOf(size) + 0.5) * BIN;
export const hasBin = (size) => SIZES.includes(size);

const BIN_Y = 18, BIN_D = 30;
export const BIN_H = 44;                 // full-scale fill height
const CHUTE_Y = -26, CHUTE_D = 26, CHUTE_Z0 = 54, CHUTE_Z1 = 20;
const GAUGE_Z = 62;
const DIAL = [B_X0 + SIZES.length * BIN + 30, -4], DIAL_R = 18, DIAL_Z = 54, DIAL_H = 9;
export const DIAL_TOP = DIAL_Z + DIAL_H, DIAL_RADIUS = DIAL_R, DIAL_AT = DIAL;

const PLATE = { x: B_X0 - 26, y: -58, w: SIZES.length * BIN + 84, d: 128, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [B_X0, CHUTE_Y, CHUTE_Z0 + 16], [B_X0, BIN_Y, BIN_H + 8],
   [B_X0 + SIZES.length * BIN, BIN_Y, BIN_H + 8]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the chute: a sloped pair of rails with a graded slot between them ---- */
function chute() {
  const out = [];
  const steps = 26, x0 = B_X0 - 6, x1 = B_X0 + SIZES.length * BIN + 6;
  // the sloping bed, cut into short treads so it falls from left to right
  for (let i = 0; i < steps; i++) {
    const a = i / steps, b = (i + 1) / steps;
    const z = CHUTE_Z0 + (CHUTE_Z1 - CHUTE_Z0) * a;
    const plan = { x: x0 + (x1 - x0) * a, y: CHUTE_Y, w: (x1 - x0) / steps + 0.4, d: CHUTE_D, r: 0.4 };
    out.push(S(k.slabOf(plan, z - 3, 3, P, 2), { tone: "lo", crease: "none" }));
    void b;
  }
  // the two side rails of the chute, as a stepped stack
  for (const y of [CHUTE_Y - 3.4, CHUTE_Y + CHUTE_D - 0.6]) {
    for (let i = 0; i < steps; i++) {
      const a = i / steps, z = CHUTE_Z0 + (CHUTE_Z1 - CHUTE_Z0) * a;
      const plan = { x: x0 + (x1 - x0) * a, y, w: (x1 - x0) / steps + 0.4, d: 4, r: 0.4 };
      out.push(S(k.slabOf(plan, z - 3, 6, P, 2), { tone: "mid", crease: "none" }));
    }
  }
  // a hopper at the top where the amplicons go in
  const hop = { x: x0 - 14, y: CHUTE_Y - 4, w: 18, d: CHUTE_D + 8, r: 2 };
  out.push(S(k.slabOf(hop, CHUTE_Z0 - 3, 16, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(hop, 3), CHUTE_Z0 + 13, P, 3), { tone: "faint" }));
  out.push(D(k.corners(hop, 3.4).map(([cx, cy]) => at([cx, cy, CHUTE_Z0 + 13])), { size: 0.45, tone: "lo" }));
  for (const x of [x0 - 11, x0 - 11]) out.push(post(P, [x, CHUTE_Y + CHUTE_D / 2], { from: 0, to: CHUTE_Z0 - 3, r: 3 }));
  out.push(post(P, [x1 + 2, CHUTE_Y + CHUTE_D / 2], { from: 0, to: CHUTE_Z1 - 3, r: 3 }));
  out.push(knob(P, [x0 - 5, CHUTE_Y + CHUTE_D / 2], CHUTE_Z0 + 13, { r: 5, h: 4 }));
  return out.join("");
}

/* ---- the bins: one per indel size, with dividers and a size ruler ---- */
function bins() {
  const out = [];
  const bed = { x: B_X0 - 4, y: BIN_Y - 3, w: SIZES.length * BIN + 8, d: BIN_D + 6, r: 1.6 };
  out.push(S(k.slabOf(bed, 0, 3.2, P, 3, 0.5), { tone: "lo" }));
  // short dividers: the bins hold the fills, they do not hide them
  for (let i = 0; i <= SIZES.length; i++) {
    const divider = { x: B_X0 + i * BIN - 0.7, y: BIN_Y, w: 1.4, d: BIN_D, r: 0.3 };
    out.push(S(k.slabOf(divider, 3.2, 7, P, 2, 0.3), { tone: "lo", crease: "none" }));
  }
  // the back wall of the bin block, low enough not to be a bare face
  const back = { x: B_X0 - 4, y: BIN_Y + BIN_D - 2, w: SIZES.length * BIN + 8, d: 2, r: 0.5 };
  out.push(S(k.slabOf(back, 3.2, 7, P, 2, 0.3), { tone: "lo" }));
  // two scale uprights joined by a top rail, for the fills to be read against
  for (const x of [B_X0 - 3.6, B_X0 + SIZES.length * BIN + 0.8]) {
    const up = { x, y: BIN_Y + BIN_D - 2, w: 2.8, d: 2, r: 0.5 };
    out.push(S(k.slabOf(up, 3.2, BIN_H + 5, P, 2, 0.3), { tone: "lo" }));
    out.push(D([at([x + 1.4, BIN_Y + BIN_D - 1, 3.2 + BIN_H + 5]), at([x + 1.4, BIN_Y + BIN_D - 1, 3.2])],
      { size: 0.45, tone: "lo" }));
  }
  const toprail = { x: B_X0 - 3.6, y: BIN_Y + BIN_D - 2, w: SIZES.length * BIN + 8, d: 2, r: 0.5 };
  out.push(S(k.slabOf(toprail, 3.2 + BIN_H + 5, 2.4, P, 2, 0.3), { tone: "lo", crease: "none" }));
  const t2 = k.topTicks(B_X0, B_X0 + SIZES.length * BIN, BIN * 2, 5, BIN_Y + BIN_D - 1.7, 3.2 + BIN_H + 7.4, [1.6, 3], P);
  out.push(L(t2.minor, { tone: "lo" }), L(t2.major, { tone: "mid" }));
  const t = k.topTicks(B_X0 + BIN / 2, B_X0 + (SIZES.length - 0.5) * BIN, BIN, 5, BIN_Y - 2.4, 3.2, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([B_X0 - 2, BIN_Y - 1, 3.2]), at([B_X0 + SIZES.length * BIN + 2, BIN_Y - 1, 3.2])],
    { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* ---- the frame gauge ----
   A comb lying along the front lip of the bins, with a tooth standing in
   every third bin. A fill that rises over a tooth has kept the reading
   frame; a fill in any other bin has not. */
function frameGauge() {
  const out = [];
  const rail = { x: B_X0 - 4, y: BIN_Y - 8.4, w: SIZES.length * BIN + 8, d: 4.4, r: 1 };
  out.push(S(k.slabOf(rail, 3.2, 3.4, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(rail, 3.2 + 1.7, P, 3), { tone: "faint" }));
  out.push(D([at([B_X0 - 2, BIN_Y - 6.2, 6.6]), at([B_X0 + SIZES.length * BIN + 2, BIN_Y - 6.2, 6.6])],
    { size: 0.45, tone: "lo" }));
  for (const size of SIZES) {
    if (((size % 3) + 3) % 3 !== 0) continue;        // a tooth only where the frame is kept
    const x = xOfBin(size);
    out.push(S(k.slabOf({ x: x - 1.6, y: BIN_Y - 7.6, w: 3.2, d: 9.2, r: 0.5 }, 6.6, 6, P, 2, 0.3),
      { tone: "hi", crease: "lo" }));
    out.push(D([at([x, BIN_Y - 3.4, 12.6])], { size: 0.5, tone: "hi" }));
  }
  // a knurled stop at each end of the comb, so the rail ends on something
  for (const x of [B_X0 - 2, B_X0 + SIZES.length * BIN + 2]) {
    out.push(S(k.cylinder(x, BIN_Y - 6.2, 2.4, 6.6, 4.5, P, 16), { tone: "mid" }));
    out.push(L(k.knurl(x, BIN_Y - 6.2, 2.4, 6.6, 11.1, 16, P), { tone: "lo" }));
  }
  return out.join("");
}

/* A bin's fill: a stack of discs whose height is the percent in that bin. */
export function fillSvg(size, pct, outOfFrame) {
  const h = Math.max(0.8, (pct / 100) * BIN_H);
  const x = xOfBin(size);
  const plan = { x: x - BIN / 2 + 1.6, y: BIN_Y + 2.4, w: BIN - 3.2, d: BIN_D - 6, r: 0.4 };
  return S(k.slabOf(plan, 3.2, h, P, 2, 0.3), { tone: outOfFrame ? "hi" : "mid", lit: outOfFrame, crease: "lo" });
}

/* A disc on the chute: its radius is the amplicon's length. */
export function discSvg(size, along, radius) {
  const x0 = B_X0 - 6, x1 = B_X0 + SIZES.length * BIN + 6;
  const x = x0 + (x1 - x0) * along;
  const z = CHUTE_Z0 + (CHUTE_Z1 - CHUTE_Z0) * along;
  return S(k.cylinder(x, CHUTE_Y + CHUTE_D / 2, radius, z, 2.4, P, 24), { tone: "hi", lit: true });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 46, text: "IDAA SORTER" }));
  body.push(bins());
  body.push(`<g data-part="fills"></g>`);
  body.push(frameGauge());
  body.push(chute());
  body.push(`<g data-part="discs"></g>`);
  body.push(post(P, [DIAL[0], DIAL[1]], { from: 0, to: DIAL_Z + 2, r: 4, clampAt: 30 }));
  body.push(dialFace(P, DIAL, DIAL_Z, { r: DIAL_R, h: DIAL_H, count: 50, every: 5, label: "OOF" }));
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A coin sorter for DNA fragments. Amplicons enter a hopper as discs whose diameter is their length, " +
      "roll down a sloping chute and drop into the bin that matches their size, from twenty bases deleted to five " +
      "inserted. A three-tooth gauge stands over the bins with a tooth on every third one, so a bin under a tooth " +
      "keeps the reading frame and every other bin is a frameshift. A dial at the right counts the out-of-frame share.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const SIZES = ${JSON.stringify(SIZES)}, BIN = ${BIN}, B_X0 = ${B_X0};
const BIN_Y = ${BIN_Y}, BIN_D = ${BIN_D}, BIN_H = ${BIN_H};
const CHUTE_Y = ${CHUTE_Y}, CHUTE_D = ${CHUTE_D}, CHUTE_Z0 = ${CHUTE_Z0}, CHUTE_Z1 = ${CHUTE_Z1};
const DIAL = ${JSON.stringify(DIAL)}, DIAL_TOP = ${DIAL_TOP}, DIAL_R = ${DIAL_R};
const xOfBin = (size) => B_X0 + (SIZES.indexOf(size) + 0.5) * BIN;
const hasBin = (size) => SIZES.indexOf(size) >= 0;
const fillSvg = ${strip(fillSvg)};
const discSvg = ${strip(discSvg)};
`;
}
