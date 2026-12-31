// The eight machines of the lesson, built with the Anatomy kit.
// Each export returns { width, height, label, svg, geom }, where `geom` is the
// numbers the page's live code needs to rebuild the moving parts.
//
// The object is the explanation: every mechanism maps one-to-one onto the idea
// it teaches, and every number on the figure comes from build/model.mjs.

import * as k from "./kit/iso-kit.mjs";
import * as B from "./bench.mjs";

const { S, L, D, basePlate, rulerStrip, labelPlate, post, knob, thumbScrew,
  dialGauge, columnBase, columnPillars, columnHoops, columnRim, scalePlate,
  wellBlock, endStops, rails, byDepth } = B;

const W = 620;
const H = 400;
const at = (p, P) => k.iso(p, P);

/* =============================================================== 1. Segregation
   A seed-sorting bench. Two parent hoppers, each with a pair of allele pucks on
   a spindle; two chutes feed a tray of wells, one well per genotype, and the pin
   standing in each well is as tall as that genotype's share of the offspring. */

export function segregationBench() {
  const PLATE = { x: -148, y: -88, w: 300, d: 180, r: 9 };
  const HOP = [[-104, -54], [-104, 24]];
  const HOP_R = 19;
  const HOP_Z = 46;
  const HOP_H = 30;
  const TRAY = { x: -34, y: -62, w: 128, d: 128, r: 5 };
  const TRAY_Z = 4;
  const TRAY_H = 9;
  const CELL = 30;
  const PIN_MAX = 46;
  const DIAL = [124, -46];
  const DIAL_R = 17;
  const DIAL_Z = 78;
  const DIAL_TOP = DIAL_Z + 9;

  const wells = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      wells.push([TRAY.x + 19 + c * CELL, TRAY.y + 19 + r * CELL]);
    }
  }

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [HOP[0][0], HOP[0][1], HOP_Z + HOP_H + 16],
    [DIAL[0] + DIAL_R, DIAL[1], DIAL_TOP + 4],
    [TRAY.x, TRAY.y, TRAY_Z + TRAY_H + PIN_MAX + 6],
  ], W, H, { pad: 26, azimuth: 46 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -128, y: PLATE.y + PLATE.d - 15, w: 256, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: -140, y: PLATE.y + 8, w: 44, d: 20, r: 2 }, P));

  // Two hoppers, far one first.
  for (const [hx, hy] of byDepth(HOP, P)) {
    out.push(S(k.cylinder(hx, hy, HOP_R + 3, 0, 5, P, 34), { tone: "mid" }));
    out.push(B.post(hx, hy, P, { z: 5, top: HOP_Z, r: 4.6, collar: false, seams: [20, 34] }));
    out.push(S(k.cylinder(hx, hy, HOP_R, HOP_Z, HOP_H, P, 40, 0.7), { tone: "mid", crease: "lo" }));
    out.push(L(k.sideArc(hx, hy, HOP_R, HOP_Z + HOP_H - 3.4, P, 26), { tone: "faint" }));
    out.push(L(k.ring(hx, hy, HOP_R - 2.6, HOP_Z + HOP_H, P, 40), { tone: "lo" }));
    // The two allele pucks on their spindle: the pair of gene copies.
    for (const side of [-1, 1]) {
      const px = hx + side * 8.4;
      out.push(S(k.cylinder(px, hy, 6.2, HOP_Z + HOP_H, 4.4, P, 24),
        { tone: "hi", crease: "lo", className: `seg-allele seg-allele-${hy < 0 ? "a" : "b"}-${side > 0 ? 1 : 0}` }));
      out.push(L(k.ring(px, hy, 4, HOP_Z + HOP_H + 4.4, P, 22), { tone: "faint" }));
    }
    out.push(S(k.cylinder(hx, hy, 2.2, HOP_Z + HOP_H, 7.6, P, 16), { tone: "mid", crease: "none" }));
    out.push(B.knob(hx, hy, P, { z: HOP_Z + HOP_H + 7.6, r: 5.2, h: 3.8 }));
    // Discharge spout and a sight slot down the front of the hopper.
    out.push(S(k.slabOf({ x: hx + HOP_R - 3, y: hy - 4, w: 14, d: 8, r: 1.6 }, HOP_Z + 4, 5, P, 3, 0.4),
      { tone: "mid" }));
    out.push(L(k.planOutline({ x: hx - 3, y: hy + HOP_R - 6.5, w: 6, d: 3, r: 1 }, HOP_Z + HOP_H, P, 3),
      { tone: "faint" }));
  }

  // Two chutes running from the spouts down to the tray.
  for (const [hx, hy] of HOP) {
    const plan = { x: hx + HOP_R + 9, y: hy - 7, w: TRAY.x - (hx + HOP_R + 9) + 6, d: 14, r: 2 };
    out.push(S(k.slabOf(plan, HOP_Z - 2, 3.4, P, 3, 0.4), { tone: "mid" }));
    out.push(L(k.sideSeam(plan, HOP_Z - 0.4, P, 3), { tone: "faint" }));
    for (const edge of [plan.y, plan.y + plan.d - 1.6]) {
      out.push(S(k.slabOf({ x: plan.x, y: edge, w: plan.w, d: 1.6, r: 0.4 }, HOP_Z + 1.4, 4, P, 2),
        { tone: "mid", crease: "none" }));
    }
    out.push(S(k.cylinder(plan.x + plan.w - 5, hy, 3.4, HOP_Z - 14, 14, P, 18),
      { tone: "mid", crease: "none" }));
    out.push(D([at([plan.x + 7, hy, HOP_Z + 1.4], P), at([plan.x + plan.w - 11, hy, HOP_Z + 1.4], P)],
      { size: 0.45 }));
  }

  // The well tray: four rows of four, grooved into four phenotype blocks.
  out.push(S(k.slabOf(k.insetPlan(TRAY, -4), 0, TRAY_Z, P, 6, 0.5), { tone: "lo" }));
  out.push(wellBlock(TRAY, P, { z: TRAY_Z, h: TRAY_H, wells, r: 10.5 }));
  for (let i = 1; i < 4; i++) {
    out.push(L(k.lineOnTop([TRAY.x, TRAY.y + i * CELL + 4], [TRAY.x + TRAY.w, TRAY.y + i * CELL + 4],
      TRAY_Z + TRAY_H, P), { tone: "faint" }));
    out.push(L(k.lineOnTop([TRAY.x + i * CELL + 4, TRAY.y], [TRAY.x + i * CELL + 4, TRAY.y + TRAY.d],
      TRAY_Z + TRAY_H, P), { tone: "faint" }));
  }
  out.push(L(k.sideSeam(TRAY, TRAY_Z + 3, P, 5), { tone: "faint" }));
  out.push(endStops([TRAY.x - 11, TRAY.x + TRAY.w + 6], P,
    { y: TRAY.y - 4, d: TRAY.d + 8, z: 0, h: 10, w: 5 }));

  // The pins, one per well, rebuilt by the live code. A reserved slot in the
  // painter's order: they stand in the tray, so they come after it.
  out.push(`<g data-part="pins"></g>`);

  // The dial that reads the watched class, on a post at the right.
  out.push(B.post(DIAL[0] - DIAL_R - 3, DIAL[1], P, { z: 0, top: DIAL_Z + 4, r: 3.4, seams: [26, 52] }));
  out.push(dialGauge(DIAL[0], DIAL[1], P,
    { z: DIAL_Z, r: DIAL_R, h: 9, ticks: 48, every: 6, lugTo: DIAL_Z + 4, engraved: "1/16" }));
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(DIAL[0], DIAL[1], DIAL_R, DIAL_TOP, 0.5625, P)}" style="stroke-width:1.1"/>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A seed-sorting bench. Two hoppers stand for the two parents; a pair "
      + "of pucks on top of each is its pair of gene copies. Each hopper empties "
      + "down a chute into a tray of sixteen wells, one for every way two gametes "
      + "can meet, and the pin standing in a well is as tall as that genotype's "
      + "share of the offspring. A dial on the right reads the share of the "
      + "phenotype class you are watching.",
    geom: { P, TRAY, TRAY_Z, TRAY_H, CELL, PIN_MAX, wells, DIAL, DIAL_R, DIAL_TOP },
  };
}

