/* The four machines of the lesson, drawn with the Anatomy isometric kit.
   Each figure is a bench you could build; live.js moves the parts the model
   drives. Geometry only: no model numbers here. */
import * as k from "./vendor/anatomy/iso-kit.mjs";

const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);

const byDepth = (P, pts) =>
  [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* Base plate on feet, groove, corner screws, a ruler strip and a label plate.
   Every figure stands on one, so the set reads at one scale. */
function bench(P, PLAN, { plateH = 11, footH = 5, label } = {}) {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLAN, -plateH - footH, plateH, P)}"/>`];
  for (const [x, y] of byDepth(P, k.corners(PLAN, 20))) {
    out.push(S(k.cylinder(x, y, 6.6, -plateH - footH, 1.6, P, 26), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.1, -plateH - footH + 1.6, footH - 1.6, P, 26), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLAN, -plateH, plateH, P, 9, 1.5), {
    tone: "mid", inner: L(k.sideSeam(PLAN, -4, P, 9), { tone: "faint" }),
  }));
  out.push(L(k.planOutline(k.insetPlan(PLAN, 5), 0, P, 9), { tone: "faint" }));
  const screws = k.corners(PLAN, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.1, 0, P, 14)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.5 }));
  const strip = { x: PLAN.x + 14, y: PLAN.y + 4, w: PLAN.w - 28, d: 6.4, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 5, 5, strip.y + 0.7, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([
    k.iso([strip.x + 2, strip.y + 3.2, 0.6], P),
    k.iso([strip.x + strip.w - 2, strip.y + 3.2, 0.6], P),
  ], { size: 0.45 }));
  const lp = label ?? { x: PLAN.x + 12, y: PLAN.y + PLAN.d - 19, w: 48, d: 13, r: 2 };
  out.push(S(k.slabOf(lp, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(lp, 1.6), 0.8, P, 4), { tone: "faint" }));
  const rules = [0.78, 0.6, 0.42].map((f, i) =>
    k.lineOnTop([lp.x + 4, lp.y + 3.6 + i * 2.8], [lp.x + 4 + (lp.w - 8) * f, lp.y + 3.6 + i * 2.8], 0.8, P));
  out.push(L(rules.join(""), { tone: "lo", free: true }));
  out.push(D([
    k.iso([lp.x + lp.w - 3, lp.y + 3.2, 0.8], P),
    k.iso([lp.x + lp.w - 3, lp.y + lp.d - 3.2, 0.8], P),
  ], { size: 0.45 }));
  return out.join("");
}

/* A knurled knob with a pointer. */
function knob(P, cx, cy, z, r = 5.6, h = 4) {
  return [
    S(k.cylinder(cx, cy, r + 1.6, z - 2, 2, P, 28), { tone: "lo" }),
    S(k.cylinder(cx, cy, r, z, h, P, 32), { tone: "mid" }),
    L(k.knurl(cx, cy, r, z, z + h, 34, P), { tone: "lo" }),
    L(k.lineOnTop([cx, cy], [cx + r * 0.84, cy], z + h, P), { tone: "hi" }),
    D([k.iso([cx, cy, z + h], P)], { size: 0.5, tone: "hi" }),
  ].join("");
}

/* A post with a seated collar and seam rings. */
function post(P, x, y, z0, z1, r = 2.8, cr = 4.6) {
  const o = [S(k.cylinder(x, y, cr, z0, 3.4, P, 24), { tone: "lo" }),
             S(k.cylinder(x, y, r, z0 + 3.4, z1 - z0 - 3.4, P, 22), { tone: "mid", crease: "none" })];
  const seams = [];
  for (let z = z0 + 14; z < z1 - 6; z += 16) seams.push(k.sideArc(x, y, r, z, P, 14));
  if (seams.length) o.push(L(seams.join(""), { tone: "faint" }));
  o.push(S(k.cylinder(x, y, r + 1.2, z1, 2.2, P, 24), { tone: "mid" }));
  return o.join("");
}

/* An open box: floor and four walls, so you can see what is in it. */
function openBox(P, b, z, h, t = 2.6, tone = "mid") {
  const far = [], near = [];
  far.push(S(k.slabOf(b, z, 2.6, P, 3), { tone: "lo", crease: "none" }));
  far.push(S(k.slabOf({ x: b.x, y: b.y, w: b.w, d: t, r: t / 3 }, z + 2.6, h, P, 2, 0.3), { tone }));
  far.push(S(k.slabOf({ x: b.x, y: b.y + t, w: t, d: b.d - 2 * t, r: t / 3 }, z + 2.6, h, P, 2, 0.3), { tone }));
  near.push(S(k.slabOf({ x: b.x + b.w - t, y: b.y + t, w: t, d: b.d - 2 * t, r: t / 3 }, z + 2.6, h, P, 2, 0.3), { tone }));
  near.push(S(k.slabOf({ x: b.x, y: b.y + b.d - t, w: b.w, d: t, r: t / 3 }, z + 2.6, h, P, 2, 0.3), { tone }));
  return { far: far.join(""), near: near.join("") };
}

