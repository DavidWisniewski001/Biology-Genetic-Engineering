// Fig 7 - The cycle ladder.
//
// A gel reader: a tank with a comb of lanes, one lane for the reference gene
// and one for the gene of interest at each of four cycle numbers, under a
// transilluminator hood. A densitometer head on a rail traverses the lanes and
// a fold-reduction dial reads the shift between the two bands.
//
// Book: Ch 16 pp. 229, 233; Ch 15 p. 215; Ch 12 p. 173.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 640;
const HEIGHT = 410;

const PLATE = { x: -156, y: -84, w: 312, d: 168, r: 9 };
const TANK = { x: -118, y: -34, w: 176, d: 84, r: 3 };
const TANK_Z = 5;
const GEL = { x: -108, y: -24, w: 156, d: 64, r: 1.6 };
const LANES = 8;
const LANE_X = (index) => GEL.x + (GEL.w * (index + 0.5)) / LANES;
const BAND_LOW = GEL.y + 9;
const BAND_HIGH = GEL.y + GEL.d - 9;
const DIAL = [104, -42];
const RAIL_Z = 22;

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [0, TANK.y, RAIL_Z + 26], [DIAL[0], DIAL[1], 56]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 45, elevation: 33 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.ruler({ x: -132, y: PLATE.y + PLATE.d - 15, w: 264, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -148, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the tank: a tray with a lip, two electrode posts and a buffer line */
  out.push(S(k.slabOf(TANK, 0, TANK_Z, P, 4, 0.8), { tone: "mid" }));
  out.push(p.hopper(TANK, P, { z: TANK_Z, height: 9, inset: 1.6 }));
  out.push(L(k.planOutline(k.insetPlan(TANK, 4.4), TANK_Z + 2.6, P, 4), { tone: "faint" }));
  for (const [ex, tone] of [[TANK.x + 5, "lo"], [TANK.x + TANK.w - 5, "lo"]]) {
    out.push(S(k.cylinder(ex, TANK.y + TANK.d / 2, 2.6, TANK_Z + 10, 9, P, 18), { tone }));
    out.push(D([put([ex, TANK.y + TANK.d / 2, TANK_Z + 19])], { size: 0.5 }));
  }
  out.push(D(k.corners(TANK, 7).map(([x, y]) => put([x, y, TANK_Z])), { size: 0.46, tone: "lo" }));

  /* the gel slab and its lane wells */
  out.push(S(k.slabOf(GEL, TANK_Z + 1.4, 2.2, P, 2, 0.4), { tone: "lo", crease: "none" }));
  const wells = [];
  for (let i = 0; i < LANES; i += 1) {
    wells.push(k.planOutline({ x: LANE_X(i) - 5.2, y: GEL.y + GEL.d - 5.4, w: 10.4, d: 3.4, r: 1 }, TANK_Z + 3.6, P, 3));
  }
  out.push(L(wells.join(""), { tone: "lo" }));
  for (let i = 0; i < LANES; i += 1) {
    out.push(L(k.lineOnTop([LANE_X(i) - 5.4, GEL.y + 2], [LANE_X(i) - 5.4, GEL.y + GEL.d - 2], TANK_Z + 3.6, P), { tone: "faint" }));
  }
  out.push(L(k.lineOnTop([LANE_X(LANES - 1) + 5.4, GEL.y + 2], [LANE_X(LANES - 1) + 5.4, GEL.y + GEL.d - 2], TANK_Z + 3.6, P), { tone: "faint" }));

  /* the lane legends, engraved on the gel bed */
  const LABELS = ["ref", "X", "X+1", "X+2", "X+3", "X+4", "X+5", "X+6"];
  LABELS.forEach((text, i) => {
    out.push(p.T(k.topMatrix([LANE_X(i), GEL.y + GEL.d + 4.6], TANK_Z + 3.6, P, "x"), text, { size: 2.3, tone: "lo", anchor: "middle" }));
  });

  /* the transilluminator hood on two posts, with a vent row */
  for (const hx of [TANK.x + 14, TANK.x + TANK.w - 14]) {
    out.push(p.post([hx, TANK.y - 12], P, { from: 0, to: RAIL_Z + 20, clampAt: RAIL_Z + 6, radius: 2.8, boss: 5 }));
  }
  const hood = { x: TANK.x + 8, y: TANK.y - 16, w: TANK.w - 16, d: 9, r: 2 };
  out.push(S(k.slabOf(hood, RAIL_Z + 20, 5.4, P, 3, 0.6), { tone: "mid" }));
  const hoodVents = [];
  for (let i = 0; i < 9; i += 1) {
    const vx = hood.x + 8 + i * ((hood.w - 16) / 8);
    hoodVents.push(k.planOutline({ x: vx - 2.4, y: hood.y + 2.4, w: 4.8, d: 4.2, r: 1.6 }, RAIL_Z + 25.4, P, 3));
  }
  out.push(L(hoodVents.join(""), { tone: "faint" }));
  out.push(D([put([hood.x + 4, hood.y + 4.5, RAIL_Z + 25.4]), put([hood.x + hood.w - 4, hood.y + 4.5, RAIL_Z + 25.4])], { size: 0.45, tone: "lo" }));

  /* the densitometer rail over the gel, and the reading head on it */
  out.push(p.rails([TANK.x + 6, TANK.x + TANK.w - 6], [TANK.y + TANK.d + 4], P, { z: RAIL_Z, width: 5, height: 3.4 }));
  out.push(
    `<g data-part="head" transform="${k.translateAlong(P, [0, 0, 0])}">` +
      S(k.slabOf({ x: LANE_X(0) - 8, y: TANK.y + TANK.d - 1, w: 16, d: 15, r: 2 }, RAIL_Z + 3.4, 9, P, 3, 0.6), { tone: "hi", crease: "lo", lit: true }) +
      L(k.ring(LANE_X(0), TANK.y + TANK.d + 6, 4.2, RAIL_Z + 12.4, P, 22), { tone: "lo" }) +
      D([put([LANE_X(0), TANK.y + TANK.d + 6, RAIL_Z + 12.4])], { size: 0.55, tone: "hi" }) +
      p.knob([LANE_X(0) + 6, TANK.y + TANK.d + 12], P, { z: RAIL_Z + 12.4, radius: 3.2, height: 2.8 }) +
      "</g>",
  );

  /* the fold dial */
  out.push(p.post([DIAL[0] - 18, DIAL[1] + 6], P, { from: 0, to: 44, clampAt: 28, radius: 2.9, boss: 5.2 }));
  out.push(S(k.slabOf({ x: DIAL[0] - 19, y: DIAL[1] + 3.4, w: 15, d: 5.2, r: 1.8 }, 40, 3.4, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(DIAL, P, { z: 36, radius: 15, height: 6.6, count: 32, every: 4, legend: "fold" }));
  out.push(`<path data-part="fold-needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(DIAL, 15, 42.6, 1 / 8, P)}" style="stroke-width:1.05"/>`);

  /* the bands and the trace, rebuilt each frame */
  out.push(`<g data-part="bands"></g>`);
  out.push(`<g data-part="trace"></g>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A gel tank on a bench under a vented transilluminator hood. The gel bed carries eight lanes, the first engraved ref and the rest X to X plus six, each with its well at the near edge. A lit densitometer head runs on a rail across the front of the tank, and a dial engraved fold stands at the right. Bands appear in the lanes and a densitometer trace is drawn along the front rail.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const GEL = ${JSON.stringify(GEL)}, TANK = ${JSON.stringify(TANK)}, TANK_Z = ${TANK_Z}, LANES = ${LANES};
  const RAIL_Z = ${RAIL_Z}, DIAL = ${JSON.stringify(DIAL)};
  const LANE_X = (index) => GEL.x + (GEL.w * (index + 0.5)) / LANES;
  const put = (point) => iso(point, P);
  const bandSvg = (index, strength, lit) => {
    const w = 10.4;
    const h = 1.1 + 2.9 * strength;
    const plan = { x: LANE_X(index) - w / 2, y: GEL.y + 12, w, d: 5.2, r: 1 };
    return (
      solidSvg(slabOf(plan, TANK_Z + 3.6, h, P, 2, 0.3), { tone: strength > 0.5 ? "hi" : "mid", crease: "lo", lit }) +
      dotsSvg([put([plan.x + w / 2, plan.y + 2.6, TANK_Z + 3.6 + h])], { size: 0.42, tone: lit ? "hi" : "lo" })
    );
  };
  return {
    draw(svg, state, out) {
      const shift = state.shift;
      const items = [];
      // lane 0 is the reference gene: it is there whatever happens
      items.push({ index: 0, strength: 0.9, lit: false });
      // lanes 1.. are the target gene, doubling each cycle from the shift on
      for (let i = 1; i < LANES; i += 1) {
        const cycles = i - 1 - shift;
        if (cycles < 0) continue;
        items.push({ index: i, strength: Math.min(1, 0.18 * Math.pow(2, Math.min(cycles, 3))), lit: cycles === 0 });
      }
      svg.querySelector('[data-part="bands"]').innerHTML = items
        .sort((a, b) => depthOf([LANE_X(a.index), GEL.y + 14, 0], P) - depthOf([LANE_X(b.index), GEL.y + 14, 0], P))
        .map((b) => bandSvg(b.index, b.strength, b.lit)).join("");
      // the densitometer head parks over the first lane that shows the target
      const lane = Math.min(LANES - 1, 1 + shift);
      svg.querySelector('[data-part="head"]').setAttribute("transform", translateAlong(P, [LANE_X(lane) - LANE_X(0), 0, 0]));
      // the trace: one peak per band, drawn along the front rail
      const trace = [];
      for (const item of items) {
        const x = LANE_X(item.index);
        const base = TANK.y + TANK.d + 16;
        trace.push(lineOnTop([x - 4.4, base], [x, base - 3 - 9 * item.strength], RAIL_Z + 3.4, P));
        trace.push(lineOnTop([x, base - 3 - 9 * item.strength], [x + 4.4, base], RAIL_Z + 3.4, P));
      }
      trace.push(lineOnTop([LANE_X(0) - 8, TANK.y + TANK.d + 16], [LANE_X(LANES - 1) + 8, TANK.y + TANK.d + 16], RAIL_Z + 3.4, P));
      svg.querySelector('[data-part="trace"]').innerHTML = lineSvg(trace.join(""), { tone: "lo" });
      svg.querySelector('[data-part="fold-needle"]').setAttribute("d", needlePath(DIAL, 15, 42.6, Math.min(1, Math.log2(out.fold) / 8), P));
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
