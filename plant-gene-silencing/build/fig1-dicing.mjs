// Fig 1 - The dicing block.
//
// A strip-cutting machine: a long double-stranded RNA ribbon pays off a feed
// reel, runs under a four-position cutter turret (DCL1-4, each with its own
// blade pitch) and the cut pieces drop into a graduated tray. Changing the
// turret changes the piece length; the knockout switch jams DCL4's head and
// lets DCL2's take over.
//
// Book: Ch 1 p. 8, Ch 3 p. 54, Ch 4 pp. 65, 68-69, Ch 7 pp. 105-106,
//       Ch 22 p. 295.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 620;
const HEIGHT = 390;

const PLATE = { x: -140, y: -78, w: 286, d: 156, r: 9 };
const BED = { x: -112, y: -16, w: 232, d: 32, r: 2 };
const BED_Z = 4;

const REEL = [-120, 0];
const REEL_R = 19;
const REEL_Z = 30;

const TURRET = [26, 34];
const TURRET_R = 26;
const TURRET_Z = 46;
const HEADS = ["DCL1", "DCL2", "DCL3", "DCL4"];
const HEAD_ANGLE = (index) => (index * Math.PI) / 2 - Math.PI / 2;

const TRAY = { x: 64, y: -66, w: 56, d: 40, r: 2 };
const TRAY_Z = 4;

const GATE_X = -96;
const GATE_Y = -62;