/* A dial gauge lying face up. The needle is drawn live into `slot`. */
function dial(P, cx, cy, z, R, { ticks = 50, every = 5, slot }) {
  const top = z + 9;
  const out = [
    S(k.cylinder(cx, cy, R + 2.4, z - 3, 3, P, 56), { tone: "lo" }),
    S(k.cylinder(cx, cy, R, z, 9, P, 64, 0.8), { tone: "hi", crease: "lo" }),
    L(k.knurl(cx, cy, R, top - 3.2, top - 0.8, 80, P, 0.3), { tone: "lo" }),
    L(k.sideArc(cx, cy, R, top - 3.2, P, 40), { tone: "faint" }),
    L(k.ring(cx, cy, R - 2.1, top, P, 64), { tone: "lo" }),
  ];
  /* the ticks hang from the ring above, so both of a tick's ends are rooted */
  const t = k.radialTicks(cx, cy, R - 2.1, ticks, every, top, [1.3, 2.8], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(S(k.slabOf({ x: cx - 2.2, y: cy - R - 6.4, w: 4.4, d: 6.6, r: 1.2 }, z + 2, 4, P, 2), { tone: "mid" }));
  out.push(S(k.cylinder(cx, cy - R - 7.4, 2.4, z + 2.4, 3.4, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(cx, cy - R - 7.4, 2.4, z + 2.4, z + 5.8, 14, P, 0.25), { tone: "lo" }));
  if (slot) out.push(`<g data-p="${slot}"></g>`);
  out.push(L(k.ring(cx, cy, 1.6, top, P, 16), { tone: "mid" }));
  out.push(D([k.iso([cx, cy, top], P)], { size: 0.6, tone: "hi" }));
  return { svg: out.join(""), top };
}

/* ===================== Figure 1: the pooling bench ===================== */
/* Chapter 3. Plants go into the rack, their DNA is pooled, one run comes off
   the drum, coverage piles up along the amplicon, and the dial says whether
   the run can tell a real SNP from a sequencing error. */

export const F1 = { W: 780, H: 460 };
const A1 = { x: -164, y: -80, w: 358, d: 152, r: 9 };
export const RACK = { x: -150, y: -66, w: 118, d: 68, r: 3 };
export const VIAL = [...Array(24)].map((_, i) => [
  RACK.x + 13 + (i % 8) * 13.2, RACK.y + 17 + Math.floor(i / 8) * 18,
]);
export const TURRET = [-2, -34];
export const CUV = [-112, 38];
export const DRUM = { x: 34, cy: -34, cz: 42, r: 22, len: 72 };
export const RAIL = { from: -56, to: 112, y: 44 };
export const STACK = [...Array(16)].map((_, i) => RAIL.from + 5 + i * ((RAIL.to - RAIL.from - 10) / 15));
export const CDIAL = [148, 22];
export const BIN = { x: -60, y: -6, w: 34, d: 28, r: 2 };

export const Q1 = k.fitProjection(
  [...k.boxCorners(A1, -16, 0), [DRUM.x, DRUM.cy, DRUM.cz + DRUM.r + 8],
   [TURRET[0], TURRET[1], 58], [CUV[0], CUV[1], 78], [CDIAL[0], CDIAL[1], 24]],
  F1.W, F1.H, { pad: 14, azimuth: 50, elevation: 34 },
);

export function poolBench() {
  const P = Q1, at = (p) => k.iso(p, P);
  const o = [bench(P, A1, { label: { x: A1.x + 12, y: A1.y + A1.d - 20, w: 50, d: 13, r: 2 } })];

  /* --- sample rack: 24 vials in three rows, the pool depth n --- */
  let s = [S(k.slabOf(RACK, 0, 7, P, 4, 0.6), {
    tone: "mid", inner: L(k.sideSeam(RACK, 4, P, 4), { tone: "faint" }),
  })];
  for (const x of [RACK.x + 2, RACK.x + RACK.w - 7])
    s.push(S(k.slabOf({ x, y: RACK.y + 2, w: 5, d: RACK.d - 4, r: 1 }, 7, 15, P, 2, 0.4), { tone: "mid" }));
  s.push(S(k.slabOf({ x: RACK.x + 2, y: RACK.y + 2, w: RACK.w - 4, d: 4.4, r: 1 }, 7, 15, P, 2, 0.4), { tone: "mid" }));
  const rt = k.topTicks(RACK.x + 10, RACK.x + RACK.w - 10, 13.2, 2, RACK.y + RACK.d - 4, 7, [1.8, 3.2], P);
  s.push(L(rt.minor, { tone: "lo" }), L(rt.major, { tone: "mid" }));
  VIAL.map((v, i) => [...v, i])
    .sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P))
    .forEach(([x, y, i]) => {
      s.push(`<g data-vial="${i}">`);
      s.push(L(k.ring(x, y, 5, 7, P, 18), { tone: "lo" }));
      s.push(S(k.cylinder(x, y, 4, 7, 12, P, 20), { tone: "mid", crease: "none" }));
      s.push(L(k.sideArc(x, y, 4, 14, P, 12), { tone: "faint" }));
      s.push(S(k.cylinder(x, y, 4.6, 19, 3.2, P, 20, 0.4), { tone: "mid" }));
      s.push(`<path class="cap" d="${k.ring(x, y, 3.3, 22.2, P, 16)}Z"/>`);
      s.push(`</g>`);
    });
  s.push(S(k.slabOf({ x: RACK.x + 2, y: RACK.y + RACK.d - 6.4, w: RACK.w - 4, d: 4.4, r: 1 }, 7, 5, P, 2, 0.3), { tone: "mid" }));
  o.push(`<g data-st="rack">${s.join("")}</g>`);

  /* --- ploidy turret: a turntable carrying a stack of genome plates --- */
  s = [];
  const [tx, ty] = TURRET;
  s.push(S(k.cylinder(tx, ty, 20, 0, 4, P, 56, 0.6), { tone: "mid" }));
  const tt = k.radialTicks(tx, ty, 19.4, 36, 6, 4, [1.4, 3], P);
  s.push(L(tt.minor, { tone: "lo" }), L(tt.major, { tone: "mid" }));
  s.push(L(k.ring(tx, ty, 11.6, 4, P, 36), { tone: "faint" }));
  s.push(S(k.cylinder(tx, ty, 9.4, 4, 3, P, 36, 0.4), { tone: "mid" }));
  s.push(`<g data-p="ploidy"></g>`);
  s.push(S(k.cylinder(tx, ty, 2.4, 4, 36, P, 18), { tone: "mid", crease: "none" }));
  s.push(L([14, 26].map((z) => k.sideArc(tx, ty, 2.4, z, P, 14)).join(""), { tone: "faint" }));
  s.push(S(k.cylinder(tx, ty, 3.4, 40, 2.2, P, 20), { tone: "mid" }));
  s.push(knob(P, tx + 17, ty + 15, 4, 4.8, 3.6));
  o.push(`<g data-st="ploidy">${s.join("")}</g>`);

  /* --- quantification tower: a lamp over a cuvette, a meter reading q --- */
  s = [];
  const [qx, qy] = CUV;
  const foot = { x: qx - 16, y: qy - 15, w: 32, d: 30, r: 3 };
  s.push(S(k.slabOf(foot, 0, 6, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(foot, 3.4, P, 4), { tone: "faint" }) }));
  s.push(L(k.planOutline(k.insetPlan(foot, 4), 6, P, 4), { tone: "faint" }));
  s.push(D(k.corners(foot, 5).map((c) => at([c[0], c[1], 6])), { size: 0.45 }));
  s.push(S(k.slabOf({ x: qx - 5, y: qy - 5, w: 10, d: 10, r: 1 }, 6, 10, P, 2, 0.4), { tone: "hi", crease: "lo" }));
  s.push(`<path class="glow" d="${k.planOutline({ x: qx - 3.4, y: qy - 3.4, w: 6.8, d: 6.8, r: 0.6 }, 16, P, 2)}Z"/>`);
  s.push(post(P, qx - 13, qy + 11, 6, 52, 2.8, 4.4));
  const cl = { x: qx - 19, y: qy + 5, w: 12, d: 12, r: 2.2 };
  s.push(S(k.slabOf(cl, 50, 9, P, 4, 0.5), { tone: "mid" }));
  s.push(S(k.slabOf({ x: cl.x + 4.8, y: cl.y + cl.d, w: 2.4, d: 3, r: 0.8 }, 52, 3.4, P, 2), { tone: "mid", crease: "none" }));
  s.push(S(k.cylinder(cl.x + 6, cl.y + cl.d + 4.4, 2.2, 52, 3.4, P, 18), { tone: "mid" }));
  s.push(L(k.knurl(cl.x + 6, cl.y + cl.d + 4.4, 2.2, 52, 55.4, 14, P, 0.25), { tone: "lo" }));
  s.push(S(k.slabOf({ x: qx - 8, y: qy - 4, w: 19, d: 9, r: 2 }, 53, 5, P, 3, 0.5), { tone: "mid" }));
  s.push(S(k.cylinder(qx, qy, 7, 58, 9, P, 28, 0.6), { tone: "mid" }));
  s.push(L(k.sideArc(qx, qy, 7, 63, P, 20), { tone: "faint" }));
  s.push(S(k.cylinder(qx, qy, 5.2, 55, 3, P, 26), { tone: "hi", crease: "lo" }));
  const mp = { x: qx + 12, y: qy - 16, w: 30, d: 11, r: 1.6 };
  s.push(S(k.slabOf(mp, 0, 20, P, 3, 0.6), { tone: "mid", inner: L(k.sideSeam(mp, 14, P, 3), { tone: "faint" }) }));
  s.push(L(k.planOutline(k.insetPlan(mp, 2.2), 20, P, 3), { tone: "faint" }));
  s.push(`<g data-p="qbar"></g>`);
  const qt = k.topTicks(mp.x + 3, mp.x + mp.w - 3, 2.4, 5, mp.y + 2.4, 20, [1.4, 2.6], P);
  s.push(L(qt.minor, { tone: "lo" }), L(qt.major, { tone: "mid" }));
  s.push(D([at([mp.x + 3, mp.y + 8.4, 20]), at([mp.x + mp.w - 3, mp.y + 8.4, 20])], { size: 0.45 }));
  o.push(`<g data-st="quant">${s.join("")}</g>`);

  /* --- sequencer drum: the run's output o --- */
  s = [];
  const dz = DRUM.cz, dr = DRUM.r;
  for (const x of [DRUM.x - 4, DRUM.x + DRUM.len - 10]) {
    const blk = { x, y: DRUM.cy - 12, w: 14, d: 24, r: 2.4 };
    s.push(S(k.slabOf(blk, 0, dz - 6, P, 4, 0.6), {
      tone: "mid", inner: L(k.sideSeam(blk, dz - 14, P, 4), { tone: "faint" }),
    }));
    s.push(S(k.slabOf({ x: x + 1, y: DRUM.cy - 9, w: 12, d: 18, r: 6 }, dz - 6, 8, P, 6, 0.5), { tone: "mid" }));
    s.push(D([at([x + 7, DRUM.cy - 7, dz + 2]), at([x + 7, DRUM.cy + 7, dz + 2])], { size: 0.5 }));
  }
  const bands = 13;
  for (let i = 0; i < bands; i++) {
    const x = DRUM.x + 6 + (i * (DRUM.len - 18)) / (bands - 1);
    const hh = Math.sqrt(Math.max(0, 1 - ((i - (bands - 1) / 2) / ((bands - 1) / 2)) ** 2));
    const w = 5.8, dd = 2 * dr * (0.55 + 0.45 * hh);
    s.push(S(k.slabOf({ x: x - w / 2, y: DRUM.cy - dd / 2, w, d: dd, r: Math.min(w, dd) / 2.4 },
      dz - dr * (0.35 + 0.3 * hh), dr * (0.9 + 0.5 * hh), P, 8, 0.4),
      { tone: i % 4 === 0 ? "hi" : "mid", crease: "none" }));
  }
  s.push(S(k.cylinder(DRUM.x + DRUM.len - 2, DRUM.cy, 7.4, dz - 6, 11, P, 28, 0.5), { tone: "mid" }));
  s.push(knob(P, DRUM.x + DRUM.len + 9, DRUM.cy, dz - 2, 5, 3.6));
  const os = { x: DRUM.x, y: DRUM.cy + 22, w: DRUM.len, d: 6.4, r: 1 };
  s.push(S(k.slabOf(os, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const ot = k.topTicks(os.x + 3, os.x + os.w - 3, 4.4, 5, os.y + 0.7, 0.6, [2, 3.4], P);
  s.push(L(ot.minor, { tone: "lo" }), L(ot.major, { tone: "mid" }));
  s.push(`<g data-p="obar"></g>`);
  s.push(D([at([os.x + 2, os.y + 3.2, 0.6]), at([os.x + os.w - 2, os.y + 3.2, 0.6])], { size: 0.45 }));
  o.push(`<g data-st="drum">${s.join("")}</g>`);

  /* --- waste bin for the reads that land on the amplicon's two ends --- */
  const wb = openBox(P, BIN, 0, 15);
  o.push(`<g data-st="bin">${wb.far}<g data-p="waste"></g>${wb.near}</g>`);

  /* --- amplicon rail: coverage piles up along the target, b --- */
  s = [];
  for (const y of [RAIL.y - 17, RAIL.y + 13]) {
    s.push(S(k.slabOf({ x: RAIL.from, y, w: RAIL.to - RAIL.from, d: 4.4, r: 1 }, 0, 3, P, 3, 0.4), { tone: "mid" }));
    s.push(D([RAIL.from + 6, RAIL.to - 6].map((x) => at([x, y + 2.2, 3])), { size: 0.4 }));
  }
  for (const x of [RAIL.from - 5, RAIL.to]) {
    s.push(S(k.slabOf({ x, y: RAIL.y - 20, w: 5, d: 36, r: 1.2 }, 0, 8, P, 3, 0.5), { tone: "mid" }));
    s.push(D([at([x + 2.5, RAIL.y - 15, 8]), at([x + 2.5, RAIL.y + 13, 8])], { size: 0.45 }));
  }
  const bs = { x: RAIL.from, y: RAIL.y + 19, w: RAIL.to - RAIL.from, d: 6, r: 1 };
  s.push(S(k.slabOf(bs, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const bt = k.topTicks(bs.x + 3, bs.x + bs.w - 3, (bs.w - 6) / 16, 4, bs.y + 0.7, 0.6, [2, 3.4], P);
  s.push(L(bt.minor, { tone: "lo" }), L(bt.major, { tone: "mid" }));
  s.push(D([at([bs.x + 2, bs.y + 3, 0.6]), at([bs.x + bs.w - 2, bs.y + 3, 0.6])], { size: 0.45 }));
  s.push(`<g data-p="stacks"></g>`);
  o.push(`<g data-st="rail">${s.join("")}</g>`);

  /* --- coverage dial with a threshold flag --- */
  const dg = dial(P, CDIAL[0], CDIAL[1], 10, 29, { ticks: 60, every: 5, slot: "needle" });
  o.push(`<g data-st="dial">`,
    S(k.slabOf({ x: CDIAL[0] - 25, y: CDIAL[1] - 25, w: 50, d: 50, r: 8 }, 0, 10, P, 8, 0.8), { tone: "mid" }),
    dg.svg, `<g data-p="flag"></g>`, `</g>`);

  return k.figureSvg({
    width: F1.W, height: F1.H,
    label: "A pooling bench. A rack of sample vials on the left sets how many plants share one run; a turret sets ploidy; a lamp and meter set the share of bases kept as high quality; a drum sets the run's output; coverage piles up in stacks along an amplicon rail, with the reads wasted on the amplicon's two ends going to a bin; and a dial reads the coverage against the platform's threshold flag.",
    body: o.join(""),
  });
}

/* ===================== Figure 2: the platform rack ===================== */
/* Chapters 2 and 4. Seven drawers, one per sequencing platform. The drawer you
   choose slides out. A bar on the bench in front carries an average messenger
   RNA, so you can see whether a read fits inside one. */

export const F2 = { W: 760, H: 470 };
const A2 = { x: -186, y: -70, w: 296, d: 172, r: 9 };
export const CAB = { x: -96, y: -54, w: 148, d: 112, r: 4 };
export const DRAWERS = ["sanger", "r454", "illumina", "gaiix", "solid", "pacbio", "ion"];
export const DZ = DRAWERS.map((_, i) => 6 + i * 15.2);
export const SLIDE = 70;
export const GAUGE = { from: -36, to: 62, x: -152, z: 36 };
export const COMB = [-104, 78];

export const Q2 = k.fitProjection(
  [...k.boxCorners(A2, -16, 0), [CAB.x, CAB.y, 124], [CAB.x + CAB.w, CAB.y + CAB.d, 124],
   [GAUGE.x, GAUGE.to, GAUGE.z + 8], [CAB.x + CAB.w + SLIDE, 40, 22]],
  F2.W, F2.H, { pad: 14, azimuth: 46, elevation: 33 },
);

export function platformRack() {
  const P = Q2, at = (p) => k.iso(p, P);
  const o = [bench(P, A2, { label: { x: A2.x + 12, y: A2.y + A2.d - 20, w: 48, d: 13, r: 2 } })];

  /* --- the cabinet: plinth, two side frames, a back and a top --- */
  const s = [];
  s.push(S(k.slabOf(CAB, 0, 6, P, 4, 0.6), { tone: "mid", inner: L(k.sideSeam(CAB, 3.4, P, 4), { tone: "faint" }) }));
  for (const y of [CAB.y, CAB.y + CAB.d - 9]) {
    const side = { x: CAB.x, y, w: CAB.w, d: 9, r: 2 };
    s.push(S(k.slabOf(side, 6, 112, P, 4, 0.8), {
      tone: "mid", inner: L(k.sideSeam(side, 106, P, 4), { tone: "faint" }),
    }));
    s.push(D([at([CAB.x + 8, y + 4.5, 118]), at([CAB.x + CAB.w - 8, y + 4.5, 118])], { size: 0.5 }));
  }
  s.push(S(k.slabOf({ x: CAB.x, y: CAB.y + 9, w: 9, d: CAB.d - 18, r: 1.5 }, 6, 112, P, 3, 0.6), { tone: "mid" }));
  const back = { x: CAB.x, y: CAB.y + 9, w: 9, d: CAB.d - 18, r: 1.5 };
  s.push(L([30, 60, 90].map((z) => k.sideSeam(back, z, P, 3)).join(""), { tone: "faint" }));
  const top = { x: CAB.x, y: CAB.y, w: CAB.w, d: CAB.d, r: 4 };
  s.push(S(k.slabOf(top, 118, 5, P, 4, 0.8), {
    tone: "mid", inner: L(k.sideSeam(top, 120, P, 4), { tone: "faint" }),
  }));
  s.push(D(k.corners(top, 7).map((c) => at([c[0], c[1], 123])), { size: 0.5 }));
  for (const z of DZ)
    for (const y of [CAB.y + 10, CAB.y + CAB.d - 12])
      s.push(S(k.slabOf({ x: CAB.x + 9, y, w: CAB.w - 11, d: 2, r: 0.6 }, z - 1.4, 1.4, P, 2), { tone: "lo", crease: "none" }));
  o.push(`<g data-st="cab">${s.join("")}</g>`);

  /* --- drawers: a slot each, slid out by the live code --- */
  const open = [];
  DRAWERS.forEach((name, i) => {
    const z = DZ[i], d = [];
    const box = { x: CAB.x + 10, y: CAB.y + 12, w: CAB.w - 13, d: CAB.d - 24, r: 2 };
    d.push(S(k.slabOf(box, z, 2, P, 3), { tone: "lo", crease: "none" }));
    for (const w of [
      { x: box.x, y: box.y, w: box.w, d: 2, r: 0.6 },
      { x: box.x, y: box.y, w: 2, d: box.d, r: 0.6 },
    ]) d.push(S(k.slabOf(w, z + 2, 8.4, P, 2, 0.3), { tone: "mid" }));
    d.push(`<g data-p="read${i}"></g>`);
    d.push(`<g data-p="out${i}"></g>`);
    const gx = box.x + box.w - 17, gy = box.y + 15;
    d.push(S(k.cylinder(gx, gy, 8.4, z + 2, 3.4, P, 32, 0.5), { tone: "hi", crease: "lo" }));
    const et = k.radialTicks(gx, gy, 6.8, 20, 5, z + 5.4, [1.1, 2.2], P, -Math.PI * 0.72, Math.PI * 1.44);
    d.push(L(et.minor, { tone: "lo" }), L(et.major, { tone: "mid" }));
    d.push(`<g data-p="err${i}"></g>`);
    d.push(L(k.ring(gx, gy, 1.2, z + 5.4, P, 12), { tone: "mid" }));
    d.push(D([at([gx, gy, z + 5.4])], { size: 0.5, tone: "hi" }));
    /* near wall, then the front, pull and label holder */
    d.push(S(k.slabOf({ x: box.x, y: box.y + box.d - 2, w: box.w, d: 2, r: 0.6 }, z + 2, 8.4, P, 2, 0.3), { tone: "mid" }));
    const fp = { x: box.x + box.w - 3, y: CAB.y + 9, w: 5, d: CAB.d - 18, r: 1.2 };
    d.push(S(k.slabOf(fp, z - 1.4, 13, P, 3, 0.5), {
      tone: "mid", inner: L(k.sideSeam(fp, z + 8.6, P, 3), { tone: "faint" }),
    }));
    d.push(L(k.planOutline({ x: fp.x + 1, y: fp.y + 17, w: 3, d: fp.d - 34, r: 1 }, z + 11.6, P, 3), { tone: "faint" }));
    for (const yy of [fp.y + 11, fp.y + fp.d - 11])
      d.push(S(k.slabOf({ x: fp.x + 3.2, y: yy - 1.4, w: 3, d: 2.8, r: 0.8 }, z + 3, 3, P, 2), { tone: "mid", crease: "none" }));
    d.push(S(k.slabOf({ x: fp.x + 5.2, y: fp.y + 9, w: 2.6, d: fp.d - 18, r: 1 }, z + 3.4, 2.4, P, 3, 0.3), { tone: "hi" }));
    d.push(D([at([fp.x + 2.5, fp.y + 4.5, z + 11.6]), at([fp.x + 2.5, fp.y + fp.d - 4.5, z + 11.6])], { size: 0.45 }));
    open.push(`<g data-drawer="${i}">${d.join("")}</g>`);
  });
  o.push(open.join(""));

  /* --- transcript gauge: an average mRNA laid along two low stands --- */
  const g = [];
  for (const y of [GAUGE.from, GAUGE.to]) {
    g.push(S(k.slabOf({ x: GAUGE.x - 8, y: y - 7, w: 16, d: 14, r: 2 }, 0, 6, P, 3, 0.5), { tone: "mid" }));
    g.push(post(P, GAUGE.x, y, 6, GAUGE.z, 2.8, 4.4));
  }
  const bar = { x: GAUGE.x - 4.5, y: GAUGE.from, w: 9, d: GAUGE.to - GAUGE.from, r: 2.4 };
  g.push(S(k.slabOf(bar, GAUGE.z + 2.2, 4.4, P, 4, 0.5), { tone: "hi", crease: "lo" }));
  const gt = k.topTicks(bar.y + 3, bar.y + bar.d - 3, (bar.d - 6) / 20, 5, GAUGE.x + 4,
    GAUGE.z + 6.6, [1.6, 3.2], P, "y");
  g.push(L(gt.minor, { tone: "lo" }), L(gt.major, { tone: "mid" }));
  g.push(D([at([GAUGE.x, bar.y + 2, GAUGE.z + 6.6]), at([GAUGE.x, bar.y + bar.d - 2, GAUGE.z + 6.6])], { size: 0.45 }));
  g.push(`<g data-p="readmark"></g>`);
  o.push(`<g data-st="gauge">${g.join("")}</g>`);

  /* --- homopolymer comb: five teeth, the run of one base 454 miscounts --- */
  const c = [], [cx, cy] = COMB;
  const spine = { x: cx - 3.4, y: cy - 24, w: 7, d: 48, r: 1.6 };
  c.push(S(k.slabOf({ x: cx - 7, y: cy - 27, w: 14, d: 54, r: 2 }, 0, 4, P, 3, 0.4), { tone: "lo" }));
  c.push(S(k.slabOf(spine, 4, 9, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(spine, 9, P, 3), { tone: "faint" }) }));
  for (let i = 0; i < 5; i++) {
    const y = cy - 18 + i * 9;
    c.push(S(k.slabOf({ x: cx + 3.6, y: y - 1.5, w: 10 + i * 4.4, d: 3, r: 1 }, 9, 3, P, 2, 0.3), { tone: i === 4 ? "hi" : "mid" }));
    c.push(D([at([cx + 12.6 + i * 4.4, y, 12])], { size: 0.5 }));
  }
  c.push(D([at([cx, cy - 21, 13]), at([cx, cy + 21, 13])], { size: 0.45 }));
  o.push(`<g data-st="comb">${c.join("")}</g>`);

  return k.figureSvg({
    width: F2.W, height: F2.H,
    label: "A cabinet of seven sequencer drawers, one per platform. The drawer you choose slides out, showing a bar as long as its longest read, a drum as tall as its output per run, and a small error gauge. A bar on stands in front of the cabinet is an average messenger RNA, so you can see whether a read fits inside one. A five-tooth comb stands for a run of identical bases.",
    body: o.join(""),
  });
}

/* ===================== Figure 3: the variant sorting tower ================ */
/* Chapter 9. A column on a frame: candidate SNPs fall from a hopper through a
   depth screen, the false SNPs between genome copies are thrown out down a
   chute, a sieve drum stands for Sanger validation, and the survivors are laid
   into a fixed plex tray. */

export const F3 = { W: 760, H: 500 };
const A3 = { x: -134, y: -56, w: 258, d: 178, r: 9 };
export const TOWER = { x: -110, y: -40, w: 96, d: 80, r: 3 };
export const DECK_Z = 72;
export const SIEVE = { cx: -62, cy: 0, cz: 40, r: 17 };
export const HOP = { z: 78, h: 56, steps: 4, inset: 7 };
export const CHUTE = { from: -14, to: 60, y: -34, z: 70, drop: 26 };
export const REJECT = { x: 60, y: -44, w: 46, d: 42, r: 3 };
export const TRAY = { x: -120, y: 62, w: 162, d: 48, r: 3 };
export const WELLS = { cols: 24, rows: 6 };
export const MONO = { x: 56, y: 64, w: 44, d: 44, r: 2.4 };

export const Q3 = k.fitProjection(
  [...k.boxCorners(A3, -16, 0), [TOWER.x, TOWER.y, HOP.z + HOP.h + 6],
   [TOWER.x + TOWER.w, TOWER.y + TOWER.d, HOP.z + HOP.h + 6],
   [REJECT.x + REJECT.w, REJECT.y, 34], [TRAY.x, TRAY.y + TRAY.d, 16]],
  F3.W, F3.H, { pad: 14, azimuth: 48, elevation: 33 },
);

export function sortTower() {
  const P = Q3, at = (p) => k.iso(p, P);
  const o = [bench(P, A3, { label: { x: A3.x + 12, y: A3.y + A3.d - 20, w: 48, d: 13, r: 2 } })];

  /* --- the frame: four posts, a lower rail and the deck they carry --- */
  const fr = [];
  const legs = byDepth(P, k.corners(TOWER, 5));
  for (const [x, y] of legs) fr.push(post(P, x, y, 0, DECK_Z, 3.2, 5.2));
  fr.push(S(k.slabOf({ x: TOWER.x + 2, y: TOWER.y + 2, w: TOWER.w - 4, d: 5, r: 1.2 }, 24, 4, P, 2, 0.3), { tone: "mid" }));
  fr.push(S(k.slabOf({ x: TOWER.x + 2, y: TOWER.y + 2, w: 5, d: TOWER.d - 4, r: 1.2 }, 24, 4, P, 2, 0.3), { tone: "mid" }));
  o.push(`<g data-st="frame">${fr.join("")}</g>`);

  /* --- validation sieve: a drum on blocks between the legs --- */
  const sv = [];
  const { cx, cy, cz, r } = SIEVE;
  for (const y of [cy - 22, cy + 16]) {
    const blk = { x: cx - 9, y, w: 18, d: 6, r: 1.6 };
    sv.push(S(k.slabOf(blk, 0, cz - r + 3, P, 3, 0.5), {
      tone: "mid", inner: L(k.sideSeam(blk, cz - r - 8, P, 3), { tone: "faint" }),
    }));
  }
  const nb = 9;
  for (let i = 0; i < nb; i++) {
    const y = cy - 19 + (i * 38) / (nb - 1);
    const f = Math.sqrt(Math.max(0, 1 - ((i - (nb - 1) / 2) / ((nb - 1) / 2)) ** 2));
    const ww = 2 * r * (0.5 + 0.5 * f);
    sv.push(S(k.slabOf({ x: cx - ww / 2, y: y - 1.9, w: ww, d: 3.8, r: 1.6 },
      cz - r * (0.3 + 0.3 * f), r * (0.8 + 0.5 * f), P, 6, 0.3),
      { tone: i % 3 === 0 ? "hi" : "mid", crease: "none" }));
  }
  sv.push(S(k.cylinder(cx, cy + 24, 4.4, cz - 4, 9, P, 22), { tone: "mid" }));
  sv.push(knob(P, cx, cy + 35, cz - 2, 4.6, 3.4));
  sv.push(`<g data-p="sieve"></g>`);
  o.push(`<g data-st="sieve">${sv.join("")}</g>`);

  /* --- deck and depth screen, seated on the four posts --- */
  const sc = [];
  const deck = k.insetPlan(TOWER, -3);
  sc.push(S(k.slabOf(deck, DECK_Z, 5, P, 4, 0.6), {
    tone: "mid", inner: L(k.sideSeam(deck, DECK_Z + 2.4, P, 4), { tone: "faint" }),
  }));
  const mesh = k.insetPlan(TOWER, 9);
  sc.push(S(k.slabOf(mesh, DECK_Z + 5, 1.6, P, 3), { tone: "hi", crease: "lo" }));
  sc.push(D(k.dotGrid(mesh.x + 5, mesh.y + 5, 11, 9, 7, DECK_Z + 6.6, P), { size: 0.45, tone: "lo" }));
  sc.push(`<g data-p="mesh"></g>`);
  sc.push(D(k.corners(deck, 6).map((c) => at([c[0], c[1], DECK_Z + 5])), { size: 0.5 }));
  const tsx = deck.x + deck.w + 1, tsy = deck.y + deck.d / 2;
  sc.push(S(k.slabOf({ x: tsx - 5, y: tsy - 6, w: 10, d: 12, r: 2 }, DECK_Z, 10, P, 3, 0.4), { tone: "mid" }));
  sc.push(S(k.cylinder(tsx + 7, tsy, 3.2, DECK_Z + 2, 4.6, P, 20), { tone: "mid" }));
  sc.push(L(k.knurl(tsx + 7, tsy, 3.2, DECK_Z + 2, DECK_Z + 6.6, 16, P, 0.28), { tone: "lo" }));
  sc.push(L(k.lineOnTop([tsx + 7, tsy], [tsx + 9.6, tsy], DECK_Z + 6.6, P), { tone: "hi" }));
  sc.push(D([at([tsx + 7, tsy, DECK_Z + 6.6])], { size: 0.5, tone: "hi" }));
  o.push(`<g data-st="screen">${sc.join("")}</g>`);

  /* --- hemi-SNP chute: three stepped troughs out to the reject bin --- */
  const ch = [];
  const steps = 3;
  for (let i = 0; i < steps; i++) {
    const x0 = CHUTE.from + (i * (CHUTE.to - CHUTE.from)) / steps;
    const w = (CHUTE.to - CHUTE.from) / steps + 1;
    const z = CHUTE.z - (i * CHUTE.drop) / steps;
    const tr = { x: x0, y: CHUTE.y, w, d: 22, r: 1.6 };
    ch.push(S(k.slabOf(tr, z - 3, 3, P, 3), { tone: "mid", crease: "none" }));
    ch.push(S(k.slabOf({ x: x0, y: CHUTE.y, w, d: 2.6, r: 0.8 }, z, 6, P, 2, 0.3), { tone: "mid" }));
    ch.push(`<g data-p="hemi${i}"></g>`);
    ch.push(S(k.slabOf({ x: x0, y: CHUTE.y + 19.4, w, d: 2.6, r: 0.8 }, z, 6, P, 2, 0.3), { tone: "mid" }));
    if (i > 0) ch.push(post(P, x0 + 4, CHUTE.y + 11, 0, z - 3, 2.4, 4));
  }
  o.push(`<g data-st="chute">${ch.join("")}</g>`);
  const rb = openBox(P, REJECT, 0, 24);
  o.push(`<g data-st="rbin">${rb.far}<g data-p="rbin"></g>${rb.near}</g>`);

  /* --- the hopper: stepped hollow rings standing on the deck --- */
  const hp = [];
  const far = [], near = [];
  for (let i = 0; i < HOP.steps; i++) {
    const pl = k.insetPlan(TOWER, (HOP.steps - 1 - i) * HOP.inset);
    const z = HOP.z + (i * HOP.h) / HOP.steps, hh = HOP.h / HOP.steps + 0.8, t = 3;
    far.push(S(k.slabOf({ x: pl.x, y: pl.y, w: pl.w, d: t, r: 1 }, z, hh, P, 3, 0.4), { tone: "mid" }));
    far.push(S(k.slabOf({ x: pl.x, y: pl.y + t, w: t, d: pl.d - 2 * t, r: 1 }, z, hh, P, 3, 0.4), { tone: "mid" }));
    near.unshift(S(k.slabOf({ x: pl.x, y: pl.y + pl.d - t, w: pl.w, d: t, r: 1 }, z, hh, P, 3, 0.4), { tone: "mid" }));
    near.unshift(S(k.slabOf({ x: pl.x + pl.w - t, y: pl.y + t, w: t, d: pl.d - 2 * t, r: 1 }, z, hh, P, 3, 0.4), { tone: "mid" }));
  }
  hp.push(far.join(""));
  hp.push(`<g data-p="level"></g>`);
  hp.push(near.join(""));
  const rim = k.insetPlan(TOWER, 0);
  hp.push(L(k.planOutline(k.insetPlan(rim, 3), HOP.z + HOP.h + 0.8, P, 4), { tone: "faint" }));
  hp.push(D(k.corners(rim, 7).map((c) => at([c[0], c[1], HOP.z + HOP.h + 0.8])), { size: 0.5 }));
  o.push(`<g data-st="hopper">${hp.join("")}</g>`);

  /* --- plex tray on the bench: wells, a call-rate gate and a reject drawer -- */
  const tr = [];
  tr.push(S(k.slabOf(TRAY, 0, 4, P, 4, 0.5), { tone: "mid", crease: "none" }));
  tr.push(S(k.slabOf(k.insetPlan(TRAY, 1.4), 4, 7, P, 4, 0.5), {
    tone: "mid", inner: L(k.sideSeam(k.insetPlan(TRAY, 1.4), 8, P, 4), { tone: "faint" }),
  }));
  let wd = "";
  for (let rr = 0; rr < WELLS.rows; rr++)
    for (let cc = 0; cc < WELLS.cols; cc++)
      wd += k.ring(TRAY.x + 7 + cc * 6.4, TRAY.y + 8 + rr * 6.2, 2.3, 11, P, 10) + "Z";
  tr.push(`<path class="plug" d="${wd}"/>`);
  tr.push(`<g data-p="wells"></g>`);
  const gate = { x: TRAY.x + 4, y: TRAY.y - 7, w: TRAY.w - 8, d: 4, r: 1 };
  tr.push(S(k.slabOf(gate, 0, 10, P, 3, 0.4), { tone: "mid" }));
  const gt2 = k.topTicks(gate.x + 4, gate.x + gate.w - 4, (gate.w - 8) / 10, 5, gate.y + 0.6, 10, [1.6, 3], P);
  tr.push(L(gt2.minor, { tone: "lo" }), L(gt2.major, { tone: "mid" }));
  tr.push(`<g data-p="gate"></g>`);
  tr.push(D([at([gate.x + 2, gate.y + 2, 10]), at([gate.x + gate.w - 2, gate.y + 2, 10])], { size: 0.45 }));
  o.push(`<g data-st="tray">${tr.join("")}</g>`);
  const mb = openBox(P, MONO, 0, 11);
  o.push(`<g data-st="mono">${mb.far}<g data-p="mono"></g>${mb.near}</g>`);

  return k.figureSvg({
    width: F3.W, height: F3.H,
    label: "A sorting tower for candidate SNPs on a four-post frame. A hopper at the top holds the putative SNPs; a perforated screen under it drops the ones whose reads are too shallow; a stepped chute carries the false SNPs between genome copies out to a reject bin; a sieve drum under the deck stands for Sanger validation; and the survivors go into a plex tray of wells on the bench, with a gate bar for the call rate and a drawer for markers that turn out the same in every line.",
    body: o.join(""),
  });
}

/* ================ Figure 4: the bin-map plotter and breeding clock ======== */
/* Chapters 5, 9 and 10. A pen plotter draws a recombination bin map on a chart
   bed while a geared clock turns once per breeding cycle. A magazine of marker
   cartridges says how many markers the species needs. */

export const F4 = { W: 780, H: 460 };
const A4 = { x: -152, y: -74, w: 292, d: 166, r: 9 };
export const LANE_W = 4;
export const CHART = { x: -126, y: -48, w: 160, d: 84, z: 20 };
export const PEN = { from: -126, to: 34, y: -40 };
export const ROLL = { x: 44, cy: 10, cz: 30, r: 11, len: 34 };
export const CLOCK = [94, 30];
export const GEARS = [[48, -56, 14], [78, -64, 10], [102, -54, 7]];
export const MAG = { x: -134, y: 48, w: 132, d: 28, r: 2 };
export const SOCKETS = 12;
export const POT = [16, 62];

export const Q4 = k.fitProjection(
  [...k.boxCorners(A4, -16, 0), [CHART.x, CHART.y, CHART.z + 38], [CHART.x + CHART.w, CHART.y + CHART.d, CHART.z + 38],
   [CLOCK[0] + 30, CLOCK[1], 20], [GEARS[1][0], GEARS[1][1], 20], [MAG.x, MAG.y + MAG.d, 28]],
  F4.W, F4.H, { pad: 14, azimuth: 50, elevation: 35 },
);

export function plotterClock() {
  const P = Q4, at = (p) => k.iso(p, P);
  const o = [bench(P, A4, { label: { x: A4.x + 12, y: A4.y + A4.d - 20, w: 48, d: 13, r: 2 } })];

  /* --- chart bed: a platen with a paper sheet and its own rulings --- */
  const c = [];
  const bed = { x: CHART.x - 8, y: CHART.y - 8, w: CHART.w + 16, d: CHART.d + 16, r: 4 };
  c.push(S(k.slabOf(bed, 0, CHART.z, P, 5, 0.8), {
    tone: "mid", inner: L(k.sideSeam(bed, CHART.z - 6, P, 5), { tone: "faint" }),
  }));
  const paper = { x: CHART.x, y: CHART.y, w: CHART.w, d: CHART.d, r: 1.5 };
  c.push(S(k.slabOf(paper, CHART.z, 1.2, P, 3), { tone: "hi", crease: "none" }));
  c.push(L(k.planOutline(k.insetPlan(paper, 4), CHART.z + 1.2, P, 3), { tone: "faint" }));
  c.push(D(k.corners(bed, 8).map((p) => at([p[0], p[1], CHART.z])), { size: 0.5 }));
  const lanes = 6;
  let lg = "";
  for (let i = 0; i < lanes; i++) {
    const y = CHART.y + 10 + i * ((CHART.d - 20) / (lanes - 1));
    for (const e of [0, LANE_W])
      lg += k.lineOnTop([CHART.x + 4, y + e], [CHART.x + CHART.w - 4, y + e], CHART.z + 1.2, P);
  }
  c.push(L(lg, { tone: "faint" }));
  const ct = k.topTicks(CHART.x + 6, CHART.x + CHART.w - 6, (CHART.w - 12) / 24, 4, CHART.y + 2.2, CHART.z + 1.2, [1.6, 3], P);
  c.push(L(ct.minor, { tone: "lo" }), L(ct.major, { tone: "mid" }));
  c.push(`<g data-p="bins"></g>`);
  o.push(`<g data-st="chart">${c.join("")}</g>`);

  /* --- take-up roller: the paper leaves the bed over it --- */
  const rl = [];
  for (const y of [ROLL.cy - ROLL.len / 2 - 4, ROLL.cy + ROLL.len / 2]) {
    const blk = { x: ROLL.x - 7, y, w: 14, d: 5, r: 1.4 };
    rl.push(S(k.slabOf(blk, 0, ROLL.cz - ROLL.r + 3, P, 3, 0.5), {
      tone: "mid", inner: L(k.sideSeam(blk, ROLL.cz - ROLL.r - 6, P, 3), { tone: "faint" }),
    }));
  }
  const nr = 7;
  for (let i = 0; i < nr; i++) {
    const y = ROLL.cy - ROLL.len / 2 + (i * ROLL.len) / (nr - 1);
    const f = Math.sqrt(Math.max(0, 1 - ((i - (nr - 1) / 2) / ((nr - 1) / 2)) ** 2));
    const ww = 2 * ROLL.r * (0.5 + 0.5 * f);
    rl.push(S(k.slabOf({ x: ROLL.x - ww / 2, y: y - 1.8, w: ww, d: 3.6, r: 1.4 },
      ROLL.cz - ROLL.r * (0.3 + 0.3 * f), ROLL.r * (0.8 + 0.5 * f), P, 6, 0.3),
      { tone: i % 3 === 0 ? "hi" : "mid", crease: "none" }));
  }
  rl.push(knob(P, ROLL.x, ROLL.cy + ROLL.len / 2 + 10, ROLL.cz - 4, 4.6, 3.4));
  o.push(`<g data-st="roll">${rl.join("")}</g>`);

  /* --- pen carriage on a gantry --- */
  const g = [];
  for (const x of [PEN.from - 8, PEN.to + 8]) {
    g.push(post(P, x, PEN.y, CHART.z, CHART.z + 32, 3, 5.2));
  }
  const beam = { x: PEN.from - 8, y: PEN.y - 3.4, w: PEN.to - PEN.from + 16, d: 6.8, r: 2 };
  g.push(S(k.slabOf(beam, CHART.z + 28, 5, P, 4, 0.5), { tone: "mid" }));
  const bt = k.topTicks(beam.x + 6, beam.x + beam.w - 6, (beam.w - 12) / 16, 4, beam.y + 0.8, CHART.z + 33, [1.4, 2.8], P);
  g.push(L(bt.minor, { tone: "lo" }), L(bt.major, { tone: "mid" }));
  g.push(D([at([beam.x + 3, PEN.y, CHART.z + 33]), at([beam.x + beam.w - 3, PEN.y, CHART.z + 33])], { size: 0.45 }));
  g.push(`<g data-p="carriage"></g>`);
  o.push(`<g data-st="gantry">${g.join("")}</g>`);

  /* --- marker magazine: sockets holding cartridges of different heights --- */
  const m = [];
  m.push(S(k.slabOf(MAG, 0, 5, P, 3, 0.5), { tone: "mid", inner: L(k.sideSeam(MAG, 3, P, 3), { tone: "faint" }) }));
  for (const w of [
    { x: MAG.x, y: MAG.y, w: MAG.w, d: 3, r: 1 },
    { x: MAG.x, y: MAG.y, w: 3, d: MAG.d, r: 1 },
    { x: MAG.x + MAG.w - 3, y: MAG.y, w: 3, d: MAG.d, r: 1 },
  ]) m.push(S(k.slabOf(w, 5, 7, P, 2, 0.3), { tone: "mid" }));
  let sk = "";
  for (let i = 0; i < SOCKETS; i++)
    sk += k.ring(MAG.x + 9 + i * ((MAG.w - 18) / (SOCKETS - 1)), MAG.y + MAG.d / 2, 3.4, 5, P, 14) + "Z";
  m.push(`<path class="plug" d="${sk}"/>`);
  m.push(`<g data-p="carts"></g>`);
  m.push(S(k.slabOf({ x: MAG.x, y: MAG.y + MAG.d - 3, w: MAG.w, d: 3, r: 1 }, 5, 7, P, 2, 0.3), { tone: "mid" }));
  const mt = k.topTicks(MAG.x + 9, MAG.x + MAG.w - 9, (MAG.w - 18) / (SOCKETS - 1), 3, MAG.y + MAG.d - 2.4, 12, [1.6, 3], P);
  m.push(L(mt.minor, { tone: "lo" }), L(mt.major, { tone: "mid" }));
  m.push(D([at([MAG.x + 1.5, MAG.y + MAG.d / 2, 12]), at([MAG.x + MAG.w - 1.5, MAG.y + MAG.d / 2, 12])], { size: 0.45 }));
  o.push(`<g data-st="mag">${m.join("")}</g>`);

  /* --- pen pot: four spare pens in a stand --- */
  const pp = [], [px, py] = POT;
  pp.push(S(k.cylinder(px, py, 11, 0, 4, P, 32), { tone: "lo" }));
  pp.push(S(k.cylinder(px, py, 9.4, 4, 9, P, 32, 0.5), { tone: "mid" }));
  pp.push(L(k.sideArc(px, py, 9.4, 10, P, 22), { tone: "faint" }));
  const pens = byDepth(P, [[px - 4, py - 3], [px + 4, py - 3], [px - 4, py + 4], [px + 4, py + 4]]);
  pens.forEach(([x, y], i) => {
    pp.push(S(k.cylinder(x, y, 1.8, 13, 16 + i * 2.6, P, 14), { tone: i === 3 ? "hi" : "mid", crease: "none" }));
    pp.push(S(k.cylinder(x, y, 2.3, 29 + i * 2.6, 2.4, P, 14), { tone: "mid" }));
  });
  o.push(`<g data-st="pot">${pp.join("")}</g>`);

  /* --- gear train, with a tie bracket down to the clock --- */
  const gr = [];
  GEARS.forEach(([gx, gy, r], i) => {
    gr.push(S(k.cylinder(gx, gy, r + 1.4, 0, 4, P, 36), { tone: "lo" }));
    gr.push(`<g data-gear="${i}">`);
    gr.push(S(k.cylinder(gx, gy, r, 4, 6, P, 44, 0.4), { tone: "mid" }));
    gr.push(L(k.knurl(gx, gy, r, 4, 10, Math.round(r * 2.2), P, 0.9), { tone: "lo" }));
    gr.push(L(k.sideArc(gx, gy, r, 10, P, 24), { tone: "faint" }));
    gr.push(L(k.ring(gx, gy, r * 0.5, 10, P, 24), { tone: "faint" }));
    gr.push(S(k.cylinder(gx, gy, 2.4, 10, 3, P, 18), { tone: "mid" }));
    gr.push(D([at([gx, gy, 13])], { size: 0.5 }));
    gr.push(`</g>`);
  });
  const tie = { x: GEARS[2][0] - 3, y: GEARS[2][1], w: 6, d: CLOCK[1] - 29 - GEARS[2][1], r: 1.6 };
  gr.push(S(k.slabOf(tie, 3, 3.4, P, 2, 0.3), { tone: "mid", crease: "none" }));
  gr.push(D([at([tie.x + 3, tie.y + 3, 6.4]), at([tie.x + 3, tie.y + tie.d - 3, 6.4])], { size: 0.45 }));
  o.push(`<g data-st="gears">${gr.join("")}</g>`);

  /* --- the breeding clock: a hand that goes round once per cycle --- */
  const dg = dial(P, CLOCK[0], CLOCK[1], 8, 28, { ticks: 40, every: 4, slot: "hand" });
  o.push(`<g data-st="clock">`,
    S(k.slabOf({ x: CLOCK[0] - 25, y: CLOCK[1] - 25, w: 50, d: 50, r: 9 }, 0, 8, P, 8, 0.8), { tone: "mid" }),
    dg.svg, `<g data-p="years"></g>`, `</g>`);

  return k.figureSvg({
    width: F4.W, height: F4.H,
    label: "A pen plotter drawing a recombination bin map on a chart bed, with a take-up roller and a pot of spare pens, beside a geared clock whose hand goes round once per breeding cycle. A magazine of marker cartridges on the bench says how many markers the species needs, and the lit gear is the breeding method you chose.",
    body: o.join(""),
  });
}
