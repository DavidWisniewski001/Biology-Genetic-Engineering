/* Fig — The colony picking bench.  Ch. 10, Fig. 1 and Sect. 3, pp. 137-152.

   The object: a dish of single-cell colonies under a picking gantry,
   and a rack of wells to put them in. Each colony on the dish either
   carries the edit or does not, at the frequency the chapter reports.
   The gantry picks as many as you tell it to; the rack fills; and the
   odds of having what you want are read off the counter. The point the
   bench makes is that the number of colonies is a decision, not a
   given, and the frequency decides it for you. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 680, HEIGHT = 420;

const DISH = [-62, 8], DISH_R = 52;
export const DISH_AT = DISH, DISH_RAD = DISH_R;
export const RACK_COLS = 8, RACK_ROWS = 4, WELL = 15;
const R_X0 = 24, R_Y0 = -26;
export const wellX = (c) => R_X0 + (c + 0.5) * WELL;
export const wellY = (r) => R_Y0 + (r + 0.5) * WELL;
const GANTRY_Z = 72;

const PLATE = { x: -128, y: -58, w: 276, d: 128, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [DISH[0], DISH[1], GANTRY_Z + 10],
   [R_X0 + RACK_COLS * WELL, R_Y0 + RACK_ROWS * WELL, 26]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the dish: a lidded culture dish on three feet ---- */
function dish() {
  const [x, y] = DISH, out = [];
  for (const [fx, fy] of [[x - 32, y - 30], [x + 34, y - 26], [x - 2, y + 36]]) {
    out.push(S(k.cylinder(fx, fy, 4, 0, 5, P, 18), { tone: "lo" }));
  }
  out.push(S(k.cylinder(x, y, DISH_R, 5, 7, P, 64, 0.7), { tone: "mid" }));
  out.push(L(k.knurl(x, y, DISH_R, 5, 12, 72, P, 0.3), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, DISH_R - 3.4, 12, 1.6, P, 60), { tone: "lo", crease: "none" }));
  out.push(L(k.ring(x, y, DISH_R - 7, 13.6, P, 56), { tone: "faint" }));
  // a grid scored on the floor of the dish, for counting
  for (let i = -2; i <= 2; i++) {
    const o = i * (DISH_R - 10) / 2.6;
    const h = Math.sqrt(Math.max(0, (DISH_R - 8) ** 2 - o ** 2));
    out.push(L(k.lineOnTop([x + o, y - h], [x + o, y + h], 13.6, P), { tone: "faint" }));
    out.push(L(k.lineOnTop([x - h, y + o], [x + h, y + o], 13.6, P), { tone: "faint" }));
  }
  out.push(L(k.ring(x, y, DISH_R - 8, 13.6, P, 56), { tone: "lo" }));
  return out.join("");
}

/* One colony on the dish: a small dome, lit when it carries the edit. */
export function colonySvg(cx, cy, r, hit, picked) {
  const [x, y] = DISH;
  return S(k.cylinder(x + cx, y + cy, r, 13.6, picked ? 1 : 2.6, P, 14),
    { tone: hit ? "hi" : "mid", lit: hit && !picked, crease: "lo" }) +
    (picked ? L(k.ring(x + cx, y + cy, r + 1.6, 14.6, P, 14), { tone: "lo" }) : "");
}

