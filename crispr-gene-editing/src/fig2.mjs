/* Fig 2 — The decomposition comparator.
   Ch. 3, Sects. 3.4-3.5 and Notes 9-12, pp. 37-42.

   The object: a comparator press. The mixed Sanger trace arrives on a
   strip at the back. A magazine holds one model slide per indel size,
   each able to shift along the strip by its own number of bases. The
   press stacks the slides it needs until their sum matches the strip;
   how well it matches is read on the residual dial, which is R-squared.
   Two jaws set the decomposition window, and the comb at the front
   shows how much of each slide the press used: the indel spectrum.
   Slides outside the magazine's range cannot be stacked, which is why
   a large indel collapses the dial. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, S, L, D } from "./common.mjs";

export const WIDTH = 660, HEIGHT = 420;

export const MAXN = 20;                       // magazine holds -20..+20
export const SLOTS = MAXN * 2 + 1;
export const SLOT = 6.2;                      // pitch of one model slot
const MAG_X0 = -SLOTS * SLOT / 2;
const MAG_Y = -6, MAG_D = 24;
export const xOfSlot = (i) => MAG_X0 + (i + MAXN) * SLOT;   // i is the indel size

const STRIP_Y = -40, STRIP_D = 20, STRIP_H = 5;
const COMB_Y = 30, COMB_D = 22;
export const COMB_H = 40;                     // full-scale bar height
const DIAL_R = 19, DIAL_Z = 60, DIAL_H = 9;
const DIAL = [SLOTS * SLOT / 2 + 30, 2];
export const DIAL_TOP = DIAL_Z + DIAL_H, DIAL_RADIUS = DIAL_R;

const PLATE = { x: MAG_X0 - 26, y: -56, w: SLOTS * SLOT + 86, d: 128, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [0, 0, DIAL_TOP + 8], [MAG_X0, COMB_Y, COMB_H + 6],
   [MAG_X0 + SLOTS * SLOT, COMB_Y, COMB_H + 6]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the trace strip: the composite Sanger signal, as a stepped rail ---- */