/* ============================================================== 2. Chi-square
   A counting bench. Each phenotype class is a glass column holding the offspring
   that were counted; a fixed pointer beside each column marks what the hypothesis
   expects. The dial totals the squared, scaled gaps, and a stop pin on its face
   is the five percent critical value. */

export function chiSquareBench() {
  const PLATE = { x: -158, y: -76, w: 316, d: 158, r: 9 };
  const COL_X = [-126, -82, -38, 6];
  const COL_W = 26;
  const COL_Y = -34;
  const COL_D = 26;
  const COL_TOP = 128;
  const DIAL = [108, -16];
  const DIAL_R = 24;
  const DIAL_Z = 60;
  const DIAL_TOP = DIAL_Z + 10;
  const SELECT = [-134, 46];

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [COL_X[0], COL_Y, COL_TOP + 14],
    [DIAL[0] + DIAL_R + 10, DIAL[1], DIAL_TOP + 6],
  ], W, H, { pad: 24, azimuth: 50 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -138, y: PLATE.y + PLATE.d - 14, w: 206, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: -150, y: PLATE.y + 7, w: 40, d: 18, r: 2 }, P));

  // A shelf carrying the four columns, with a groove and screws.
  const SHELF = { x: COL_X[0] - 9, y: COL_Y - 9, w: COL_X[3] + COL_W + 9 - (COL_X[0] - 9), d: COL_D + 18, r: 3 };
  out.push(S(k.slabOf(SHELF, 0, 5, P, 4, 0.5), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(SHELF, 3.4), 5, P, 4), { tone: "faint" }));

  // Four columns, back to front by depth, each with its scale plate, its
  // expected-value pointer on a post, and a load pad under it.
  const order = COL_X.map((x, i) => ({ x, i }))
    .sort((a, b) => k.depthOf([a.x, COL_Y, 0], P) - k.depthOf([b.x, COL_Y, 0], P));
  for (const { x, i } of order) {
    const plan = { x, y: COL_Y, w: COL_W, d: COL_D, r: 2 };
    out.push(S(k.cylinder(x + COL_W / 2, COL_Y + COL_D / 2, 15, 5, 3, P, 30), { tone: "mid" }));
    out.push(columnBase(plan, P, { z: 5 }));
    out.push(columnPillars(plan, P, { z: 8, top: COL_TOP, side: "back" }));
    out.push(`<g data-part="fill" data-index="${i}"></g>`);
    out.push(columnPillars(plan, P, { z: 8, top: COL_TOP, side: "front" }));
    out.push(columnHoops(plan, P, { z: 8, top: COL_TOP }));
    out.push(columnRim(plan, P, { top: COL_TOP }));
    out.push(scalePlate(x - 5.4, COL_Y + COL_D - 1.2, P, { z: 10, top: COL_TOP - 4, step: 7, every: 4 }));
    // The expected-number pointer: a post with a sliding collar and a tip.
    const px = x + COL_W + 7.5;
    out.push(B.post(px, COL_Y + COL_D / 2, P, { z: 5, top: COL_TOP, r: 2.4, seams: [40, 80] }));
    out.push(`<g data-part="mark" data-index="${i}"></g>`);
    out.push(D([at([x + COL_W / 2, COL_Y + 3, 8], P), at([x + COL_W / 2, COL_Y + COL_D - 3, 8], P)],
      { size: 0.45 }));
  }

  // The selector dial for the hypothesised ratio.
  out.push(S(k.cylinder(SELECT[0], SELECT[1], 17, 0, 4, P, 36), { tone: "lo" }));
  const st = k.radialTicks(SELECT[0], SELECT[1], 15, 8, 1, 4, [2, 3.4], P);
  out.push(L(st.major, { tone: "mid" }));
  out.push(L(k.ring(SELECT[0], SELECT[1], 11.6, 4, P, 34), { tone: "faint" }));
  out.push(`<g data-part="select"></g>`);

  // The chi-square dial on two posts, with a stop pin for the critical value.
  for (const dy of [-DIAL_R + 4, DIAL_R - 4]) {
    out.push(B.post(DIAL[0] - DIAL_R - 6, DIAL[1] + dy, P, { z: 0, top: DIAL_Z + 4, r: 3, seams: [24, 46] }));
  }
  out.push(dialGauge(DIAL[0], DIAL[1], P,
    { z: DIAL_Z, r: DIAL_R, h: 10, ticks: 60, every: 5, lugTo: DIAL_Z + 4, engraved: "chi2" }));
  out.push(`<g data-part="stop"></g>`);
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(DIAL[0], DIAL[1], DIAL_R, DIAL_TOP, 0.02, P)}" style="stroke-width:1.2"/>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A counting bench. Each glass column holds the offspring counted in one "
      + "phenotype class, read against the scale plate beside it. The pointer on the "
      + "post next to each column marks the number the hypothesis expects. The dial "
      + "sums the squared gaps, each divided by its own expected number, and the "
      + "short stop pin on its face is the five percent critical value: a needle "
      + "past the pin rejects the hypothesis.",
    geom: { P, COL_X, COL_W, COL_Y, COL_D, COL_TOP, DIAL, DIAL_R, DIAL_TOP, SELECT },
  };
}

/* ============================================================ 3. Pigment flume
   A stepped flume. Colourless precursor runs from the header tank down two
   channels, each with a sluice gate held open by a gene's dominant allele, and
   a blocking bar that an inhibitor allele can drop across a channel. What
   reaches each pan is the pigment the plant can make. */

