// Fig 3 - The hairpin jig.
//
// A build fixture for a hairpin construct: two upright bars rise from a
// carriage pair on a rail - the sense arm and the antisense arm - joined over
// the top by a removable spacer bridge, the intron. Throw the splice lever and
// the bridge lifts out on its two lifters while the carriages close until the
// bars stand face to face: the double-stranded stem the silencing machinery
// sees. The bar height is the arm length; a counter drum reads the whole
// cassette.
//
// Book: Ch 7 pp. 109, 110, 114, 115.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 620;
const HEIGHT = 410;

const PLATE = { x: -148, y: -80, w: 296, d: 160, r: 9 };
const RAIL_Y = [-6, 16];
const RAIL_FROM = -96;
const RAIL_TO = 56;
const CAR_Z = 3.4;
const CAR_TOP = 9;
const BAR_W = 15;
const BAR_D = 17;
const ARM_MAX = 96; // screen height of the tallest bar
const ARM_SCALE = 520; // nt that fills ARM_MAX
const OPEN_GAP = 44; // centre-to-centre with the intron in place
const SHUT_GAP = BAR_W + 1.2;
const LEFT_X = -54;

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [LEFT_X, 4, CAR_TOP + ARM_MAX + 26], [RAIL_TO + 20, 4, 40]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 46, elevation: 30 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.ruler({ x: -124, y: PLATE.y + PLATE.d - 15, w: 248, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -140, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the rail the two carriages run on */
  out.push(p.rails([RAIL_FROM, RAIL_TO], RAIL_Y, P, { z: 0, width: 5, height: 3.4 }));
  out.push(p.ruler({ x: RAIL_FROM, y: RAIL_Y[1] + 12, w: RAIL_TO - RAIL_FROM, d: 6, r: 1 }, P, { step: 4.6, every: 4 }));

  /* the splice lever: a pivoted handle on a bracket with a detent plate */
  const LEVER = [RAIL_TO + 22, -34];
  out.push(S(k.slabOf({ x: LEVER[0] - 11, y: LEVER[1] - 9, w: 22, d: 18, r: 2 }, 0, 7, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan({ x: LEVER[0] - 11, y: LEVER[1] - 9, w: 22, d: 18, r: 2 }, 3), 7, P, 3), { tone: "faint" }));
  out.push(S(k.cylinder(LEVER[0], LEVER[1], 4.4, 7, 2.6, P, 22), { tone: "lo" }));
  const detents = k.radialTicks(LEVER[0], LEVER[1], 8.4, 12, 3, 7, [1.4, 2.8], P);
  out.push(L(detents.minor, { tone: "lo" }), L(detents.major, { tone: "mid" }));
  out.push(D([put([LEVER[0] - 8, LEVER[1] - 6, 7]), put([LEVER[0] + 8, LEVER[1] - 6, 7])], { size: 0.45, tone: "lo" }));
  out.push(`<g data-part="lever" transform="${k.translateAlong(P, [0, 0, 0])}">${S(k.slabOf({ x: LEVER[0] - 2, y: LEVER[1] - 2.4, w: 16, d: 4.8, r: 1.4 }, 9.6, 3, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true })}${p.knob([LEVER[0] + 12, LEVER[1]], P, { z: 12.6, radius: 3.4, height: 3.2 })}</g>`);
  out.push(p.T(k.topMatrix([LEVER[0], LEVER[1] + 12], 7, P, "x"), "splice", { size: 2.4, tone: "lo", anchor: "middle" }));

  /* the two lifter posts the intron bridge hangs from */
  for (const dx of [-OPEN_GAP / 2, OPEN_GAP / 2]) {
    out.push(p.post([LEFT_X + dx, RAIL_Y[0] - 16], P, { from: 0, to: CAR_TOP + ARM_MAX + 22, clampAt: CAR_TOP + ARM_MAX + 6, radius: 2.8, boss: 5 }));
  }

  /* the carriages and the bars are rebuilt each frame: both move and resize */
  out.push(`<g data-part="bar-back"></g>`);
  out.push(`<g data-part="bridge"></g>`);
  out.push(`<g data-part="bar-front"></g>`);

  /* the height gauge beside the bars */
  const GAUGE = [-114, 4];
  out.push(p.post([GAUGE[0], GAUGE[1]], P, { from: 0, to: CAR_TOP + ARM_MAX + 8, clampAt: 30, radius: 3, boss: 5.6 }));
  out.push(
    p.ruler({ x: GAUGE[0] - 3.2, y: GAUGE[1] + 6, w: 6.4, d: 5, r: 0.6 }, P, { step: 2, every: 5 }),
  );
  const gaugeTicks = k.sideTicks(CAR_TOP, CAR_TOP + ARM_MAX, 6, 5, "left", GAUGE[0] + 3.4, [2.2, 4.4], P);
  out.push(L(gaugeTicks.minor, { tone: "lo" }), L(gaugeTicks.major, { tone: "mid" }));
  out.push(`<g data-part="gauge-pointer" transform="${k.translateAlong(P, [0, 0, CAR_TOP + 75])}">${S(k.slabOf({ x: GAUGE[0] + 3, y: GAUGE[1] - 3, w: 11, d: 6, r: 1.2 }, 0, 3, P, 3, 0.4), { tone: "hi", crease: "lo", lit: true })}${D([put([GAUGE[0] + 13, GAUGE[1], 1.5])], { size: 0.5, tone: "hi" })}</g>`);

  /* the cassette counter */
  const DRUM = [96, 36];
  out.push(S(k.slabOf({ x: DRUM[0] - 18, y: DRUM[1] - 12, w: 36, d: 24, r: 2 }, 0, 10, P, 3, 0.6), { tone: "mid" }));
  out.push(p.window_({ x: DRUM[0] - 13, y: DRUM[1] - 5.6, w: 26, d: 10.4, r: 1 }, P, { z: 10, depth: 2.2 }));
  out.push(p.knob([DRUM[0] - 13, DRUM[1] + 16], P, { z: 0, radius: 4.2, height: 3.2 }));
  out.push(D([put([DRUM[0] - 15, DRUM[1] + 9, 10]), put([DRUM[0] + 15, DRUM[1] + 9, 10])], { size: 0.42, tone: "lo" }));
  out.push(p.T(k.topMatrix([DRUM[0], DRUM[1] - 8], 10, P, "x"), "cassette, bp", { size: 2.2, tone: "lo", anchor: "middle" }));
  out.push(`<text data-part="cassette" class="iso-face-text" data-tone="hi" transform="${k.topMatrix([DRUM[0], DRUM[1] + 1.8], 10.1, P, "x")}" font-size="4.6" text-anchor="middle">965</text>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A build fixture on a bench. Two tall bars stand on carriages that run along a rail, the lit one the sense arm and the plainer one the antisense arm, joined across the top by a spacer bridge engraved intron that hangs from two lifter posts. A pivoted splice lever to the right lifts the bridge away and closes the carriages until the bars stand face to face. A tall height gauge at the left reads the arm length and a counter drum reads the cassette length in base pairs.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const CAR_Z = ${CAR_Z}, CAR_TOP = ${CAR_TOP}, BAR_W = ${BAR_W}, BAR_D = ${BAR_D};
  const ARM_MAX = ${ARM_MAX}, ARM_SCALE = ${ARM_SCALE}, OPEN_GAP = ${OPEN_GAP}, SHUT_GAP = ${SHUT_GAP};
  const LEFT_X = ${LEFT_X}, RAIL_Y = ${JSON.stringify(RAIL_Y)};
  const GAUGE = ${JSON.stringify([-114, 4])};
  const LEVER = ${JSON.stringify([RAIL_TO + 22, -34])};
  const put = (point) => iso(point, P);
  const barHeight = (nt) => Math.max(5, (nt / ARM_SCALE) * ARM_MAX);
  function carriageAndBar(cx, height, tone, lit, tag) {
    const car = { x: cx - BAR_W / 2 - 3, y: RAIL_Y[0] - 4, w: BAR_W + 6, d: RAIL_Y[1] - RAIL_Y[0] + 13, r: 2 };
    const bar = { x: cx - BAR_W / 2, y: 4 - BAR_D / 2, w: BAR_W, d: BAR_D, r: 1.6 };
    const top = CAR_TOP + height;
    const bands = [];
    for (let z = CAR_TOP + 10; z < top - 4; z += 11) bands.push(sideSeam(bar, z, P));
    return (
      solidSvg(slabOf(car, CAR_Z, CAR_TOP - CAR_Z, P, 4, 0.6), { tone: "mid" }) +
      dotsSvg([put([car.x + 3.4, car.y + 3.4, CAR_TOP]), put([car.x + car.w - 3.4, car.y + 3.4, CAR_TOP]), put([car.x + 3.4, car.y + car.d - 3.4, CAR_TOP])], { size: 0.42, tone: "lo" }) +
      solidSvg(slabOf(bar, CAR_TOP, height, P, 3, 0.6), { tone, crease: "lo", lit }) +
      lineSvg(bands.join(""), { tone: "faint" }) +
      lineSvg(planOutline(insetPlan(bar, 2.6), top, P, 3), { tone: "faint" }) +
      dotsSvg([put([cx, 4, top])], { size: 0.5, tone: lit ? "hi" : "mid" }) +
      faceTextSvg(topMatrix([cx, 4 + BAR_D / 2 + 5], top, P, "x"), tag, { size: 2.3, tone: "lo", anchor: "middle" })
    );
  }
  function bridgeSvg(gap, topZ) {
    const plan = { x: LEFT_X - gap / 2 - 5, y: 4 - 5, w: gap + 10, d: 10, r: 2.4 };
    const z = topZ + 2;
    return (
      solidSvg(slabOf(plan, z, 5, P, 3, 0.6), { tone: "mid" }) +
      lineSvg(planOutline(insetPlan(plan, 2), z + 5, P, 3), { tone: "faint" }) +
      dotsSvg([put([plan.x + 4, 4, z + 5]), put([plan.x + plan.w - 4, 4, z + 5])], { size: 0.45, tone: "lo" }) +
      faceTextSvg(topMatrix([LEFT_X, 4 - 9], z + 5, P, "x"), "intron", { size: 2.3, tone: "lo", anchor: "middle" })
    );
  }
  return {
    draw(svg, state, out) {
      const spliced = state.spliced ? 1 : 0;
      const gap = OPEN_GAP + (SHUT_GAP - OPEN_GAP) * spliced;
      const height = barHeight(out.arm);
      const left = LEFT_X - gap / 2;
      const right = LEFT_X + gap / 2;
      const leftFirst = depthOf([left, 4, 0], P) < depthOf([right, 4, 0], P);
      const a = carriageAndBar(leftFirst ? left : right, height, leftFirst ? "mid" : "hi", !leftFirst, leftFirst ? "antisense" : "sense");
      const b = carriageAndBar(leftFirst ? right : left, height, leftFirst ? "hi" : "mid", leftFirst, leftFirst ? "sense" : "antisense");
      svg.querySelector('[data-part="bar-back"]').innerHTML = a;
      svg.querySelector('[data-part="bar-front"]').innerHTML = b;
      svg.querySelector('[data-part="bridge"]').innerHTML = spliced ? "" : bridgeSvg(gap, CAR_TOP + height);
      svg.querySelector('[data-part="gauge-pointer"]').setAttribute("transform", translateAlong(P, [0, 0, CAR_TOP + height - 1.5]));
      svg.querySelector('[data-part="lever"]').setAttribute("transform", translateAlong(P, [0, spliced ? -9 : 0, 0]));
      svg.querySelector('[data-part="cassette"]').textContent = String(out.cassette);
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
