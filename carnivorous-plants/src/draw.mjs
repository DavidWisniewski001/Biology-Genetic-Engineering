// Shared drawing parts, built on the anatomy kit.
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as G from "./vendor/anatomy/lathe.mjs";
export { k, G };
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a, b, t) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(mix(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, "0")).join(""); };
const lit = (h, f) => "rgb(" + hex(h).map((v) => Math.round(clamp(v * f, 0, 255))).join(",") + ")";
export const S = (paths, tone = "mid", cls = "", extra = {}) => k.solidSvg(paths, { tone, className: cls, ...extra });
export const Ln = (d, tone = "lo", extra = {}) => k.lineSvg(d, { tone, ...extra });
export const cls = (name, s) => `<g class="${name}">${s}</g>`;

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
    const s = { x: plan.x + 18, y: plan.y + plan.d - 15, w: plan.w - 36, d: 7, r: 1 };
    o.push(S(k.slabOf(s, 0, 0.6, P, 3), "lo", "", { crease: "none" }));
    const t = k.topTicks(s.x + 4, s.x + s.w - 4, 4, 5, s.y, 0.6, [2, 3.8], P);
    o.push(Ln(t.minor), Ln(t.major, "mid"));
  }
  return o.join("");
}
// a post on a collar
export const post = (P, x, y, z0, z1, r = 3) => S(k.cylinder(x, y, r + 3, z0, 1.6, P, 24)) + S(k.cylinder(x, y, r + 1.6, z0 + 1.6, 3, P, 24)) + S(k.cylinder(x, y, r, z0 + 4.6, z1 - z0 - 4.6, P, 20), "mid", "", { crease: "none" }) + S(k.cylinder(x, y, r + 0.8, z1, 2, P, 20));

// face-up dial on a pedestal; frac 0..1 over 300 degrees; zones: [{from,to,cls}]
const SWEEP = (300 * Math.PI) / 180, A0 = -SWEEP / 2;
export const dialAt = (x, y, r, f, z, P) => { const a = A0 + SWEEP * f; return [x + Math.sin(a) * r * 0.707 + -Math.cos(a) * r * 0.707, y - Math.sin(a) * r * 0.707 - Math.cos(a) * r * 0.707, z]; };
export function dial(P, x, y, { r = 21, h = 16, zones = [], ticks = 30, every = 5 } = {}) {
  const z = h + 8, o = [];
  o.push(S(k.cylinder(x, y, r * 0.62, 0, 2.4, P, 40)), S(k.cylinder(x, y, r * 0.42, 2.4, h - 2.4, P, 36), "mid", "", { inner: Ln(k.sideArc(x, y, r * 0.42, h * 0.55, P, 24), "faint") }));
  o.push(S(k.cylinder(x, y, r, h, 8, P, 64, 0.8), "hi", "", { crease: "lo", inner: Ln(k.sideArc(x, y, r, h + 4.6, P, 40), "faint") }));
  o.push(Ln(k.knurl(x, y, r, h + 4.6, z, 84, P, 0.3)), Ln(k.ring(x, y, r - 2, z, P, 64)));
  const pt = (f, rr) => k.iso(dialAt(x, y, rr, f, z, P), P);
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
  const z = h + 8.6, t = k.iso(dialAt(x, y, r - 5, clamp(f, 0, 1), z, P), P), b = k.iso(dialAt(x, y, -4, clamp(f, 0, 1), z, P), P);
  return `<path class="needle" d="${k.pathOf([b, t])}"/>` + S(k.cylinder(x, y, 2, z - 0.6, 1.4, P, 18), "mid");
}
// upright glass gauge with a coloured column, a scale board behind and a lit collar at the mark
export function tube(P, x, y, frac, { h = 96, r = 7, mark = null, liquid = "c-water", board = true } = {}) {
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
  if (mark !== null) { const zz = z + clamp(mark, 0, 1) * h; o.push(cls("c-mark", S(k.cylinder(x, y, r + 1.4, zz - 1, 2, P, 32), "mid") )); }
  return o.join("");
}
export const tubeTop = (x, y, f, { h = 96 } = {}) => [x, y, 8 + clamp(f, 0, 1) * h];

