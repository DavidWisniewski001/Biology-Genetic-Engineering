// Fig 2 - The insert gauge.
//
// A length comparator: two blocks butted end to end on a rail stand for the
// gene fragment and the GFP tag. A gate above the rail is set to the 500-750
// bp window the cotton CLCrV vector wants, and nine stop bars behind the rail
// mark the range each vector in the book accepts.
//
// Book: Ch 16 pp. 219, 220, 224, 231, 233; Ch 2 p. 28; Ch 7 p. 115;
//       Ch 15 p. 216; Ch 17 p. 235; Ch 18 p. 249; Ch 22 p. 302.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 620;
const HEIGHT = 400;

const PLATE = { x: -150, y: -86, w: 300, d: 172, r: 9 };
const RAIL_FROM = -126;
const RAIL_TO = 126;
const RAIL_Y = 24;
const SCALE_MAX = 1300; // bp across the full rail
const toX = (bp) => RAIL_FROM + ((RAIL_TO - RAIL_FROM) * bp) / SCALE_MAX;

const GATE_Z = 40;
const WINDOW = [500, 750];

const VECTORS = [
  { name: "PVX", low: 33, high: 33 },
  { name: "hairpin", low: 40, high: 80 },
  { name: "mm-IR", low: 200, high: 350 },
  { name: "hpRNAi", low: 250, high: 400 },
  { name: "RTBV", low: 300, high: 600 },
  { name: "BSMV", low: 128, high: 584 },
  { name: "CLCrV", low: 500, high: 750 },
  { name: "TRV", low: 200, high: 1200 },
];

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [0, RAIL_Y, GATE_Z + 26], [0, -70, 30]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 45, elevation: 30 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.labelPlate({ x: -142, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the stop bars for every vector in the book, a shelf behind the rail */
  VECTORS.forEach((v, index) => {
    const y = -74 + index * 9.2;
    const x0 = toX(v.low);
    const x1 = toX(Math.max(v.high, v.low + 6));
    out.push(S(k.slabOf({ x: RAIL_FROM, y, w: RAIL_TO - RAIL_FROM, d: 1.1, r: 0.3 }, 0, 0.7, P, 2), { tone: "lo", crease: "none" }));
    out.push(S(k.slabOf({ x: x0, y: y - 1.6, w: x1 - x0, d: 4.4, r: 0.8 }, 0.7, 2.6, P, 2, 0.3), { tone: "mid" }));
    out.push(D([put([x0 + 0.8, y + 0.6, 3.3]), put([x1 - 0.8, y + 0.6, 3.3])], { size: 0.4, tone: "lo" }));
    out.push(p.T(k.topMatrix([RAIL_FROM - 3, y + 1.2], 0.7, P, "x"), v.name, { size: 2.4, tone: "lo", anchor: "end" }));
  });

  /* the measuring rail: two ways, end stops, bushing dots, a tick strip */
  out.push(p.rails([RAIL_FROM, RAIL_TO], [RAIL_Y - 12, RAIL_Y + 9], P, { z: 0, width: 5, height: 3.4 }));
  out.push(p.ruler({ x: RAIL_FROM, y: RAIL_Y + 16, w: RAIL_TO - RAIL_FROM, d: 7, r: 1 }, P, { step: 3.9, every: 5 }));
  out.push(p.T(k.topMatrix([RAIL_FROM + 2, RAIL_Y + 27], 0.6, P, "x"), "0", { size: 2.6, tone: "lo" }));
  out.push(p.T(k.topMatrix([RAIL_TO - 2, RAIL_Y + 27], 0.6, P, "x"), "1300 bp", { size: 2.6, tone: "lo", anchor: "end" }));

  /* the window gate: two uprights carrying a slotted bridge over the rail */
  for (const bp of WINDOW) {
    const gx = toX(bp);
    out.push(p.post([gx, RAIL_Y - 24], P, { from: 0, to: GATE_Z, clampAt: GATE_Z - 15, radius: 2.8, boss: 5 }));
  }
  const bridge = { x: toX(WINDOW[0]) - 4, y: RAIL_Y - 27, w: toX(WINDOW[1]) - toX(WINDOW[0]) + 8, d: 6.4, r: 1.6 };
  out.push(S(k.slabOf(bridge, GATE_Z, 4.4, P, 3, 0.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(bridge, 1.6), GATE_Z + 4.4, P, 3), { tone: "faint" }));
  out.push(D([put([bridge.x + 4, RAIL_Y - 24, GATE_Z + 4.4]), put([bridge.x + bridge.w - 4, RAIL_Y - 24, GATE_Z + 4.4])], { size: 0.45 }));
  for (const bp of WINDOW) {
    const gx = toX(bp);
    out.push(S(k.slabOf({ x: gx - 0.8, y: RAIL_Y - 26, w: 1.6, d: 4, r: 0.4 }, 3.4, GATE_Z - 3.4, P, 2), { tone: "lo", crease: "none" }));
    out.push(D([put([gx, RAIL_Y - 24, 3.4])], { size: 0.45, tone: "hi" }));
  }

  /* the two blocks that are measured, rebuilt each frame because their
     shape is what changes: a lit block for the gene, a plainer one for the tag */
  const blockSvg = (fromBp, toBp, tone, lit, height) => {
    const x0 = toX(fromBp);
    const x1 = Math.max(toX(toBp), x0 + 1.4);
    const plan = { x: x0, y: RAIL_Y - 8, w: x1 - x0, d: 13, r: 1.2 };
    const top = 3.4 + height;
    return (
      S(k.slabOf(plan, 3.4, height, P, 3, 0.5), { tone, crease: "lo", lit }) +
      (plan.w > 6 ? L(k.planOutline(k.insetPlan(plan, 1.6), top, P, 3), { tone: "faint" }) : "") +
      (plan.w > 10 ? D([put([x0 + 2.6, RAIL_Y - 2, top]), put([x1 - 2.6, RAIL_Y - 2, top])], { size: 0.42, tone: "lo" }) : "")
    );
  };
  out.push(`<g data-part="goi">${blockSvg(0, 466, "hi", true, 10)}</g>`);
  out.push(`<g data-part="tag">${blockSvg(466, 716, "mid", false, 7)}</g>`);

  /* the indicator: a column with a sliding pointer that reads the total */
  const COL = [RAIL_TO + 12, RAIL_Y + 2];
  out.push(p.post(COL, P, { from: 0, to: 54, clampAt: 34, radius: 3, boss: 5.4 }));
  out.push(p.ruler({ x: COL[0] - 3, y: COL[1] + 7, w: 6, d: 4, r: 0.6 }, P, { step: 2, every: 4, z: 0 }));
  out.push(`<g data-part="pointer" transform="${k.translateAlong(P, [0, 0, 18])}">${S(k.slabOf({ x: COL[0] - 6, y: COL[1] - 3, w: 12, d: 6, r: 1.2 }, 0, 3.2, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true })}</g>`);

  /* a guide counter: a small drum with a window showing 21-nt guides */
  const DRUM = [-104, -8];
  out.push(S(k.slabOf({ x: DRUM[0] - 14, y: DRUM[1] - 10, w: 28, d: 20, r: 2 }, 0, 9, P, 3, 0.6), { tone: "mid" }));
  out.push(p.window_({ x: DRUM[0] - 9, y: DRUM[1] - 5, w: 18, d: 9, r: 1 }, P, { z: 9, depth: 2 }));
  out.push(p.knob([DRUM[0] + 10, DRUM[1] + 13], P, { z: 0, radius: 4.4, height: 3.4 }));
  out.push(D([put([DRUM[0] - 11, DRUM[1] + 7.4, 9]), put([DRUM[0] + 11, DRUM[1] + 7.4, 9])], { size: 0.42, tone: "lo" }));
  out.push(p.T(k.topMatrix([DRUM[0], DRUM[1] - 7.4], 9, P, "x"), "21-nt guides", { size: 2.2, tone: "lo", anchor: "middle" }));
  out.push(`<text data-part="guides" class="iso-face-text" data-tone="hi" transform="${k.topMatrix([DRUM[0], DRUM[1] + 1.4], 9.1, P, "x")}" font-size="4.4" text-anchor="middle">446</text>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A length comparator on a bench. Two blocks butted end to end slide along a rail graduated from 0 to 1300 base pairs: a lit block for the plant gene fragment and a plainer one for the GFP tag. A slotted bridge on two posts spans the 500 to 750 base pair window the cotton vector wants. Behind the rail, eight stop bars mark the insert range each virus vector in the book accepts. A small drum at the left shows the number of 21-nucleotide guides the homologous part can give.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const RAIL_FROM = ${RAIL_FROM}, RAIL_TO = ${RAIL_TO}, RAIL_Y = ${RAIL_Y}, SCALE_MAX = ${SCALE_MAX};
  const COL = ${JSON.stringify([RAIL_TO + 12, RAIL_Y + 2])};
  const toX = (bp) => RAIL_FROM + ((RAIL_TO - RAIL_FROM) * bp) / SCALE_MAX;
  const put = (point) => iso(point, P);
  const blockSvg = (fromBp, toBp, tone, lit, height) => {
    const x0 = toX(fromBp);
    const x1 = Math.max(toX(toBp), x0 + 1.4);
    const plan = { x: x0, y: RAIL_Y - 8, w: x1 - x0, d: 13, r: 1.2 };
    const top = 3.4 + height;
    return (
      solidSvg(slabOf(plan, 3.4, height, P, 3, 0.5), { tone, crease: "lo", lit }) +
      (plan.w > 6 ? lineSvg(planOutline(insetPlan(plan, 1.6), top, P, 3), { tone: "faint" }) : "") +
      (plan.w > 10 ? dotsSvg([put([x0 + 2.6, RAIL_Y - 2, top]), put([x1 - 2.6, RAIL_Y - 2, top])], { size: 0.42, tone: "lo" }) : "")
    );
  };
  return {
    draw(svg, state, out) {
      svg.querySelector('[data-part="goi"]').innerHTML = blockSvg(0, state.goi, "hi", true, 10);
      svg.querySelector('[data-part="tag"]').innerHTML = blockSvg(state.goi, state.goi + state.tag, "mid", false, 7);
      svg.querySelector('[data-part="pointer"]').setAttribute("transform", translateAlong(P, [0, 0, 6 + (out.total / SCALE_MAX) * 34]));
      svg.querySelector('[data-part="guides"]').textContent = String(out.guides);
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
