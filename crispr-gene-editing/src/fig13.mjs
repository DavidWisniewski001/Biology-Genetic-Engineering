/* Fig — The genotyping board.  Ch. 12, Figs. 3-4 and Table 2, pp. 185-212.

   The object: a gel box with five lanes and a verdict panel. Each lane
   is one of the PCRs the chapter runs on an OPTiKO clone, and each says
   a different thing: the locus lane says an allele is still wild type,
   the two integration lanes say the transgene landed where it should,
   and the two backbone lanes say a copy of the plasmid also went in
   somewhere else. Set the bands and the panel reads the clone. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D } from "./common.mjs";

export const WIDTH = 680, HEIGHT = 420;

export const LANES = 5;
export const LANE_W = 22;
const G_X0 = -112, G_Y = 6, G_D = 30;
export const GEL_H = 62;                 // run height
export const laneX = (i) => G_X0 + (i + 0.5) * LANE_W;
const PANEL = [66, 2], PAN_W = 56, PAN_D = 36;
export const PANEL_AT = PANEL, PANEL_W = PAN_W, PANEL_D = PAN_D;

const PLATE = { x: G_X0 - 26, y: -56, w: LANES * LANE_W + 160, d: 126, r: 9 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0), [G_X0, G_Y, GEL_H + 24],
   [G_X0 + LANES * LANE_W, G_Y, GEL_H + 24], [PANEL[0], PANEL[1], 42]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the gel box ---- */
function gelBox() {
  const out = [];
  const tank = { x: G_X0 - 8, y: G_Y - 8, w: LANES * LANE_W + 16, d: G_D + 16, r: 2.5 };
  out.push(S(k.slabOf(tank, 0, 9, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(tank, 4), 9, P, 3), { tone: "faint" }));
  out.push(D(k.corners(tank, 4).map(([x, y]) => at([x, y, 9])), { size: 0.45, tone: "lo" }));
  // the gel itself, standing up in the tank
  const gel = { x: G_X0 - 2, y: G_Y + G_D / 2 - 4, w: LANES * LANE_W + 4, d: 8, r: 1 };
  out.push(S(k.slabOf(gel, 9, GEL_H, P, 3, 0.5), { tone: "lo" }));
  // lane dividers, as thin ribs standing proud of the gel face
  for (let i = 0; i <= LANES; i++) {
    const x = G_X0 + i * LANE_W;
    const rib = { x: x - 0.9, y: G_Y + G_D / 2 - 5, w: 1.8, d: 1.6, r: 0.3 };
    out.push(S(k.slabOf(rib, 9, GEL_H, P, 2), { tone: "lo", crease: "none" }));
    out.push(D([at([x, G_Y + G_D / 2 - 4.2, 9 + GEL_H])], { size: 0.38, tone: "lo" }));
  }
  // wells at the top of each lane
  for (let i = 0; i < LANES; i++) {
    out.push(S(k.slabOf({ x: laneX(i) - 7, y: G_Y + G_D / 2 - 5, w: 14, d: 10, r: 0.8 }, 9 + GEL_H, 3, P, 2),
      { tone: "mid" }));
    out.push(D([at([laneX(i), G_Y + G_D / 2, 9 + GEL_H + 3])], { size: 0.45, tone: "lo" }));
  }
  // a lane-number ruler across the front of the tank
  const t = k.topTicks(laneX(0), laneX(LANES - 1), LANE_W, 1, G_Y - 6.4, 9, [2, 4], P);
  out.push(L(t.major, { tone: "mid" }));
  out.push(D([at([G_X0 - 4, G_Y - 4.4, 9]), at([G_X0 + LANES * LANE_W + 4, G_Y - 4.4, 9])],
    { size: 0.45, tone: "lo" }));
  // two electrode posts and a lid bar
  for (const x of [G_X0 - 6, G_X0 + LANES * LANE_W + 6]) {
    out.push(post(P, [x, G_Y + G_D / 2], { from: 9, to: GEL_H + 22, r: 2.6 }));
  }
  const lid = { x: G_X0 - 9, y: G_Y + G_D / 2 - 3, w: LANES * LANE_W + 18, d: 6, r: 1.3 };
  out.push(S(k.slabOf(lid, GEL_H + 22, 4.4, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at([G_X0 - 5, G_Y + G_D / 2, GEL_H + 26.4]),
              at([G_X0 + LANES * LANE_W + 5, G_Y + G_D / 2, GEL_H + 26.4])], { size: 0.45, tone: "lo" }));
  // a size ladder scored down the left post
  for (let i = 0; i <= 6; i++) {
    out.push(L(k.sideArc(G_X0 - 6, G_Y + G_D / 2, 2.6, 14 + i * (GEL_H - 16) / 6, P, 12),
      { tone: i % 3 === 0 ? "mid" : "lo" }));
  }
  return out.join("");
}

