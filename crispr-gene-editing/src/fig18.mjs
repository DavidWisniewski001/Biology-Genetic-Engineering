/* Fig — The LOWA exclusion board.  Ch. 17, Subheading 3.6 and Figs. 4-5, pp. 278-281.

   The object: a field of pins, one per single-cell clone, each standing as tall as its
   copy-number ratio. A bar on two screw posts crosses the field at the exclusion limit,
   mean plus two standard deviations. Pins that stand over the bar are lifted out, the
   bar is recomputed from what is left, and it drops again. A round drum counts the
   passes. Two reference plates stand behind the field, because a clone only counts
   when both of them put it over the bar. */
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { benchPlate, rulerStrip, labelPlate, post, knob, dialFace, needlePath, S, L, D } from "./common.mjs";

export const WIDTH = 700, HEIGHT = 440;

export const COLS = 10, ROWS = 4, PIN_X = 18, PIN_Y = 21;
export const F_X0 = -176, F_Y0 = -44;
export const pinAt = (i) => [F_X0 + (i % COLS) * PIN_X, F_Y0 + Math.floor(i / COLS) * PIN_Y];
export const PIN_R = 3.4, BOARD_Z = 7;
export const RATIO_MAX = 2.6, PIN_SPAN = 62;
export const ratioZ = (r) => BOARD_Z + Math.min(1, Math.max(0, r / RATIO_MAX)) * PIN_SPAN;

export const BAR_X0 = F_X0 - 13, BAR_X1 = F_X0 + (COLS - 1) * PIN_X + 13;
export const BAR_Y = F_Y0 + (ROWS - 1) * PIN_Y + 15;

export const DRUM = [126, 34], DRUM_R = 20, DRUM_Z = 10;
export const REF_A = [40, -74], REF_B = [92, -74], REF_W = 42, REF_D = 30;
export const DIAL_AT = [124, -28], DIAL_R = 16, DIAL_Z = 32;

const PLATE = { x: F_X0 - 32, y: REF_A[1] - 16, w: 370, d: 196, r: 10 };

export const P = k.fitProjection(
  [...k.boxCorners(PLATE, -17, 0),
   [F_X0, F_Y0, BOARD_Z + PIN_SPAN + 12], [F_X0 + (COLS - 1) * PIN_X, F_Y0, BOARD_Z + PIN_SPAN + 12],
   [BAR_X1, BAR_Y, BOARD_Z + PIN_SPAN + 14],
   [DRUM[0] + DRUM_R, DRUM[1] + DRUM_R, DRUM_Z + 10],
   [DIAL_AT[0] + DIAL_R + 8, DIAL_AT[1], DIAL_Z + 12], [REF_B[0] + REF_W, REF_B[1], 22]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 47 });

const at = (p) => k.iso(p, P);

/* ---- the board the pins stand in ---- */
function board() {
  const out = [];
  const plan = { x: F_X0 - 14, y: F_Y0 - 13, w: (COLS - 1) * PIN_X + 28,
                 d: (ROWS - 1) * PIN_Y + 26, r: 4 };
  out.push(S(k.slabOf(plan, 0, BOARD_Z, P, 4, 0.8), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 4), BOARD_Z, P, 4), { tone: "faint" }));
  // a socket per clone, so every pin reads as seated
  for (let r = ROWS - 1; r >= 0; r--) {
    for (let c = 0; c < COLS; c++) {
      const [x, y] = pinAt(r * COLS + c);
      out.push(L(k.ring(x, y, PIN_R + 1.4, BOARD_Z, P, 14), { tone: "faint" }));
    }
  }
  out.push(D(k.corners(plan, 5).map(([x, y]) => at([x, y, BOARD_Z])), { size: 0.5, tone: "lo" }));
  out.push(labelPlate(P, { x: F_X0 - 10, y: plan.y + plan.d + 3, w: 56, d: 12, text: "CLONES" }));

  // the ratio scale, on a post at the left end of the field
  const sx = F_X0 - 9, sy = F_Y0 + (ROWS - 1) * PIN_Y + 9;
  out.push(S(k.slabOf({ x: sx - 7, y: sy - 7, w: 14, d: 14, r: 2 }, BOARD_Z, 3, P, 2, 0.4),
    { tone: "lo" }));
  out.push(post(P, [sx, sy], { from: BOARD_Z + 3, to: ratioZ(RATIO_MAX) + 5, r: 2.8 }));
  for (let i = 0; i <= 8; i++) {
    const z = ratioZ(RATIO_MAX * i / 8);
    if (z <= BOARD_Z + 4) continue;
    out.push(L(k.sideArc(sx, sy, 2.8, z, P, 16), { tone: i % 2 ? "faint" : "mid" }));
  }
  out.push(D([at([sx, sy, ratioZ(RATIO_MAX) + 5])], { size: 0.5, tone: "mid" }));
  return out.join("");
}

