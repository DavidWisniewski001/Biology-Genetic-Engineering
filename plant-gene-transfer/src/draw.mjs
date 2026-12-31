// Shared bench parts, built on the anatomy kit. No model numbers live here.
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as G from "./vendor/anatomy/lathe.mjs";
export { k, G };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, "0")).join(""); };
export const S = (paths, tone = "mid", cls = "", extra = {}) => k.solidSvg(paths, { tone, className: cls, ...extra });
export const Ln = (d, tone = "lo", extra = {}) => k.lineSvg(d, { tone, ...extra });
export const cls = (name, s) => `<g class="${name}">${s}</g>`;
export const poly = (P, pts, c, extra = "") => `<path class="${c}" d="${k.pathOf(pts.map((p) => k.iso(p, P)), true)}" ${extra}/>`;
export const rect = (p, z) => [[p.x, p.y, z], [p.x + p.w, p.y, z], [p.x + p.w, p.y + p.d, z], [p.x, p.y + p.d, z]];
const ZF = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
export { ZF };

// ---- the bench every figure stands on: plate, feet, corner screws, a ruler strip
export function bench(P, plan, { h = 12, foot = 5, strip = true } = {}) {
  const o = [`<path class="iso-halo" d="${k.haloOf(plan, -h - foot, h, P)}"/>`];
  const byD = (l) => [...l].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  for (const [x, y] of byD(k.corners(plan, 20))) {
    o.push(S(k.cylinder(x, y, 7, -h - foot, 1.6, P, 28), "lo"), S(k.cylinder(x, y, 5.4, -h - foot + 1.6, foot - 1.6, P, 28)));
  }
  o.push(S(k.slabOf(plan, -h, h, P, 8, 1.6), "mid", "", { inner: Ln(k.sideSeam(plan, -h / 2, P, 8), "faint") }));
  o.push(Ln(k.planOutline(k.insetPlan(plan, 5), 0, P), "lo"));
  const sc = k.corners(plan, 10);
  o.push(Ln(sc.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join("")), k.dotsSvg(sc.map(([x, y]) => k.iso([x, y, 0], P)), { size: 0.6 }));
  if (strip) {
    const s = { x: plan.x + 18, y: plan.y + plan.d - 14, w: plan.w - 36, d: 7, r: 1 };
    o.push(S(k.slabOf(s, 0, 0.6, P, 3), "lo", "", { crease: "none" }));
    const t = k.topTicks(s.x + 4, s.x + s.w - 4, 4, 5, s.y, 0.6, [2, 3.8], P);
    o.push(Ln(t.minor), Ln(t.major, "mid"));
  }
  return o.join("");
}

// ---- a post on a collar
export const post = (P, x, y, z0, z1, r = 3) =>
  S(k.cylinder(x, y, r + 3, z0, 1.6, P, 24)) + S(k.cylinder(x, y, r + 1.6, z0 + 1.6, 3, P, 24)) +
  S(k.cylinder(x, y, r, z0 + 4.6, z1 - z0 - 4.6, P, 20), "mid", "", { crease: "none" }) + S(k.cylinder(x, y, r + 0.8, z1, 2, P, 20));

// ---- a label plate with three rule lines, screwed to a face
export function plate(P, plan, z, lines = 3) {
  const o = [S(k.slabOf(plan, z, 0.9, P, 2, 0.3), "lo", "", { crease: "none" })];
  let d = "";
  for (let i = 1; i <= lines; i++) {
    const y = plan.y + (plan.d * i) / (lines + 1);
    d += k.lineOnTop([plan.x + 3, y], [plan.x + plan.w - 3 - (i === lines ? plan.w * 0.3 : 0), y], z + 0.9, P);
  }
  o.push(Ln(d, "faint", { free: true }));
  const c = k.corners(plan, 2.6);
  o.push(k.dotsSvg(c.map(([x, y]) => k.iso([x, y, z + 0.9], P)), { size: 0.45 }));
  return o.join("");
}