export function pigmentFlume() {
  const PLATE = { x: -162, y: -82, w: 324, d: 170, r: 9 };
  const HEAD = { x: -142, y: -46, w: 46, d: 70, r: 4 };
  const HEAD_Z = 92;
  const HEAD_H = 34;
  const STEPS = [
    { x: -96, z: 84, w: 74 },
    { x: -22, z: 50, w: 74 },
    { x: 52, z: 16, w: 68 },
  ];
  const CH_Y = -20;
  const CH_D = 34;
  const PANS = [[-40, 50], [22, 50], [84, 50]];

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [HEAD.x, HEAD.y, HEAD_Z + HEAD_H + 12],
    [STEPS[2].x + STEPS[2].w, CH_Y + CH_D, 6],
  ], W, H, { pad: 24, azimuth: 44 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -140, y: PLATE.y + PLATE.d - 14, w: 268, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 96, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // The header tank on four legs, with a lid seam and a sight slot.
  for (const [x, y] of byDepth(k.corners(HEAD, 9), P)) {
    out.push(S(k.cylinder(x, y, 3.2, 0, HEAD_Z, P, 18), { tone: "mid", crease: "none" }));
    out.push(L(k.sideArc(x, y, 3.2, HEAD_Z * 0.45, P, 12), { tone: "faint" }));
  }
  out.push(S(k.slabOf(HEAD, HEAD_Z, HEAD_H, P, 5, 0.8), { tone: "mid", crease: "lo",
    inner: L(k.sideSeam(HEAD, HEAD_Z + HEAD_H - 5, P, 5), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(HEAD, 4), HEAD_Z + HEAD_H, P, 5), { tone: "faint" }));
  out.push(D(k.corners(HEAD, 6).map((c) => at([c[0], c[1], HEAD_Z + HEAD_H], P)), { size: 0.5 }));
  out.push(S(k.cylinder(HEAD.x + HEAD.w / 2, HEAD.y + HEAD.d / 2, 7, HEAD_Z + HEAD_H, 4, P, 24), { tone: "mid" }));
  out.push(B.knob(HEAD.x + HEAD.w / 2, HEAD.y + HEAD.d / 2, P, { z: HEAD_Z + HEAD_H + 4, r: 5.4, h: 4 }));

  // Three channels stepping down, each a trough with two walls and a floor.
  STEPS.forEach((step, i) => {
    const floor = { x: step.x, y: CH_Y, w: step.w, d: CH_D, r: 2 };
    out.push(S(k.slabOf(floor, step.z, 3.4, P, 3, 0.4), { tone: "mid" }));
    out.push(L(k.sideSeam(floor, step.z + 1.4, P, 3), { tone: "faint" }));
    for (const edge of [CH_Y - 2, CH_Y + CH_D]) {
      out.push(S(k.slabOf({ x: step.x, y: edge, w: step.w, d: 2, r: 0.5 }, step.z + 3.4, 7, P, 2),
        { tone: "mid", crease: "none" }));
    }
    out.push(`<g data-part="flow" data-index="${i}"></g>`);
    // The support bracket under the step.
    out.push(S(k.slabOf({ x: step.x + 8, y: CH_Y + 4, w: 10, d: CH_D - 8, r: 1.5 }, 0, step.z, P, 3, 0.4),
      { tone: "lo", crease: "none" }));
    out.push(D([at([step.x + 13, CH_Y + CH_D / 2, step.z], P)], { size: 0.5 }));
  });

  // Two sluice gates between the steps: frame, gate plate, rising screw and
  // handwheel, with the gene's pair of allele pucks on a plate beside it.
  const GATES = [0, 1].map((i) => ({
    x: STEPS[i].x + STEPS[i].w - 4,
    z: STEPS[i].z,
    name: ["A", "B"][i],
  }));
  GATES.forEach((gate, i) => {
    for (const edge of [CH_Y - 4, CH_Y + CH_D + 2]) {
      out.push(S(k.slabOf({ x: gate.x, y: edge, w: 6, d: 4, r: 1 }, gate.z + 3.4, 30, P, 2, 0.4), { tone: "mid" }));
    }
    out.push(`<g data-part="gate" data-index="${i}"></g>`);
    out.push(S(k.slabOf({ x: gate.x, y: CH_Y - 4, w: 6, d: CH_D + 10, r: 1 }, gate.z + 33, 4, P, 3, 0.4),
      { tone: "mid" }));
    out.push(S(k.cylinder(gate.x + 3, CH_Y + CH_D / 2, 1.8, gate.z + 37, 11, P, 14),
      { tone: "mid", crease: "none" }));
    out.push(B.knob(gate.x + 3, CH_Y + CH_D / 2, P, { z: gate.z + 48, r: 7.4, h: 4.2 }));
    // The allele pair that sets this gate.
    const plate = { x: gate.x - 13, y: CH_Y + CH_D + 9, w: 32, d: 15, r: 2 };
    out.push(S(k.slabOf(plate, gate.z + 3.4, 3, P, 3, 0.4), { tone: "lo" }));
    for (const side of [0, 1]) {
      const px = plate.x + 9 + side * 14;
      out.push(S(k.cylinder(px, plate.y + plate.d / 2, 5.4, gate.z + 6.4, 3.6, P, 22),
        { tone: "hi", crease: "lo", className: `pig-allele pig-allele-${i}-${side}` }));
      out.push(L(k.ring(px, plate.y + plate.d / 2, 3.4, gate.z + 10, P, 20), { tone: "faint" }));
    }
    out.push(D([at([plate.x + 2.4, plate.y + 2.4, gate.z + 6.4], P),
      at([plate.x + plate.w - 2.4, plate.y + 2.4, gate.z + 6.4], P)], { size: 0.45 }));
  });

  // The inhibitor: a bar on two guides that can drop across a channel.
  out.push(S(k.slabOf({ x: -8, y: CH_Y - 22, w: 6, d: 18, r: 1 }, STEPS[1].z + 3.4, 40, P, 2, 0.4), { tone: "mid" }));
  out.push(`<g data-part="inhibitor"></g>`);
  out.push(B.thumbScrew(-5, CH_Y - 26, P, { z: STEPS[1].z + 40, faceY: CH_Y - 20, r: 2.6, h: 6 }));

  // Three collection pans in a rack at the front.
  out.push(S(k.slabOf({ x: PANS[0][0] - 24, y: PANS[0][1] - 20, w: 156, d: 40, r: 4 }, 0, 5, P, 4, 0.5),
    { tone: "lo" }));
  for (const [px, py] of byDepth(PANS, P)) {
    out.push(S(k.cylinder(px, py, 18, 5, 8, P, 38, 0.6), { tone: "mid", crease: "lo" }));
    out.push(L(k.ring(px, py, 15, 13, P, 36), { tone: "lo" }));
    out.push(L(k.sideArc(px, py, 18, 8, P, 24), { tone: "faint" }));
  }
  out.push(`<g data-part="pans"></g>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A stepped flume. A header tank holds the colourless precursor; it runs "
      + "down three channels, and a sluice gate stands between each pair. The pair "
      + "of pucks beside a gate is one gene's pair of alleles: a dominant allele "
      + "lifts the gate, two recessives leave it shut. A bar on guides over the "
      + "middle channel is a dominant inhibitor, which drops and blocks a step that "
      + "its own gate would otherwise pass. What reaches each pan at the front is "
      + "the pigment the plant can make.",
    geom: { P, STEPS, CH_Y, CH_D, GATES, PANS },
  };
}

/* ======================================================= 4. Halving staircase
   Two staircases whose steps halve in height. A carriage walks down one step for
   every individual in an inbreeding loop, so the height it reaches is (1/2)^n.
   A beam adds the two staircases and a dial reads the inbreeding coefficient F. */

export function halvingStaircase() {
  const PLATE = { x: -156, y: -84, w: 312, d: 172, r: 9 };
  const RUN_Y = [-56, 4];
  const RUN_D = 34;
  const TREAD = 19;
  const FIRST = 112;
  const STEPS = 8;
  const START_X = -132;
  const BEAM = { x: 36, y: -62, w: 16, d: 122, r: 3 };
  const DIAL = [112, -22];
  const DIAL_R = 21;
  const DIAL_Z = 74;
  const DIAL_TOP = DIAL_Z + 9;

  const riser = (i) => FIRST * 0.5 ** i;

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [START_X, RUN_Y[0], FIRST + 24],
    [DIAL[0] + DIAL_R, DIAL[1], DIAL_TOP + 4],
  ], W, H, { pad: 24, azimuth: 48 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -136, y: PLATE.y + PLATE.d - 14, w: 180, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 70, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // Two staircases, far one first. Each tread is a slab on a riser block, with
  // a nosing line and two screws; the whole flight is the halving.
  const flights = RUN_Y.map((y, loop) => ({ y, loop }))
    .sort((a, b) => k.depthOf([START_X, a.y, 0], P) - k.depthOf([START_X, b.y, 0], P));
  for (const { y, loop } of flights) {
    out.push(S(k.slabOf({ x: START_X - 8, y: y - 5, w: STEPS * TREAD + 18, d: RUN_D + 10, r: 3 }, 0, 4, P, 4, 0.5),
      { tone: "lo" }));
    for (let i = 0; i < STEPS; i++) {
      const x = START_X + i * TREAD;
      const h = riser(i);
      const tread = { x, y, w: TREAD + 1.4, d: RUN_D, r: 1.4 };
      out.push(S(k.slabOf(tread, 4, h, P, 3, 0.5), { tone: i === 0 ? "mid" : "mid", crease: "faint" }));
      out.push(L(k.lineOnTop([x + 1.6, y + 1.6], [x + 1.6, y + RUN_D - 1.6], 4 + h, P), { tone: "faint" }));
      out.push(D([at([x + TREAD / 2, y + 3, 4 + h], P), at([x + TREAD / 2, y + RUN_D - 3, 4 + h], P)],
        { size: 0.4, tone: "lo" }));
    }
    // A graduation plate up the near stringer, so the heights can be read.
    out.push(scalePlate(START_X - 6.4, y + RUN_D - 1.2, P, { z: 4, top: 4 + FIRST, step: 7, every: 4 }));
    // The loop's clutch: a knurled collar that engages this staircase.
    out.push(S(k.cylinder(START_X - 16, y + RUN_D / 2, 7, 0, 5, P, 24), { tone: "lo" }));
    out.push(`<g data-part="clutch" data-loop="${loop}"></g>`);
    // The carriage that walks down the flight.
    out.push(`<g data-part="walker" data-loop="${loop}"></g>`);
  }

  // The summing beam between the flights and the dial, on a pivot.
  out.push(S(k.cylinder(BEAM.x + BEAM.w / 2, 0, 9, 0, 7, P, 26), { tone: "lo" }));
  out.push(S(k.slabOf(BEAM, 7, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(BEAM, 2.4), 12, P, 3), { tone: "faint" }));
  out.push(D(byDepth([[BEAM.x + BEAM.w / 2, BEAM.y + 6], [BEAM.x + BEAM.w / 2, BEAM.y + BEAM.d - 6]], P)
    .map((c) => at([c[0], c[1], 12], P)), { size: 0.5 }));
  out.push(`<g data-part="adders"></g>`);

  // The ancestor's own inbreeding, as a pre-load knob on a small pedestal.
  out.push(S(k.slabOf({ x: BEAM.x - 4, y: BEAM.y - 26, w: 26, d: 20, r: 2 }, 0, 6, P, 3, 0.5), { tone: "lo" }));
  out.push(B.knob(BEAM.x + 9, BEAM.y - 16, P, { z: 6, r: 7, h: 4.4 }));
  out.push(D([at([BEAM.x - 1, BEAM.y - 23, 6], P), at([BEAM.x + 19, BEAM.y - 23, 6], P)], { size: 0.45 }));

  // The F dial.
  out.push(B.post(DIAL[0] - DIAL_R - 4, DIAL[1], P, { z: 0, top: DIAL_Z + 4, r: 3.2, seams: [24, 50] }));
  out.push(dialGauge(DIAL[0], DIAL[1], P,
    { z: DIAL_Z, r: DIAL_R, h: 9, ticks: 64, every: 8, lugTo: DIAL_Z + 4, engraved: "F" }));
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(DIAL[0], DIAL[1], DIAL_R, DIAL_TOP, 0.125, P)}" style="stroke-width:1.1"/>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "Two staircases whose steps halve in height: the first riser is the "
      + "full height, the second half of it, the third a quarter. A carriage walks "
      + "down one step for every individual in an inbreeding loop, so the height it "
      + "reaches is one half to the power of that count. The beam between the "
      + "flights adds the two staircases, a knob beside it pre-loads the beam when "
      + "the common ancestor is itself inbred, and the dial reads the inbreeding "
      + "coefficient F.",
    geom: { P, RUN_Y, RUN_D, TREAD, FIRST, STEPS, START_X, BEAM, DIAL, DIAL_R, DIAL_TOP },
  };
}

/* ========================================================== 5. Mapping bench
   A long rail is the chromosome. Three marker posts carry the genes; between
   them two shuttles count the crossovers in each region. Eight bins below hold
   the eight phenotype classes, and three dials read the two distances and the
   coefficient of coincidence. */

export function mappingBench() {
  const PLATE = { x: -176, y: -86, w: 352, d: 176, r: 9 };
  const RAIL_FROM = -150;
  const RAIL_TO = 60;
  const RAIL_Y = -56;
  const MARKERS = [-138, -58, 44];
  const RAIL_Z = 96;
  const BINS = { x: -156, y: 2, w: 216, d: 44, r: 4 };
  const BIN_W = 25;
  const DIALS = [[106, -50], [106, 10]];
  const DIAL_R = 17;
  const DIAL_Z = [66, 6];
  const SMALL = [152, -50];

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [RAIL_FROM, RAIL_Y, RAIL_Z + 30],
    [SMALL[0] + 14, SMALL[1], DIAL_Z[0] + 24],
  ], W, H, { pad: 22, azimuth: 52 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -150, y: PLATE.y + PLATE.d - 14, w: 216, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 82, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // Two standards holding the rail at each end.
  for (const x of [RAIL_FROM - 6, RAIL_TO + 1]) {
    out.push(S(k.slabOf({ x, y: RAIL_Y - 8, w: 10, d: 26, r: 2 }, 0, RAIL_Z, P, 3, 0.5), { tone: "mid" }));
    out.push(L(k.sideSeam({ x, y: RAIL_Y - 8, w: 10, d: 26, r: 2 }, RAIL_Z * 0.5, P, 3), { tone: "faint" }));
    out.push(D([at([x + 5, RAIL_Y + 5, RAIL_Z], P)], { size: 0.5 }));
  }

  // The rail itself: two bars with a ruler strip between them, and a tick every
  // ten map units.
  out.push(rails(RAIL_FROM, RAIL_TO, [RAIL_Y - 7, RAIL_Y + 6], P, { z: RAIL_Z, h: 4, d: 5 }));
  const strip = { x: RAIL_FROM, y: RAIL_Y - 2, w: RAIL_TO - RAIL_FROM, d: 8, r: 0.8 };
  out.push(S(k.slabOf(strip, RAIL_Z, 1.2, P, 2), { tone: "lo", crease: "none" }));
  const rt = k.topTicks(RAIL_FROM + 4, RAIL_TO - 4, 5, 4, strip.y + 1, 1.2, [2, 3.6], P);
  out.push(L(rt.minor, { tone: "lo" }), L(rt.major, { tone: "mid" }));

  // Three marker posts: collar, post, engraved band, cap.
  for (const mx of byDepth(MARKERS.map((x) => [x, RAIL_Y + 2]), P)) {
    out.push(S(k.cylinder(mx[0], mx[1], 6, RAIL_Z + 1.2, 3.2, P, 24), { tone: "mid" }));
    out.push(S(k.cylinder(mx[0], mx[1], 3.6, RAIL_Z + 4.4, 20, P, 20), { tone: "mid", crease: "none" }));
    out.push(L(k.sideArc(mx[0], mx[1], 3.6, RAIL_Z + 12, P, 14), { tone: "faint" }));
    out.push(S(k.cylinder(mx[0], mx[1], 6.4, RAIL_Z + 24.4, 4.4, P, 24), { tone: "hi", crease: "lo" }));
    out.push(L(k.knurl(mx[0], mx[1], 6.4, RAIL_Z + 24.4, RAIL_Z + 28.8, 24, P), { tone: "lo" }));
    out.push(D([at([mx[0], mx[1], RAIL_Z + 28.8], P)], { size: 0.5, tone: "hi" }));
  }

  // The two region shuttles, each on the rail between a pair of markers.
  out.push(`<g data-part="shuttles"></g>`);

  // Eight bins in a rack, each with a stack whose height the live code sets.
  out.push(S(k.slabOf(BINS, 0, 6, P, 4, 0.6), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(BINS, 3.4), 6, P, 4), { tone: "faint" }));
  for (let i = 0; i < 8; i++) {
    const x = BINS.x + 4 + i * ((BINS.w - 8) / 8);
    const plan = { x, y: BINS.y + 5, w: BIN_W, d: BINS.d - 10, r: 1.6 };
    out.push(S(k.slabOf(plan, 6, 4, P, 2, 0.4), { tone: "mid", crease: "none" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 2), 10, P, 2), { tone: "faint" }));
    out.push(`<g data-part="stack" data-index="${i}"></g>`);
  }
  out.push(endStops([BINS.x - 9, BINS.x + BINS.w + 3], P, { y: BINS.y, d: BINS.d, z: 0, h: 11, w: 6 }));

  // Two distance dials on a column, and a small coincidence dial beside them.
  out.push(S(k.slabOf({ x: DIALS[0][0] - DIAL_R - 12, y: -62, w: 12, d: 80, r: 2 }, 0, DIAL_Z[0] + 6, P, 3, 0.5),
    { tone: "mid" }));
  out.push(L(k.sideSeam({ x: DIALS[0][0] - DIAL_R - 12, y: -62, w: 12, d: 80, r: 2 }, 34, P, 3), { tone: "faint" }));
  DIALS.forEach(([dx, dy], i) => {
    out.push(dialGauge(dx, dy, P,
      { z: DIAL_Z[i], r: DIAL_R, h: 9, ticks: 50, every: 5, lugTo: DIAL_Z[i] + 3,
        engraved: i === 0 ? "cM I" : "cM II" }));
    out.push(`<path data-part="needle" data-index="${i}" class="iso-line" data-tone="lit" data-free="start" d="${
      B.needlePath(dx, dy, DIAL_R, DIAL_Z[i] + 9, 0.091, P)}" style="stroke-width:1.1"/>`);
  });
  out.push(S(k.cylinder(SMALL[0], SMALL[1], 11, DIAL_Z[0], 6, P, 30, 0.5), { tone: "hi", crease: "lo" }));
  out.push(S(k.cylinder(SMALL[0], SMALL[1], 3.4, 0, DIAL_Z[0], P, 18), { tone: "mid", crease: "none" }));
  out.push(L(k.ring(SMALL[0], SMALL[1], 9, DIAL_Z[0] + 6, P, 28), { tone: "lo" }));
  const ct = k.radialTicks(SMALL[0], SMALL[1], 8.2, 20, 5, DIAL_Z[0] + 6, [1, 2], P);
  out.push(L(ct.minor, { tone: "lo" }), L(ct.major, { tone: "mid" }));
  out.push(L(k.ring(SMALL[0], SMALL[1], 1.4, DIAL_Z[0] + 6, P, 12), { tone: "mid" }));
  out.push(`<path data-part="needle" data-index="2" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(SMALL[0], SMALL[1], 11, DIAL_Z[0] + 6, 0.063, P)}" style="stroke-width:1"/>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A long rail stands for the chromosome. Three knurled marker posts are "
      + "the three genes, set at their map positions along the rail's ruler. "
      + "Between each pair of markers a shuttle rides the rail: it is as far along "
      + "as that region's recombinants are frequent. The eight bins at the front "
      + "hold the eight classes of offspring, two tall parental ones, four single "
      + "crossovers and two rare double crossovers, and their stacks set the "
      + "distances on the two cM dials. The small dial reads the coefficient of "
      + "coincidence: how often a second crossover happens near the first.",
    geom: { P, RAIL_FROM, RAIL_TO, RAIL_Y, RAIL_Z, MARKERS, BINS, BIN_W, DIALS, DIAL_R, DIAL_Z, SMALL },
  };
}

/* ========================================================= 6. The gamete pool
   A tank of gametes over a tray of four wells. A splitter at the top divides the
   stream between the two alleles: that split is p. The four wells are the four
   ways a sperm and an egg can meet. A clamp squeezes the heterozygote wells and
   pushes what it takes into the homozygotes: that is the inbreeding coefficient. */

export function gametePool() {
  const PLATE = { x: -152, y: -84, w: 304, d: 172, r: 9 };
  const TANK = { x: -118, y: -48, w: 104, d: 84, r: 5 };
  const TANK_Z = 104;
  const TANK_H = 32;
  const TRAY = { x: -96, y: -40, w: 116, d: 100, r: 5 };
  const TRAY_Z = 6;
  const TRAY_H = 9;
  const CELL = 52;
  const PIN_MAX = 62;
  const DIAL = [112, -34];
  const DIAL_R = 20;
  const DIAL_Z = 72;
  const DIAL_TOP = DIAL_Z + 9;

  const wells = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) {
    wells.push([TRAY.x + 30 + c * CELL, TRAY.y + 24 + r * CELL]);
  }

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [TANK.x, TANK.y, TANK_Z + TANK_H + 14],
    [DIAL[0] + DIAL_R, DIAL[1], DIAL_TOP + 4],
  ], W, H, { pad: 24, azimuth: 46 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -132, y: PLATE.y + PLATE.d - 14, w: 200, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 76, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // The gamete tank on four posts.
  for (const [x, y] of byDepth(k.corners(TANK, 10), P)) {
    out.push(S(k.cylinder(x, y, 3.4, 0, TANK_Z, P, 18), { tone: "mid", crease: "none" }));
    out.push(L(k.sideArc(x, y, 3.4, TANK_Z * 0.4, P, 12), { tone: "faint" }));
    out.push(L(k.sideArc(x, y, 3.4, TANK_Z * 0.75, P, 12), { tone: "faint" }));
  }
  out.push(S(k.slabOf(TANK, TANK_Z, TANK_H, P, 5, 0.8), { tone: "mid", crease: "lo",
    inner: L(k.sideSeam(TANK, TANK_Z + TANK_H - 6, P, 5), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(TANK, 4.4), TANK_Z + TANK_H, P, 5), { tone: "faint" }));
  out.push(D(k.corners(TANK, 7).map((c) => at([c[0], c[1], TANK_Z + TANK_H], P)), { size: 0.5 }));

  // The splitter: a knife-edge vane on a screw, dividing the tank into A and a.
  out.push(`<g data-part="vane"></g>`);
  out.push(S(k.slabOf({ x: TANK.x - 4, y: TANK.y + TANK.d / 2 - 3, w: TANK.w + 8, d: 6, r: 1 },
    TANK_Z + TANK_H, 2.4, P, 2, 0.3), { tone: "mid", crease: "none" }));
  out.push(B.knob(TANK.x + TANK.w + 8, TANK.y + TANK.d / 2, P, { z: TANK_Z + TANK_H, r: 6.6, h: 4.2 }));

  // Two drop tubes from the tank down to the tray.
  for (const side of [0, 1]) {
    const tx = TANK.x + 26 + side * 52;
    out.push(S(k.cylinder(tx, TANK.y + TANK.d / 2, 4.6, TANK_Z - 26, 26, P, 20), { tone: "mid", crease: "none" }));
    out.push(L(k.sideArc(tx, TANK.y + TANK.d / 2, 4.6, TANK_Z - 14, P, 14), { tone: "faint" }));
    out.push(S(k.cylinder(tx, TANK.y + TANK.d / 2, 6, TANK_Z - 30, 4, P, 20), { tone: "mid" }));
  }

  // The 2 x 2 tray.
  out.push(S(k.slabOf(k.insetPlan(TRAY, -5), 0, TRAY_Z, P, 6, 0.5), { tone: "lo" }));
  out.push(wellBlock(TRAY, P, { z: TRAY_Z, h: TRAY_H, wells, r: 19 }));
  out.push(L(k.lineOnTop([TRAY.x, TRAY.y + 50], [TRAY.x + TRAY.w, TRAY.y + 50], TRAY_Z + TRAY_H, P),
    { tone: "faint" }));
  out.push(L(k.lineOnTop([TRAY.x + 56, TRAY.y], [TRAY.x + 56, TRAY.y + TRAY.d], TRAY_Z + TRAY_H, P),
    { tone: "faint" }));
  out.push(L(k.sideSeam(TRAY, TRAY_Z + 3.4, P, 5), { tone: "faint" }));
  out.push(`<g data-part="pins"></g>`);

  // The inbreeding clamp: two jaws on a screw across the heterozygote diagonal.
  out.push(`<g data-part="clamp"></g>`);
  out.push(S(k.slabOf({ x: TRAY.x + TRAY.w + 2, y: TRAY.y + 18, w: 7, d: 64, r: 1.5 },
    TRAY_Z + TRAY_H, 22, P, 3, 0.4), { tone: "mid" }));
  out.push(B.thumbScrew(TRAY.x + TRAY.w + 5.5, TRAY.y + 10, P,
    { z: TRAY_Z + TRAY_H + 22, faceY: TRAY.y + 18, r: 2.8, h: 6.4 }));

  // The chi-square dial for a real sample.
  out.push(B.post(DIAL[0] - DIAL_R - 4, DIAL[1], P, { z: 0, top: DIAL_Z + 4, r: 3.2, seams: [24, 50] }));
  out.push(dialGauge(DIAL[0], DIAL[1], P,
    { z: DIAL_Z, r: DIAL_R, h: 9, ticks: 48, every: 6, lugTo: DIAL_Z + 4, engraved: "chi2" }));
  out.push(`<g data-part="stop"></g>`);
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(DIAL[0], DIAL[1], DIAL_R, DIAL_TOP, 0.01, P)}" style="stroke-width:1.1"/>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A gamete tank standing over a tray of four wells. A vane on a screw "
      + "divides the tank between the two alleles, and where it sits is the allele "
      + "frequency p. Two tubes drop the gametes into the tray, whose four wells "
      + "are the four ways a sperm and an egg can meet: the pins in them are the "
      + "genotype frequencies. A clamp across the two heterozygote wells squeezes "
      + "them and pushes what it takes into the homozygotes, which is what "
      + "consanguineous mating does. The dial reads a chi-square against a real "
      + "sample.",
    geom: { P, TANK, TANK_Z, TANK_H, TRAY, TRAY_Z, TRAY_H, CELL, PIN_MAX, wells, DIAL, DIAL_R, DIAL_TOP },
  };
}

/* ====================================================== 7. The selection engine
   A generation drive. Three fitness weights hang from a beam; a ratchet wheel
   advances one tooth a generation, and a pen on a carriage traces the allele
   frequency across a chart drum. */

export function selectionEngine() {
  const PLATE = { x: -168, y: -84, w: 336, d: 170, r: 9 };
  const WEIGH = { x: -148, y: -46, w: 108, d: 78, r: 4 };
  const BEAM_Z = 104;
  const HANGERS = [-132, -98, -64];
  const RATCHET = [-6, -34];
  const RATCHET_R = 30;
  const RATCHET_Z = 54;
  const DRUM = [92, -18];
  const DRUM_R = 40;
  const DRUM_Z = 22;
  const CHART = { w: 150, h: 92 };

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [WEIGH.x, WEIGH.y, BEAM_Z + 22],
    [DRUM[0] + DRUM_R, DRUM[1] + DRUM_R, DRUM_Z + 10],
  ], W, H, { pad: 22, azimuth: 44 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -146, y: PLATE.y + PLATE.d - 14, w: 180, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 60, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // Two standards holding the fitness beam.
  for (const x of [WEIGH.x - 4, WEIGH.x + WEIGH.w - 6]) {
    out.push(S(k.slabOf({ x, y: WEIGH.y + WEIGH.d / 2 - 7, w: 10, d: 14, r: 2 }, 0, BEAM_Z, P, 3, 0.5),
      { tone: "mid" }));
    out.push(L(k.sideSeam({ x, y: WEIGH.y + WEIGH.d / 2 - 7, w: 10, d: 14, r: 2 }, BEAM_Z * 0.5, P, 3),
      { tone: "faint" }));
  }
  const beam = { x: WEIGH.x - 6, y: WEIGH.y + WEIGH.d / 2 - 4, w: WEIGH.w + 4, d: 8, r: 1.4 };
  out.push(S(k.slabOf(beam, BEAM_Z, 5, P, 3, 0.5), { tone: "mid" }));
  const bt = k.topTicks(beam.x + 5, beam.x + beam.w - 5, 6, 3, beam.y + 1, BEAM_Z + 5, [1.6, 3], P);
  out.push(L(bt.minor, { tone: "lo" }), L(bt.major, { tone: "mid" }));

  // Three hangers with their weights: the three genotype fitnesses.
  HANGERS.forEach((hx, i) => {
    out.push(S(k.slabOf({ x: hx - 3, y: beam.y + 1, w: 6, d: 6, r: 1 }, BEAM_Z - 3, 4, P, 2),
      { tone: "mid", crease: "none" }));
    out.push(`<g data-part="weight" data-index="${i}"></g>`);
  });

  // The ratchet wheel and its pawl: one tooth a generation.
  out.push(S(k.cylinder(RATCHET[0], RATCHET[1], 8, 0, RATCHET_Z, P, 22), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(RATCHET[0], RATCHET[1], 8, RATCHET_Z * 0.5, P, 16), { tone: "faint" }));
  out.push(S(k.cylinder(RATCHET[0], RATCHET[1], RATCHET_R, RATCHET_Z, 6, P, 54, 0.6), { tone: "mid", crease: "lo" }));
  out.push(L(k.ring(RATCHET[0], RATCHET[1], RATCHET_R - 4, RATCHET_Z + 6, P, 52), { tone: "lo" }));
  const teeth = k.radialTicks(RATCHET[0], RATCHET[1], RATCHET_R, 24, 6, RATCHET_Z + 6, [2.6, 4.6], P);
  out.push(L(teeth.minor, { tone: "lo" }), L(teeth.major, { tone: "mid" }));
  out.push(L(k.ring(RATCHET[0], RATCHET[1], 7, RATCHET_Z + 6, P, 20), { tone: "mid" }));
  out.push(D([at([RATCHET[0], RATCHET[1], RATCHET_Z + 6], P)], { size: 0.55, tone: "hi" }));
  // The pawl arm on its own pivot.
  out.push(S(k.cylinder(RATCHET[0] - RATCHET_R - 14, RATCHET[1] + 22, 5, 0, RATCHET_Z + 2, P, 20),
    { tone: "mid", crease: "none" }));
  out.push(`<g data-part="pawl"></g>`);
  out.push(`<g data-part="spoke"></g>`);

  // The chart drum, lying flat, with its paper and the pen carriage.
  out.push(S(k.cylinder(DRUM[0], DRUM[1], DRUM_R + 4, 0, DRUM_Z, P, 50), { tone: "lo", crease: "lo" }));
  out.push(L(k.sideArc(DRUM[0], DRUM[1], DRUM_R + 4, DRUM_Z * 0.6, P, 30), { tone: "faint" }));
  const paper = { x: DRUM[0] - CHART.w / 2, y: DRUM[1] - CHART.h / 2, w: CHART.w, d: CHART.h, r: 3 };
  out.push(S(k.slabOf(paper, DRUM_Z, 1.4, P, 4, 0.3), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(paper, 3), DRUM_Z + 1.4, P, 4), { tone: "faint" }));
  // The chart grid, every line edge to edge of the paper.
  for (let i = 1; i < 5; i++) {
    const y = paper.y + (i * paper.d) / 5;
    out.push(L(k.lineOnTop([paper.x, y], [paper.x + paper.w, y], DRUM_Z + 1.4, P), { tone: "faint" }));
  }
  for (let i = 1; i < 6; i++) {
    const x = paper.x + (i * paper.w) / 6;
    out.push(L(k.lineOnTop([x, paper.y], [x, paper.y + paper.d], DRUM_Z + 1.4, P), { tone: "faint" }));
  }
  out.push(`<g data-part="trace"></g>`);
  // The pen gantry over the paper.
  for (const x of [paper.x - 7, paper.x + paper.w + 1]) {
    out.push(S(k.slabOf({ x, y: paper.y - 4, w: 6, d: 8, r: 1.4 }, DRUM_Z, 26, P, 2, 0.4), { tone: "mid" }));
  }
  out.push(S(k.slabOf({ x: paper.x - 7, y: paper.y - 4, w: paper.w + 14, d: 6, r: 1.2 }, DRUM_Z + 26, 4, P, 2, 0.4),
    { tone: "mid" }));
  out.push(`<g data-part="pen"></g>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A generation drive. Three weights hang from a beam at the left, one "
      + "for each genotype: the lower a weight hangs, the less fit that genotype "
      + "is. A ratchet wheel in the middle turns one tooth a generation, and a pen "
      + "on a gantry draws the allele frequency across the chart on the drum at the "
      + "right, so you watch an allele being driven out, driven to fixation, or "
      + "held at a balance.",
    geom: { P, HANGERS, beam, BEAM_Z, RATCHET, RATCHET_R, RATCHET_Z, DRUM, DRUM_R, DRUM_Z, paper },
  };
}

