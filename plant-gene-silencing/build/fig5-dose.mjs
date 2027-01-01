// Fig 5 - The dosing bench.
//
// A density bench: a cuvette sits in a photometer well under a lamp housing,
// a graduated cylinder beside it holds the resuspension, and a row of pots
// waits at the front. The OD dial has the band the book's HIGS assay works in
// engraved on its face, with the necrosis zone above it. Turn the target OD
// and the resuspension column rises or falls.
//
// Book: Ch 11 pp. 151, 153, 154; Ch 13 p. 186; Ch 15 pp. 211, 212, 216;
//       Ch 16 pp. 226, 227; Ch 17 p. 240; Ch 18 p. 246; Ch 19 p. 258;
//       Ch 20 p. 275.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 640;
const HEIGHT = 410;

const PLATE = { x: -156, y: -86, w: 312, d: 172, r: 9 };
const METER = { x: -140, y: -22, w: 62, d: 54, r: 3 };
const WELL = { x: -122, y: -4, w: 16, d: 16, r: 1.2 };
const CYL = [-28, 6];
const CYL_R = 13;
const CYL_H = 74;
const POTS = [50, 84, 118];
const POT_Y = -54;
const DIAL = [62, 22];

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [CYL[0], CYL[1], CYL_H + 16], [DIAL[0], DIAL[1], 68], [METER.x, METER.y, 44]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 45, elevation: 31 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.ruler({ x: -132, y: PLATE.y + PLATE.d - 15, w: 264, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -148, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the photometer: a case, a sample well, a lamp arm and a vent */
  out.push(S(k.slabOf(METER, 0, 14, P, 4, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(METER, 4), 14, P, 4), { tone: "faint" }));
  out.push(p.window_(WELL, P, { z: 14, depth: 4.4 }));
  out.push(D(k.corners(METER, 5).map(([x, y]) => put([x, y, 14])), { size: 0.46, tone: "lo" }));
  const vents = [];
  for (let i = 0; i < 5; i += 1) {
    const vy = METER.y + 8 + i * 7.6;
    vents.push(k.planOutline({ x: METER.x + METER.w - 17, y: vy, w: 11, d: 2.4, r: 1.1 }, 14, P, 3));
  }
  out.push(L(vents.join(""), { tone: "faint" }));
  out.push(p.post([METER.x + 10, METER.y + METER.d - 9], P, { from: 14, to: 42, clampAt: 30, radius: 2.6, boss: 4.6 }));
  const lamp = { x: WELL.x - 5, y: WELL.y - 3, w: 26, d: 22, r: 2.4 };
  out.push(S(k.slabOf(lamp, 38, 5.4, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.ring(WELL.x + 8, WELL.y + 8, 5, 38, P, 24), { tone: "lo" }));
  out.push(D([put([WELL.x + 8, WELL.y + 8, 38])], { size: 0.55, tone: "hi" }));
  out.push(p.knob([METER.x + METER.w - 12, METER.y + 6], P, { z: 14, radius: 5, height: 4 }));
  out.push(p.T(k.topMatrix([METER.x + 6, METER.y + 4], 14, P, "x"), "OD 600", { size: 2.4, tone: "lo" }));

  /* the cuvette in the well, its liquid rebuilt each frame */
  out.push(S(k.slabOf(k.insetPlan(WELL, 2.2), 14 - 4.4, 18, P, 2), { tone: "hi", crease: "none" }));
  out.push(`<g data-part="cuvette"></g>`);

  /* the graduated cylinder for the resuspension */
  out.push(p.cylinderVessel(CYL, P, { z: 0, radius: CYL_R, height: CYL_H, ticks: 20 }));
  out.push(p.T(k.topMatrix([CYL[0], CYL[1] - CYL_R - 7], 4.6, P, "x"), "resuspension, mL", { size: 2.4, tone: "lo", anchor: "middle" }));
  out.push(`<g data-part="liquid"></g>`);

  /* the OD dial with the working band marked on its face */
  out.push(p.post([DIAL[0] - 20, DIAL[1] + 6], P, { from: 0, to: 48, clampAt: 30, radius: 3, boss: 5.4 }));
  out.push(S(k.slabOf({ x: DIAL[0] - 21, y: DIAL[1] + 3.4, w: 16, d: 5.2, r: 1.8 }, 44, 3.6, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(DIAL, P, { z: 40, radius: 17, height: 7, count: 40, every: 5, legend: "OD 600" }));
  // the band the book calls optimal for the HIGS assay, drawn as an arc of
  // heavier ticks; the zone above it is where necrosis was seen.
  const bandTicks = k.radialTicks(DIAL[0], DIAL[1], 13.2, 10, 10, 47.2, [2.4, 2.4], P, (0.5 / 2.5) * Math.PI * 2, ((0.75 - 0.5) / 2.5) * Math.PI * 2);
  out.push(L(bandTicks.minor, { tone: "hi" }));
  const overTicks = k.radialTicks(DIAL[0], DIAL[1], 11.4, 12, 12, 47.2, [1.8, 1.8], P, (1.0 / 2.5) * Math.PI * 2, ((2.5 - 1.0) / 2.5) * Math.PI * 2);
  out.push(L(overTicks.minor, { tone: "lo" }));
  out.push(`<path data-part="od-needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(DIAL, 17, 47, 0.7 / 2.5, P)}" style="stroke-width:1.05"/>`);

  /* the row of pots waiting for their dose, back to front */
  for (const x of p.byDepth(POTS.map((x) => [x, POT_Y]), P).map(([x]) => x)) {
    out.push(p.pot([x, POT_Y], P, { z: 0, radius: 7.4, height: 9.4, shoot: 13 }));
  }
  out.push(p.T(k.topMatrix([POTS[1], POT_Y + 13], 0, P, "x"), "plants", { size: 2.4, tone: "lo", anchor: "middle" }));

  /* the syringe that carries the dose, lying in its cradle */
  const SYR = { x: 44, y: 42, w: 74, d: 9, r: 3.6 };
  out.push(S(k.slabOf({ x: SYR.x + 6, y: SYR.y - 3, w: 10, d: 15, r: 2 }, 0, 6, P, 3, 0.5), { tone: "lo" }));
  out.push(S(k.slabOf({ x: SYR.x + SYR.w - 20, y: SYR.y - 3, w: 10, d: 15, r: 2 }, 0, 6, P, 3, 0.5), { tone: "lo" }));
  out.push(S(k.slabOf(SYR, 6, 9, P, 5, 1.2), { tone: "mid" }));
  out.push(L([0.3, 0.45, 0.6, 0.75].map((f) => k.lineOnTop([SYR.x + SYR.w * f, SYR.y + 1.4], [SYR.x + SYR.w * f, SYR.y + SYR.d - 1.4], 15, P)).join(""), { tone: "faint" }));
  out.push(S(k.slabOf({ x: SYR.x - 7, y: SYR.y + 1.4, w: 7, d: 6.2, r: 2.4 }, 8, 6.2, P, 4, 0.8), { tone: "lo" }));
  out.push(D([put([SYR.x - 3.4, SYR.y + SYR.d / 2, 14.2]), put([SYR.x + SYR.w - 2, SYR.y + SYR.d / 2, 15])], { size: 0.46, tone: "lo" }));

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A dosing bench. At the left a photometer case with a lamp on an arm reads a cuvette standing in its well. In the middle a tall graduated cylinder holds the resuspended culture. At the right a dial engraved OD 600 carries a band of heavy ticks for the range the book calls optimal and a run of plain ticks above it for the range where necrosis was seen. Three potted seedlings wait at the front beside a syringe in its cradle.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const WELL = ${JSON.stringify(WELL)}, CYL = ${JSON.stringify(CYL)}, CYL_R = ${CYL_R}, CYL_H = ${CYL_H};
  const DIAL = ${JSON.stringify(DIAL)};
  const put = (point) => iso(point, P);
  const MAX_ML = 260;
  return {
    draw(svg, state, out) {
      // the cuvette's contents darken with the measured OD
      const shade = Math.min(1, state.odMeasured / 2.5);
      const inner = insetPlan(WELL, 3.6);
      svg.querySelector('[data-part="cuvette"]').innerHTML =
        solidSvg(slabOf(inner, 11, 4 + shade * 11, P, 2), { tone: shade > 0.45 ? "hi" : "mid", crease: "none", lit: shade > 0.45 }) +
        dotsSvg([put([inner.x + inner.w / 2, inner.y + inner.d / 2, 11 + 4 + shade * 11])], { size: 0.45, tone: "hi" });
      // the column of resuspended culture
      const fill = Math.max(0, Math.min(1, out.resuspendMl / MAX_ML));
      const height = fill * (CYL_H - 6);
      svg.querySelector('[data-part="liquid"]').innerHTML = height < 1 ? "" :
        solidSvg(cylinder(CYL[0], CYL[1], CYL_R - 1.6, 4.6, height, P, 40), { tone: "hi", crease: "none", lit: true }) +
        lineSvg(ring(CYL[0], CYL[1], CYL_R - 1.6, 4.6 + height, P, 40), { tone: "hi" });
      svg.querySelector('[data-part="od-needle"]').setAttribute("d", needlePath(DIAL, 17, 47, Math.min(1, state.odTarget / 2.5), P));
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
