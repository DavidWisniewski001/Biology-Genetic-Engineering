/* Shared bench parts for the CRISPR lesson figures.
   Every figure is an instrument on a bench, so the base, feet, rails,
   label plate and knobs are built once here. */
import * as k from "./vendor/anatomy/iso-kit.mjs";

export { k };

export const at = (P) => (point) => k.iso(point, P);
export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);

export const byDepth = (P) => (points) =>
  [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* A bench plate on four turned feet, with a corner screw at each corner,
   a bevelled top and an inlaid groove. Every figure stands on one. */
export function benchPlate(P, plan, { plateH = 12, footH = 5, groove = 5 } = {}) {
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -plateH - footH, plateH, P)}"/>`];
  for (const [x, y] of byDepth(P)(k.corners(plan, 20))) {
    out.push(S(k.cylinder(x, y, 6.4, -plateH - footH, 1.6, P, 24), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.0, -plateH - footH + 1.6, footH - 1.6, P, 24), { tone: "mid" }));
  }
  out.push(S(k.slabOf(plan, -plateH, plateH, P, 8, 1.5), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(plan, groove), 0, P), { tone: "faint" }));
  const screws = k.corners(plan, 9);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.1, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.5 }));
  return out.join("");
}

/* A ruler strip along the front edge of a plate: a thin inlay with ticks
   hanging from its own edge, and a terminal dot at each end. */
export function rulerStrip(P, { x, y, w, step = 4, every = 5, z = 0 }) {
  const strip = { x, y, w, d: 7, r: 1 };
  const out = [S(k.slabOf(strip, z, 0.6, P, 3), { tone: "lo", crease: "none" })];
  const t = k.topTicks(x + 4, x + w - 4, step, every, y + 0.8, z + 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([k.iso([x + 2, y + 3.5, z + 0.6], P), k.iso([x + w - 2, y + 3.5, z + 0.6], P)], { size: 0.45 }));
  return out.join("");
}

/* An engraved label plate: a thin raised plate with three rule lines,
   the figure's one permitted engraved word. */
export function labelPlate(P, { x, y, w = 30, d = 10, z = 0, text }) {
  const plan = { x, y, w, d, r: 1.5 };
  const out = [S(k.slabOf(plan, z, 0.8, P, 3, 0.4), { tone: "lo", crease: "none" })];
  out.push(L(k.planOutline(k.insetPlan(plan, 1.6), z + 0.8, P, 3), { tone: "faint" }));
  out.push(D(k.corners(plan, 2.4).map(([cx, cy]) => k.iso([cx, cy, z + 0.8], P)), { size: 0.35, tone: "lo" }));
  if (text) {
    out.push(k.faceTextSvg(k.topMatrix([x + w / 2, y + d / 2 + 1.1], z + 0.8, P, "x"),
      text, { size: 2.6, tone: "lo", anchor: "middle" }));
  }
  return out.join("");
}

/* A post with a knurled collar clamp and a top cap. */
export function post(P, [x, y], { from = 0, to = 90, r = 3.2, clampAt = null } = {}) {
  const out = [S(k.cylinder(x, y, r + 1.8, from, 4, P, 24), { tone: "mid" })];
  out.push(S(k.cylinder(x, y, r, from + 4, to - from - 4, P, 24), { tone: "mid", crease: "none" }));
  out.push(L([from + (to - from) * 0.35, from + (to - from) * 0.7]
    .map((z) => k.sideArc(x, y, r, z, P, 14)).join(""), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, r + 0.7, to, 2, P, 24), { tone: "mid" }));
  if (clampAt !== null) {
    const plan = { x: x - 6.5, y: y - 6.5, w: 13, d: 13, r: 2.4 };
    out.push(S(k.slabOf(plan, clampAt - 4, 9, P, 4, 0.6), { tone: "mid" }));
    out.push(L(k.sideSeam(plan, clampAt, P, 4), { tone: "faint" }));
    out.push(S(k.cylinder(x + 8, y + 7, 2.4, clampAt - 2, 5.5, P, 18), { tone: "mid" }));
    out.push(L(k.knurl(x + 8, y + 7, 2.4, clampAt - 2, clampAt + 3.5, 16, P), { tone: "lo" }));
  }
  return out.join("");
}