/* ======================================================= 8. The variance bench
   A settling column holds the whole spread of a trait. A sliding gate splits it
   into the part that comes from genes and the part that comes from surroundings.
   Beside it, a reduction lever turns a parental difference into the difference
   their offspring are expected to show. */

export function varianceBench() {
  const PLATE = { x: -164, y: -82, w: 328, d: 168, r: 9 };
  const COL = { x: -140, y: -34, w: 44, d: 44, r: 3 };
  const COL_Z = 8;
  const COL_TOP = 150;
  const DIAL = [-36, -40];
  const DIAL_R = 21;
  const DIAL_Z = 86;
  const DIAL_TOP = DIAL_Z + 9;
  const LEVER = { pivot: [44, 16], from: -10, to: 140, z: 60 };
  const SCALE = { x: 28, y: 36, w: 124, d: 9, r: 1 };

  const P = k.fitProjection([
    ...k.boxCorners(PLATE, -16, 0),
    [COL.x, COL.y, COL_TOP + 16],
    [LEVER.to, LEVER.pivot[1], LEVER.z + 24],
    [DIAL[0] + DIAL_R, DIAL[1], DIAL_TOP + 4],
  ], W, H, { pad: 22, azimuth: 48 });

  const out = [basePlate(PLATE, P)];
  out.push(rulerStrip({ x: -142, y: PLATE.y + PLATE.d - 14, w: 110, d: 7, r: 1 }, P));
  out.push(labelPlate({ x: 104, y: PLATE.y + 7, w: 46, d: 20, r: 2 }, P));

  // The settling column: foot, glass, two graduation plates, cap ring.
  out.push(S(k.cylinder(COL.x + COL.w / 2, COL.y + COL.d / 2, 27, 0, 5, P, 36), { tone: "lo" }));
  out.push(columnBase(COL, P, { z: COL_Z - 2.6 }));
  out.push(columnPillars(COL, P, { z: COL_Z, top: COL_TOP, side: "back" }));
  out.push(`<g data-part="stack"></g>`);
  out.push(columnPillars(COL, P, { z: COL_Z, top: COL_TOP, side: "front" }));
  out.push(columnHoops(COL, P, { z: COL_Z, top: COL_TOP, count: 5 }));
  out.push(columnRim(COL, P, { top: COL_TOP }));
  out.push(scalePlate(COL.x - 6, COL.y + COL.d - 1.2, P, { z: COL_Z + 2, top: COL_TOP - 4, step: 8, every: 4 }));
  out.push(L(k.ring(COL.x + COL.w / 2, COL.y + COL.d / 2, 21, COL_TOP + 3.4, P, 34), { tone: "lo" }));

  // The splitting gate on two guide posts beside the column.
  for (const x of [COL.x - 12, COL.x + COL.w + 6]) {
    out.push(B.post(x + 3, COL.y + COL.d / 2, P, { z: 0, top: COL_TOP, r: 2.8, seams: [40, 80, 120] }));
  }
  out.push(`<g data-part="gate"></g>`);

  // The heritability dial on a column.
  out.push(S(k.slabOf({ x: DIAL[0] - 7, y: DIAL[1] - 7, w: 14, d: 14, r: 2 }, 0, DIAL_Z + 3, P, 3, 0.5),
    { tone: "mid" }));
  out.push(L(k.sideSeam({ x: DIAL[0] - 7, y: DIAL[1] - 7, w: 14, d: 14, r: 2 }, DIAL_Z * 0.5, P, 3),
    { tone: "faint" }));
  out.push(dialGauge(DIAL[0], DIAL[1], P,
    { z: DIAL_Z, r: DIAL_R, h: 9, ticks: 50, every: 5, lugTo: null, engraved: "H2" }));
  out.push(`<path data-part="needle" data-index="0" class="iso-line" data-tone="lit" data-free="start" d="${
    B.needlePath(DIAL[0], DIAL[1], DIAL_R, DIAL_TOP, 0.84, P)}" style="stroke-width:1.1"/>`);

  // The reduction lever: a long beam on a pivot, with a midparent slider on the
  // long arm and the offspring pointer on the short one, over a ruled scale.
  out.push(S(k.cylinder(LEVER.pivot[0], LEVER.pivot[1], 11, 0, LEVER.z, P, 26), { tone: "mid", crease: "none" }));
  out.push(L(k.sideArc(LEVER.pivot[0], LEVER.pivot[1], 11, LEVER.z * 0.5, P, 18), { tone: "faint" }));
  out.push(S(k.cylinder(LEVER.pivot[0], LEVER.pivot[1], 14, LEVER.z, 5, P, 30), { tone: "mid" }));
  const arm = { x: LEVER.from, y: LEVER.pivot[1] - 5, w: LEVER.to - LEVER.from, d: 10, r: 2 };
  out.push(S(k.slabOf(arm, LEVER.z + 5, 4.4, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(arm, 2.2), LEVER.z + 9.4, P, 3), { tone: "faint" }));
  const at2 = k.topTicks(arm.x + 6, arm.x + arm.w - 6, 8, 4, arm.y + 1, LEVER.z + 9.4, [1.6, 3], P);
  out.push(L(at2.minor, { tone: "lo" }), L(at2.major, { tone: "mid" }));
  out.push(`<g data-part="sliders"></g>`);
  out.push(D([at([LEVER.pivot[0], LEVER.pivot[1], LEVER.z + 5], P)], { size: 0.6, tone: "hi" }));

  // The trait scale the pointers read against.
  out.push(S(k.slabOf(SCALE, 0, 3, P, 2, 0.4), { tone: "lo" }));
  const sct = k.topTicks(SCALE.x + 4, SCALE.x + SCALE.w - 4, 4, 5, SCALE.y + 1, 3, [2, 3.8], P);
  out.push(L(sct.minor, { tone: "lo" }), L(sct.major, { tone: "mid" }));
  out.push(D([at([SCALE.x + 2, SCALE.y + SCALE.d - 2, 3], P),
    at([SCALE.x + SCALE.w - 2, SCALE.y + SCALE.d - 2, 3], P)], { size: 0.45 }));
  out.push(`<g data-part="pointers"></g>`);

  return {
    width: W, height: H, svg: out.join(""),
    label: "A settling column and a reduction lever. The column holds the whole "
      + "spread of a trait in a population; the gate on its guide posts splits that "
      + "spread into the part that comes from genetic differences, above the gate, "
      + "and the part that comes from differences in surroundings, below it. The "
      + "dial reads the share above the gate, which is the heritability. On the "
      + "right, a lever on a pivot takes how far the chosen parents sit from the "
      + "population mean and steps it down by the heritability, so the pointer on "
      + "the short arm shows how far their offspring are expected to sit from it.",
    geom: { P, COL, COL_Z, COL_TOP, DIAL, DIAL_R, DIAL_TOP, LEVER, SCALE, arm },
  };
}

export const FIGURES = {
  segregation: segregationBench,
  chiSquare: chiSquareBench,
  pigment: pigmentFlume,
  inbreeding: halvingStaircase,
  mapping: mappingBench,
  pool: gametePool,
  selection: selectionEngine,
  variance: varianceBench,
};
