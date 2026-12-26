/* Fig — The detection rack.
   Ch. 2, Sects. 2-8, pp. 17-20.

   The object: a rack of seven instrument cartridges fed from one sample
   carousel. Each bay reads the same sample and shows what its own method
   reports, as a bar. A reference rail runs across every bay at the
   sample's true editing level, so a bay that falls short of the rail is
   a method that cannot see part of what is there. The Drop-Off bay is
   the one to watch: its probe does not separate a one-base indel from
   wild type, and one-base indels are the commonest event. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 680, HEIGHT = 430;

export const BAYS = 7;
export const BAY = 30;                    // pitch of one instrument bay
const RACK_X0 = -BAYS * BAY / 2 + 14;
const RACK_Y = 6, RACK_D = 34;
export const BAR_H = 56;                  // full-scale bar height
const CAROUSEL = [RACK_X0 - 62, 10], CAR_R = 26;
export const SAMPLES = 6;

const PLATE = { x: RACK_X0 - 96, y: -54, w: BAYS * BAY + 128, d: 126, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [RACK_X0, RACK_Y, BAR_H + 26],
   [RACK_X0 + BAYS * BAY, RACK_Y, BAR_H + 26], [CAROUSEL[0], CAROUSEL[1], 30]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);
export const xOfBay = (i) => RACK_X0 + (i + 0.5) * BAY;

/* ---- the rack: a slotted frame of seven bays with guide ribs ---- */
function rack() {
  const out = [];
  const bed = { x: RACK_X0 - 5, y: RACK_Y - 4, w: BAYS * BAY + 10, d: RACK_D + 8, r: 2 };
  out.push(S(k.slabOf(bed, 0, 6, P, 3, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(bed, 3.4), 6, P, 3), { tone: "faint" }));
  // bay dividers, each a vertical rib with a seating dot
  for (let i = 0; i <= BAYS; i++) {
    const x = RACK_X0 + i * BAY;
    const rib = { x: x - 1.6, y: RACK_Y - 2, w: 3.2, d: RACK_D + 4, r: 0.5 };
    out.push(S(k.slabOf(rib, 6, 15, P, 2, 0.4), { tone: "lo" }));
    out.push(D([at([x, RACK_Y + RACK_D / 2, 21])], { size: 0.42, tone: "lo" }));
  }
  // a bay number ruler along the front edge
  const t = k.topTicks(RACK_X0 + BAY / 2, RACK_X0 + (BAYS - 0.5) * BAY, BAY, 1, RACK_Y - 7.2, 6, [2, 4], P);
  out.push(L(t.major, { tone: "mid" }));
  out.push(D([at([RACK_X0 - 2, RACK_Y - 5.2, 6]), at([RACK_X0 + BAYS * BAY + 2, RACK_Y - 5.2, 6])],
    { size: 0.45, tone: "lo" }));
  // two uprights and a head rail, which the reference bar slides on
  for (const x of [RACK_X0 - 5, RACK_X0 + BAYS * BAY + 1.8]) {
    out.push(post(P, [x, RACK_Y + RACK_D + 6], { from: 0, to: BAR_H + 22, r: 3.2 }));
  }
  const head = { x: RACK_X0 - 8, y: RACK_Y + RACK_D + 3, w: BAYS * BAY + 16, d: 6, r: 1.4 };
  out.push(S(k.slabOf(head, BAR_H + 22, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(head, BAR_H + 24.4, P, 3), { tone: "faint" }));
  out.push(D([at([RACK_X0 - 4, RACK_Y + RACK_D + 6, BAR_H + 27]),
              at([RACK_X0 + BAYS * BAY + 4, RACK_Y + RACK_D + 6, BAR_H + 27])], { size: 0.45, tone: "lo" }));
  // a percent scale scored around the right-hand upright, which is a
  // cylinder, so the rings follow it and end on its own silhouette
  for (let i = 0; i <= 10; i++) {
    const z = 15 + (BAR_H * i) / 10;
    out.push(L(k.sideArc(RACK_X0 + BAYS * BAY + 1.8, RACK_Y + RACK_D + 6, 3.2, z, P, 14),
      { tone: i % 5 === 0 ? "mid" : "lo" }));
  }
  return out.join("");
}

/* ---- one instrument cartridge, seated in its bay ---- */
export function cartridgeSvg(i, kind) {
  const x = xOfBay(i), out = [];
  const body = { x: x - BAY / 2 + 4, y: RACK_Y + 2, w: BAY - 8, d: RACK_D - 4, r: 1.6 };
  out.push(S(k.slabOf(body, 6, 15, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(body, 2.6), 21, P, 3), { tone: "faint" }));
  // a front panel detail that differs by what the instrument can do
  if (kind === "spectrum") {
    for (let j = 0; j < 4; j++) {
      const sx = body.x + 3 + j * ((body.w - 6) / 4);
      out.push(S(k.slabOf({ x: sx, y: RACK_Y - 0.6, w: 2.4, d: 2.4, r: 0.4 }, 10 + j * 1.6, 2, P, 2),
        { tone: "hi", crease: "none" }));
      out.push(D([at([sx + 1.2, RACK_Y + 0.6, 12 + j * 1.6])], { size: 0.38, tone: "hi" }));
    }
  } else if (kind === "presence") {
    out.push(S(k.cylinder(x, RACK_Y + 1, 3, 15, 2.4, P, 20), { tone: "mid" }));
    out.push(L(k.ring(x, RACK_Y + 1, 1.6, 17.4, P, 14), { tone: "lo" }));
    out.push(D([at([x, RACK_Y + 1, 17.4])], { size: 0.45, tone: "hi" }));
  } else {
    out.push(L(k.lineOnTop([body.x + 3, RACK_Y - 0.2], [body.x + body.w - 3, RACK_Y - 0.2], 14, P), { tone: "lo" }));
    out.push(D([at([body.x + 3, RACK_Y - 0.2, 14]), at([body.x + body.w - 3, RACK_Y - 0.2, 14])],
      { size: 0.4, tone: "lo" }));
  }
  // the handle to pull the cartridge out of its bay
  out.push(S(k.slabOf({ x: x - 5, y: RACK_Y - 1.8, w: 10, d: 2.4, r: 0.8 }, 17, 2.4, P, 2), { tone: "mid" }));
  out.push(D([at([x - 3.4, RACK_Y - 0.6, 19.4]), at([x + 3.4, RACK_Y - 0.6, 19.4])], { size: 0.42, tone: "lo" }));
  return out.join("");
}

/* A bay's reading, as a bar standing on its cartridge. */
export function barSvg(i, pct, short) {
  const x = xOfBay(i);
  const h = Math.max(0.8, (pct / 100) * BAR_H);
  const plan = { x: x - 6, y: RACK_Y + 8, w: 12, d: 12, r: 1 };
  return S(k.slabOf(plan, 21, h, P, 2, 0.4), { tone: short ? "mid" : "hi", lit: !short, crease: "lo" }) +
    L(k.sideSeam(plan, 21 + h - 1.6, P, 2), { tone: short ? "faint" : "lit" });
}

/* A bay that returns no percentage gets a blanking plate, not a zero bar. */
export function blankSvg(i) {
  const x = xOfBay(i);
  const plan = { x: x - 6, y: RACK_Y + 8, w: 12, d: 12, r: 1 };
  return S(k.slabOf(plan, 21, 3, P, 2, 0.4), { tone: "lo", crease: "lo" }) +
    L(k.lineOnTop([x - 4, RACK_Y + 14], [x + 4, RACK_Y + 14], 24, P), { tone: "lo" }) +
    D([at([x - 4, RACK_Y + 14, 24]), at([x + 4, RACK_Y + 14, 24])], { size: 0.4, tone: "lo" });
}

/* The reference rail: the sample's true editing level, across every bay. */
export function railSvg(pct) {
  const z = 21 + (pct / 100) * BAR_H;
  const plan = { x: RACK_X0 - 6, y: RACK_Y + 12.4, w: BAYS * BAY + 12, d: 2.4, r: 0.5 };
  return S(k.slabOf(plan, z, 2, P, 2, 0.3), { tone: "hi", lit: true, crease: "none" }) +
    D([at([RACK_X0 - 5, RACK_Y + 13.6, z + 2]), at([RACK_X0 + BAYS * BAY + 5, RACK_Y + 13.6, z + 2])],
      { size: 0.5, tone: "hi" });
}

/* ---- the sample carousel: six vial positions on a turntable ---- */
function carousel() {
  const [cx, cy] = CAROUSEL, out = [];
  out.push(S(k.slabOf({ x: cx - CAR_R - 5, y: cy - CAR_R - 5, w: 2 * CAR_R + 10, d: 2 * CAR_R + 10, r: 3 },
    0, 7, P, 4, 0.6), { tone: "mid" }));
  out.push(D(k.corners({ x: cx - CAR_R - 5, y: cy - CAR_R - 5, w: 2 * CAR_R + 10, d: 2 * CAR_R + 10, r: 3 }, 4)
    .map(([x, y]) => at([x, y, 7])), { size: 0.45, tone: "lo" }));
  out.push(S(k.cylinder(cx, cy, CAR_R, 7, 5, P, 48, 0.6), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(cx, cy, CAR_R, 7, 12, 52, P), { tone: "lo" }));
  out.push(L(k.ring(cx, cy, CAR_R - 4, 12, P, 44), { tone: "lo" }));
  // six seats for the book's six samples
  for (let i = 0; i < SAMPLES; i++) {
    const a = (i / SAMPLES) * Math.PI * 2;
    const sx = cx + Math.sin(a) * (CAR_R - 9), sy = cy - Math.cos(a) * (CAR_R - 9);
    out.push(L(k.ring(sx, sy, 3.2, 12, P, 16), { tone: "lo" }));
    out.push(D([at([sx, sy, 12])], { size: 0.4, tone: "lo" }));
  }
  out.push(L(k.radialTicks(cx, cy, CAR_R - 2.4, SAMPLES, 1, 12, [2, 3.4], P).major, { tone: "mid" }));
  out.push(L(k.ring(cx, cy, 2, 12, P, 14), { tone: "lo" }));
  out.push(D([at([cx, cy, 12])], { size: 0.5, tone: "hi" }));
  // the transfer arm reaching from the carousel to bay one
  out.push(post(P, [cx + CAR_R + 10, cy], { from: 0, to: 30, r: 2.6 }));
  const arm = { x: cx + CAR_R + 8, y: cy - 2.4, w: RACK_X0 - cx - CAR_R - 4, d: 4.8, r: 1.2 };
  out.push(S(k.slabOf(arm, 30, 4, P, 2, 0.4), { tone: "mid" }));
  out.push(D([at([arm.x + 3, cy, 34]), at([arm.x + arm.w - 3, cy, 34])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* The loaded vial on the carousel: live code turns the turntable. */
export function vialSvg(angle) {
  const [cx, cy] = CAROUSEL;
  const sx = cx + Math.sin(angle) * (CAR_R - 9), sy = cy - Math.cos(angle) * (CAR_R - 9);
  return S(k.cylinder(sx, sy, 3, 12, 11, P, 18), { tone: "hi", lit: true, crease: "lo" }) +
    L(k.sideArc(sx, sy, 3, 19, P, 12), { tone: "lit" }) +
    D([at([sx, sy, 23])], { size: 0.5, tone: "hi" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 50, text: "DETECTION" }));
  body.push(carousel());
  body.push(`<g data-part="vial"></g>`);
  body.push(rack());
  body.push(`<g data-part="cartridges"></g>`);
  body.push(`<g data-part="bars"></g>`);
  body.push(`<g data-part="rail"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A rack of seven instrument cartridges, one per indel detection method, fed from a six-position " +
      "sample carousel by a transfer arm. Each bay stands a bar for what its own method reports about the " +
      "loaded sample, read against a scale on the right-hand upright. A lit reference rail runs across every " +
      "bay at the sample's true editing level, so any bar that falls short of the rail is a method that cannot " +
      "see part of what is in the sample.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const BAYS = ${BAYS}, BAY = ${BAY}, RACK_X0 = ${RACK_X0}, RACK_Y = ${RACK_Y}, RACK_D = ${RACK_D};
const BAR_H = ${BAR_H}, CAROUSEL = ${JSON.stringify(CAROUSEL)}, CAR_R = ${CAR_R}, SAMPLES = ${SAMPLES};
const xOfBay = (i) => RACK_X0 + (i + 0.5) * BAY;
const cartridgeSvg = ${strip(cartridgeSvg)};
const barSvg = ${strip(barSvg)};
const blankSvg = ${strip(blankSvg)};
const railSvg = ${strip(railSvg)};
const vialSvg = ${strip(vialSvg)};
`;
}
