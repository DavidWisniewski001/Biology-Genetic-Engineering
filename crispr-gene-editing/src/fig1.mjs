/* Fig 1 — The target-site bench.
   Ch. 1, Table 1 and Sects. 2-5, pp. 4-7.

   The object: a letterpress composing rail. The DNA is a rail of base
   sorts in a channel. A PAM gate on a carriage slides along the rail and
   drops its three windows onto the sorts; it only locks where the PAM
   reads. The protospacer clamp then closes over the 20 sorts beside the
   gate, and a two-blade shear sits where the nuclease cuts: the blades
   are level for Cas9's blunt cut, and stepped apart by five sorts for
   Cpf1's 5' overhang. A seed shutter lights the five sorts next to the PAM.
   The gate's lock IS the PAM rule; the blade offset IS the end chemistry. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, S, L, D, byDepth } from "./common.mjs";

export const WIDTH = 660, HEIGHT = 400;

/* The book's own worked target, Ch. 3 Fig. 3f, p. 39. It carries a Cpf1
   PAM (TTTC at bases 1-4) and a Cas9 PAM (AGG at bases 21-23) in one
   strand, so both nucleases have a real site on the same rail. */
export const SEQ = "TTTCGAGAAGTCATCTAATAAGGCCACTGTTA";
const N = SEQ.length;

export const CELL = 11;             // one base along the rail
const RAIL_X0 = -N * CELL / 2;
const RAIL_Y = -16;
const RAIL_D = 34;
const SORT_H = 9;                   // height of a base sort
const CHANNEL_H = 4.5;

export const xOfBase = (i) => RAIL_X0 + i * CELL;        // left edge of base i
export const xMidBase = (i) => RAIL_X0 + (i + 0.5) * CELL;
export const xOfCut = (i) => RAIL_X0 + i * CELL;         // a cut sits between bases

const PLATE = { x: RAIL_X0 - 26, y: -48, w: N * CELL + 52, d: 108, r: 9 };
const GATE_Z = 34, CLAMP_Z = 24, SHEAR_TOP = 70, SEED_Z = 16;

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [RAIL_X0, RAIL_Y, SHEAR_TOP + 12], [RAIL_X0 + N * CELL, RAIL_Y + RAIL_D, SHEAR_TOP + 12]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 46 });

const at = (p) => k.iso(p, P);

