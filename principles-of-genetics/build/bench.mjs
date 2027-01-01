// Shared parts for the eight benches, built on the Anatomy kit.
// Each helper returns SVG string markup, already painted back to front.
// Recipes follow references/craft.md section 3 (base plate on feet, ruler strip
// and label plate, rails and carriage, post and collar, knurled knob, dial gauge).

import * as k from "./kit/iso-kit.mjs";

export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);
export const at = (point, P) => k.iso(point, P);

export const byDepth = (points, P) =>
  [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* ------------------------------------------------------- base plate on feet */

export function basePlate(plan, P, { thickness = 11, foot = 5, groove = 5, screws = 10 } = {}) {
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -thickness - foot, thickness, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(plan, 20), P)) {
    out.push(S(k.cylinder(x, y, 6.4, -thickness - foot, 1.5, P, 26), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5, -thickness - foot + 1.5, foot - 1.5, P, 26), { tone: "mid" }));
  }
  out.push(S(k.slabOf(plan, -thickness, thickness, P, 8, 1.5), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, groove), 0, P), { tone: "faint" }));
  const pts = k.corners(plan, screws);
  out.push(L(pts.map(([x, y]) => k.ring(x, y, 2.1, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(pts.map((p) => at([p[0], p[1], 0], P)), { size: 0.5 }));
  return out.join("");
}

/* -------------------------------------------------- ruler strip with ticks */

export function rulerStrip(strip, P, { step = 4, every = 5, lengths = [2, 3.6] } = {}) {
  const out = [S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" })];
  const t = k.topTicks(strip.x + 3, strip.x + strip.w - 3, step, every,
    strip.y + 0.8, 0.6, lengths, P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + strip.d - 1.6, 0.6], P),
    at([strip.x + strip.w - 2, strip.y + strip.d - 1.6, 0.6], P)], { size: 0.45 }));
  return out.join("");
}

/* ------------------------------------------------------------ label plate */

// Three rule lines standing for printed text, so they carry `free`.
export function labelPlate(plan, P, { lines = 3 } = {}) {
  const out = [S(k.slabOf(plan, 0, 0.8, P, 4), { tone: "lo" })];
  out.push(L(k.planOutline(k.insetPlan(plan, 1.6), 0.8, P, 4), { tone: "faint" }));
  const widths = [0.78, 0.56, 0.66, 0.44];
  for (let i = 0; i < lines; i++) {
    const y = plan.y + 3.4 + i * ((plan.d - 6.8) / Math.max(1, lines - 1));
    out.push(L(k.lineOnTop([plan.x + 3.2, y], [plan.x + 3.2 + plan.w * widths[i % 4] * 0.82, y], 0.8, P),
      { tone: "lo", free: true }));
  }
  out.push(D([at([plan.x + 2, plan.y + plan.d / 2, 0.8], P),
    at([plan.x + plan.w - 2, plan.y + plan.d / 2, 0.8], P)], { size: 0.45 }));
  return out.join("");
}

/* ------------------------------------------------------- post with collar */

export function post(x, y, P, { z = 0, top = 100, r = 3, collar = true, seams = [] } = {}) {
  const out = [];
  if (collar) out.push(S(k.cylinder(x, y, r + 1.8, z, 3.4, P, 26), { tone: "mid" }));
  const base = collar ? z + 3.4 : z;
  out.push(S(k.cylinder(x, y, r, base, top - base, P, 24), { tone: "mid", crease: "none" }));
  for (const sz of seams) out.push(L(k.sideArc(x, y, r, sz, P, 14), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, r + 0.7, top, 1.6, P, 24), { tone: "mid" }));
  return out.join("");
}

/* ---------------------------------------------------------- knurled knob */

