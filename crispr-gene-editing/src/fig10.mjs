/* Fig — The electroporation screen board.  Ch. 9, Sect. 3.1 and Note 2, pp. 131-133.

   The object: a cuvette board. One row per electroporation buffer, one
   column per program, and one more column at the end for the
   un-electroporated reference the chapter insists on. Every seat holds
   a cuvette of 200,000 cells, so the board is also the cell count: add
   a buffer and a whole row of cells goes with it. A counting drum on
   the right reads the total. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 680, HEIGHT = 430;

export const MAXROW = 6, MAXCOL = 9;      // the board's seats
export const PITCH_X = 21, PITCH_Y = 20;
const B_X0 = -118, B_Y0 = -34;
export const seatX = (c) => B_X0 + (c + 0.5) * PITCH_X;
export const seatY = (r) => B_Y0 + (r + 0.5) * PITCH_Y;
const DRUM = [96, 10];

const PLATE = { x: B_X0 - 22, y: B_Y0 - 22, w: MAXCOL * PITCH_X + 92, d: MAXROW * PITCH_Y + 50, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [B_X0, B_Y0, 34], [B_X0 + MAXCOL * PITCH_X, B_Y0 + MAXROW * PITCH_Y, 34],
   [DRUM[0], DRUM[1], 34]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the board: a seated grid with rails and a row/column ruler ---- */
function board() {
  const out = [];
  const bed = { x: B_X0 - 6, y: B_Y0 - 6, w: MAXCOL * PITCH_X + 12, d: MAXROW * PITCH_Y + 12, r: 3 };
  out.push(S(k.slabOf(bed, 0, 6, P, 4, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(bed, 3.6), 6, P, 4), { tone: "faint" }));
  // every seat is a shallow recess with a locating dot
  for (let r = 0; r < MAXROW; r++) {
    for (let c = 0; c < MAXCOL; c++) {
      const x = seatX(c), y = seatY(r);
      out.push(L(k.planOutline({ x: x - 7.5, y: y - 7, w: 15, d: 14, r: 1.2 }, 6, P, 2), { tone: "faint" }));
      out.push(D([at([x, y - 5, 6])], { size: 0.38, tone: "lo" }));
    }
  }
  // column and row rulers
  const tc = k.topTicks(seatX(0), seatX(MAXCOL - 1), PITCH_X, 1, B_Y0 - 9.4, 6, [2, 3.6], P);
  out.push(L(tc.major, { tone: "mid" }));
  const tr = k.topTicks(seatY(0), seatY(MAXROW - 1), PITCH_Y, 1, B_X0 - 9.4, 6, [2, 3.6], P, "y");
  if (tr) out.push(L(tr.major, { tone: "mid" }));
  out.push(D([at([B_X0 - 4, B_Y0 - 7.6, 6]), at([B_X0 + MAXCOL * PITCH_X + 4, B_Y0 - 7.6, 6])],
    { size: 0.45, tone: "lo" }));
  // four corner posts and a lid rail, so the board is a real fixture
  for (const [x, y] of k.corners(bed, 4)) {
    out.push(S(k.cylinder(x, y, 2.6, 6, 9, P, 16), { tone: "mid" }));
    out.push(D([at([x, y, 15])], { size: 0.45, tone: "lo" }));
  }
  return out.join("");
}

/* One cuvette in its seat. `ref` marks the un-electroporated reference. */
export function cuvetteSvg(r, c, ref) {
  const x = seatX(c), y = seatY(r);
  const plan = { x: x - 6, y: y - 5.6, w: 12, d: 11.2, r: 1 };
  const out = [S(k.slabOf(plan, 6, 13, P, 2, 0.4), { tone: ref ? "mid" : "hi", lit: !ref, crease: "lo" })];
  out.push(L(k.sideSeam(plan, 15, P, 2), { tone: ref ? "faint" : "lit" }));
  // the two electrode tabs every cuvette carries
  for (const dx of [-4, 4]) {
    out.push(S(k.slabOf({ x: x + dx - 1.2, y: y + 4.4, w: 2.4, d: 2.4, r: 0.4 }, 19, 3, P, 2),
      { tone: "mid", crease: "none" }));
    out.push(D([at([x + dx, y + 5.6, 22])], { size: 0.4, tone: "lo" }));
  }
  return out.join("");
}

/* ---- the counting drum ---- */
function drum() {
  const [x, y] = DRUM, out = [];
  out.push(S(k.slabOf({ x: x - 20, y: y - 14, w: 40, d: 28, r: 3 }, 0, 14, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline({ x: x - 15, y: y - 9, w: 30, d: 18, r: 2 }, 14, P, 3), { tone: "faint" }));
  out.push(D(k.corners({ x: x - 20, y: y - 14, w: 40, d: 28, r: 3 }, 4).map(([cx, cy]) => at([cx, cy, 14])),
    { size: 0.45, tone: "lo" }));
  out.push(S(k.cylinder(x, y, 11, 14, 8, P, 40, 0.6), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, 11, 14, 22, 44, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, 8, 22, P, 32), { tone: "lo" }));
  out.push(L(k.radialTicks(x, y, 8, 20, 5, 22, [1.4, 2.8], P).minor, { tone: "lo" }));
  out.push(L(k.radialTicks(x, y, 8, 20, 5, 22, [1.4, 2.8], P).major, { tone: "mid" }));
  out.push(D([at([x, y, 22])], { size: 0.5, tone: "hi" }));
  out.push(post(P, [x, y - 22], { from: 0, to: 20, r: 2.6 }));
  out.push(knob(P, [x, y - 22], 20, { r: 4.4, h: 3.4 }));
  return out.join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 10, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: 54, text: "SCREEN BOARD" }));
  body.push(board());
  body.push(`<g data-part="cuvettes"></g>`);
  body.push(drum());
  body.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="" d="" style="stroke-width:1.1"/>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A cuvette board with six rows and nine columns of seats, each seat a shallow recess with a " +
      "locating dot. One row per electroporation buffer, one column per program, and a further column at the " +
      "right for the un-electroporated reference each buffer needs. Every cuvette carries two electrode tabs " +
      "and holds two hundred thousand cells. A knurled counting drum on a plinth at the right reads the total.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const MAXROW = ${MAXROW}, MAXCOL = ${MAXCOL}, PITCH_X = ${PITCH_X}, PITCH_Y = ${PITCH_Y};
const B_X0 = ${B_X0}, B_Y0 = ${B_Y0}, DRUM = ${JSON.stringify(DRUM)};
const seatX = (c) => B_X0 + (c + 0.5) * PITCH_X;
const seatY = (r) => B_Y0 + (r + 0.5) * PITCH_Y;
const cuvetteSvg = ${strip(cuvetteSvg)};
`;
}