// ---- quads with two-sided colour, for leaves, traps and the bladder
export function mesh(quads, P, { lo = 0.74, span = 0.36 } = {}) {
  const V = G.viewOf(P), Lt = G.lightOf(P);
  return quads.map((q) => {
    const [a, b, c, d] = q.p, n0 = G.cross3(G.sub3(c, a), G.sub3(d, b)), len = G.len3(n0);
    if (len < 1e-6) return null;
    let n = G.mul3(n0, 1 / len);
    if (q.up && G.dot3(n, q.up) < 0) n = G.mul3(n, -1);
    const front = G.dot3(n, V) > 0, nn = front ? n : G.mul3(n, -1);
    const f = lo + span * Math.max(0, G.dot3(nn, Lt));
    const col = lit(front ? q.front : q.back, f);
    const mid = G.mul3(G.add3(G.add3(a, b), G.add3(c, d)), 0.25);
    return { z: G.dot3(mid, V) + (q.bias || 0), s: `<path d="${k.pathOf(q.p.map((p) => k.iso(p, P)), true)}" fill="${col}" stroke="${col}" stroke-width=".7"${q.o ? ` opacity="${q.o}"` : ""}/>` };
  }).filter(Boolean);
}
export const paint = (items) => items.sort((a, b) => a.z - b.z).map((i) => i.s).join("");
export const GREEN = "#a8c848", GREEN2 = "#7ea03a", RED = "#c22a3c", RED2 = "#e0596a";