// ---- face-up dial on a pedestal; frac 0..1 over 300 degrees
const SWEEP = (300 * Math.PI) / 180, A0 = -SWEEP / 2;
export const dialAt = (x, y, r, f, z) => { const a = A0 + SWEEP * f; return [x + Math.sin(a) * r * 0.707 - Math.cos(a) * r * 0.707, y - Math.sin(a) * r * 0.707 - Math.cos(a) * r * 0.707, z]; };
export function dial(P, x, y, { r = 21, h = 16, zones = [], ticks = 30, every = 5 } = {}) {
  const z = h + 8, o = [];
  o.push(S(k.cylinder(x, y, r * 0.62, 0, 2.4, P, 40)), S(k.cylinder(x, y, r * 0.42, 2.4, h - 2.4, P, 36), "mid", "", { inner: Ln(k.sideArc(x, y, r * 0.42, h * 0.55, P, 24), "faint") }));
  o.push(S(k.cylinder(x, y, r, h, 8, P, 64, 0.8), "hi", "", { crease: "lo", inner: Ln(k.sideArc(x, y, r, h + 4.6, P, 40), "faint") }));
  o.push(Ln(k.knurl(x, y, r, h + 4.6, z, 84, P, 0.3)), Ln(k.ring(x, y, r - 2, z, P, 64)));
  const pt = (f, rr) => k.iso(dialAt(x, y, rr, f, z), P);
  for (const q of zones) {
    const n = 24, a = [], b = [];
    for (let i = 0; i <= n; i++) { const f = mix(q.from, q.to, i / n); a.push(pt(f, r - 3)); b.unshift(pt(f, r - 6.4)); }
    o.push(`<path class="${q.cls}" d="${k.pathOf([...a, ...b], true)}"/>`);
  }
  let mi = "", ma = "";
  for (let i = 0; i <= ticks; i++) { const f = i / ticks, big = i % every === 0; const d = k.pathOf([pt(f, r - 2), pt(f, r - (big ? 6.6 : 4.4))]); big ? (ma += d) : (mi += d); }
  o.push(Ln(mi), Ln(ma, "mid"));
  return o.join("");
}
export function needle(P, x, y, f, { r = 21, h = 16 } = {}) {
  const z = h + 8.6, t = k.iso(dialAt(x, y, r - 5, clamp(f, 0, 1), z), P), b = k.iso(dialAt(x, y, -4, clamp(f, 0, 1), z), P);
  return `<path class="needle" d="${k.pathOf([b, t])}"/>` + S(k.cylinder(x, y, 2, z - 0.6, 1.4, P, 18), "mid");
}

// ---- upright glass column with a scale board behind it
export function column(P, x, y, frac, { h = 96, r = 7, mark = null, liquid = "c-stain", board = true, marks = [] } = {}) {
  const o = [], z = 8, top = z + h;
  if (board) {
    const pl = { x: x - r - 9, y: y - 9, w: 3, d: 22, r: 0.6 };
    o.push(S(k.slabOf(pl, 0, top + 8, P, 2, 0.4), "lo"));
    const X = pl.x + 3; let a = "", b = "";
    for (let i = 0; i <= 20; i++) { const zz = z + (h * i) / 20, big = i % 5 === 0; const d = k.segment([X, pl.y + pl.d, zz], [X, pl.y + pl.d - (big ? 8 : 4.5), zz], P); big ? (b += d) : (a += d); }
    o.push(Ln(a), Ln(b, "mid"));
  }
  o.push(S(k.cylinder(x, y, r + 5, 0, 3, P, 36)), S(k.cylinder(x, y, r + 2.4, 3, z - 3, P, 32), "mid", "", { inner: "" }), Ln(k.knurl(x, y, r + 2.4, 3, z, 40, P)));
  const c = clamp(frac, 0, 1) * h;
  if (c > 0.3) o.push(cls(liquid, S(k.cylinder(x, y, r - 1.4, z, c, P, 28), "mid")));
  o.push(cls("c-glass", S(k.cylinder(x, y, r, z, h, P, 30), "mid", "", { crease: "none" })));
  o.push(S(k.cylinder(x, y, r + 1.8, top, 5, P, 30)), S(k.cylinder(x, y, 2.4, top + 5, 3, P, 18)));
  for (const m of [mark, ...marks].filter((v) => v !== null && v !== undefined)) {
    const mm = typeof m === "number" ? { at: m, cls: "c-mark" } : m;
    const zz = z + clamp(mm.at, 0, 1) * h;
    o.push(cls(mm.cls, S(k.cylinder(x, y, r + 1.4, zz - 1, 2, P, 32), "mid")));
  }
  return o.join("");
}
export const columnTop = (x, y, f, { h = 96 } = {}) => [x, y, 8 + clamp(f, 0, 1) * h];

// ---- a Petri dish: base ring, medium, lid lip. `fill` is the medium class.
export function petri(P, x, y, z, r, { fill = "c-agar", lid = false, deep = 4.2 } = {}) {
  const F = ZF(x, y, z), o = [];
  o.push(cls("c-glass", S(G.solidOf([[0, r], [deep + 1.6, r], [deep + 1.6, r - 1.1], [0, r - 1.1]], F, P), "mid", "", { crease: "none" })));
  o.push(cls(fill, S(k.cylinder(x, y, r - 1.2, z + 0.4, deep * 0.72, P, 48), "mid", "", { crease: "faint" })));
  o.push(Ln(k.ring(x, y, r - 1.2, z + 0.4 + deep * 0.72, P, 48), "faint"));
  if (lid) o.push(cls("c-glass", S(G.solidOf([[deep + 2.4, r + 0.9], [deep + 6.4, r + 0.9], [deep + 6.4, 0]], F, P), "hi", "", { crease: "none" })));
  o.push(Ln(k.ring(x, y, r, z + deep + 1.6, P, 48), "lo"));
  return o.join("");
}