/* ---- the rail: a channel with side cheeks, end stops and a tick ruler ---- */
function rail() {
  const out = [];
  const chan = { x: RAIL_X0 - 3, y: RAIL_Y - 3, w: N * CELL + 6, d: RAIL_D + 6, r: 1.6 };
  out.push(S(k.slabOf(chan, 0, CHANNEL_H, P, 3, 0.5), { tone: "lo" }));
  // side cheeks that hold the sorts in
  for (const y of [RAIL_Y - 3, RAIL_Y + RAIL_D - 0.4]) {
    const cheek = { x: RAIL_X0 - 3, y, w: N * CELL + 6, d: 3.4, r: 0.8 };
    out.push(S(k.slabOf(cheek, CHANNEL_H, 2.4, P, 2, 0.3), { tone: "lo", crease: "none" }));
  }
  // end stops with a thumb screw each
  for (const [x, side] of [[RAIL_X0 - 9, -1], [RAIL_X0 + N * CELL + 3, 1]]) {
    const stop = { x, y: RAIL_Y - 5, w: 6, d: RAIL_D + 10, r: 1.4 };
    out.push(S(k.slabOf(stop, 0, 13, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at([x + 3, RAIL_Y + 2, 13]), at([x + 3, RAIL_Y + RAIL_D - 2, 13])], { size: 0.45, tone: "lo" }));
    out.push(S(k.cylinder(x + 3, RAIL_Y + RAIL_D / 2, 2.2, 13, 4, P, 16), { tone: "mid" }));
    out.push(L(k.knurl(x + 3, RAIL_Y + RAIL_D / 2, 2.2, 13, 17, 14, P), { tone: "lo" }));
    void side;
  }
  // base-number ruler hanging off the back cheek
  const t = k.topTicks(RAIL_X0 + CELL / 2, RAIL_X0 + (N - 0.5) * CELL, CELL, 5,
                       RAIL_Y + RAIL_D + 1.2, CHANNEL_H, [1.8, 3.4], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  return out.join("");
}

/* ---- one base sort: a block with a stepped shoulder and a top face letter ---- */
function sort(i, letter) {
  const x = xOfBase(i) + 0.45, plan = { x, y: RAIL_Y + 0.6, w: CELL - 0.9, d: RAIL_D - 1.2, r: 0.7 };
  const strong = letter === "G" || letter === "C";
  const out = [S(k.slabOf(plan, CHANNEL_H, SORT_H, P, 2, 0.4), { tone: strong ? "hi" : "mid", crease: "lo" })];
  // a nick in the shoulder of every purine sort, so the rail reads at 4x
  out.push(L(k.sideSeam(plan, CHANNEL_H + SORT_H - 2.2, P, 2), { tone: "faint" }));
  out.push(k.faceTextSvg(k.topMatrix([x + (CELL - 0.9) / 2, RAIL_Y + RAIL_D / 2 + 1.8], CHANNEL_H + SORT_H, P, "x"),
    letter, { size: 5.4, tone: strong ? "hi" : "mid", anchor: "middle" }));
  return out.join("");
}

/* ---- the PAM gate ----
   An open stencil frame, so the reader looks straight down through its
   three openings onto the three sorts the PAM occupies. Two side rails,
   four cross bars, two legs, a latch pawl and a handle. */
function pamGate(windows) {
  const w = windows * CELL, GT = 5;
  const BAR = 1.8;
  const out = [];
  // legs straddling the rail, outside the cheeks
  for (const y of [RAIL_Y - 15, RAIL_Y + RAIL_D + 6]) {
    for (const x of [-w / 2 - 3, w / 2 - 0.6]) {
      out.push(S(k.slabOf({ x, y, w: 3.6, d: 6.6, r: 1 }, CHANNEL_H, GATE_Z - CHANNEL_H, P, 2, 0.4), { tone: "mid" }));
      out.push(D([at([x + 1.8, y + 3.3, GATE_Z])], { size: 0.42, tone: "lo" }));
    }
  }
  // two side rails of the frame
  for (const y of [RAIL_Y - 15, RAIL_Y + RAIL_D + 6]) {
    const side = { x: -w / 2 - 4, y, w: w + 8, d: 6.6, r: 1.2 };
    out.push(S(k.slabOf(side, GATE_Z, GT, P, 3, 0.5), { tone: "mid" }));
    out.push(L(k.sideSeam(side, GATE_Z + 2.4, P, 3), { tone: "faint" }));
    out.push(D([at([-w / 2 - 1.6, y + 3.3, GATE_Z + GT]), at([w / 2 + 1.6, y + 3.3, GATE_Z + GT])],
      { size: 0.42, tone: "lo" }));
  }
  // cross bars between the openings
  for (let i = 0; i <= windows; i++) {
    const bx = -w / 2 + i * CELL - BAR / 2;
    const bar = { x: bx, y: RAIL_Y - 15, w: BAR, d: RAIL_D + 27.6, r: 0.5 };
    out.push(S(k.slabOf(bar, GATE_Z, GT, P, 2, 0.3), { tone: "mid", crease: "lo" }));
  }
  // a sighting notch scored across each opening's near bar
  for (let i = 0; i < windows; i++) {
    const cx = -w / 2 + (i + 0.5) * CELL;
    out.push(L(k.lineOnTop([cx, RAIL_Y - 14.4], [cx, RAIL_Y - 9.6], GATE_Z + GT, P), { tone: "lo" }));
    out.push(D([at([cx, RAIL_Y - 14.4, GATE_Z + GT]), at([cx, RAIL_Y - 9.6, GATE_Z + GT])], { size: 0.38, tone: "lo" }));
  }
  // latch pawl: drops when the three windows read the PAM
  out.push(S(k.slabOf({ x: -3.6, y: RAIL_Y - 20.4, w: 7.2, d: 5.6, r: 1 }, GATE_Z + 1, 4, P, 2, 0.4), { tone: "mid" }));
  out.push(`<g data-part="pawl">` +
    S(k.cylinder(0, RAIL_Y - 17.6, 2.6, GATE_Z + 5, 7, P, 18), { tone: "hi", lit: true }) +
    L(k.knurl(0, RAIL_Y - 17.6, 2.6, GATE_Z + 5, GATE_Z + 12, 16, P), { tone: "lo" }) +
    D([at([0, RAIL_Y - 17.6, GATE_Z + 12])], { size: 0.5, tone: "hi" }) + `</g>`);
  // handle bridging the two side rails at the back
  const span = { x: -2.2, y: RAIL_Y + RAIL_D + 7, w: 4.4, d: 4.4, r: 1 };
  out.push(S(k.slabOf(span, GATE_Z + GT, 3, P, 2), { tone: "mid", crease: "none" }));
  out.push(knob(P, [0, RAIL_Y + RAIL_D + 9.2], GATE_Z + GT + 3, { r: 5, h: 4 }));
  return out.join("");
}

/* ---- the protospacer clamp: a long bar with a row of spring fingers ---- */
function clamp(span) {
  const w = span * CELL;
  const out = [];
  const bar = { x: 0, y: RAIL_Y + RAIL_D + 3, w, d: 7, r: 1.4 };
  out.push(S(k.slabOf(bar, CLAMP_Z, 5, P, 3, 0.5), { tone: "hi", crease: "lo" }));
  out.push(L(k.sideSeam(bar, CLAMP_Z + 2.4, P, 3), { tone: "faint" }));
  // one spring finger per base, reaching over the sorts
  for (let i = 0; i < span; i++) {
    const fx = (i + 0.5) * CELL;
    out.push(S(k.slabOf({ x: fx - 1.1, y: RAIL_Y + RAIL_D - 2, w: 2.2, d: 6, r: 0.6 }, CLAMP_Z, 2.2, P, 2), { tone: "hi", crease: "none" }));
    out.push(S(k.cylinder(fx, RAIL_Y + RAIL_D - 1, 1.3, CHANNEL_H + SORT_H, CLAMP_Z - CHANNEL_H - SORT_H, P, 12), { tone: "hi", crease: "none" }));
    out.push(D([at([fx, RAIL_Y + RAIL_D - 1, CHANNEL_H + SORT_H])], { size: 0.4, tone: "hi" }));
  }
  out.push(D([at([3, RAIL_Y + RAIL_D + 6.5, CLAMP_Z + 5]), at([w - 3, RAIL_Y + RAIL_D + 6.5, CLAMP_Z + 5])], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* ---- the shear: a gantry with two blades whose offset is the end chemistry ---- */
function shear() {
  const out = [];
  for (const y of [RAIL_Y - 25, RAIL_Y + RAIL_D + 12]) {
    out.push(post(P, [0, y + 3], { from: CHANNEL_H, to: SHEAR_TOP, r: 2.6 }));
  }
  const beam = { x: -5, y: RAIL_Y - 24, w: 10, d: RAIL_D + 42, r: 1.6 };
  out.push(S(k.slabOf(beam, SHEAR_TOP, 5, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at([0, RAIL_Y - 22, SHEAR_TOP + 5]), at([0, RAIL_Y + RAIL_D + 15, SHEAR_TOP + 5])], { size: 0.45, tone: "lo" }));
  out.push(knob(P, [0, RAIL_Y + RAIL_D / 2], SHEAR_TOP + 5, { r: 5.5, h: 4 }));
  return out.join("");
}

/* One blade: a thin plate that comes down onto the rail between two sorts. */
/* One blade: a thin plate on a stem, its edge resting between two sorts.
   The back blade cuts the back strand, the front blade the front strand;
   the gap between them on screen is the overhang the nuclease leaves. */
function blade(tag, back) {
  const y = back ? RAIL_Y + RAIL_D / 2 - 0.5 : RAIL_Y - 1.5;
  const d = RAIL_D / 2 + 1.5;
  const EDGE = CHANNEL_H + SORT_H, H = 13;
  const plan = { x: -1.1, y, w: 2.2, d, r: 0.5 };
  const out = [S(k.slabOf(plan, EDGE, H, P, 2, 0.3), { tone: "hi", lit: true, crease: "lo" })];
  // the ground edge, and a stiffening rib above it
  out.push(L(k.sideSeam(plan, EDGE + 2.4, P, 2), { tone: "lit" }));
  out.push(L(k.sideSeam(plan, EDGE + H - 2.6, P, 2), { tone: "faint" }));
  // stem up to the beam, with a clevis pin
  out.push(S(k.slabOf({ x: -1.6, y: y + d / 2 - 1.6, w: 3.2, d: 3.2, r: 0.8 }, EDGE + H, SHEAR_TOP - EDGE - H, P, 2),
    { tone: "mid", crease: "none" }));
  out.push(D([at([0, y + d / 2, EDGE + H]), at([0, y + d / 2, SHEAR_TOP])], { size: 0.45, tone: "lo" }));
  void tag;
  return out.join("");
}

/* ---- the seed shutter ----
   A lit bar on two standoffs, lying in front of the five sorts next to
   the PAM. One tick per seed base hangs from its edge. */
function seedShutter(span) {
  const w = span * CELL;
  const SY = RAIL_Y - 9.2;
  const plan = { x: 0, y: SY, w, d: 3.6, r: 0.7 };
  const out = [];
  for (const x of [1.8, w - 1.8]) {
    out.push(S(k.cylinder(x, SY + 1.8, 1.5, CHANNEL_H, SEED_Z - CHANNEL_H, P, 14), { tone: "mid", crease: "none" }));
    out.push(D([at([x, SY + 1.8, CHANNEL_H])], { size: 0.4, tone: "lo" }));
  }
  out.push(S(k.slabOf(plan, SEED_Z, 2.6, P, 2, 0.35), { tone: "hi", lit: true }));
  const t = k.topTicks(CELL / 2, (span - 0.5) * CELL, CELL, span, SY - 0.2, SEED_Z + 2.6, [1.6, 1.6], P);
  out.push(L(t.minor, { tone: "lit" }), L(t.major, { tone: "lit" }));
  out.push(D([at([0.9, SY + 1.8, SEED_Z + 2.6]), at([w - 0.9, SY + 1.8, SEED_Z + 2.6])],
    { size: 0.45, tone: "hi" }));
  return out.join("");
}

/* Defaults: the SpCas9 site the book's own sequence carries.
   PAM AGG at bases 21-23 (index 20-22), protospacer index 0-19,
   blunt cut 3 nt upstream of the PAM, seed the 5 bases next to it. */
export const DEFAULT = { pamIndex: 20, protoStart: 0, spacer: 20, cut: 17, seedStart: 15 };
const mv = (dx) => k.translateAlong(P, [dx, 0, 0]);

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 16, y: PLATE.y + 6, w: PLATE.w - 32 }));
  body.push(labelPlate(P, { x: PLATE.x + 16, y: PLATE.y + PLATE.d - 16, w: 46, text: "TARGET SITE" }));
  body.push(rail());
  for (let i = 0; i < N; i++) body.push(sort(i, SEQ[i]));
  body.push(`<g data-part="seed" transform="${mv(xOfBase(DEFAULT.seedStart))}">${seedShutter(5)}</g>`);
  // one clamp per guide length and one gate per PAM length; the bench
  // carries both and raises the one the chosen nuclease does not use
  body.push(`<g data-part="clamp20" transform="${mv(xOfBase(DEFAULT.protoStart))}">${clamp(20)}</g>`);
  body.push(`<g data-part="clamp23" transform="${mv(xOfBase(DEFAULT.protoStart))}" style="display:none">${clamp(23)}</g>`);
  body.push(`<g data-part="gate3" transform="${mv(xMidBase(DEFAULT.pamIndex + 1))}">${pamGate(3)}</g>`);
  body.push(`<g data-part="gate4" transform="${mv(xMidBase(DEFAULT.pamIndex + 1))}" style="display:none">${pamGate(4)}</g>`);
  body.push(`<g data-part="bladeback" transform="${mv(xOfCut(DEFAULT.cut))}">${blade("bb", true)}</g>`);
  body.push(`<g data-part="bladefront" transform="${mv(xOfCut(DEFAULT.cut))}">${blade("bf", false)}</g>`);
  body.push(`<g data-part="shear" transform="${mv(xOfCut(DEFAULT.cut))}">${shear()}</g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A letterpress composing rail holding a strand of DNA as one lettered sort per base. " +
      "A sliding gate with three sighting windows reads the PAM and locks over it; a clamp with twenty spring " +
      "fingers closes over the protospacer; a lit shutter marks the five seed bases next to the PAM; and a gantry " +
      "shear brings two blades down between the sorts, level for a blunt cut and stepped apart for a 5-prime overhang.",
    body
  });
}

/* The live block for this figure: constants only, since every moving part
   here is a pre-built group that is translated along the rail. */
export function liveSource() {
  return `const P = ${JSON.stringify(P)};
const CELL = ${CELL}, N = ${N};
const RAIL_X0 = ${RAIL_X0};
const SEQ = ${JSON.stringify(SEQ)};
const xOfBase = (i) => RAIL_X0 + i * CELL;
const xMidBase = (i) => RAIL_X0 + (i + 0.5) * CELL;
const xOfCut = (i) => RAIL_X0 + i * CELL;
const DEFAULT = ${JSON.stringify(DEFAULT)};
`;
}
