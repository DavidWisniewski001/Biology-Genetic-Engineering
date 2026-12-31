// Fig 8 - The leaf balance.
//
// A three-pan balance bench: the leaf is weighed straight off the plant, again
// after a night with its petiole in water, and again after the oven. Three
// pans on a common beam carry the three masses, a dial reads the relative
// water content, and a PEG bottle on a stand doses the pot that supplies the
// leaf.
//
// Book: Ch 18 pp. 245, 248, 249, 250.

import * as p from "./parts.mjs";
const k = p.k;

const WIDTH = 640;
const HEIGHT = 410;

const PLATE = { x: -158, y: -84, w: 316, d: 168, r: 9 };
const PANS = [-110, -58, -6];
const PAN_Y = 10;
const PAN_R = 17;
const BEAM_Z = 44;
const DIAL = [96, -34];
const BOTTLE = [58, 30];

export function build() {
  const P = k.fitProjection(
    [...k.boxCorners(PLATE, -16, 0), [PANS[0], PAN_Y, BEAM_Z + 20], [DIAL[0], DIAL[1], 54], [BOTTLE[0], BOTTLE[1], 62]],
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
  out.push(p.ruler({ x: -134, y: PLATE.y + PLATE.d - 15, w: 268, d: 7, r: 1 }, P, { step: 4, every: 5 }));
  out.push(p.labelPlate({ x: -150, y: PLATE.y + 5, w: 36, d: 15, r: 1.4 }, P));

  /* the beam that carries the three pans, on a central knife-edge column */
  out.push(p.post([(PANS[0] + PANS[2]) / 2, PAN_Y - 26], P, { from: 0, to: BEAM_Z + 12, clampAt: BEAM_Z - 4, radius: 3.4, boss: 6.2 }));
  const beam = { x: PANS[0] - 6, y: PAN_Y - 29, w: PANS[2] - PANS[0] + 12, d: 6.4, r: 1.8 };
  out.push(S(k.slabOf(beam, BEAM_Z + 6, 4.4, P, 3, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(beam, 1.8), BEAM_Z + 10.4, P, 3), { tone: "faint" }));
  const beamTicks = k.topTicks(beam.x + 4, beam.x + beam.w - 4, 5.2, 4, beam.y + 0.9, BEAM_Z + 10.4, [1.6, 3.2], P);
  out.push(L(beamTicks.minor, { tone: "lo" }), L(beamTicks.major, { tone: "mid" }));

  /* the three stations: pedestal, pan, hanger, legend */
  const LEGENDS = ["fresh", "turgid", "dry"];
  PANS.forEach((x, index) => {
    out.push(p.post([x, PAN_Y - 24], P, { from: 0, to: BEAM_Z + 4, clampAt: BEAM_Z - 14, radius: 2.5, boss: 4.4 }));
    out.push(S(k.slabOf({ x: x - 6, y: PAN_Y - 27, w: 12, d: 5.4, r: 1.6 }, BEAM_Z, 3, P, 3, 0.4), { tone: "mid" }));
    out.push(S(k.cylinder(x, PAN_Y, PAN_R + 3.4, 0, 2.6, P, 36), { tone: "lo" }));
    out.push(S(k.cylinder(x, PAN_Y, PAN_R, 2.6, 2.4, P, 40, 0.6), { tone: "mid" }));
    out.push(L(k.ring(x, PAN_Y, PAN_R - 3.4, 5, P, 40), { tone: "faint" }));
    out.push(L(k.ring(x, PAN_Y, PAN_R - 7.4, 5, P, 32), { tone: "faint" }));
    const hangers = [];
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI * 2) / 3 - Math.PI / 2;
      hangers.push(k.segment([x + Math.cos(a) * (PAN_R - 2.2), PAN_Y + Math.sin(a) * (PAN_R - 2.2), 5], [x, PAN_Y - 24, BEAM_Z], P));
    }
    out.push(L(hangers.join(""), { tone: "lo" }));
    out.push(D([put([x, PAN_Y - 24, BEAM_Z])], { size: 0.5, tone: "lo" }));
    out.push(p.T(k.topMatrix([x, PAN_Y + PAN_R + 7], 5, P, "x"), LEGENDS[index], { size: 2.6, tone: "lo", anchor: "middle" }));
  });

  /* the leaf samples on the pans, rebuilt each frame */
  out.push(`<g data-part="samples"></g>`);

  /* the RWC dial */
  out.push(p.post([DIAL[0] - 18, DIAL[1] + 6], P, { from: 0, to: 42, clampAt: 26, radius: 2.9, boss: 5.2 }));
  out.push(S(k.slabOf({ x: DIAL[0] - 19, y: DIAL[1] + 3.4, w: 15, d: 5.2, r: 1.8 }, 38, 3.4, P, 3, 0.4), { tone: "mid" }));
  out.push(p.dialFace(DIAL, P, { z: 34, radius: 16, height: 6.8, count: 40, every: 5, legend: "RWC %" }));
  out.push(`<path data-part="rwc-needle" class="iso-line" data-tone="lit" data-free="start" d="${p.needlePath(DIAL, 16, 40.8, 0.795, P)}" style="stroke-width:1.05"/>`);

  /* the PEG bottle on a stand, with a tap and a dosing cup */
  out.push(p.post([BOTTLE[0] - 20, BOTTLE[1] - 2], P, { from: 0, to: 58, clampAt: 36, radius: 3, boss: 5.4 }));
  out.push(S(k.slabOf({ x: BOTTLE[0] - 21, y: BOTTLE[1] - 5, w: 16, d: 10, r: 2.4 }, 32, 4, P, 3, 0.5), { tone: "mid" }));
  out.push(S(k.cylinder(BOTTLE[0], BOTTLE[1], 11, 34, 24, P, 36), { tone: "mid", crease: "none" }));
  out.push(L([6, 12, 18].map((d) => k.sideArc(BOTTLE[0], BOTTLE[1], 11, 34 + d, P, 20)).join(""), { tone: "faint" }));
  out.push(S(k.cylinder(BOTTLE[0], BOTTLE[1], 5.4, 58, 4, P, 22, 0.5), { tone: "lo" }));
  out.push(p.knob([BOTTLE[0], BOTTLE[1]], P, { z: 62, radius: 4.2, height: 3 }));
  out.push(S(k.cylinder(BOTTLE[0], BOTTLE[1] + 13, 2.4, 30, 5, P, 16), { tone: "lo" }));
  out.push(D([put([BOTTLE[0], BOTTLE[1] + 13, 30])], { size: 0.46, tone: "lo" }));
  out.push(p.T(k.topMatrix([BOTTLE[0], BOTTLE[1] - 18], 58, P, "x"), "PEG-6000", { size: 2.4, tone: "lo", anchor: "middle" }));
  out.push(`<g data-part="peg"></g>`);

  /* the pot the dose goes into, and the plant the leaf came from */
  out.push(p.pot([BOTTLE[0], BOTTLE[1] - 44], P, { z: 0, radius: 8, height: 10, shoot: 15 }));
  out.push(p.T(k.topMatrix([BOTTLE[0], BOTTLE[1] - 44 + 14], 0, P, "x"), "5 cm pot", { size: 2.3, tone: "lo", anchor: "middle" }));

  const svg = k.figureSvg({
    width: WIDTH,
    height: HEIGHT,
    label:
      "A weighing bench. Three round pans engraved fresh, turgid and dry hang by three wires each from a graduated beam on a central column, and a leaf sample of its own size sits on each pan. A dial engraved RWC percent stands at the right. Behind it a graduated PEG-6000 bottle on a clamp stand drains through a tap into a five centimetre pot with a seedling in it.",
    body: out,
  });

  const live = `
  const P = ${JSON.stringify(P)};
  const PANS = ${JSON.stringify(PANS)}, PAN_Y = ${PAN_Y}, PAN_R = ${PAN_R};
  const DIAL = ${JSON.stringify(DIAL)}, BOTTLE = ${JSON.stringify(BOTTLE)};
  const put = (point) => iso(point, P);
  // a leaf drawn as a rounded blade, its size set by the mass on that pan
  function leafSvg(cx, grams, biggest, lit) {
    const share = biggest > 0 ? grams / biggest : 0;
    const r = Math.max(2.4, 3 + (PAN_R - 6) * Math.sqrt(Math.max(0, share)));
    const plan = { x: cx - r, y: PAN_Y - r * 0.62, w: r * 2, d: r * 1.24, r: Math.min(r, r * 0.6) };
    const h = 1.2 + 2.6 * Math.max(0, share);
    return (
      solidSvg(slabOf(plan, 5, h, P, 6, 0.4), { tone: "hi", crease: "lo", lit }) +
      lineSvg(lineOnTop([cx - r + 1.4, PAN_Y], [cx + r - 1.4, PAN_Y], 5 + h, P), { tone: "faint" }) +
      dotsSvg([put([cx - r + 1.4, PAN_Y, 5 + h]), put([cx + r - 1.4, PAN_Y, 5 + h])], { size: 0.42, tone: "lo" })
    );
  }
  return {
    draw(svg, state, out) {
      const biggest = Math.max(state.turgid, state.fresh, state.dry, 0.001);
      const order = [
        { cx: PANS[0], g: state.fresh, lit: true },
        { cx: PANS[1], g: state.turgid, lit: false },
        { cx: PANS[2], g: state.dry, lit: false },
      ].sort((a, b) => depthOf([a.cx, PAN_Y, 0], P) - depthOf([b.cx, PAN_Y, 0], P));
      svg.querySelector('[data-part="samples"]').innerHTML = order.map((s) => leafSvg(s.cx, s.g, biggest, s.lit)).join("");
      const turn = Number.isFinite(out.rwc) ? Math.max(0, Math.min(1, out.rwc / 100)) : 0;
      svg.querySelector('[data-part="rwc-needle"]').setAttribute("d", needlePath(DIAL, 16, 40.8, turn, P));
      // the bottle's contents stand for the PEG strength
      const fill = Math.min(1, state.peg / 40);
      svg.querySelector('[data-part="peg"]').innerHTML = fill <= 0 ? "" :
        solidSvg(cylinder(BOTTLE[0], BOTTLE[1], 9.4, 35, 2 + 20 * fill, P, 32), { tone: "hi", crease: "none", lit: fill > 0.5 }) +
        lineSvg(ring(BOTTLE[0], BOTTLE[1], 9.4, 37 + 20 * fill, P, 32), { tone: "hi" });
    },
  };`;

  return { svg, live, width: WIDTH, height: HEIGHT };
}
