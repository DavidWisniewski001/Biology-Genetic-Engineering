/* Fig — The reannealing comparator.  Ch. 19, Subheading 3.6 and Fig. 2, Note 7, pp. 316-325.

   The object: a reannealing tray where amplicon strands pair off at random. Matched
   pairs sit flat and pass under the nuclease blade; mismatched pairs stand proud and
   are cut. The gel on the left shows what survives — one uncut band and two cut ones —
   and the comb on the right shows the indel spectrum the sequencing trace reports.
   When one indel dominates, most edited strands find their own kind and the gel goes
   quiet while the comb does not. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, binRow, S, L, D } from "./common.mjs";

export const WIDTH = 710, HEIGHT = 440;

export const TRAY = [-186, -56], TRAY_COLS = 8, TRAY_ROWS = 4, SLOT_X = 19, SLOT_Y = 17;
export const slotAt = (i) => [TRAY[0] + (i % TRAY_COLS) * SLOT_X,
                              TRAY[1] + Math.floor(i / TRAY_COLS) * SLOT_Y];
export const TRAY_Z = 6;

export const BLADE_Y = TRAY[1] + (TRAY_ROWS - 1) * SLOT_Y + 20, BLADE_Z = 34;

export const GEL = [10, -58], GEL_W = 34, GEL_D = 40, GEL_Z = 7, GEL_H = 62;
export const BAND_TOP = GEL_Z + GEL_H - 8, BAND_RUN = 42;

export const COMB_X0 = 66, COMB_Y = -58, COMB_N = 9, COMB_P = 10, COMB_H = 46;
export const combX = (i) => COMB_X0 + i * COMB_P;

export const DIAL_AT = [96, 42], DIAL_R = 17, DIAL_Z = 34;

const PLATE = { x: TRAY[0] - 24, y: TRAY[1] - 26, w: 382, d: 182, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [TRAY[0], TRAY[1], 22], [TRAY[0] + (TRAY_COLS - 1) * SLOT_X, BLADE_Y, BLADE_Z + 10],
   [GEL[0] + GEL_W, GEL[1], GEL_Z + GEL_H + 8],
   [COMB_X0 + (COMB_N - 1) * COMB_P, COMB_Y, COMB_H + 14],
   [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1], DIAL_Z + 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the reannealing tray ---- */
function tray() {
  const out = [];
  const plan = { x: TRAY[0] - 12, y: TRAY[1] - 11, w: (TRAY_COLS - 1) * SLOT_X + 24,
                 d: (TRAY_ROWS - 1) * SLOT_Y + 22, r: 4 };
  out.push(S(k.slabOf(plan, 0, TRAY_Z, P, 4, 0.8), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 4), TRAY_Z, P, 4), { tone: "faint" }));
  for (let r = TRAY_ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < TRAY_COLS; c++) {
      const [x, y] = slotAt(r * TRAY_COLS + c);
      out.push(L(k.planOutline({ x: x - 6, y: y - 5, w: 12, d: 10, r: 1 }, TRAY_Z, P, 3),
        { tone: "faint" }));
    }
  }
  out.push(D(k.corners(plan, 5).map(([x, y]) => at([x, y, TRAY_Z])), { size: 0.5, tone: "lo" }));
  out.push(labelPlate(P, { x: TRAY[0] - 6, y: plan.y + plan.d + 3, w: 72, d: 12, text: "REANNEAL" }));

  // the nuclease blade, on two posts across the front of the tray
  for (const x of [TRAY[0] - 10, TRAY[0] + (TRAY_COLS - 1) * SLOT_X + 10]) {
    out.push(post(P, [x, BLADE_Y], { to: BLADE_Z, r: 3 }));
  }
  const beam = { x: TRAY[0] - 10, y: BLADE_Y - 3, w: (TRAY_COLS - 1) * SLOT_X + 20, d: 6, r: 1 };
  out.push(S(k.slabOf(beam, BLADE_Z, 5, P, 2, 0.4), { tone: "mid" }));
  out.push(L(k.sideSeam(beam, BLADE_Z + 2.5, P, 3), { tone: "faint" }));
  out.push(S(k.slabOf({ x: beam.x + 2, y: BLADE_Y - 1, w: beam.w - 4, d: 2, r: 0.3 },
    BLADE_Z - 7, 7, P, 0.8, 0.2), { tone: "mid", crease: "none" }));
  out.push(labelPlate(P, { x: beam.x + 6, y: BLADE_Y + 7, w: 64, d: 12, text: "NUCLEASE" }));
  return out.join("");
}