/* One clone pin. Rebuilt live. */
export function pin(i, ratio, state) {
  const [x, y] = pinAt(i);
  const tone = state === "out" ? "lit" : state === "dim" ? "lo" : "hi";
  const z = ratioZ(ratio);
  const lift = state === "out" ? 9 : 0;
  const out = [S(k.cylinder(x, y, PIN_R, BOARD_Z + lift, z - BOARD_Z, P, 16), { tone })];
  out.push(S(k.cylinder(x, y, PIN_R + 1.2, z + lift, 2.2, P, 18), { tone }));
  out.push(L(k.ring(x, y, PIN_R + 1.2, z + lift + 2.2, P, 18), { tone: "faint" }));
  out.push(D([at([x, y, z + lift + 2.2])], { size: 0.5, tone: state === "out" ? "lit" : "lo" }));
  return out.join("");
}

/* The exclusion bar, on two screw posts. Rebuilt live. */
export function bar(limit) {
  const z = ratioZ(limit);
  const out = [];
  for (const x of [BAR_X0, BAR_X1]) {
    out.push(S(k.cylinder(x, BAR_Y, 3.4, BOARD_Z, z - BOARD_Z, P, 18), { tone: "mid" }));
    const kz0 = Math.max(BOARD_Z + 2, z - 10);
    out.push(L(k.sideArc(x, BAR_Y, 3.4, kz0, P, 14), { tone: "faint" }));
    out.push(L(k.knurl(x, BAR_Y, 3.4, kz0, z, 14, P), { tone: "lo" }));
    out.push(S(k.cylinder(x, BAR_Y, 5, z, 3, P, 20), { tone: "mid" }));
    out.push(D([at([x, BAR_Y, z + 3])], { size: 0.5, tone: "mid" }));
  }
  const beamPlan = { x: BAR_X0, y: BAR_Y - 3, w: BAR_X1 - BAR_X0, d: 6, r: 1 };
  out.push(S(k.slabOf(beamPlan, z, 3.4, P, 2, 0.4), { tone: "lit" }));
  out.push(L(k.sideSeam(beamPlan, z + 1.7, P, 3), { tone: "faint" }));
  return out.join("");
}

/* ---- the two reference plates ---- */
function references() {
  const out = [];
  for (const [i, c] of [REF_A, REF_B].entries()) {
    const plan = { x: c[0], y: c[1], w: REF_W, d: REF_D, r: 2 };
    out.push(S(k.slabOf(plan, 0, 9, P, 3, 0.6), { tone: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 3), 9, P, 3), { tone: "faint" }));
    for (let r = 0; r < 3; r++) {
      for (let cc = 0; cc < 5; cc++) {
        const x = c[0] + 6 + cc * 7.5, y = c[1] + 6 + r * 9;
        out.push(L(k.ring(x, y, 2.4, 9, P, 12), { tone: "faint" }));
      }
    }
    out.push(labelPlate(P, { x: c[0] + 2, y: c[1] + REF_D + 2, w: REF_W - 4, d: 10,
      text: i === 0 ? "REF 1" : "REF 2" }));
  }
  return out.join("");
}
/* A lamp on a reference plate: lit when that reference puts the clone over. */
export function refLamp(which, on) {
  const c = which === 0 ? REF_A : REF_B;
  const x = c[0] + REF_W / 2, y = c[1] - 7;
  return [S(k.cylinder(x, y, 5, 0, 8, P, 20), { tone: on ? "lit" : "lo" }),
          L(k.ring(x, y, 5, 8, P, 20), { tone: "faint" }),
          D([at([x, y, 8])], { size: 0.55, tone: on ? "lit" : "lo" })].join("");
}