/* ---- the picking gantry ---- */
function gantry() {
  const [x, y] = DISH, out = [];
  for (const py of [y - DISH_R - 8, y + DISH_R + 8]) {
    out.push(post(P, [x, py], { from: 0, to: GANTRY_Z, r: 3.2 }));
  }
  const beam = { x: x - 5, y: y - DISH_R - 10, w: 10, d: 2 * DISH_R + 20, r: 1.6 };
  out.push(S(k.slabOf(beam, GANTRY_Z, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.sideSeam(beam, GANTRY_Z + 2.4, P, 3), { tone: "faint" }));
  out.push(D([at([x, y - DISH_R - 6, GANTRY_Z + 5]), at([x, y + DISH_R + 6, GANTRY_Z + 5])],
    { size: 0.45, tone: "lo" }));
  out.push(knob(P, [x, y + DISH_R + 8], GANTRY_Z + 5, { r: 5, h: 4 }));
  return out.join("");
}

/* The needle on the gantry, over the colony being picked. */
export function needleHeadSvg(cx, cy) {
  const [x, y] = DISH;
  const nx = x + cx, ny = y + cy;
  return S(k.slabOf({ x: nx - 4, y: ny - 4, w: 8, d: 8, r: 1.4 }, GANTRY_Z - 8, 9, P, 2, 0.4), { tone: "mid" }) +
    S(k.cylinder(nx, ny, 1, 18, GANTRY_Z - 8 - 18, P, 10), { tone: "hi", lit: true, crease: "none" }) +
    D([at([nx, ny, 18])], { size: 0.5, tone: "hi" });
}

/* ---- the destination rack ---- */
function rack() {
  const out = [];
  const bed = { x: R_X0 - 5, y: R_Y0 - 5, w: RACK_COLS * WELL + 10, d: RACK_ROWS * WELL + 10, r: 2.5 };
  out.push(S(k.slabOf(bed, 0, 7, P, 3, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(bed, 3), 7, P, 3), { tone: "faint" }));
  for (let r = 0; r < RACK_ROWS; r++) {
    for (let c = 0; c < RACK_COLS; c++) {
      out.push(L(k.ring(wellX(c), wellY(r), 5.4, 7, P, 18), { tone: "lo" }));
      out.push(D([at([wellX(c), wellY(r), 7])], { size: 0.35, tone: "lo" }));
    }
  }
  const t = k.topTicks(wellX(0), wellX(RACK_COLS - 1), WELL, 1, R_Y0 - 8, 7, [2, 3.4], P);
  out.push(L(t.major, { tone: "mid" }));
  out.push(D([at([R_X0 - 3, R_Y0 - 6.3, 7]), at([R_X0 + RACK_COLS * WELL + 3, R_Y0 - 6.3, 7])],
    { size: 0.45, tone: "lo" }));
  for (const [cx, cy] of k.corners(bed, 3.4)) {
    out.push(S(k.cylinder(cx, cy, 2.2, 7, 6, P, 14), { tone: "mid" }));
    out.push(D([at([cx, cy, 13])], { size: 0.4, tone: "lo" }));
  }
  return out.join("");
}

/* A well holding a picked clone. */
export function wellSvg(r, c, hit) {
  return S(k.cylinder(wellX(c), wellY(r), 4.6, 7, 6, P, 18),
    { tone: hit ? "hi" : "mid", lit: hit, crease: "lo" }) +
    D([at([wellX(c), wellY(r), 13])], { size: 0.42, tone: hit ? "hi" : "lo" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 48, text: "CLONE PICK" }));
  body.push(rack());
  body.push(`<g data-part="wells"></g>`);
  body.push(dish());
  body.push(`<g data-part="colonies"></g>`);
  body.push(gantry());
  body.push(`<g data-part="head"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A lidded culture dish on three feet, its floor scored into a counting grid and scattered with " +
      "single-cell colonies. A gantry on two posts carries a picking needle over the dish. Beside it stands a " +
      "rack of thirty-two wells, each a ringed seat, filling with the clones that have been picked. Colonies " +
      "and wells that carry the edit are lit.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const DISH = ${JSON.stringify(DISH)}, DISH_R = ${DISH_R}, GANTRY_Z = ${GANTRY_Z};
const RACK_COLS = ${RACK_COLS}, RACK_ROWS = ${RACK_ROWS}, WELL = ${WELL};
const R_X0 = ${R_X0}, R_Y0 = ${R_Y0};
const wellX = (c) => R_X0 + (c + 0.5) * WELL;
const wellY = (r) => R_Y0 + (r + 0.5) * WELL;
const colonySvg = ${strip(colonySvg)};
const needleHeadSvg = ${strip(needleHeadSvg)};
const wellSvg = ${strip(wellSvg)};
`;
}
