// Fig 4 - The prediction sieve.
//
// A sorting machine: a tall hopper holds every gene a sequence search calls an
// off-target, a short tray beside it holds the genes an experiment actually
// validated, and a narrow drawer between them catches only the ones both agree
// on. Two gauges over the bench read the false-positive and false-negative
// rates straight off the three counts.
//
// Book: Ch 3 pp. 47, 52; Ch 5 p. 89.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 620;
const HEIGHT = 400;

const PLATE = { x: -150, y: -84, w: 300, d: 168, r: 9 };
const HOP = { x: -116, y: -14, w: 52, d: 46, r: 2 };
const TRAY = { x: 56, y: -14, w: 48, d: 46, r: 2 };
const DRAW = { x: -22, y: -10, w: 36, d: 38, r: 2 };
const COL_MAX = 62;

const GAUGE_FP = [-66, -58];
const GAUGE_FN = [40, -58];

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [HOP.x, HOP.y, COL_MAX + 22], [GAUGE_FP[0], GAUGE_FP[1], 62]],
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
  out.push(p.ruler({ x: -126, y: PLATE.y + PLATE.d - 15, w: 252, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -142, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the two gauges on their posts, reading the two error rates */
  for (const [centre, legend] of [[GAUGE_FP, "FP %"], [GAUGE_FN, "FN %"]]) {
    out.push(p.post([centre[0] - 17, centre[1] + 5], P, { from: 0, to: 44, clampAt: 28, radius: 2.9, boss: 5.2 }));
    out.push(S(k.slabOf({ x: centre[0] - 18, y: centre[1] + 2.6, w: 15, d: 5, r: 1.8 }, 40, 3.4, P, 3, 0.4), { tone: "mid" }));
    out.push(p.dialFace(centre, P, { z: 36, radius: 14, height: 6.2, count: 40, every: 5, legend }));
  }
  out.push(`<path data-part="needle-fp" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(GAUGE_FP, 14, 42.2, 0.99, P)}" style="stroke-width:1.05"/>`);
  out.push(`<path data-part="needle-fn" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(GAUGE_FN, 14, 42.2, 0.93, P)}" style="stroke-width:1.05"/>`);

  /* the hopper of predicted off-targets, on a weigh pad with feet */
  out.push(S(k.slabOf(k.insetPlan(HOP, -5), 0, 3, P, 4, 0.6), { tone: "lo" }));
  out.push(p.hopper(HOP, P, { z: 3, height: COL_MAX + 6, inset: 1.4 }));
  out.push(p.T(k.topMatrix([HOP.x + HOP.w / 2, HOP.y - 10], 3, P, "x"), "predicted", { size: 2.6, tone: "lo", anchor: "middle" }));
  out.push(D(k.corners(k.insetPlan(HOP, -5), 4).map(([x, y]) => put([x, y, 3])), { size: 0.45, tone: "lo" }));

  /* the validated tray, a shallow bin on the same kind of pad */
  out.push(S(k.slabOf(k.insetPlan(TRAY, -5), 0, 3, P, 4, 0.6), { tone: "lo" }));
  out.push(p.hopper(TRAY, P, { z: 3, height: 22, inset: 1.4 }));
  out.push(p.T(k.topMatrix([TRAY.x + TRAY.w / 2, TRAY.y - 10], 3, P, "x"), "validated", { size: 2.6, tone: "lo", anchor: "middle" }));
  out.push(D(k.corners(k.insetPlan(TRAY, -5), 4).map(([x, y]) => put([x, y, 3])), { size: 0.45, tone: "lo" }));

  /* the narrow agreement drawer, on a slide with a pull handle */
  out.push(S(k.slabOf({ x: DRAW.x - 4, y: DRAW.y - 4, w: DRAW.w + 8, d: DRAW.d + 8, r: 2.6 }, 0, 4.4, P, 4, 0.6), { tone: "lo" }));
  out.push(p.hopper(DRAW, P, { z: 4.4, height: 14, inset: 1.2 }));
  out.push(S(k.slabOf({ x: DRAW.x + DRAW.w / 2 - 6, y: DRAW.y + DRAW.d + 4, w: 12, d: 3.4, r: 1 }, 7, 3.4, P, 2, 0.3), { tone: "mid" }));
  out.push(p.knob([DRAW.x + DRAW.w / 2, DRAW.y + DRAW.d + 7], P, { z: 10.4, radius: 3.2, height: 2.8 }));
  out.push(p.T(k.topMatrix([DRAW.x + DRAW.w / 2, DRAW.y - 9], 4.4, P, "x"), "both agree", { size: 2.4, tone: "lo", anchor: "middle" }));

  /* the two chutes that feed the drawer, each a railed ramp with a lip */
  for (const [from, to] of [
    [[HOP.x + HOP.w, HOP.y + HOP.d / 2], [DRAW.x, DRAW.y + DRAW.d / 2]],
    [[TRAY.x, TRAY.y + TRAY.d / 2], [DRAW.x + DRAW.w, DRAW.y + DRAW.d / 2]],
  ]) {
    const x0 = Math.min(from[0], to[0]);
    const x1 = Math.max(from[0], to[0]);
    out.push(S(k.slabOf({ x: x0, y: from[1] - 4, w: x1 - x0, d: 8, r: 1.2 }, 5.4, 1.6, P, 2, 0.3), { tone: "lo", crease: "none" }));
    out.push(L(k.lineOnTop([x0 + 1.4, from[1] - 2.4], [x1 - 1.4, to[1] - 2.4], 7, P), { tone: "faint" }));
    out.push(L(k.lineOnTop([x0 + 1.4, from[1] + 2.4], [x1 - 1.4, to[1] + 2.4], 7, P), { tone: "faint" }));
    out.push(D([put([x0 + 1.6, from[1], 7]), put([x1 - 1.6, to[1], 7])], { size: 0.4, tone: "lo" }));
  }

  /* the three columns of stock, rebuilt each frame */
  out.push(`<g data-part="stock"></g>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A sorting bench. A tall hopper labelled predicted stands at the left, a shallow tray labelled validated at the right, and a narrow drawer labelled both agree between them, fed by two railed chutes. Each bin holds a column of stock whose height is its count. Two dial gauges on posts above the bench read the false-positive and false-negative percentages.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const HOP = ${JSON.stringify(HOP)}, TRAY = ${JSON.stringify(TRAY)}, DRAW = ${JSON.stringify(DRAW)};
  const COL_MAX = ${COL_MAX};
  const GAUGE_FP = ${JSON.stringify(GAUGE_FP)}, GAUGE_FN = ${JSON.stringify(GAUGE_FN)};
  const put = (point) => iso(point, P);
  // A log scale, so 23 and 10,752 can share one bench.
  const colHeight = (count) => count <= 0 ? 0 : Math.max(2, (Math.log10(count) / Math.log10(12000)) * COL_MAX);
  function column(plan, z, count, tone, lit) {
    const h = colHeight(count);
    if (h <= 0) return "";
    const inner = insetPlan(plan, 2.2);
    const bands = [];
    for (let level = 9; level < h - 3; level += 9) bands.push(sideSeam(inner, z + level, P));
    return (
      solidSvg(slabOf(inner, z, h, P, 3, 0.4), { tone, crease: "lo", lit }) +
      lineSvg(bands.join(""), { tone: "faint" }) +
      dotsSvg([put([inner.x + inner.w / 2, inner.y + inner.d / 2, z + h])], { size: 0.5, tone: lit ? "hi" : "mid" })
    );
  }
  return {
    draw(svg, state, out) {
      const order = [
        { plan: HOP, z: 4.4, count: state.predicted, tone: "mid", lit: false },
        { plan: DRAW, z: 5.8, count: state.common, tone: "hi", lit: true },
        { plan: TRAY, z: 4.4, count: state.validated, tone: "mid", lit: false },
      ].sort((a, b) => depthOf([a.plan.x + a.plan.w / 2, a.plan.y + a.plan.d / 2, 0], P) - depthOf([b.plan.x + b.plan.w / 2, b.plan.y + b.plan.d / 2, 0], P));
      svg.querySelector('[data-part="stock"]').innerHTML = order.map((c) => column(c.plan, c.z, c.count, c.tone, c.lit)).join("");
      svg.querySelector('[data-part="needle-fp"]').setAttribute("d", needlePath(GAUGE_FP, 14, 42.2, (out.falsePositive || 0) / 100, P));
      svg.querySelector('[data-part="needle-fn"]').setAttribute("d", needlePath(GAUGE_FN, 14, 42.2, (out.falseNegative || 0) / 100, P));
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