export function knob(x, y, P, { z = 0, r = 6, h = 4.4, angle = 0, tone = "mid" } = {}) {
  const out = [S(k.cylinder(x, y, r, z, h, P, 30), { tone })];
  out.push(L(k.knurl(x, y, r, z, z + h, 34, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, r - 1.6, z + h, P, 28), { tone: "faint" }));
  const a = angle;
  out.push(L(k.lineOnTop([x - Math.sin(a) * 1.6, y + Math.cos(a) * 1.6],
    [x + Math.sin(a) * (r - 1.2), y - Math.cos(a) * (r - 1.2)], z + h + 0.1, P), { tone: "hi" }));
  out.push(D([at([x, y, z + h], P)], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* -------------------------------------------------- thumb screw on a block */

export function thumbScrew(x, y, P, { z = 0, faceY, r = 2.4, h = 5.4 } = {}) {
  const out = [];
  out.push(S(k.slabOf({ x: x - 1.3, y: faceY, w: 2.6, d: Math.abs(y - faceY), r: 0.7 }, z + 0.8, 3, P, 2),
    { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, r, z, h, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(x, y, r, z, z + h, 18, P), { tone: "lo" }));
  out.push(D([at([x, y, z + h], P)], { size: 0.45 }));
  return out.join("");
}

/* -------------------------------------------------------------- dial gauge */

// A dial face-up on a lug. `span` and `from` are radians, as for radialTicks.
export function dialGauge(x, y, P, {
  z = 70, r = 19, h = 9, ticks = 50, every = 5, crown = true, lugTo = null, engraved = null,
} = {}) {
  const top = z + h;
  const out = [];
  if (lugTo !== null) {
    out.push(S(k.slabOf({ x: x - r - 7, y: y - 4, w: 8, d: 8, r: 1.5 }, z + 2, lugTo - z - 2, P, 3, 0.4),
      { tone: "mid" }));
  }
  out.push(S(k.cylinder(x, y, r, z, h, P, 60, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, r, top - 3.2, top, 76, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, r, top - 3.2, P, 36), { tone: "faint" }));
  out.push(L(k.ring(x, y, r - 2.1, top, P, 60), { tone: "lo" }));
  const t = k.radialTicks(x, y, r - 2.9, ticks, every, top, [1.3, 2.7], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  if (crown) {
    out.push(S(k.slabOf({ x: x + r - 1, y: y - 2.3, w: 4.8, d: 4.6, r: 1.1 }, z + 2, 4.8, P, 3), { tone: "mid" }));
    out.push(S(k.slabOf({ x: x + r + 3.4, y: y - 3, w: 2.5, d: 6, r: 1.1 }, z + 1.2, 6.2, P, 3), { tone: "mid" }));
  }
  if (engraved) out.push(k.faceTextSvg(k.topMatrix([x, y + r * 0.46], top, P, "x"), engraved,
    { size: 2.4, tone: "lo", anchor: "middle" }));
  out.push(L(k.ring(x, y, 1.6, top, P, 14), { tone: "mid" }));
  return out.join("");
}

// The needle of a dial gauge, rebuilt per frame. `turn` is 0..1 clockwise from
// the top of the face.
export const needlePath = (x, y, r, top, turn, P) => {
  const a = turn * Math.PI * 2;
  return k.lineOnTop(
    [x - Math.sin(a) * 3.2, y + Math.cos(a) * 3.2],
    [x + Math.sin(a) * (r - 3.6), y - Math.cos(a) * (r - 3.6)], top + 0.2, P);
};

/* ---------------------------------------------- a graduated column of liquid */

// A tall open column on a foot: the glass, a graduation strip of ticks down its
// near face, and a contents slab whose height the live code rebuilds.
// A column that shows what is in it. Nothing crosses the near faces: the walls
// are four corner pillars and a top rim, so the live fill inside stays visible.
// Drawn in passes, because the fill belongs behind the near pillars and in
// front of the far ones.
export function columnBase(plan, P, { z = 0 } = {}) {
  return S(k.slabOf(k.insetPlan(plan, -1.8), z, 2.6, P, 3, 0.4), { tone: "mid" })
    + L(k.planOutline(k.insetPlan(plan, 1.6), z + 2.6, P, 3), { tone: "faint" });
}

export function columnPillars(plan, P, { z = 0, top = 90, t = 2.8, side = "back" } = {}) {
  const middle = k.depthOf([plan.x + plan.w / 2, plan.y + plan.d / 2, 0], P);
  const out = [];
  for (const [cx, cy] of k.corners(plan, 0)) {
    const behind = k.depthOf([cx, cy, 0], P) < middle;
    if ((side === "back") !== behind) continue;
    const pillar = { x: cx - t / 2, y: cy - t / 2, w: t, d: t, r: 0.5 };
    out.push(S(k.slabOf(pillar, z, top - z, P, 2, 0.3), { tone: "mid", crease: "lo" }));
    out.push(L(k.sideSeam(pillar, z + (top - z) * 0.45, P, 2), { tone: "faint" }));
  }
  return out.join("");
}

// Hoops around the column. The eye reads a level against them.
export function columnHoops(plan, P, { z = 0, top = 90, count = 4 } = {}) {
  const out = [];
  for (let i = 1; i <= count; i++) {
    out.push(L(k.planOutline(k.insetPlan(plan, -0.9), z + ((top - z) * i) / (count + 1), P, 3),
      { tone: "faint" }));
  }
  return out.join("");
}

export function columnRim(plan, P, { top = 90 } = {}) {
  const rim = k.insetPlan(plan, -1.6);
  return S(k.slabOf(rim, top - 3.4, 3.4, P, 3, 0.4), { tone: "mid" })
    + L(k.planOutline(k.insetPlan(rim, 2), top, P, 3), { tone: "faint" })
    + D(k.corners(rim, 3.2).map((c) => at([c[0], c[1], top], P)), { size: 0.45 });
}

// A graduation plate standing beside a column. Every tick crosses the plate's
// full width, so no line end sits on a bare face.
export function scalePlate(x, y, P, {
  z = 0, top = 90, w = 4.6, d = 1.4, step = 6, every = 5,
} = {}) {
  const plan = { x, y, w, d, r: 0.4 };
  const out = [S(k.slabOf(plan, z, top - z, P, 2, 0.3), { tone: "lo", crease: "lo" })];
  const faceY = y;
  for (let h = z + step, i = 1; h <= top - 1; h += step, i++) {
    const big = i % every === 0;
    const to = big ? x + w : x + w * 0.58;
    out.push(L(k.segment([x, faceY, h], [to, faceY, h], P), { tone: big ? "mid" : "lo" }));
  }
  // The rule every minor tick ends on, run edge to edge of the plate.
  out.push(L(k.segment([x + w * 0.58, faceY, z], [x + w * 0.58, faceY, top], P), { tone: "faint" }));
  return out.join("");
}

/* --------------------------------------------------------- a rack of wells */

// A block with round wells sunk into it. Returns the block markup; the pins
// that stand in the wells are drawn by the live code.
export function wellBlock(plan, P, { z = 0, h = 7, wells = [], r = 5 } = {}) {
  const out = [S(k.slabOf(plan, z, h, P, 5, 0.6), { tone: "mid" })];
  out.push(L(k.planOutline(k.insetPlan(plan, 3), z + h, P, 5), { tone: "faint" }));
  for (const [wx, wy] of byDepth(wells, P)) {
    out.push(L(k.ring(wx, wy, r, z + h, P, 24), { tone: "lo" }));
    out.push(L(k.ring(wx, wy, r - 1.4, z + h, P, 24), { tone: "faint" }));
  }
  return out.join("");
}

/* -------------------------------------------------------------- end stops */

export function endStops(xs, P, { y, d, z = 0, h = 7, w = 5 } = {}) {
  return xs.map((x) => S(k.slabOf({ x, y, w, d, r: 1.2 }, z, h, P, 3, 0.5), { tone: "mid" })
    + D([at([x + w / 2, y + 4, z + h], P), at([x + w / 2, y + d - 4, z + h], P)], { size: 0.45 })).join("");
}

/* ------------------------------------------------------------------ rails */

export function rails(from, to, ys, P, { z = 0, h = 3, d = 5 } = {}) {
  return ys.map((y) => S(k.slabOf({ x: from, y, w: to - from, d, r: 1 }, z, h, P, 3, 0.4), { tone: "mid" })
    + D([at([from + 6, y + d / 2, z + h], P), at([to - 6, y + d / 2, z + h], P)], { size: 0.4 })).join("");
}

export { k };