/* ---- the round drum ---- */
function drum() {
  const out = [S(k.cylinder(DRUM[0], DRUM[1], DRUM_R, 0, DRUM_Z, P, 44), { tone: "lo" })];
  out.push(L(k.ring(DRUM[0], DRUM[1], DRUM_R - 2.4, DRUM_Z, P, 44), { tone: "lo" }));
  out.push(L(k.ring(DRUM[0], DRUM[1], DRUM_R - 3.4, DRUM_Z, P, 44), { tone: "faint" }));
  const t = k.radialTicks(DRUM[0], DRUM[1], DRUM_R - 3.4, 24, 4, DRUM_Z, [1.4, 3], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(L(k.knurl(DRUM[0], DRUM[1], DRUM_R, 0, DRUM_Z, 56, P, 0.4), { tone: "lo" }));
  out.push(labelPlate(P, { x: DRUM[0] - 24, y: DRUM[1] + DRUM_R + 4, w: 48, d: 12, text: "ROUND" }));
  return out.join("");
}
export function drumMark(frac) {
  const a = frac * Math.PI * 2;
  return [L(k.lineOnTop([DRUM[0], DRUM[1]],
    [DRUM[0] + Math.sin(a) * (DRUM_R - 5), DRUM[1] - Math.cos(a) * (DRUM_R - 5)], DRUM_Z + 0.2, P),
    { tone: "lit", free: true }),
    D([at([DRUM[0], DRUM[1], DRUM_Z + 0.2])], { size: 0.6, tone: "lit" })].join("");
}

export function sdNeedle(frac) {
  return needlePath(P, DIAL_AT, DIAL_Z + 9, DIAL_R - 3, frac * 0.75 + 0.125);
}

export function build() {
  const body = [];
  body.push(benchPlate(P, PLATE));
  body.push(rulerStrip(P, { x: PLATE.x + 12, y: PLATE.y + PLATE.d - 14, w: 150 }));
  body.push(references());
  body.push(`<g data-part="lamps"></g>`);
  body.push(post(P, DIAL_AT, { to: DIAL_Z, r: 3.4 }));
  body.push(dialFace(P, DIAL_AT, DIAL_Z, { r: DIAL_R, h: 9, count: 40, every: 5, label: "SD" }));
  body.push(`<g data-part="needle"></g>`);
  body.push(knob(P, [DIAL_AT[0] - DIAL_R - 8, DIAL_AT[1] + 8], DIAL_Z - 10, { r: 5.5 }));
  body.push(board());
  body.push(`<g data-part="pins"></g>`);
  body.push(`<g data-part="bar"></g>`);
  body.push(drum());
  body.push(`<g data-part="drum"></g>`);
  return k.figureSvg({
    width: WIDTH, height: HEIGHT,
    label: "A board on a bench holding a field of forty pins in sockets, each standing to a different " +
      "height, with a ratio scale on a post at one end. A bar on two knurled screw posts crosses the field " +
      "at one height, with faint lines carrying it back across the board. Behind the field stand two small " +
      "well plates, each with a round lamp, and at the right a knurled counting drum and a dial on a post.",
    body
  });
}

export function liveSource() {
  return [
    `const COLS=${COLS}, ROWS=${ROWS}, PIN_X=${PIN_X}, PIN_Y=${PIN_Y}, F_X0=${F_X0}, F_Y0=${F_Y0},`,
    `  PIN_R=${PIN_R}, BOARD_Z=${BOARD_Z}, RATIO_MAX=${RATIO_MAX}, PIN_SPAN=${PIN_SPAN},`,
    `  BAR_X0=${BAR_X0}, BAR_X1=${BAR_X1}, BAR_Y=${BAR_Y}, DRUM=${JSON.stringify(DRUM)},`,
    `  DRUM_R=${DRUM_R}, DRUM_Z=${DRUM_Z}, REF_A=${JSON.stringify(REF_A)}, REF_B=${JSON.stringify(REF_B)},`,
    `  REF_W=${REF_W}, REF_D=${REF_D}, DIAL_AT=${JSON.stringify(DIAL_AT)}, DIAL_R=${DIAL_R}, DIAL_Z=${DIAL_Z};`,
    `const P = ${JSON.stringify(P)};`,
    `const pinAt = ${pinAt.toString()};`,
    `const ratioZ = ${ratioZ.toString()};`,
    `const pin = ${pin.toString().replace(/\bk\./g, "")};`,
    `const bar = ${bar.toString().replace(/\bk\./g, "")};`,
    `const refLamp = ${refLamp.toString().replace(/\bk\./g, "")};`,
    `const drumMark = ${drumMark.toString().replace(/\bk\./g, "")};`,
  ].join("\n");
}