function strip() {
  const plan = { x: MAG_X0 - 4, y: STRIP_Y, w: SLOTS * SLOT + 8, d: STRIP_D, r: 1.6 };
  const out = [S(k.slabOf(plan, 0, STRIP_H, P, 3, 0.5), { tone: "mid" })];
  out.push(L(k.planOutline(k.insetPlan(plan, 3), STRIP_H, P, 3), { tone: "faint" }));
  // four channel lanes, one per base, scored along the strip
  for (let c = 1; c < 4; c++) {
    const y = STRIP_Y + 3 + (c * (STRIP_D - 6)) / 4;
    out.push(L(k.lineOnTop([MAG_X0 - 1, y], [MAG_X0 + SLOTS * SLOT + 1, y], STRIP_H, P), { tone: "faint" }));
  }
  out.push(D([at([MAG_X0 - 1, STRIP_Y + 3, STRIP_H]), at([MAG_X0 + SLOTS * SLOT + 5, STRIP_Y + 3, STRIP_H]),
              at([MAG_X0 - 1, STRIP_Y + STRIP_D - 3, STRIP_H]), at([MAG_X0 + SLOTS * SLOT + 5, STRIP_Y + STRIP_D - 3, STRIP_H])],
             { size: 0.42, tone: "lo" }));
  const t = k.topTicks(MAG_X0 + SLOT / 2, MAG_X0 + (SLOTS - 0.5) * SLOT, SLOT, 5,
                       STRIP_Y + STRIP_D - 4.4, STRIP_H, [1.6, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

/* ---- the magazine: one slot per modelled indel size ---- */
function magazine() {
  const out = [];
  const bed = { x: MAG_X0 - 4, y: MAG_Y - 3, w: SLOTS * SLOT + 8, d: MAG_D + 6, r: 1.6 };
  out.push(S(k.slabOf(bed, 0, 3.4, P, 3, 0.5), { tone: "lo" }));
  // dividers between slots
  for (let i = 0; i <= SLOTS; i++) {
    out.push(S(k.slabOf({ x: MAG_X0 + i * SLOT - 0.6, y: MAG_Y, w: 1.2, d: MAG_D, r: 0.3 }, 3.4, 3, P, 2),
      { tone: "lo", crease: "none" }));
  }
  // the zero slot, marked
  out.push(L(k.planOutline({ x: xOfSlot(0) + 1, y: MAG_Y + 1.5, w: SLOT - 2, d: MAG_D - 3, r: 0.5 }, 3.4, P, 2),
    { tone: "hi" }));
  const t = k.topTicks(MAG_X0 + SLOT / 2, MAG_X0 + (SLOTS - 0.5) * SLOT, SLOT, 5,
                       MAG_Y + MAG_D + 1.4, 3.4, [1.6, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([MAG_X0 - 2, MAG_Y + MAG_D + 2, 3.4]), at([MAG_X0 + SLOTS * SLOT + 2, MAG_Y + MAG_D + 2, 3.4])],
    { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* One model slide: a thin plate standing in its slot, shifted along the
   strip by its own indel size. Live code sets its height and shift. */
export function slideSvg(i) {
  const x = xOfSlot(i) + 1.2, plan = { x, y: MAG_Y + 2, w: SLOT - 2.4, d: MAG_D - 4, r: 0.5 };
  const lit = i === 0;
  return S(k.slabOf(plan, 6.4, 7, P, 2, 0.3), { tone: lit ? "hi" : "mid", crease: "lo" });
}

/* ---- the window jaws: two carriages on a lead screw ---- */
function jaw(side) {
  const out = [];
  const plan = { x: -3.4, y: STRIP_Y - 11, w: 6.8, d: STRIP_D + 22, r: 1.2 };
  out.push(S(k.slabOf(plan, 0, 16, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(plan, 11, P, 3), { tone: "faint" }));
  // a pointer finger reaching onto the strip
  out.push(S(k.slabOf({ x: side < 0 ? 0 : -3.2, y: STRIP_Y + 2, w: 3.2, d: STRIP_D - 4, r: 0.4 }, 16, 2.2, P, 2),
    { tone: "hi", lit: true, crease: "none" }));
  out.push(D([at([0, STRIP_Y + 2, 18.2]), at([0, STRIP_Y + STRIP_D - 2, 18.2])], { size: 0.45, tone: "hi" }));
  out.push(knob(P, [0, STRIP_Y - 8], 16, { r: 4.2, h: 3.4 }));
  return out.join("");
}

/* ---- the spectrum comb: one bin per indel size, bar height is percent ---- */
function comb() {
  const out = [];
  const bed = { x: MAG_X0 - 4, y: COMB_Y, w: SLOTS * SLOT + 8, d: COMB_D, r: 1.6 };
  out.push(S(k.slabOf(bed, 0, 3, P, 3, 0.5), { tone: "lo" }));
  for (let i = 0; i <= SLOTS; i++) {
    out.push(S(k.slabOf({ x: MAG_X0 + i * SLOT - 0.5, y: COMB_Y + 1, w: 1, d: COMB_D - 2, r: 0.3 }, 3, 2, P, 2),
      { tone: "lo", crease: "none" }));
  }
  // two slim scale uprights the bars are read against, one at each end,
  // joined by a thin top rail so neither post ends in the air
  const SY = COMB_Y + COMB_D - 2.2;
  for (const x of [MAG_X0 - 3.4, MAG_X0 + SLOTS * SLOT + 0.6]) {
    const up = { x, y: SY, w: 2.8, d: 2.2, r: 0.5 };
    out.push(S(k.slabOf(up, 3, COMB_H + 5, P, 2, 0.3), { tone: "lo" }));
    const st = k.topTicks(3 + 2, 3 + COMB_H, COMB_H / 10, 5, SY + 0.4, 0, [1.8, 3.4], P, "x");
    void st;
    out.push(D([at([x + 1.4, SY + 1.1, 3 + COMB_H + 5]), at([x + 1.4, SY + 1.1, 3])], { size: 0.45, tone: "lo" }));
  }
  const rail = { x: MAG_X0 - 3.4, y: SY, w: SLOTS * SLOT + 7.4, d: 2.2, r: 0.5 };
  out.push(S(k.slabOf(rail, 3 + COMB_H + 5, 2.4, P, 2, 0.3), { tone: "lo", crease: "none" }));
  // percent ticks hanging from the top rail
  const t2 = k.topTicks(MAG_X0, MAG_X0 + SLOTS * SLOT, SLOT * 2, 5, SY + 0.3, 3 + COMB_H + 7.4, [1.6, 3], P);
  out.push(L(t2.minor, { tone: "lo" }), L(t2.major, { tone: "mid" }));
  return out.join("");
}

export function barSvg(i, pct, lit) {
  const h = Math.max(0.6, (pct / 100) * COMB_H);
  const plan = { x: xOfSlot(i) + 1, y: COMB_Y + 2.4, w: SLOT - 2, d: COMB_D - 7, r: 0.4 };
  return S(k.slabOf(plan, 3, h, P, 2, 0.3), { tone: lit ? "hi" : "mid", lit, crease: "lo" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 52, text: "DECOMPOSITION" }));
  body.push(strip());
  body.push(magazine());
  body.push(comb());
  body.push(`<g data-part="bars"></g>`);
  body.push(`<g data-part="slides"></g>`);
  // the two window jaws, parked at the default window
  body.push(`<g data-part="jawL" transform="${k.translateAlong(P, [MAG_X0 + 2 * SLOT, 0, 0])}">${jaw(-1)}</g>`);
  body.push(`<g data-part="jawR" transform="${k.translateAlong(P, [MAG_X0 + (SLOTS - 2) * SLOT, 0, 0])}">${jaw(1)}</g>`);
  // the residual dial on its post, over the magazine
  body.push(post(P, [DIAL[0], DIAL[1]], { from: 0, to: DIAL_Z + 2, r: 4, clampAt: 34 }));
  body.push(dialFace(P, DIAL, DIAL_Z, { r: DIAL_R, h: DIAL_H, count: 50, every: 5, label: "R2" }));
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A comparator press. A strip at the back carries the mixed sequence trace. A magazine of forty-one " +
      "slots holds one model slide per indel size, from minus twenty to plus twenty, each shifted along the strip " +
      "by its own number of bases. Two jaws on the strip set the decomposition window. A dial over the magazine " +
      "reads how well the stacked slides match the strip, and a comb at the front shows how much of each slide was used.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const MAXN = ${MAXN}, SLOTS = ${SLOTS}, SLOT = ${SLOT};
const MAG_X0 = ${MAG_X0}, MAG_Y = ${MAG_Y}, MAG_D = ${MAG_D};
const COMB_Y = ${COMB_Y}, COMB_D = ${COMB_D}, COMB_H = ${COMB_H};
const DIAL = ${JSON.stringify(DIAL)}, DIAL_TOP = ${DIAL_TOP}, DIAL_R = ${DIAL_R};
const xOfSlot = (i) => MAG_X0 + (i + MAXN) * SLOT;
const slideSvg = ${strip(slideSvg)};
const barSvg = ${strip(barSvg)};
`;
}