/* One pair of strands in a slot: flat when matched, standing proud when not.
   Rebuilt live. */
export function duplexAt(i, matched, lit) {
  const [x, y] = slotAt(i);
  const h = matched ? 2.6 : 7.5;
  const plan = { x: x - 5, y: y - 4, w: 10, d: 8, r: 0.8 };
  const out = [S(k.slabOf(plan, TRAY_Z, h, P, 1.2, 0.3), { tone: lit ? "lit" : matched ? "hi" : "mid" })];
  out.push(L(k.lineOnTop([plan.x, y], [plan.x + plan.w, y], TRAY_Z + h, P), { tone: "faint" }));
  out.push(D([at([x, y, TRAY_Z + h])], { size: 0.4, tone: matched ? "lo" : "hi" }));
  return out.join("");
}

/* ---- the gel ---- */
function gel() {
  const out = [];
  const tank = { x: GEL[0] - 7, y: GEL[1] - 6, w: GEL_W + 14, d: GEL_D + 12, r: 3 };
  out.push(S(k.slabOf(tank, 0, GEL_Z, P, 3, 0.6), { tone: "lo" }));
  const slab = { x: GEL[0] - 2, y: GEL[1] - 2, w: GEL_W + 4, d: GEL_D + 4, r: 2 };
  out.push(S(k.slabOf(slab, GEL_Z, GEL_H, P, 3, 0.8), { tone: "lo" }));
  out.push(L(k.sideSeam(slab, GEL_Z + GEL_H - 8, P, 3), { tone: "faint" }));
  out.push(S(k.slabOf({ x: GEL[0] + 3, y: GEL[1] + 4, w: GEL_W - 6, d: GEL_D - 8, r: 1 },
    GEL_Z + GEL_H, 1.6, P, 1.5, 0.3), { tone: "mid", crease: "none" }));
  // the three band positions the chapter names: A uncut, B and C cut
  const sx = GEL[0] - 13, sy = GEL[1] + GEL_D / 2;
  out.push(post(P, [sx, sy], { to: GEL_Z + GEL_H + 4, r: 2.6 }));
  for (const f of [0, 0.45, 0.72]) {
    out.push(L(k.sideArc(sx, sy, 2.6, BAND_TOP - BAND_RUN * f, P, 16), { tone: f ? "lo" : "mid" }));
  }
  out.push(labelPlate(P, { x: GEL[0] - 6, y: GEL[1] + GEL_D + 8, w: 46, d: 12, text: "SURVEYOR" }));
  return out.join("");
}

/* A band at a fraction of the run. Rebuilt live. */
export function band(frac, weight, lit) {
  if (weight < 0.02) return "";
  const z = BAND_TOP - BAND_RUN * frac;
  const plan = { x: GEL[0] + 3, y: GEL[1] + 3, w: GEL_W - 6, d: GEL_D - 6, r: 0.8 };
  return [S(k.slabOf(plan, z, 1.2 + weight * 3.6, P, 1.2, 0.3), { tone: lit ? "lit" : "hi" }),
          L(k.planOutline(plan, z + 1.2 + weight * 3.6, P, 3), { tone: "faint" })].join("");
}