const curve = ([a, m, b]) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${(2 * m[0] - (a[0] + b[0]) / 2).toFixed(1)} ${(2 * m[1] - (a[1] + b[1]) / 2).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
// one snap trap. o: middle of the hinge, h: unit vector along the hinge, n: unit "up", shut 0 open, 1 loosely shut, 2 sealed
export function trapItems(P, { o, h, n, L = 44, H = 44, shut = 0, nu = 14, nv = 7, cilia = 13, red = 1, tint = 1, hairs = false, bent = -1 }) {
  const s = G.cross3(n, h), items = [], V = G.viewOf(P);
  const a = Math.min(shut, 1), b = Math.max(0, shut - 1);
  const mean = mix(mix(34, 80, a), 90, b), bend = mix(mix(-26, 62, a), 44, b);
  const out = (u) => H * (1 - Math.abs(u) ** 2.6) ** 0.45;
  const at = (side, u, v) => {
    const reach = v * out(u); let lat = 0, up = 0; const N = 8;
    for (let i = 0; i < N; i++) { const t = ((i + 0.5) / N) * v, ph = ((mean + bend * (t - 0.5)) * Math.PI) / 180; lat += (Math.cos(ph) * reach) / N; up += (Math.sin(ph) * reach) / N; }
    const ph = ((mean + bend * (v - 0.5)) * Math.PI) / 180;
    const p = [0, 1, 2].map((i) => o[i] + h[i] * L * u + s[i] * side * lat + n[i] * up);
    const inn = [0, 1, 2].map((i) => n[i] * Math.cos(ph) - s[i] * side * Math.sin(ph));
    const tan = [0, 1, 2].map((i) => n[i] * Math.sin(ph) + s[i] * side * Math.cos(ph));
    return { p, inn, tan };
  };
  const near = G.dot3(s, V) > 0 ? 1 : -1; // side of the lobe closer to the viewer
  const quads = [], g1 = mixHex("#b9b27a", GREEN, tint), g2 = mixHex("#8f8a5a", GREEN2, tint), rd = mixHex(g1, RED, red * tint);
  const U = (i) => { const t = -1 + (2 * i) / nu; return Math.sin((t * Math.PI) / 2) * 0.999; };
  for (const side of [-1, 1]) for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
    const u0 = U(i), u1 = U(i + 1), v0 = j / nv, v1 = (j + 1) / nv, vm = (v0 + v1) / 2;
    const c = at(side, (u0 + u1) / 2, vm);
    quads.push({ side, p: [at(side, u0, v0).p, at(side, u1, v0).p, at(side, u1, v1).p, at(side, u0, v1).p], up: c.inn, front: vm > 0.86 ? g1 : mixHex(rd, mixHex(g1, RED2, red * tint), Math.max(0, vm - 0.5) * 0.9), back: mixHex(g2, g1, vm) });
  }
  const ms = quads.map((q) => mesh([q], P)[0]); ms.forEach((m, i) => { if (m) { m.near = quads[i].side === near; items.push(m); } });
  const ang = (mix(26, 34, a) * Math.PI) / 180;
  for (const side of [-1, 1]) for (let i = 0; i < cilia; i++) {
    const u = -0.86 + (1.72 * (i + (side > 0 ? 0.5 : 0))) / cilia, e = at(side, u, 1), len = H * 0.34 * (1 - 0.35 * u * u);
    const dir = (t) => G.add3(G.mul3(e.tan, Math.cos(ang * t)), G.mul3(e.inn, Math.sin(ang * t)));
    const m = G.add3(e.p, G.mul3(dir(0.4), len * 0.5)), t = G.add3(m, G.mul3(dir(1.6), len * 0.5));
    items.push({ near: side === near, z: G.dot3(m, V), s: `<path class="cilia" d="${curve([e.p, m, t].map((p) => k.iso(p, P)))}" style="stroke-width:${H > 30 ? 1.7 : 0.7}"/>` });
  }
  const hairAt = [];
  if (hairs) [[-1, -0.34, 0.42], [-1, 0, 0.62], [-1, 0.34, 0.42], [1, -0.34, 0.42], [1, 0, 0.62], [1, 0.34, 0.42]].forEach(([side, u, v], i) => {
    const e = at(side, u, v), lean = i === bent ? 0.9 : 0, dir = G.unit3(G.add3(e.inn, G.mul3(h, lean))), t = G.add3(e.p, G.mul3(dir, 9)); hairAt.push(t);
    items.push({ near: side === near, z: G.dot3(t, V) + 1.5, s: `<path class="hair${i === bent ? " on" : ""}" d="${k.pathOf([k.iso(e.p, P), k.iso(t, P)])}"/>` });
  });
  return { items, at, hairAt, near };
}
// flat winged stalk from a to b
export function stalk(P, a, b, w0, w1, sag = 0, tint = 1) {
  const quads = [], N = 6, d = G.unit3(G.sub3(b, a)), s = G.unit3(G.cross3([0, 0, 1], d)), col = mixHex("#a8a26a", GREEN, tint);
  const c = (t) => G.add3(G.lerp3(a, b, t), [0, 0, sag * 4 * t * (1 - t)]);
  const w = (t) => mix(w0, w1, t) * (0.55 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.8);
  for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
    const t0 = i / N, t1 = (i + 1) / N, e = (t) => G.add3(G.add3(c(t), G.mul3(s, side * w(t))), [0, 0, w(t) * 0.35]);
    quads.push({ p: [c(t0), c(t1), e(t1), e(t0)], up: [0, 0, 1], front: side > 0 ? col : mixHex(col, GREEN2, 0.35), back: GREEN2 });
  }
  return mesh(quads, P);
}
const ZF = (x, y, z) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
// potted flytrap. tint 0..1 is leaf health
export function plant(P, x, y, z, { size = 1, tint = 1, red = 1, shut = 0.15, leaves = 6, turn = 0.2, potCls = "c-pot" } = {}) {
  const r = 13 * size, hp = 17 * size, F = ZF(x, y, z), o = [];
  o.push(cls(potCls, S(G.solidOf([[0, r * 0.72], [hp * 0.8, r * 0.95], [hp * 0.8, r * 1.08], [hp, r * 1.12]], F, P), "mid")));
  o.push(cls("c-soil", S(k.cylinder(x, y, r * 0.98, z + hp - 0.4, 0.8, P, 32), "lo")));
  const items = [], zc = z + hp + 1;
  for (let i = 0; i < leaves; i++) {
    const a = turn + (i / leaves) * Math.PI * 2, d = [Math.cos(a), Math.sin(a), 0], rise = (i % 2 ? 0.75 : 0.35);
    const len = r * (i % 2 ? 0.85 : 1.15), from = [x + d[0] * 1.5, y + d[1] * 1.5, zc], to = [x + d[0] * len, y + d[1] * len, zc + len * rise];
    items.push(...stalk(P, from, to, 1.5 * size, 2.6 * size, 1.5 * size, tint));
    const dir = G.unit3([d[0], d[1], rise * 0.6]), side = G.unit3(G.cross3([0, 0, 1], dir)), n = G.cross3(dir, side), L = 6 * size;
    items.push(...trapItems(P, { o: G.add3(to, G.mul3(dir, L)), h: dir, n, L, H: 6.4 * size, shut: shut + (i === 2 ? 0.7 : 0), nu: 6, nv: 2, cilia: 6, tint, red }).items);
  }
  o.push(paint(items)); return o.join("");
}
export const poly = (P, pts, c, extra = "") => `<path class="${c}" d="${k.pathOf(pts.map((p) => k.iso(p, P)), true)}" ${extra}/>`;
export const rect = (p, z) => [[p.x, p.y, z], [p.x + p.w, p.y, z], [p.x + p.w, p.y + p.d, z], [p.x, p.y + p.d, z]];
