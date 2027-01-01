// Shared part vocabulary for the Plant Gene Silencing benches.
// Built on the anatomy kit (kit/iso-kit.mjs, MIT, see kit/LICENSE-anatomy).
//
// Everything here is geometry only. No numbers from the book live in this
// file; they come from model.mjs and are passed in.

import * as k from "./kit/iso-kit.mjs";

export const S = (paths, style) => k.solidSvg(paths, style);
export const L = (d, style) => k.lineSvg(d, style);
export const D = (points, style) => k.dotsSvg(points, style);
export const T = (transform, text, style) => k.faceTextSvg(transform, text, style);

export const at = (P) => (point) => k.iso(point, P);

export const byDepth = (points, P) =>
  [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* --- the bench every figure stands on ---------------------------------- */
// Returns a heavy base plate on four turned feet, with a bevel, an inset
// groove, four corner screws in their rings and a soft halo underneath.

export function bench(plan, P, { height = 11, footHeight = 5, tone = "mid" } = {}) {
  const put = at(P);
  const out = [`<path class="iso-halo" d="${k.haloOf(plan, -height - footHeight, height, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(plan, 20), P)) {
    out.push(S(k.cylinder(x, y, 6.6, -height - footHeight, 1.5, P, 26), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.2, -height - footHeight + 1.5, footHeight - 1.5, P, 26), { tone: "lo" }));
    out.push(L(k.sideArc(x, y, 5.2, -height - 1.6, P, 14), { tone: "faint" }));
  }
  out.push(S(k.slabOf(plan, -height, height, P, 8, 1.5), { tone }));
  out.push(L(k.planOutline(k.insetPlan(plan, 4.5), 0, P), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 6.5), 0, P), { tone: "faint" }));
  const screws = k.corners(plan, 9.5);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.1, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => put([x, y, 0])), { size: 0.5 }));
  return out.join("");
}

/* --- a ruler strip with minor and major ticks, ends capped by dots ------ */

export function ruler(plan, P, { step = 4, every = 5, z = 0, tone = "lo" } = {}) {
  const put = at(P);
  const out = [S(k.slabOf(plan, z, 0.6, P, 2), { tone, crease: "none" })];
  const ticks = k.topTicks(plan.x + 3, plan.x + plan.w - 3, step, every, plan.y + 0.7, z + 0.6, [2, 3.8], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(
    D([put([plan.x + 1.8, plan.y + plan.d / 2, z + 0.6]), put([plan.x + plan.w - 1.8, plan.y + plan.d / 2, z + 0.6])], {
      size: 0.45,
    }),
  );
  return out.join("");
}

/* --- a label plate: a thin raised plate with three engraved rule lines -- */

export function labelPlate(plan, P, { z = 0, lines = 3, tone = "lo" } = {}) {
  const out = [S(k.slabOf(plan, z, 0.8, P, 2, 0.3), { tone, crease: "none" })];
  const top = z + 0.8;
  for (let i = 0; i < lines; i += 1) {
    const y = plan.y + 2 + ((plan.d - 4) * i) / Math.max(1, lines - 1);
    const shrink = i === lines - 1 ? plan.w * 0.38 : 0;
    out.push(
      L(k.lineOnTop([plan.x + 2, y], [plan.x + plan.w - 2 - shrink, y], top, P), { tone: i === 0 ? "mid" : "faint", free: "end" }),
    );
  }
  out.push(L(k.planOutline(k.insetPlan(plan, 1), top, P, 2), { tone: "faint" }));
  return out.join("");
}

/* --- a post with a split clamp and a thumb screw ----------------------- */

export function post([x, y], P, { from = 0, to = 100, clampAt = null, radius = 3.2, boss = 5 } = {}) {
  const put = at(P);
  const out = [S(k.cylinder(x, y, boss, from, 3.5, P, 26), { tone: "mid" })];
  const clampZ = clampAt === null ? to - 14 : clampAt;
  out.push(S(k.cylinder(x, y, radius, from + 3.5, clampZ - from - 3.5, P, 24), { tone: "mid", crease: "none" }));
  out.push(L([from + 18, from + 36, from + 54].filter((z) => z < clampZ - 4).map((z) => k.sideArc(x, y, radius, z, P, 14)).join(""), { tone: "faint" }));
  const clamp = { x: x - 6.5, y: y - 6.5, w: 13, d: 13, r: 2.4 };
  out.push(S(k.slabOf(clamp, clampZ, 10, P, 4, 0.6), { tone: "mid" }));
  out.push(L(k.lineOnTop([clamp.x, y], [clamp.x + clamp.w, y], clampZ + 10, P), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, radius, clampZ + 10, to - clampZ - 10, P, 24), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(x, y, radius + 0.7, to, 1.8, P, 24), { tone: "mid" }));
  const thumb = [clamp.x + 6.5, clamp.y + clamp.d + 3.2];
  out.push(S(k.slabOf({ x: thumb[0] - 1.3, y: clamp.y + clamp.d - 0.4, w: 2.6, d: 3.4, r: 0.8 }, clampZ + 2.5, 3.4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(thumb[0], thumb[1], 2.5, clampZ + 1.4, 5.4, P, 18), { tone: "mid" }));
  out.push(L(k.knurl(thumb[0], thumb[1], 2.5, clampZ + 1.4, clampZ + 6.8, 16, P), { tone: "lo" }));
  out.push(D([put([thumb[0], thumb[1], clampZ + 6.8])], { size: 0.45 }));
  return out.join("");
}

/* --- a knurled knob with an index line and a boss --------------------- */

export function knob([x, y], P, { z = 0, radius = 6, height = 4.4, angle = 0, tone = "mid" } = {}) {
  const put = at(P);
  const top = z + height;
  const out = [S(k.cylinder(x, y, radius + 1.4, z, 1.2, P, 28), { tone: "lo" })];
  out.push(S(k.cylinder(x, y, radius, z + 1.2, height - 1.2, P, 32, 0.5), { tone }));
  out.push(L(k.knurl(x, y, radius, z + 1.6, top - 0.4, 34, P), { tone: "lo" }));
  out.push(L(k.ring(x, y, radius - 1.8, top, P, 32), { tone: "faint" }));
  out.push(
    L(k.lineOnTop([x + Math.cos(angle) * 1.4, y + Math.sin(angle) * 1.4], [x + Math.cos(angle) * (radius - 0.6), y + Math.sin(angle) * (radius - 0.6)], top, P), {
      tone: "hi",
    }),
  );
  out.push(D([put([x, y, top])], { size: 0.5, tone: "hi" }));
  return out.join("");
}

/* --- a dial gauge face: bezel, knurl, ticks, hub, window ------------- */

export function dialFace([x, y], P, { z = 70, radius = 20, height = 9, count = 50, every = 5, legend = "" } = {}) {
  const top = z + height;
  const out = [S(k.cylinder(x, y, radius, z, height, P, 64, 0.8), { tone: "hi", crease: "lo" })];
  out.push(L(k.knurl(x, y, radius, top - 3.2, top, 80, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, radius, top - 3.2, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, radius - 2.2, top, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, radius - 3.1, count, every, top, [1.3, 2.9], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.ring(x, y, 1.7, top, P, 16), { tone: "mid" }));
  if (legend) out.push(T(k.topMatrix([x, y + radius * 0.46], top, P, "x"), legend, { size: 2.3, tone: "lo", anchor: "middle" }));
  // the two lugs that bolt the gauge to its arm
  out.push(S(k.slabOf({ x: x + radius - 1, y: y - 2.4, w: 5, d: 4.8, r: 1.2 }, z + 2, 5, P, 3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + radius + 3.6, y: y - 3.2, w: 2.6, d: 6.4, r: 1.2 }, z + 1.2, 6.6, P, 3), { tone: "mid" }));
  return out.join("");
}

export const needlePath = ([x, y], radius, z, turn, P) => {
  const angle = turn * Math.PI * 2;
  return k.lineOnTop(
    [x - Math.sin(angle) * 3.3, y + Math.cos(angle) * 3.3],
    [x + Math.sin(angle) * (radius - 4.2), y - Math.cos(angle) * (radius - 4.2)],
    z + 0.2,
    P,
  );
};

/* --- a graduated cylinder: glass body, foot, ticks, meniscus band ------ */

export function cylinderVessel([x, y], P, { z = 0, radius = 11, height = 60, ticks = 10 } = {}) {
  const out = [S(k.cylinder(x, y, radius + 3.4, z, 2.2, P, 32), { tone: "lo" })];
  out.push(S(k.cylinder(x, y, radius + 1.6, z + 2.2, 2.4, P, 32, 0.5), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, radius, z + 4.6, height, P, 44), { tone: "mid", crease: "none" }));
  const lines = [];
  const majors = [];
  for (let i = 1; i <= ticks; i += 1) {
    const level = z + 4.6 + (height * i) / ticks;
    (i % 5 === 0 ? majors : lines).push(k.sideArc(x, y, radius, level, P, 22));
  }
  out.push(L(lines.join(""), { tone: "faint" }), L(majors.join(""), { tone: "lo" }));
  out.push(L(k.ring(x, y, radius, z + 4.6 + height, P, 44), { tone: "lo" }));
  out.push(S(k.cylinder(x, y, radius + 1.1, z + 4.6 + height, 1.6, P, 44, 0.4), { tone: "mid" }));
  return out.join("");
}

/* --- a rack of tubes in a slotted block ------------------------------- */

export function tubeRack(plan, P, { z = 0, columns = 6, rows = 2, radius = 3.2, depth = 9 } = {}) {
  const put = at(P);
  const out = [S(k.slabOf(plan, z, depth, P, 3, 0.6), { tone: "mid" })];
  const top = z + depth;
  const holes = [];
  for (let c = 0; c < columns; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      const hx = plan.x + (plan.w * (c + 0.5)) / columns;
      const hy = plan.y + (plan.d * (r + 0.5)) / rows;
      holes.push([hx, hy]);
    }
  }
  out.push(L(holes.map(([hx, hy]) => k.ring(hx, hy, radius, top, P, 18)).join(""), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 2), top, P, 3), { tone: "faint" }));
  out.push(D([plan.x + 3, plan.x + plan.w - 3].map((sx) => put([sx, plan.y + 2.4, top])), { size: 0.4, tone: "lo" }));
  return { svg: out.join(""), holes, top };
}

/* --- a short glass tube standing in a rack hole ----------------------- */

export function tube([x, y], P, { z = 0, radius = 2.8, height = 16, fill = 0, tone = "hi", lit = false } = {}) {
  const out = [S(k.cylinder(x, y, radius, z, height, P, 24), { tone, crease: "none", lit })];
  if (fill > 0) out.push(L(k.sideArc(x, y, radius, z + height * Math.min(1, fill), P, 18), { tone: "hi" }));
  out.push(S(k.cylinder(x, y, radius + 0.7, z + height, 1.4, P, 24, 0.3), { tone: "mid" }));
  return out.join("");
}

/* --- a pair of rails with end stops and bushing dots ------------------ */

export function rails([from, to], ys, P, { z = 0, width = 5, height = 3 } = {}) {
  const put = at(P);
  const out = [];
  for (const y of ys) {
    out.push(S(k.slabOf({ x: from, y, w: to - from, d: width, r: 1 }, z, height, P, 3, 0.4), { tone: "mid" }));
    out.push(D([from + 6, (from + to) / 2, to - 6].map((x) => put([x, y + width / 2, z + height])), { size: 0.4, tone: "lo" }));
  }
  const low = Math.min(...ys) - 3;
  const span = Math.max(...ys) + width + 3 - low;
  for (const x of [from - 5, to]) {
    out.push(S(k.slabOf({ x, y: low, w: 5, d: span, r: 1.2 }, z, height + 4, P, 3, 0.5), { tone: "mid" }));
    out.push(D([put([x + 2.5, low + 4, z + height + 4]), put([x + 2.5, low + span - 4, z + height + 4])], { size: 0.45 }));
  }
  return out.join("");
}

/* --- a bar gauge: a stack of graduated blocks on a baseplate ---------- */
// Used wherever the figure must show a quantity as a physical length.

export function barTrack(plan, P, { z = 0, marks = [], tone = "lo" } = {}) {
  const put = at(P);
  const out = [S(k.slabOf(plan, z, 1.6, P, 2, 0.4), { tone, crease: "none" })];
  const top = z + 1.6;
  out.push(L(k.lineOnTop([plan.x + 2, plan.y + plan.d / 2], [plan.x + plan.w - 2, plan.y + plan.d / 2], top, P), { tone: "faint" }));
  for (const mark of marks) {
    const mx = plan.x + plan.w * mark.at;
    out.push(S(k.slabOf({ x: mx - 0.9, y: plan.y - 1.6, w: 1.8, d: plan.d + 3.2, r: 0.5 }, top, 2.4, P, 2), { tone: mark.tone || "mid", crease: "none" }));
    out.push(D([put([mx, plan.y + plan.d / 2, top + 2.4])], { size: 0.45, tone: mark.tone === "hi" ? "hi" : "mid" }));
  }
  return out.join("");
}

/* --- a coil spring around a rod, split into a back and a front half --- */

export function springHalves(from, to, center, radius, turns, P) {
  const back = k.coil(from, to, center, radius, turns, "z", P, 18);
  return back;
}

/* --- a hopper: a tapered bin that holds counted things ---------------- */

export function hopper(plan, P, { z = 0, height = 26, inset = 5 } = {}) {
  const out = [];
  const wall = 1.6;
  const base = { ...plan };
  const mouth = k.insetPlan(plan, -inset);
  // four walls, each a thin slab standing on the base, drawn back to front
  const walls = [
    { x: base.x, y: base.y, w: base.w, d: wall, r: 0.4 },
    { x: base.x, y: base.y + base.d - wall, w: base.w, d: wall, r: 0.4 },
    { x: base.x, y: base.y, w: wall, d: base.d, r: 0.4 },
    { x: base.x + base.w - wall, y: base.y, w: wall, d: base.d, r: 0.4 },
  ];
  out.push(S(k.slabOf(base, z, 1.4, P, 3, 0.3), { tone: "lo" }));
  for (const w of walls.sort((a, b) => k.depthOf([a.x + a.w / 2, a.y + a.d / 2, 0], P) - k.depthOf([b.x + b.w / 2, b.y + b.d / 2, 0], P))) {
    out.push(S(k.slabOf(w, z + 1.4, height, P, 2, 0.3), { tone: "mid" }));
  }
  out.push(L(k.planOutline(mouth, z + 1.4 + height, P, 4), { tone: "faint" }));
  return out.join("");
}

/* --- a window cut into a face, with its recess walls drawn ------------ */

export function window_(plan, P, { z = 0, depth = 2.4 } = {}) {
  const out = [S(k.slabOf(plan, z - depth, depth, P, 2), { tone: "lo", crease: "none" })];
  out.push(L(k.planOutline(plan, z, P, 2), { tone: "lo" }));
  out.push(L(k.planOutline(k.insetPlan(plan, 0.9), z, P, 2), { tone: "faint" }));
  return out.join("");
}

/* --- a row of pots, used wherever plants are dosed ------------------- */

export function pot([x, y], P, { z = 0, radius = 7, height = 9, shoot = 12 } = {}) {
  const out = [S(k.cylinder(x, y, radius, z, height, P, 26, 0.6), { tone: "mid" })];
  out.push(L(k.ring(x, y, radius - 1.4, z + height, P, 26), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, radius, z + height - 2.4, P, 16), { tone: "faint" }));
  out.push(S(k.cylinder(x, y, 0.9, z + height, shoot, P, 10), { tone: "hi", crease: "none" }));
  for (const [side, lift] of [[-1, 0.62], [1, 0.84]]) {
    const tip = [x + side * 5.2, y + side * 1.4];
    out.push(L(k.lineOnTop([x, y], tip, z + height + shoot * lift, P), { tone: "hi" }));
    out.push(D([at(P)([tip[0], tip[1], z + height + shoot * lift])], { size: 0.5, tone: "hi" }));
  }
  return out.join("");
}

export { k };