/* ---- the indel spectrum comb ---- */
function comb() {
  const out = [];
  const bed = { x: COMB_X0 - 8, y: COMB_Y - 7, w: (COMB_N - 1) * COMB_P + 16, d: 24, r: 3 };
  out.push(S(k.slabOf(bed, 0, 5, P, 3, 0.6), { tone: "lo" }));
  out.push(binRow(P, { x: COMB_X0 - 5.5, y: COMB_Y - 4, count: COMB_N, pitch: COMB_P,
                       w: COMB_P, d: 16, h: 5 }));
  const t = k.topTicks(COMB_X0, COMB_X0 + (COMB_N - 1) * COMB_P, COMB_P, 5,
    bed.y + bed.d - 3.4, 5, [2, 4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([COMB_X0, bed.y + bed.d - 1.4, 5]),
              at([COMB_X0 + (COMB_N - 1) * COMB_P, bed.y + bed.d - 1.4, 5])],
    { size: 0.45, tone: "lo" }));
  // a scale post at the right end, for the height of a bar
  const sx = COMB_X0 + (COMB_N - 1) * COMB_P + 14;
  out.push(post(P, [sx, COMB_Y + 6], { to: COMB_H + 8, r: 2.6 }));
  for (let g = 0; g <= 4; g++) {
    out.push(L(k.sideArc(sx, COMB_Y + 6, 2.6, 6 + COMB_H * g / 4, P, 16),
      { tone: g % 2 ? "faint" : "mid" }));
  }
  out.push(labelPlate(P, { x: COMB_X0, y: bed.y + bed.d + 3, w: 72, d: 12, text: "TIDE SPECTRUM" }));
  return out.join("");
}

/* One bar of the spectrum. Rebuilt live. */
export function combBar(i, frac, lit) {
  const x = combX(i), h = Math.max(0.8, frac * COMB_H);
  const plan = { x: x - COMB_P / 2 + 2, y: COMB_Y - 2, w: COMB_P - 4, d: 12, r: 0.6 };
  return [S(k.slabOf(plan, 5, h, P, 1.5, 0.3), { tone: lit ? "lit" : "hi" }),
          D([at([x, COMB_Y + 4, 5 + h])], { size: 0.42, tone: lit ? "lit" : "lo" })].join("");
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + PLATE.d - 14, w: 150 }));
  body.push(comb());
  body.push(`<g data-part="comb"></g>`);
  body.push(gel());
  body.push(`<g data-part="bands"></g>`);
  body.push(tray());
  body.push(`<g data-part="duplexes"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(knob(P, DIAL_AT, DIAL_Z, { r: 11, h: 7 }));
  body.push(labelPlate(P, { x: DIAL_AT[0] - 24, y: DIAL_AT[1] + 18, w: 48, d: 12, text: "SPIKE WT" }));
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A shallow tray marked out in slots across the back of a bench, each slot holding a small " +
      "block, some lying flat and some standing proud. A blade on two posts crosses the front of the " +
      "tray. To the right stands a tall gel slab on a tank with a band-position scale on a post, and " +
      "beyond it a row of bins with bars of different heights and its own height scale. A knurled knob " +
      "on a post sits at the front.",
    body
  });
}

export function liveSource() {
  return [
    `const TRAY=${JSON.stringify(TRAY)}, TRAY_COLS=${TRAY_COLS}, TRAY_ROWS=${TRAY_ROWS},`,
    `  SLOT_X=${SLOT_X}, SLOT_Y=${SLOT_Y}, TRAY_Z=${TRAY_Z}, GEL=${JSON.stringify(GEL)},`,
    `  GEL_W=${GEL_W}, GEL_D=${GEL_D}, GEL_Z=${GEL_Z}, GEL_H=${GEL_H}, BAND_TOP=${BAND_TOP},`,
    `  BAND_RUN=${BAND_RUN}, COMB_X0=${COMB_X0}, COMB_Y=${COMB_Y}, COMB_N=${COMB_N},`,
    `  COMB_P=${COMB_P}, COMB_H=${COMB_H}, DIAL_AT=${JSON.stringify(DIAL_AT)};`,
    `const P = ${JSON.stringify(P)};`,
    `const slotAt = ${slotAt.toString()};`,
    `const combX = ${combX.toString()};`,
    `const duplexAt = ${duplexAt.toString().replace(/\bk\./g, "")};`,
    `const band = ${band.toString().replace(/\bk\./g, "")};`,
    `const combBar = ${combBar.toString().replace(/\bk\./g, "")};`
  ].join("\n");
}