export function build() {
  const P = k.fitProjection(
    [
      ...k.boxCorners(PLATE, -16, 0),
      [REEL[0], REEL[1], REEL_Z + REEL_R + 6],
      [TURRET[0], TURRET[1], TURRET_Z + 34],
      [TRAY.x + TRAY.w, TRAY.y, TRAY_Z + 18],
    ],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 44, elevation: 31 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  /* base, ruler strip, label plate */
  out.push(p.bench(PLATE, P, { height: 11, footHeight: 5 }));
  out.push(p.ruler({ x: -118, y: PLATE.y + PLATE.d - 16, w: 240, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -132, y: PLATE.y + 5, w: 34, d: 15, r: 1.4 }, P));

  /* the feed bed the ribbon runs along, with a guide lip and rollers */
  out.push(S(k.slabOf(BED, 0, BED_Z, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.lineOnTop([BED.x + 3, BED.y + 3.4], [BED.x + BED.w - 3, BED.y + 3.4], BED_Z, P), { tone: "faint" }));
  out.push(L(k.lineOnTop([BED.x + 3, BED.y + BED.d - 3.4], [BED.x + BED.w - 3, BED.y + BED.d - 3.4], BED_Z, P), { tone: "faint" }));
  out.push(S(k.slabOf({ x: BED.x, y: BED.y - 3.4, w: BED.w, d: 3.4, r: 0.8 }, BED_Z, 3.2, P, 2), { tone: "lo" }));
  for (const rx of [-86, -46, -6, 54, 94]) {
    out.push(S(k.cylinder(rx, BED.y + BED.d + 3.2, 3.4, BED_Z - 1, 3.2, P, 18), { tone: "lo" }));
    out.push(D([put([rx, BED.y + BED.d + 3.2, BED_Z + 2.2])], { size: 0.4, tone: "lo" }));
  }
  out.push(D(p.byDepth(k.corners(BED, 6), P).map(([x, y]) => put([x, y, BED_Z])), { size: 0.42, tone: "lo" }));

  /* feed reel: hub, flanges, spokes, ratchet pawl */
  out.push(p.post([REEL[0], REEL[1] - 26], P, { from: 0, to: REEL_Z + 2, clampAt: REEL_Z - 12, radius: 3, boss: 5.4 }));
  out.push(S(k.cylinder(REEL[0], REEL[1], 4.2, REEL_Z - 10, 10, P, 20), { tone: "mid", crease: "none" }));
  for (const side of [-1, 1]) {
    out.push(S(k.cylinder(REEL[0], REEL[1] + side * 7.5, REEL_R, REEL_Z, 1.8, P, 48), { tone: "mid" }));
  }
  out.push(L(k.ring(REEL[0], REEL[1], REEL_R - 4, REEL_Z + 1.8, P, 44), { tone: "faint" }));
  out.push(L(k.ring(REEL[0], REEL[1], REEL_R - 11, REEL_Z + 1.8, P, 36), { tone: "faint" }));
  const spokes = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    spokes.push(
      k.lineOnTop(
        [REEL[0] + Math.cos(a) * 5.4, REEL[1] + Math.sin(a) * 5.4],
        [REEL[0] + Math.cos(a) * (REEL_R - 2.2), REEL[1] + Math.sin(a) * (REEL_R - 2.2)],
        REEL_Z + 1.8,
        P,
      ),
    );
  }
  out.push(L(spokes.join(""), { tone: "lo" }));
  out.push(p.knob([REEL[0] - 1, REEL[1] + 1], P, { z: REEL_Z + 1.8, radius: 5.4, height: 4 }));
  out.push(S(k.slabOf({ x: REEL[0] + REEL_R - 3, y: REEL[1] - 2, w: 9, d: 4, r: 1 }, REEL_Z - 3, 3, P, 2), { tone: "lo" }));
  out.push(D([put([REEL[0] + REEL_R + 4, REEL[1], REEL_Z])], { size: 0.45 }));

  /* the turret: a round carrier on a column, four cutter heads on its rim */
  out.push(p.post([TURRET[0], TURRET[1] + 2], P, { from: 0, to: TURRET_Z - 4, clampAt: TURRET_Z - 22, radius: 4, boss: 7 }));
  out.push(S(k.cylinder(TURRET[0], TURRET[1], TURRET_R, TURRET_Z - 4, 5.4, P, 56, 0.8), { tone: "mid" }));
  out.push(L(k.knurl(TURRET[0], TURRET[1], TURRET_R, TURRET_Z - 3, TURRET_Z + 0.8, 64, P, 0.3), { tone: "lo" }));
  out.push(L(k.ring(TURRET[0], TURRET[1], TURRET_R - 3.6, TURRET_Z + 1.4, P, 52), { tone: "faint" }));
  const detents = k.radialTicks(TURRET[0], TURRET[1], TURRET_R - 4.6, 24, 6, TURRET_Z + 1.4, [1.2, 2.8], P);
  out.push(L(detents.minor, { tone: "lo" }), L(detents.major, { tone: "mid" }));
  out.push(p.knob([TURRET[0], TURRET[1]], P, { z: TURRET_Z + 1.4, radius: 7, height: 5 }));

  /* four cutter heads, each a block of blades at its own pitch, back to front */
  const headPlans = HEADS.map((name, index) => {
    const a = HEAD_ANGLE(index);
    const hx = TURRET[0] + Math.cos(a) * (TURRET_R - 9);
    const hy = TURRET[1] + Math.sin(a) * (TURRET_R - 9);
    return { name, index, hx, hy };
  });
  for (const head of p.byDepth(headPlans.map((h) => [h.hx, h.hy, h]), P)) {
    const { hx, hy } = { hx: head[0], hy: head[1] };
    const meta = head[2];
    const plan = { x: hx - 7, y: hy - 6, w: 14, d: 12, r: 1.4 };
    out.push(S(k.slabOf(plan, TURRET_Z - 12, 8.4, P, 3, 0.5), { tone: "mid" }));
    const pitch = [21, 22, 24, 21][meta.index] / 7;
    const blades = [];
    for (let bx = plan.x + 1.6; bx <= plan.x + plan.w - 1.2; bx += pitch) {
      blades.push(k.lineOnTop([bx, plan.y + 1.2], [bx, plan.y + plan.d - 1.2], TURRET_Z - 12, P));
    }
    out.push(L(blades.join(""), { tone: "lo" }));
    out.push(D([put([hx, hy, TURRET_Z - 3.6])], { size: 0.42, tone: "lo" }));
    out.push(p.T(k.topMatrix([hx, hy + 4.4], TURRET_Z - 3.6, P, "x"), meta.name, { size: 2.2, tone: "lo", anchor: "middle" }));
  }

  /* the knockout gate: a sliding bar that can jam a head */
  out.push(S(k.slabOf({ x: GATE_X, y: GATE_Y, w: 40, d: 11, r: 1.4 }, 0, 3.4, P, 3, 0.4), { tone: "lo" }));
  out.push(p.ruler({ x: GATE_X + 2, y: GATE_Y + 7.4, w: 36, d: 4, r: 0.6 }, P, { step: 6, every: 3, z: 3.4 }));
  out.push(
    `<g data-part="gate" transform="${k.translateAlong(P, [0, 0, 0])}">${S(
      k.slabOf({ x: GATE_X + 3, y: GATE_Y + 2.2, w: 11, d: 6.6, r: 1 }, 3.4, 4.4, P, 2, 0.4),
      { tone: "hi", crease: "lo" },
    )}${p.knob([GATE_X + 8.5, GATE_Y + 5.5], P, { z: 7.8, radius: 3.4, height: 3 })}</g>`,
  );

  /* the collection tray with its graduations and a divider */
  out.push(p.hopper(TRAY, P, { z: TRAY_Z, height: 14, inset: 1.6 }));
  out.push(
    L(
      [0.25, 0.5, 0.75].map((f) => k.lineOnTop([TRAY.x + 2, TRAY.y + TRAY.d * f], [TRAY.x + TRAY.w - 2, TRAY.y + TRAY.d * f], TRAY_Z + 1.4, P)).join(""),
      { tone: "faint" },
    ),
  );
  out.push(D([put([TRAY.x + 4, TRAY.y + 4, TRAY_Z + 15.4]), put([TRAY.x + TRAY.w - 4, TRAY.y + 4, TRAY_Z + 15.4])], { size: 0.45, tone: "lo" }));

  /* the dial that reads the piece length */
  const DIAL = [-62, -52];
  out.push(p.post([DIAL[0] - 16, DIAL[1] + 4], P, { from: 0, to: 56, clampAt: 40, radius: 3, boss: 5.2 }));
  out.push(S(k.slabOf({ x: DIAL[0] - 16, y: DIAL[1] + 1.4, w: 14, d: 5.2, r: 1.8 }, 40, 3.6, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(DIAL, P, { z: 36, radius: 15, height: 7, count: 48, every: 6, legend: "nt" }));

  /* the ribbon: a long strip on the bed, redrawn each frame */
  const ribbonAt = (length, cuts) => {
    const from = BED.x + 4;
    const span = Math.min(BED.w - 8, (length / 1200) * (BED.w - 8));
    const mid = BED.y + BED.d / 2;
    const paths = [
      k.lineOnTop([from, mid - 2.6], [from + span, mid - 2.6], BED_Z + 0.4, P),
      k.lineOnTop([from, mid + 2.6], [from + span, mid + 2.6], BED_Z + 0.4, P),
    ];
    for (const cut of cuts) {
      const cx = from + span * cut;
      paths.push(k.lineOnTop([cx, mid - 2.6], [cx, mid + 2.6], BED_Z + 0.4, P));
    }
    return paths.join("");
  };
  const startCuts = Array.from({ length: 19 }, (_, i) => (i + 1) / 20);
  out.push(`<path data-part="ribbon" class="iso-line" data-tone="lit" d="${ribbonAt(405, startCuts)}" style="stroke-width:1.05"/>`);
  out.push(`<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(DIAL, 15, 43, 21 / 24, P)}" style="stroke-width:1.05"/>`);

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A strip-cutting machine on a bench. A double-stranded RNA ribbon pays off a feed reel, runs along a guided bed under a round turret carrying four cutter heads labelled DCL1 to DCL4, and the cut pieces fall into a graduated tray. A dial beside the bed reads the length of one piece in nucleotides, and a sliding gate on the left can jam the DCL4 head.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const BED = ${JSON.stringify(BED)}, BED_Z = ${BED_Z}, DIAL = ${JSON.stringify([-62, -52])};
  const SIZES = { DCL1: 21, DCL2: 22, DCL3: 24, DCL4: 21 };
  const ribbonAt = (length, cuts) => {
    const from = BED.x + 4;
    const span = Math.min(BED.w - 8, (length / 1200) * (BED.w - 8));
    const mid = BED.y + BED.d / 2;
    const paths = [
      lineOnTop([from, mid - 2.6], [from + span, mid - 2.6], BED_Z + 0.4, P),
      lineOnTop([from, mid + 2.6], [from + span, mid + 2.6], BED_Z + 0.4, P),
    ];
    for (const cut of cuts) {
      const cx = from + span * cut;
      paths.push(lineOnTop([cx, mid - 2.6], [cx, mid + 2.6], BED_Z + 0.4, P));
    }
    return paths.join("");
  };
  return {
    sizes: SIZES,
    draw(svg, state, out) {
      const ribbon = svg.querySelector('[data-part="ribbon"]');
      const needle = svg.querySelector('[data-part="needle"]');
      const gate = svg.querySelector('[data-part="gate"]');
      const shown = Math.min(out.pieces, 48);
      const cuts = [];
      for (let i = 1; i <= shown; i += 1) cuts.push((i * out.size) / state.length);
      ribbon.setAttribute("d", ribbonAt(state.length, cuts.filter((c) => c < 1)));
      needle.setAttribute("d", needlePath(DIAL, 15, 43, out.size / 24, P));
      gate.setAttribute("transform", translateAlong(P, [state.knockout ? 22 : 0, 0, 0]));
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
