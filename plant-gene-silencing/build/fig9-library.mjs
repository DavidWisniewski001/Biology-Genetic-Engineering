// Fig 9 - The coverage ledger.
//
// A colony-counting station: a ligation carousel of plates on a turntable, a
// rack of glycerol pools behind it, and a counter head on a post that reads
// the stack. The coverage wheel at the right turns once for every time the
// library covers the genome.
//
// Book: Ch 20 pp. 267, 273, 277.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 640;
const HEIGHT = 410;

const PLATE = { x: -158, y: -86, w: 316, d: 172, r: 9 };
const TURN = [-86, 10];
const TURN_R = 34;
const PLATES = 6;
const RACK = { x: -34, y: -58, w: 112, d: 26, r: 2 };
const WHEEL = [96, 20];
const COUNTER = [-18, 24];

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [TURN[0], TURN[1], 56], [WHEEL[0], WHEEL[1], 60], [COUNTER[0], COUNTER[1], 62]],
    WIDTH,
    HEIGHT,
    { pad: 26, azimuth: 45, elevation: 32 },
  );
  const put = p.at(P);
  const S = p.S;
  const L = p.L;
  const D = p.D;
  const out = [];

  out.push(p.bench(PLATE, P));
  out.push(p.ruler({ x: -134, y: PLATE.y + PLATE.d - 15, w: 268, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -150, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the rack of glycerol pools, a slotted block with tubes in it */
  const rack = p.tubeRack(RACK, P, { z: 0, columns: 8, rows: 2, radius: 3.4, depth: 10 });
  out.push(rack.svg);
  out.push(p.T(k.topMatrix([RACK.x + RACK.w / 2, RACK.y - 7], 0, P, "x"), "pools at -80 C", { size: 2.4, tone: "lo", anchor: "middle" }));
  out.push(`<g data-part="pools"></g>`);

  /* the turntable carrying the ligation plates */
  out.push(S(k.cylinder(TURN[0], TURN[1], TURN_R + 5, 0, 3, P, 48), { tone: "lo" }));
  out.push(S(k.cylinder(TURN[0], TURN[1], TURN_R, 3, 2.6, P, 56, 0.6), { tone: "mid" }));
  out.push(L(k.ring(TURN[0], TURN[1], TURN_R - 5.4, 5.6, P, 52), { tone: "faint" }));
  const seats = k.radialTicks(TURN[0], TURN[1], TURN_R - 2.4, PLATES * 2, 2, 5.6, [1.8, 3.4], P);
  out.push(L(seats.minor, { tone: "lo" }), L(seats.major, { tone: "mid" }));
  out.push(p.knob([TURN[0], TURN[1]], P, { z: 5.6, radius: 6.4, height: 4.4 }));
  out.push(p.T(k.topMatrix([TURN[0], TURN[1] + TURN_R + 8], 3, P, "x"), "ligation plates", { size: 2.4, tone: "lo", anchor: "middle" }));

  /* six plates on the turntable, each a shallow dish with a lid rim */
  const seatsAt = [];
  for (let i = 0; i < PLATES; i += 1) {
    const a = (i * Math.PI * 2) / PLATES - Math.PI / 2;
    seatsAt.push([TURN[0] + Math.cos(a) * (TURN_R - 13), TURN[1] + Math.sin(a) * (TURN_R - 13)]);
  }
  for (const [x, y] of p.byDepth(seatsAt, P)) {
    out.push(S(k.cylinder(x, y, 10, 5.6, 2.4, P, 32, 0.4), { tone: "mid" }));
    out.push(L(k.ring(x, y, 8, 8, P, 32), { tone: "faint" }));
    out.push(D([put([x, y, 8])], { size: 0.42, tone: "lo" }));
  }
  out.push(`<g data-part="colonies"></g>`);

  /* the counter head on its post, reading over the turntable */
  out.push(p.post([COUNTER[0], COUNTER[1]], P, { from: 0, to: 56, clampAt: 36, radius: 3.2, boss: 5.8 }));
  const head = { x: COUNTER[0] - 11, y: COUNTER[1] - 8, w: 22, d: 16, r: 2 };
  out.push(S(k.slabOf(head, 46, 10, P, 3, 0.7), { tone: "mid" }));
  out.push(p.window_({ x: head.x + 3, y: head.y + 3.6, w: 16, d: 8.4, r: 1 }, P, { z: 56, depth: 2.2 }));
  out.push(D([put([head.x + 2.6, head.y + 2.6, 56]), put([head.x + head.w - 2.6, head.y + 2.6, 56])], { size: 0.45, tone: "lo" }));
  out.push(p.T(k.topMatrix([COUNTER[0], COUNTER[1] - 11], 56, P, "x"), "transformants", { size: 2.2, tone: "lo", anchor: "middle" }));
  out.push(`<text data-part="total" class="iso-face-text" data-tone="hi" transform="${k.topMatrix([COUNTER[0], COUNTER[1] + 1], 56.1, P, "x")}" font-size="4.2" text-anchor="middle">1.80M</text>`);

  /* the coverage wheel: a counter dial with a window and a genome strip */
  out.push(p.post([WHEEL[0] - 20, WHEEL[1] + 5], P, { from: 0, to: 46, clampAt: 30, radius: 3, boss: 5.4 }));
  out.push(S(k.slabOf({ x: WHEEL[0] - 21, y: WHEEL[1] + 2.4, w: 16, d: 5.2, r: 1.8 }, 42, 3.4, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(WHEEL, P, { z: 38, radius: 17, height: 7, count: 40, every: 5, legend: "x genome" }));
  out.push(`<path data-part="coverage-needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(WHEEL, 17, 45, 46.3 / 80, P)}" style="stroke-width:1.05"/>`);

  /* a strip of genome ticks under the wheel, one tick per 5,000 genes */
  const strip = { x: WHEEL[0] - 26, y: WHEEL[1] + 24, w: 52, d: 7, r: 1 };
  out.push(p.ruler(strip, P, { step: 5.8, every: 2 }));
  out.push(p.T(k.topMatrix([strip.x + strip.w / 2, strip.y + 11], 0.6, P, "x"), "41,000 genes", { size: 2.3, tone: "lo", anchor: "middle" }));

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A colony counting station. A turntable at the left carries six shallow culture plates in seats around its rim, each with a scatter of colonies on it. A slotted rack behind it holds sixteen glycerol pool tubes. A counter head on a post reads out the number of transformants in a small window. At the right a dial engraved times genome stands over a ruler strip labelled 41,000 genes.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const TURN = ${JSON.stringify(TURN)}, TURN_R = ${TURN_R}, PLATES = ${PLATES};
  const RACK = ${JSON.stringify(RACK)}, WHEEL = ${JSON.stringify(WHEEL)};
  const put = (point) => iso(point, P);
  const seatsAt = [];
  for (let i = 0; i < PLATES; i += 1) {
    const a = (i * Math.PI * 2) / PLATES - Math.PI / 2;
    seatsAt.push([TURN[0] + Math.cos(a) * (TURN_R - 13), TURN[1] + Math.sin(a) * (TURN_R - 13)]);
  }
  const RACK_HOLES = [];
  for (let c = 0; c < 8; c += 1) for (let r = 0; r < 2; r += 1) {
    RACK_HOLES.push([RACK.x + (RACK.w * (c + 0.5)) / 8, RACK.y + (RACK.d * (r + 0.5)) / 2]);
  }
  const short = (n) => n >= 1e6 ? (n / 1e6).toFixed(2) + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(n);
  return {
    draw(svg, state, out) {
      // colonies on each plate: a scatter whose count tracks the slider
      const perPlate = Math.max(0, Math.min(26, Math.round(state.perLigation / 320)));
      const dots = [];
      for (const [x, y] of seatsAt) {
        for (let i = 0; i < perPlate; i += 1) {
          const a = i * 2.39996;
          const rr = 7.4 * Math.sqrt((i + 0.5) / Math.max(1, perPlate));
          dots.push(put([x + Math.cos(a) * rr, y + Math.sin(a) * rr, 8]));
        }
      }
      svg.querySelector('[data-part="colonies"]').innerHTML = dotsSvg(dots, { size: 0.5, tone: "hi" });
      // the pools filled, back to front
      const filled = Math.max(0, Math.min(RACK_HOLES.length, out.pools === 0 ? 0 : Math.round((out.pools / 80) * RACK_HOLES.length)));
      const order = RACK_HOLES.map((h, i) => ({ h, i })).sort((a, b) => depthOf([a.h[0], a.h[1], 0], P) - depthOf([b.h[0], b.h[1], 0], P));
      svg.querySelector('[data-part="pools"]').innerHTML = order
        .filter((o) => o.i < filled)
        .map((o) =>
          solidSvg(cylinder(o.h[0], o.h[1], 2.9, 10, 15, P, 22), { tone: "hi", crease: "none", lit: true }) +
          lineSvg(sideArc(o.h[0], o.h[1], 2.9, 20, P, 16), { tone: "hi" }) +
          solidSvg(cylinder(o.h[0], o.h[1], 3.5, 25, 1.4, P, 22, 0.3), { tone: "mid" }),
        ).join("");
      svg.querySelector('[data-part="total"]').textContent = short(out.transformants);
      svg.querySelector('[data-part="coverage-needle"]').setAttribute("d", needlePath(WHEEL, 17, 45, Math.min(1, out.coverage / 80), P));
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
