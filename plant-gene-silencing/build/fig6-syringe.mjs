// Fig 6 - The vacuum syringe.
//
// A 60 mL syringe clamped mouth-down in a stand, its stopper in place, a
// seedling inside the barrel and a pressure gauge tapped into the nozzle boss.
// Pull the plunger and the trapped air expands, the pressure falls, and the
// leaf's air spaces - drawn as a cut-away block of cells to the right - swell
// by the same ratio. Release the stopper and the suspension floods in.
//
// Book: Ch 18 pp. 246, 247, 251.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 620;
const HEIGHT = 420;

const PLATE = { x: -150, y: -80, w: 300, d: 160, r: 9 };
const BARREL = [-54, 6];
const BARREL_R = 20;
const BARREL_Z = 24;
const BARREL_H = 112;
const PLUNGER_LOW = BARREL_Z + 30;
const PLUNGER_HIGH = BARREL_Z + BARREL_H - 12;
const GAUGE = [34, -42];
const LEAF = { x: 62, y: 6, w: 62, d: 44, r: 2 };

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [BARREL[0], BARREL[1], BARREL_Z + BARREL_H + 26], [LEAF.x + LEAF.w, LEAF.y, 46]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 44, elevation: 30 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.ruler({ x: -126, y: PLATE.y + PLATE.d - 15, w: 252, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -142, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the stand: a column with two split clamps holding the barrel */
  out.push(p.post([BARREL[0] - BARREL_R - 14, BARREL[1] - 4], P, { from: 0, to: BARREL_Z + BARREL_H + 8, clampAt: BARREL_Z + 20, radius: 3.4, boss: 6 }));
  for (const z of [BARREL_Z + 14, BARREL_Z + BARREL_H - 24]) {
    const arm = { x: BARREL[0] - BARREL_R - 16, y: BARREL[1] - 5, w: 18, d: 10, r: 2.4 };
    out.push(S(k.slabOf(arm, z, 5.4, P, 3, 0.6), { tone: "mid" }));
    out.push(L(k.ring(BARREL[0], BARREL[1], BARREL_R + 2.6, z + 5.4, P, 40), { tone: "lo" }));
    out.push(S(k.cylinder(BARREL[0], BARREL[1], BARREL_R + 2.6, z, 5.4, P, 40), { tone: "lo", crease: "none" }));
    out.push(D([put([BARREL[0] - BARREL_R - 6, BARREL[1], z + 5.4])], { size: 0.5 }));
  }

  /* the collar and nozzle boss at the bottom, with the stopper */
  out.push(S(k.cylinder(BARREL[0], BARREL[1], BARREL_R + 4.4, BARREL_Z - 5, 5, P, 44, 0.8), { tone: "mid" }));
  out.push(L(k.knurl(BARREL[0], BARREL[1], BARREL_R + 4.4, BARREL_Z - 4.4, BARREL_Z - 0.6, 52, P), { tone: "lo" }));
  out.push(S(k.cylinder(BARREL[0], BARREL[1], 7.4, BARREL_Z - 16, 11, P, 26), { tone: "mid" }));
  out.push(S(k.cylinder(BARREL[0], BARREL[1], 9.6, BARREL_Z - 20, 4.4, P, 26, 0.5), { tone: "lo" }));
  out.push(`<g data-part="stopper" transform="${k.translateAlong(P, [0, 0, 0])}">${S(k.cylinder(BARREL[0], BARREL[1], 6.2, BARREL_Z - 26, 7.4, P, 22), { tone: "hi", crease: "lo", lit: true })}${D([put([BARREL[0], BARREL[1], BARREL_Z - 26])], { size: 0.55, tone: "hi" })}</g>`);

  /* the barrel: glass wall with graduations and a seam */
  out.push(S(k.cylinder(BARREL[0], BARREL[1], BARREL_R, BARREL_Z, BARREL_H, P, 52), { tone: "mid", crease: "none" }));
  const minor = [];
  const major = [];
  for (let i = 1; i <= 24; i += 1) {
    const z = BARREL_Z + (BARREL_H * i) / 24;
    (i % 4 === 0 ? major : minor).push(k.sideArc(BARREL[0], BARREL[1], BARREL_R, z, P, 26));
  }
  out.push(L(minor.join(""), { tone: "faint" }), L(major.join(""), { tone: "lo" }));
  out.push(L(k.ring(BARREL[0], BARREL[1], BARREL_R, BARREL_Z + BARREL_H, P, 52), { tone: "lo" }));
  out.push(p.T(k.topMatrix([BARREL[0], BARREL[1] - BARREL_R - 8], BARREL_Z + BARREL_H, P, "x"), "60 mL", { size: 2.6, tone: "lo", anchor: "middle" }));

  /* the seedling standing in the barrel, roots first */
  out.push(S(k.cylinder(BARREL[0], BARREL[1], 1.1, BARREL_Z + 6, 42, P, 12), { tone: "hi", crease: "none" }));
  for (const [dx, dy, lift] of [[-9, -2, 34], [8, 3, 40], [-4, 6, 28]]) {
    out.push(L(k.lineOnTop([BARREL[0], BARREL[1]], [BARREL[0] + dx, BARREL[1] + dy], BARREL_Z + lift, P), { tone: "hi" }));
    out.push(D([put([BARREL[0] + dx, BARREL[1] + dy, BARREL_Z + lift])], { size: 0.5, tone: "hi" }));
  }
  for (const [dx, dy] of [[-5, -4], [4, -5], [0, 5]]) {
    out.push(L(k.lineOnTop([BARREL[0], BARREL[1]], [BARREL[0] + dx, BARREL[1] + dy], BARREL_Z + 3, P), { tone: "lo" }));
    out.push(D([put([BARREL[0] + dx, BARREL[1] + dy, BARREL_Z + 3])], { size: 0.42, tone: "lo" }));
  }

  /* the plunger: rod, four ribs, rubber tip and a thumb pad */
  out.push(
    `<g data-part="plunger" transform="${k.translateAlong(P, [0, 0, 0])}">` +
      S(k.cylinder(BARREL[0], BARREL[1], BARREL_R - 1.4, PLUNGER_LOW, 5.4, P, 48, 0.6), { tone: "hi", crease: "lo", lit: true }) +
      S(k.cylinder(BARREL[0], BARREL[1], 3.2, PLUNGER_LOW + 5.4, 58, P, 20), { tone: "mid", crease: "none" }) +
      L([18, 34, 50].map((d) => k.sideArc(BARREL[0], BARREL[1], 3.2, PLUNGER_LOW + 5.4 + d, P, 14)).join(""), { tone: "faint" }) +
      S(k.cylinder(BARREL[0], BARREL[1], 11, PLUNGER_LOW + 63, 3.4, P, 32, 0.6), { tone: "mid" }) +
      L(k.knurl(BARREL[0], BARREL[1], 11, PLUNGER_LOW + 63.4, PLUNGER_LOW + 66, 30, P), { tone: "lo" }) +
      D([put([BARREL[0], BARREL[1], PLUNGER_LOW + 66.4])], { size: 0.55, tone: "hi" }) +
      "</g>",
  );

  /* the trapped air, rebuilt each frame as a band inside the barrel */
  out.push(`<g data-part="air"></g>`);

  /* the pressure gauge, tapped off the nozzle boss by a short standpipe */
  out.push(p.post([GAUGE[0] - 18, GAUGE[1] + 6], P, { from: 0, to: 40, clampAt: 26, radius: 2.9, boss: 5.2 }));
  out.push(S(k.slabOf({ x: GAUGE[0] - 19, y: GAUGE[1] + 3.4, w: 15, d: 5.2, r: 1.8 }, 36, 3.4, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(GAUGE, P, { z: 32, radius: 16, height: 6.8, count: 40, every: 5, legend: "kPa" }));
  out.push(`<path data-part="gauge-needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(GAUGE, 16, 38.8, 1, P)}" style="stroke-width:1.05"/>`);
  out.push(
    k.wireSvg(put([BARREL[0] + 9.6, BARREL[1], BARREL_Z - 18]), put([GAUGE[0] - 18, GAUGE[1] + 6, 10]), {
      via: [put([BARREL[0] + 24, BARREL[1] - 18, BARREL_Z - 18]), put([GAUGE[0] - 30, GAUGE[1] + 6, 10])],
      tone: "lo",
      size: 1.1,
    }),
  );

  /* the leaf block: a cut-away square of mesophyll with its air spaces */
  out.push(S(k.slabOf(k.insetPlan(LEAF, -4), 0, 4, P, 3, 0.6), { tone: "lo" }));
  out.push(S(k.slabOf(LEAF, 4, 7, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(LEAF, 3), 11, P, 3), { tone: "faint" }));
  out.push(D(k.corners(k.insetPlan(LEAF, -4), 4).map(([x, y]) => put([x, y, 4])), { size: 0.45, tone: "lo" }));
  out.push(p.T(k.topMatrix([LEAF.x + LEAF.w / 2, LEAF.y - 9], 4, P, "x"), "leaf air spaces", { size: 2.4, tone: "lo", anchor: "middle" }));
  // the cell walls that bound each space, a fixed grid of raised ribs
  for (let c = 0; c <= 4; c += 1) {
    const cx = LEAF.x + (LEAF.w * c) / 4;
    out.push(S(k.slabOf({ x: cx - 0.8, y: LEAF.y, w: 1.6, d: LEAF.d, r: 0.4 }, 11, 2.2, P, 2), { tone: "lo", crease: "none" }));
  }
  for (let r = 0; r <= 3; r += 1) {
    const ry = LEAF.y + (LEAF.d * r) / 3;
    out.push(S(k.slabOf({ x: LEAF.x, y: ry - 0.8, w: LEAF.w, d: 1.6, r: 0.4 }, 11, 2.2, P, 2), { tone: "lo", crease: "none" }));
  }
  out.push(`<g data-part="spaces"></g>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A 60 mL syringe clamped upright in a stand with a seedling inside the barrel, roots down, and a lit stopper closing the nozzle underneath. A lit plunger with a knurled thumb pad can be pulled up the barrel, and the band of trapped air below it is drawn inside the glass. A short standpipe runs from the nozzle boss to a dial gauge engraved kPa. To the right, a cut-away block of leaf mesophyll shows twelve air spaces between raised cell walls, which swell as the plunger is pulled.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const BARREL = ${JSON.stringify(BARREL)}, BARREL_R = ${BARREL_R}, BARREL_Z = ${BARREL_Z}, BARREL_H = ${BARREL_H};
  const PLUNGER_LOW = ${PLUNGER_LOW};
  const GAUGE = ${JSON.stringify(GAUGE)}, LEAF = ${JSON.stringify(LEAF)};
  const ATM = ${106};
  const put = (point) => iso(point, P);
  return {
    draw(svg, state, out) {
      // the plunger rides up by the extra air it has pulled
      const perMl = (BARREL_H - 46) / 50;
      const lift = (state.airPulledMl - state.airStartMl) * perMl;
      svg.querySelector('[data-part="plunger"]').setAttribute("transform", translateAlong(P, [0, 0, state.airStartMl * perMl + lift]));
      svg.querySelector('[data-part="stopper"]').setAttribute("transform", translateAlong(P, [0, 0, state.broken ? -16 : 0]));
      // the trapped air as a band of glass between the nozzle and the plunger
      const airTop = BARREL_Z + 4 + state.airPulledMl * perMl;
      svg.querySelector('[data-part="air"]').innerHTML =
        lineSvg([0.25, 0.5, 0.75].map((f) => sideArc(BARREL[0], BARREL[1], BARREL_R - 0.8, BARREL_Z + 4 + (airTop - BARREL_Z - 4) * f, P, 26)).join(""), { tone: "hi" }) +
        lineSvg(ring(BARREL[0], BARREL[1], BARREL_R - 0.8, airTop, P, 48), { tone: "lit" });
      // the dial reads absolute pressure against a full scale of 106 kPa
      svg.querySelector('[data-part="gauge-needle"]').setAttribute("d", needlePath(GAUGE, 16, 38.8, Math.min(1, out.absoluteKpa / ATM), P));
      // each air space swells by the ratio the plunger pulled
      const grow = Math.min(1.9, out.leafExpansion);
      const cells = [];
      for (let c = 0; c < 4; c += 1) {
        for (let r = 0; r < 3; r += 1) {
          const w = (LEAF.w / 4) - 3.2;
          const d = (LEAF.d / 3) - 3.2;
          const scale = 0.52 + 0.24 * (grow - 1) / 0.9;
          const plan = {
            x: LEAF.x + (LEAF.w * (c + 0.5)) / 4 - (w * scale) / 2,
            y: LEAF.y + (LEAF.d * (r + 0.5)) / 3 - (d * scale) / 2,
            w: w * scale,
            d: d * scale,
            r: 1.2,
          };
          cells.push({ plan, depth: depthOf([plan.x + plan.w / 2, plan.y + plan.d / 2, 0], P) });
        }
      }
      cells.sort((a, b) => a.depth - b.depth);
      svg.querySelector('[data-part="spaces"]').innerHTML = cells
        .map((cell) => solidSvg(slabOf(cell.plan, 11, 1.2 + 2.2 * (grow - 1), P, 3, 0.3), { tone: "hi", crease: "lo", lit: grow > 1.25 }))
        .join("");
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