/* A knurled control knob with an index line and a hub dot. */
export function knob(P, [x, y], z, { r = 6, h = 4.5, tone = "mid" } = {}) {
  return [
    S(k.cylinder(x, y, r, z, h, P, 32), { tone }),
    L(k.knurl(x, y, r, z, z + h, 34, P), { tone: "lo" }),
    L(k.lineOnTop([x, y], [x + r - 0.6, y], z + h, P), { tone: "hi" }),
    L(k.ring(x, y, 1.5, z + h, P, 14), { tone: "lo" }),
    D([k.iso([x, y, z + h], P)], { size: 0.5, tone: "hi" })
  ].join("");
}

/* A dial gauge face on a bezel: ticks, a zero mark, a hub and a bore.
   The needle is drawn separately so live code can rebuild it. */
export function dialFace(P, [x, y], z, { r = 18, h = 9, count = 50, every = 5, label } = {}) {
  const top = z + h;
  const out = [S(k.cylinder(x, y, r, z, h, P, 64, 0.8), { tone: "hi", crease: "lo" })];
  out.push(L(k.knurl(x, y, r, top - 3.2, top, 80, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, r, top - 3.2, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, r - 2.1, top, P, 64), { tone: "lo" }));
  // the inner scale circle every tick hangs from, so no tick end floats
  out.push(L(k.ring(x, y, r - 3, top, P, 64), { tone: "faint" }));
  const t = k.radialTicks(x, y, r - 3, count, every, top, [1.3, 2.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(L(k.radialTicks(x, y, r - 3, 1, 1, top, [1.3, 3.6], P).major, { tone: "hi" }));
  out.push(L(k.ring(x, y, 1.6, top, P, 16), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + r - 1, y: y - 2.2, w: 4.6, d: 4.4, r: 1.1 }, z + 2, 4.6, P, 3), { tone: "mid" }));
  if (label) out.push(k.faceTextSvg(k.topMatrix([x, y + r * 0.45], top, P, "x"), label,
    { size: 2.4, tone: "lo", anchor: "middle" }));
  return out.join("");
}

export const needlePath = (P, [x, y], top, r, turn) => {
  const a = turn * Math.PI * 2;
  return k.lineOnTop([x - Math.sin(a) * 3.2, y + Math.cos(a) * 3.2],
                     [x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4)], top + 0.2, P);
};

/* A column gauge: a slotted stack whose window shows a sliding float.
   Used wherever a figure must show a quantity as a height. */
export function columnBody(P, { x, y, w = 11, d = 9, from = 0, to = 70 }) {
  const plan = { x, y, w, d, r: 1.4 };
  const out = [S(k.slabOf(plan, from, to - from, P, 3, 0.5), { tone: "mid" })];
  for (let z = from + 8; z < to - 2; z += 10) out.push(L(k.sideSeam(plan, z, P, 3), { tone: "faint" }));
  out.push(D([k.iso([x + w / 2, y + d - 1.6, to], P)], { size: 0.45, tone: "lo" }));
  return out.join("");
}

/* A row of bins with dividers, for a sorter or a spectrum comb. */
export function binRow(P, { x, y, count, pitch, w, d, h = 3 }) {
  const out = [];
  for (let i = 0; i <= count; i++) {
    out.push(S(k.slabOf({ x: x + i * pitch - 0.7, y, w: 1.4, d, r: 0.4 }, 0, h, P, 2), { tone: "lo" }));
  }
  out.push(S(k.slabOf({ x: x - 0.7, y: y + d - 1.2, w: count * pitch + 1.4, d: 1.2, r: 0.4 }, 0, h, P, 2),
    { tone: "lo", crease: "none" }));
  return out.join("");
}

/* Four letters of a base, drawn as a small stepped block with a coloured
   top inlay. DNA figures use these as the rail's cells. */
export const BASE_TONE = { A: "hi", C: "mid", G: "mid", T: "lo" };