// ---- a tapered microcentrifuge tube standing in a rack hole
export function vial(P, x, y, z, { r = 5, h = 17, fill = 0, liquid = "c-stain", cap = true } = {}) {
  const F = ZF(x, y, z), o = [];
  const body = [[0, 0], [h * 0.42, r * 0.92], [h * 0.52, r], [h, r], [h, r + 0.9], [h + 2.2, r + 0.9]];
  if (fill > 0) {
    const fh = h * clamp(fill, 0, 1);
    const prof = [[0, 0], [Math.min(fh, h * 0.5), Math.min(r, (Math.min(fh, h * 0.5) / (h * 0.5)) * r)], [fh, fh > h * 0.5 ? r * 0.94 : (fh / (h * 0.5)) * r]];
    o.push(cls(liquid, S(G.solidOf(prof, F, P), "mid", "", { crease: "none" })));
  }
  o.push(cls("c-glass", S(G.solidOf(body, F, P), "mid", "", { crease: "none" })));
  if (cap) o.push(S(k.cylinder(x, y, r + 1.2, z + h + 2.2, 2.6, P, 24), "mid"), Ln(k.knurl(x, y, r + 1.2, z + h + 2.2, z + h + 4.8, 20, P)));
  return o.join("");
}

// ---- a rack: a slab with a row of sunk holes
export function rack(P, plan, holes, { z = 0, hh = 7, r = 5.6 } = {}) {
  const o = [S(k.slabOf(plan, z, hh, P, 4, 0.8), "lo", "", { inner: Ln(k.sideSeam(plan, z + hh / 2, P, 4), "faint") })];
  let d = "";
  for (const [x, y] of holes) d += k.ring(x, y, r, z + hh, P, 24);
  o.push(Ln(d, "faint"));
  for (const [x, y] of holes) o.push(poly(P, k.circleRing(x, y, r, 24).map(([a, b]) => [a, b, z + hh - 1.4]), "hole"));
  return o.join("");
}

// ---- a flat upright panel (a screen, a film, a gel) standing in the x or y plane
export function panel(P, { at, along = "x", w, h, z = 0, t = 1.4, tone = "mid", cl = "" }) {
  const plan = along === "x" ? { x: at[0], y: at[1], w, d: t, r: 0.4 } : { x: at[0], y: at[1], w: t, d: w, r: 0.4 };
  return cls(cl, S(k.slabOf(plan, z, h, P, 3, 0.4), tone, "", { inner: Ln(k.sideSeam(plan, z + h / 2, P, 3), "faint") }));
}

// ---- a row of counting pegs on a ruler strip: `vals` are 0..1 heights
export function pegs(P, x0, y, n, vals, { pitch = 9, r = 3, hmax = 46, on = "c-mark" } = {}) {
  const o = [], plan = { x: x0 - 6, y: y - 7, w: pitch * (n - 1) + 12, d: 14, r: 2 };
  o.push(S(k.slabOf(plan, 0, 2.4, P, 2, 0.4), "lo"));
  const t = k.topTicks(x0, x0 + pitch * (n - 1), pitch, 5, plan.y, 2.4, [2, 3.6], P);
  o.push(Ln(t.minor), Ln(t.major, "mid"));
  for (let i = 0; i < n; i++) {
    const x = x0 + i * pitch, v = clamp(vals[i] ?? 0, 0, 1);
    o.push(S(k.cylinder(x, y, r + 1, 2.4, 1.2, P, 16), "lo"));
    if (v > 0.004) o.push(cls(on, S(k.cylinder(x, y, r, 3.6, v * hmax, P, 18), "mid", "", { crease: "none" })), S(k.cylinder(x, y, r + 0.7, 3.6 + v * hmax, 1.4, P, 18)));
  }
  return o.join("");
}

// ---- a numbered pin: a stalk from a 3-D point to a disc on the screen
export function pin(P, at, dx, dy, n) {
  const a = k.iso(at, P), b = [a[0] + dx, a[1] + dy];
  return `<g class="pin"><path d="${k.pathOf([a, b])}"/><circle class="tip" cx="${a[0].toFixed(1)}" cy="${a[1].toFixed(1)}" r="2.6"/><circle class="disc" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="11"/><text x="${b[0].toFixed(1)}" y="${(b[1] + 5).toFixed(1)}">${n}</text></g>`;
}
export const pinsOf = (P, list) => list.filter(Boolean).map(([at, dx, dy], i) => pin(P, at, dx, dy, i + 1)).join("");

// ---- small screen text drawn in the plane of a face
export const faceLabel = (P, at, z, text, { along = "x", size = 3.4, anchor = "middle", tone = "mid" } = {}) =>
  k.faceTextSvg(k.topMatrix(at, z, P, along), text, { size, anchor, tone });