/* A band in one lane. `run` is 0 at the well and 1 at the bottom. */
export function bandSvg(lane, run, lit) {
  const z = 9 + GEL_H - 6 - run * (GEL_H - 14);
  const plan = { x: laneX(lane) - 7.5, y: G_Y + G_D / 2 - 4.4, w: 15, d: 8.8, r: 0.6 };
  return S(k.slabOf(plan, z, 2.6, P, 2, 0.3), { tone: lit ? "hi" : "mid", lit, crease: "none" }) +
    D([at([laneX(lane) - 5.5, G_Y + G_D / 2, z + 2.6]), at([laneX(lane) + 5.5, G_Y + G_D / 2, z + 2.6])],
      { size: 0.4, tone: "lo" });
}

/* ---- the verdict panel ---- */
function panel() {
  const [x, y] = PANEL, out = [];
  out.push(S(k.slabOf({ x: x - PAN_W / 2 - 5, y: y - PAN_D / 2 - 5, w: PAN_W + 10, d: PAN_D + 10, r: 3 },
    0, 8, P, 4, 0.6), { tone: "mid" }));
  out.push(D(k.corners({ x: x - PAN_W / 2 - 5, y: y - PAN_D / 2 - 5, w: PAN_W + 10, d: PAN_D + 10, r: 3 }, 4)
    .map(([cx, cy]) => at([cx, cy, 8])), { size: 0.45, tone: "lo" }));
  for (const px of [x - PAN_W / 2 - 3, x + PAN_W / 2 + 3]) {
    out.push(post(P, [px, y + PAN_D / 2 + 2], { from: 8, to: 34, r: 2.4 }));
  }
  const face = { x: x - PAN_W / 2, y: y + PAN_D / 2 - 1, w: PAN_W, d: 5, r: 1 };
  out.push(S(k.slabOf(face, 8, 30, P, 3, 0.5), { tone: "lo" }));
  out.push(L(k.sideSeam(face, 23, P, 3), { tone: "faint" }));
  // three indicator seats across the face
  for (let i = 0; i < 3; i++) {
    const ix = x - PAN_W / 2 + (i + 0.5) * (PAN_W / 3);
    out.push(L(k.ring(ix, y + PAN_D / 2 + 1.5, 5.4, 38, P, 18), { tone: "lo" }));
  }
  out.push(knob(P, [x + PAN_W / 2 + 3, y + PAN_D / 2 + 2], 34, { r: 4.4, h: 3.4 }));
  return out.join("");
}

/* One indicator lamp on the panel: 0 clean, 1 usable, 2 unusable. */
export function indicatorSvg(i, on) {
  const [x, y] = PANEL;
  const ix = x - PAN_W / 2 + (i + 0.5) * (PAN_W / 3);
  return S(k.cylinder(ix, y + PAN_D / 2 + 1.5, 4.4, 38, 2.4, P, 18),
    { tone: on ? "hi" : "lo", lit: on, crease: "lo" }) +
    D([at([ix, y + PAN_D / 2 + 1.5, 40.4])], { size: 0.5, tone: on ? "hi" : "lo" });
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 50, text: "GENOTYPING" }));
  body.push(gelBox());
  body.push(`<g data-part="bands"></g>`);
  body.push(panel());
  body.push(`<g data-part="lamps"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A gel box with five lanes, each with a well at the top and a scored divider down the gel, and a " +
      "size ladder running down the left electrode post. Bands stand in the lanes at the height their " +
      "fragment ran to. To the right, a verdict panel on two posts carries three indicator lamps that read " +
      "the clone from the pattern of bands.",
    body
  });
}

export function liveSource() {
  const strip = (fn) => fn.toString().replace(/\bk\./g, "");
  return `const P = ${JSON.stringify(P)};
const LANES = ${LANES}, LANE_W = ${LANE_W}, G_X0 = ${G_X0}, G_Y = ${G_Y}, G_D = ${G_D}, GEL_H = ${GEL_H};
const laneX = (i) => G_X0 + (i + 0.5) * LANE_W;
const PANEL = ${JSON.stringify(PANEL)}, PAN_W = ${PAN_W}, PAN_D = ${PAN_D};
const bandSvg = ${strip(bandSvg)};
const indicatorSvg = ${strip(indicatorSvg)};
`;
}
