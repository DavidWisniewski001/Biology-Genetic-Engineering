import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as G from "./vendor/anatomy/lathe.mjs";
import { fifthRange, fifthGrade, hbGrade, hbRange, soil, gradient, audpc } from "./model.mjs";

export const W = 640;
const S = k.solidSvg, L = k.lineSvg, D = k.dotsSvg;
const rng = (seed) => () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const poly = (pts, P, style, extra = "") => `<path d="${k.pathOf(pts.map((q) => k.iso(q, P)), true)}" style="${style}" ${extra}/>`;
const line3 = (pts, P, style) => L(k.pathOf(pts.map((q) => k.iso(q, P)), false), style);
const dots3 = (pts, P, style) => D(pts.map((q) => k.iso(q, P)), style);
const byDepth = (list, P) => list.sort((a, b) => k.depthOf(a.at, P) - k.depthOf(b.at, P)).map((q) => q.svg).join("");
const tint = (cls, svg) => `<g class="${cls}">${svg}</g>`;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const cyl = (x, y, r, z, h, P, tone = "mid", n = 24, o = {}) => S(k.cylinder(x, y, r, z, h, P, n), { tone, ...o });
const box = (x, y, w, d, z, h, P, tone = "mid", o = {}) => S(k.slabOf({ x, y, w, d, r: o.r ?? 1 }, z, h, P, o.steps ?? 3, o.bevel ?? 0.4), { tone, ...o });
const sickMix = (s) => `color-mix(in srgb,var(--sick) ${Math.round(clamp(s, 0, 1) * 20) * 5}%,var(--leaf))`;

function feet(plan, z, P) {
  return byDepth(k.corners(plan, 16).map(([x, y]) => ({ at: [x, y, 0], svg: cyl(x, y, 7, z - 6, 1.6, P, "lo") + cyl(x, y, 5.4, z - 4.4, 4.4, P, "mid") })), P);
}
function screws(pts, z, P) {
  return L(pts.map(([x, y]) => k.ring(x, y, 2.2, z, P, 16)).join(""), { tone: "lo" }) + dots3(pts.map(([x, y]) => [x, y, z]), P, { size: 0.55 });
}

/* A leafy plant. sev: 0..1 share of its foliage diseased; wilt 0..1 collapses it. */
const HALF = [[0.05, 0.06], [0.16, 0.5], [0.34, 0.95], [0.55, 0.88], [0.78, 0.5], [0.93, 0.16]];
function plant(cx, cy, z, P, { h = 20, len = 15, wide = 5, n = 7, sev = 0, wilt = 0, seed = 1, mark = 0, skin = null }) {
  const rand = rng(seed * 7919 + 13), leaves = [], spin = rand() * 6.28;
  const H = h * (1 - 0.55 * wilt);
  for (let i = 0; i < n; i++) {
    const f = spin + i * 2.4 + rand() * 0.3, share = i / (n - 1), zb = z + H * (0.3 + 0.68 * share), l = len * (1.12 - 0.42 * share) * (0.9 + rand() * 0.2);
    const rise = (0.35 + 0.5 * share) * (1 - wilt) - 0.2 * wilt, droop = 0.55 + 0.5 * wilt;
    const c = Math.cos(f), s = Math.sin(f);
    const pt = (u, v) => [cx + c * (1 + l * u) - s * v * wide, cy + s * (1 + l * u) + c * v * wide, Math.max(z + 0.4, zb + l * (rise * u - droop * u * u))];
    const ring = [pt(0, 0), ...HALF.map(([u, v]) => pt(u, v)), pt(1, 0), ...[...HALF].reverse().map(([u, v]) => pt(u, -v))];
    const own = clamp(sev * (0.75 + rand() * 0.5) + (sev > 0.9 ? 0.2 : 0), 0, 1);
    const sk = skin ? skin(i, n) : null;
    let svg = poly(ring, P, `fill:${sk?.fill || sickMix(wilt > 0.5 ? 1 : own)}`, 'class="blade"');
    svg += L(k.pathOf([0, 0.3, 0.65, 1].map((u) => k.iso(pt(u, 0), P)), false), { className: "vein" });
    const spots = [[0.35, 0.4], [0.6, -0.35], [0.5, 0.15], [0.3, -0.5], [0.78, 0.1]];
    const r = own > 0.004 ? 0.55 + 1.3 * Math.sqrt(own) : 0;
    if (r) spots.slice(0, Math.ceil(own * 9) || 1).forEach(([u, v]) => { const q = k.iso(pt(u, v), P); svg += `<ellipse class="spot" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${r.toFixed(2)}" ry="${(r * 0.7).toFixed(2)}"/>`; });
    if (sk?.n) spots.slice(0, sk.n).forEach(([u, v]) => { const q = k.iso(pt(u, v), P); svg += `<ellipse cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" rx="${sk.r}" ry="${(sk.r * 0.72).toFixed(2)}" style="${sk.spot}"/>`; });
    if (mark && i === n - 1) { const q = k.iso(pt(0.55, 0), P); svg += `<circle class="spot" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.5"/>`; }
    leaves.push({ at: pt(0.55, 0), svg });
  }
  const front = k.depthOf([cx, cy, z + H * 0.6], P);
  leaves.sort((a, b) => k.depthOf(a.at, P) - k.depthOf(b.at, P));
  const back = leaves.filter((q) => k.depthOf(q.at, P) < front), fore = leaves.filter((q) => k.depthOf(q.at, P) >= front);
  return back.map((q) => q.svg).join("") + tint(wilt > 0.5 ? "dead" : "stem", cyl(cx, cy, 1.1, z, H, P, "mid", 8, { crease: "none" })) + fore.map((q) => q.svg).join("");
}

function wrap(H, label, body, P) {
  return `<svg class="iso-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><g class="scene"></g></svg>`;
}
const make = (H, scene, zoom) => ({ H, scene, zoom, html: (label) => wrap(H, label) });

/* ---------- 1. light table with two leaves and two rating bars ---------- */
export const lightTable = (() => {
  const T = { x: -150, y: -82, w: 300, d: 170, r: 8 }, X0 = -110, XW = 220, xOf = (s) => X0 + (XW * s) / 100;
  const P = k.fitProjection([...k.boxCorners(T, -26, 8), [-138, -70, 74]], W, 400, { pad: 18, azimuth: 52, elevation: 42 });
  const LEAF = [{ cx: -58, id: "a" }, { cx: 64, id: "b" }];
  const LY = [-62, 26], half = (u) => 31 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.85) * (1 + 0.03 * Math.sin(u * 40));
  const at = (c, u, v) => [c + v, LY[1] - (LY[1] - LY[0]) * u, 1.4];
  // each sample point of the leaf knows the growth value at which a lesion reaches it, so s% of the area is covered exactly
  const field = LEAF.map((_, j) => {
    const rand = rng(41 + j * 97), lesions = [], grid = [];
    while (lesions.length < 90) { const u = rand(), v = (rand() * 2 - 1) * 33; if (Math.abs(v) < half(u) * 0.95) lesions.push({ u, v, born: Math.pow(lesions.length / 90, 0.9) * 11 }); }
    for (let a = 0; a < 70; a++) for (let b = -26; b <= 26; b++) { const u = (a + 0.5) / 70, v = (b * 33) / 26; if (Math.abs(v) < half(u)) { let g = 1e9; for (const q of lesions) g = Math.min(g, q.born + Math.hypot((u - q.u) * 88, v - q.v)); grid.push(g); } }
    grid.sort((a, b) => a - b);
    return { lesions, grid, full: grid[grid.length - 1] + 1 };
  });
  const growthFor = (f, s) => (s <= 0 ? 0 : s >= 100 ? f.full : f.grid[Math.min(f.grid.length - 1, Math.floor((s / 100) * f.grid.length))]);
  const edge = (c) => { const r = []; for (let i = 0; i <= 40; i++) r.push(at(c, i / 40, half(i / 40))); for (let i = 40; i >= 0; i--) r.push(at(c, i / 40, -half(i / 40))); return r; };
  const BARS = [{ y: 40, d: 13 }, { y: 58, d: 13 }], TOP = 5;
  let base = `<path class="iso-halo" d="${k.haloOf(T, -26, 12, P)}"/>` + feet(T, -20, P);
  base += S(k.slabOf(T, -20, 14, P, 8, 0), { tone: "mid", inner: L(k.sideSeam(T, -13, P, 8), { tone: "faint" }) }) + S(k.slabOf(T, -6, 6, P, 8, 1.4), { tone: "mid" });
  for (let i = 0; i < 9; i++) base += L(k.segment([T.x + T.w, -50 + i * 5, -9], [T.x + T.w, -50 + i * 5, -17], P), { tone: "mid", free: true });
  const face = k.sideMatrix([-120, T.y + T.d], -8.5, P, "left");
  base += k.faceTextSvg(face, "{{leaf}}", { size: 4.4, tone: "mid" });
  base += G.disc ? S(G.disc(0, 5, 5, G.frameAlong([112, T.y + T.d, -13], [0, 1, 0]), P), { tone: "mid" }) + S(G.disc(0, 5, 5, G.frameAlong([128, T.y + T.d, -13], [0, 1, 0]), P), { tone: "mid" }) : "";
  base += screws(k.corners(T, 8), 0, P);
  const GL = { x: -128, y: -72, w: 256, d: 104, r: 4 };
  base += poly(k.ringOf(GL, 5).map(([x, y]) => [x, y, 0]), P, "fill:var(--glow);stroke:var(--anatomy-mid);stroke-width:.6") + L(k.planOutline(k.insetPlan(GL, 3), 0, P), { tone: "faint" });
  base += L([-90, -60, -30, 0, 30, 60, 90].map((x) => k.lineOnTop([x, GL.y + 3], [x, GL.y + GL.d - 3], 0, P)).join(""), { tone: "faint" });
  let clips = LEAF.map((q) => `<clipPath id="lf-${q.id}"><path d="${k.pathOf(edge(q.cx).map((p) => k.iso(p, P)), true)}"/></clipPath>`).join("");
  const veins = (c) => { let d = k.pathOf([0, 0.25, 0.5, 0.75, 1].map((u) => k.iso(at(c, u, 0), P)), false); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { const u = i / 9, e = Math.min(0.99, u + 0.1); d += k.pathOf([k.iso(at(c, u, 0), P), k.iso(at(c, u + 0.045, s * half(e) * 0.5), P), k.iso(at(c, e, s * half(e)), P)], false); } return L(d, { className: "vein" }); };
  const clipParts = (c) => box(c - 9, LY[1] - 1, 18, 7, 0, 4, P, "mid") + dots3([[c - 5, LY[1] + 2.5, 4], [c + 5, LY[1] + 2.5, 4]], P, { size: 0.5 }) + cyl(c, LY[1] + 2.5, 2.4, 4, 3, P, "mid", 16) + L(k.knurl(c, LY[1] + 2.5, 2.4, 4, 7, 16, P), { tone: "lo" });
  let rails = "";
  for (const y of [35.5, 73.5]) rails += box(X0 - 12, y, XW + 24, 2.6, 0, 3, P, "mid", { r: 0.6 });
  for (const x of [X0 - 16, X0 + XW + 11]) rails += box(x, 34, 5, 44, 0, 8, P, "mid") + dots3([[x + 2.5, 38, 8], [x + 2.5, 74, 8]], P, { size: 0.5 });
  const lamp = cyl(-138, -70, 7, 0, 5, P) + L(k.knurl(-138, -70, 7, 0, 5, 30, P), { tone: "lo" }) + cyl(-138, -70, 1.8, 5, 52, P, "mid", 14, { crease: "none" }) + L([18, 32, 46].map((z) => k.sideArc(-138, -70, 1.8, z, P, 10)).join(""), { tone: "faint" }) + S(k.slabOf({ x: -141, y: -73, w: 42, d: 6, r: 2 }, 57, 4, P, 3, 0.4), { tone: "mid" }) + cyl(-104, -70, 9, 50, 7, P, "hi", 32) + cyl(-104, -70, 4, 61, 3, P, "mid", 20) + L(k.knurl(-104, -70, 4, 61, 64, 20, P), { tone: "lo" });
  function bar(b, edges, act) {
    let o = box(X0, b.y, XW, b.d, 0, TOP, P, "hi", { r: 0.5, bevel: 0 });
    act.forEach(([lo, hi], j) => { const a = xOf(lo) - (lo === hi ? 1.2 : 0), c = xOf(hi) + (lo === hi ? 1.2 : 0); o += poly([[a, b.y, TOP], [c, b.y, TOP], [c, b.y + b.d, TOP], [a, b.y + b.d, TOP]], P, `fill:var(--mark-${j ? "b" : "a"})`); });
    return o + L(edges.map((s) => k.lineOnTop([xOf(s), b.y], [xOf(s), b.y + b.d], TOP, P)).join(""), { tone: "hi" });
  }
  function cursor(s, id) {
    const x = xOf(s), y1 = id === "a" ? 82 : 87;
    let o = box(x - 3.4, 29.5, 6.8, 4.6, 0, 9, P, "hi", { lit: true }) + box(x - 3.4, 77.4, 6.8, 5, 0, 9, P, "hi", { lit: true });
    o += L(k.segment([x, 31.8, 9], [x, 80, 9], P), { tone: "lit" }) + dots3([[x, 31.8, 9], [x, 80, 9]], P, { size: 1.5, tone: "hi" });
    return o;
  }
  function scene({ A, B, hide }) {
    let o = `<defs>${clips}</defs>` + base + lamp;
    [A, B].forEach((s, j) => {
      const c = LEAF[j].cx, g = growthFor(field[j], s);
      o += poly(edge(c).map(([x, y]) => [x + 2.5, y + 2, 0]), P, "fill:#0002;stroke:none") + poly(edge(c), P, "fill:var(--leaf)", 'class="blade"');
      let spots = "";
      if (s >= 100) spots = poly(edge(c), P, "fill:var(--sick);stroke:none");
      else for (const q of field[j].lesions) { const r = g - q.born; if (r > 0) { const ring = []; for (let a = 0; a < 14; a++) ring.push(at(c, q.u + (Math.sin((a / 14) * 6.283) * r) / 88, q.v + Math.cos((a / 14) * 6.283) * r)); spots += poly(ring, P, "fill:var(--sick);stroke:none"); } }
      o += `<g clip-path="url(#lf-${LEAF[j].id})">${spots}</g>` + veins(c) + poly(edge(c), P, "fill:none", 'class="blade"') + tint("stem", box(c - 1.4, LY[1] - 2, 2.8, 12, 0.4, 1.6, P, "mid", { r: 0.8, bevel: 0 })) + clipParts(c);
    });
    o += k.faceTextSvg(k.topMatrix([-114, -46], 0.2, P, "x"), "A", { size: 13, tone: "hi" }) + k.faceTextSvg(k.topMatrix([10, -46], 0.2, P, "x"), "B", { size: 13, tone: "hi" });
    const ha = hbRange(hbGrade(A)), hb = hbRange(hbGrade(B)), fa = fifthRange(fifthGrade(A)), fb = fifthRange(fifthGrade(B));
    o += rails + bar(BARS[0], [0, 3, 6, 12, 25, 50, 75, 88, 94, 97, 100], hide ? [] : [ha, hb]) + bar(BARS[1], [0, 20, 40, 60, 80, 100], hide ? [] : [fa, fb]);
    return o + (hide ? [[B, "b"]] : [[A, "a"], [B, "b"]]).sort((p, q) => p[0] - q[0]).map(([s, id]) => cursor(s, id)).join("");
  }
  return make(400, scene);
})();

/* ---------- shared trial bed for problems 2 and 3 ---------- */
const BED = { x: -176, y: -92, w: 352, d: 184, r: 5 };
const SOIL = { x: -168, y: -84, w: 268, d: 168, r: 3 };
const PB = k.fitProjection([...k.boxCorners(BED, -28, 6), [-150, -60, 40], [140, -60, 62]], W, 420, { pad: 16, azimuth: 50, elevation: 34 });
const ROWS = 5, COLS = 8;
const SPOT = Array.from({ length: ROWS * COLS }, (_, i) => ({ i, x: -149 + (i % COLS) * 33, y: -66 + Math.floor(i / COLS) * 33 }));
function bedBase(text) {
  const P = PB;
  let o = `<path class="iso-halo" d="${k.haloOf(BED, -28, 14, P)}"/>` + feet(BED, -22, P);
  o += tint("wood", S(k.slabOf(BED, -22, 22, P, 5, 1.4), { tone: "mid", inner: L(k.sideSeam(BED, -11, P, 5), { tone: "lo" }) }));
  const wall = [], seams = [];
  for (const x of [-160, -60, 40, 160]) for (const z of [-5, -17]) wall.push([x, BED.y + BED.d, z]);
  for (const y of [-78, 0, 78]) for (const z of [-5, -17]) wall.push([BED.x + BED.w, y, z]);
  for (const x of [-60, 40]) seams.push(k.segment([x + 6, BED.y + BED.d, 0], [x + 6, BED.y + BED.d, -22], P));
  o += L(seams.join(""), { tone: "lo" }) + dots3(wall, P, { size: 0.8 }) + screws(k.corners(BED, 5), 0, P);
  o += poly(k.ringOf(SOIL, 4).map(([x, y]) => [x, y, 0]), P, "fill:var(--soil);stroke:var(--anatomy-mid);stroke-width:.6");
  const rand = rng(5), crumbs = []; for (let i = 0; i < 150; i++) crumbs.push([SOIL.x + 4 + rand() * (SOIL.w - 8), SOIL.y + 3 + rand() * (SOIL.d - 6), 0]);
  o += dots3(crumbs, P, { size: 0.5, tone: "lo" });
  for (let r = 0; r < ROWS; r++) {
    const y = -66 + r * 33;
    o += tint("earth", S(k.slabOf({ x: SOIL.x + 4, y: y - 7, w: SOIL.w - 8, d: 14, r: 6 }, 0, 3.5, P, 6, 1.2), { tone: "lo" }));
    o += S(k.slabOf({ x: SOIL.x + 1, y: y + 3, w: SOIL.w + 6, d: 1.6, r: 0.6 }, 3.5, 1.4, P, 2), { tone: "mid", crease: "none" });
    o += dots3(SPOT.slice(0, COLS).map((q) => [q.x + 8, y + 3.8, 4.9]), P, { size: 0.7, tone: "hi" });
  }
  o += box(103, -74, 5, 150, 0, 5, P, "mid", { r: 2 }) + dots3([-66, -33, 0, 33, 66].map((y) => [105.5, y, 5]), P, { size: 0.7 });
  // day counter on the near board
  o += box(66, 92, 46, 7, -20, 18, P, "hi", { bevel: 0.6 });
  o += poly([[72, 99, -6], [106, 99, -6], [106, 99, -16], [72, 99, -16]], P, "fill:var(--window);stroke:var(--anatomy-mid);stroke-width:.6") + dots3([[69, 99, -4], [109, 99, -4], [69, 99, -18], [109, 99, -18]], P, { size: 0.6 });
  o += k.faceTextSvg(k.sideMatrix([-150, 92], -14, P, "left"), text, { size: 5, tone: "mid" });
  return o;
}
const counter = (t) => k.faceTextSvg(k.sideMatrix([89, 99], -14.2, PB, "left"), t, { size: 7.4, tone: "hi", anchor: "middle" });

/* spread a plot mean Y over plants, worst nearest the focus */
function focal(Y, order, steep) {
  if (Y <= 0) return order.map(() => 0); if (Y >= 1) return order.map(() => 1);
  let lo = -60, hi = 60; const f = (K) => order.reduce((s, d) => s + 1 / (1 + Math.exp(-(K - steep * d))), 0) / order.length;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; f(m) < Y ? (lo = m) : (hi = m); }
  return order.map((d) => 1 / (1 + Math.exp(-(lo - steep * d))));
}

/* ---------- 2. one lesion in a field ---------- */
export const fieldLesion = (() => {
  const P = PB, focus = 19, order = SPOT.map((q) => Math.hypot(q.x - SPOT[focus].x, q.y - SPOT[focus].y) / 33);
  const base = bedBase("{{trial}}");
  const mast = cyl(140, -62, 7, 0, 3, P) + cyl(140, -62, 1.6, 3, 50, P, "mid", 14, { crease: "none" }) + [20, 24, 28, 32, 36].map((z) => cyl(140, -62, 7.5, z, 2, P, "hi", 26)).join("") + cyl(140, -62, 2.6, 53, 3, P, "mid", 16) + [0.4, 2.5, 4.6].map((a) => { const x = 140 + Math.cos(a) * 12, y = -62 + Math.sin(a) * 12; return L(k.segment([140, -62, 56], [x, y, 56], P), { tone: "mid" }) + S(G.sphereOf([x, y, 56], 2.8, P), { tone: "mid" }); }).join("");
  const LENS = [140, 46], lensBase = cyl(LENS[0], LENS[1], 24, 0, 3, P, "mid", 48) + L(k.knurl(LENS[0], LENS[1], 24, 0, 3, 90, P), { tone: "lo" }) + cyl(LENS[0], LENS[1], 21.5, 3, 1.4, P, "hi", 48);
  const seat = [...Array(44)].map((_, i) => { const r = 3.1 * Math.sqrt(i + 1.2), a = i * 2.39996; return [LENS[0] + r * Math.cos(a), LENS[1] + r * Math.sin(a)]; });
  function scene({ R, p, day, share, n }) {
    const sev = focal(share / 100, order, 2.1), wet = (21 - p) / 18;
    let o = base + byDepth(SPOT.map((q) => ({ at: [q.x, q.y, 0], svg: plant(q.x, q.y, 3.5, P, { h: 19, len: 15, wide: 5.4, n: 8, sev: sev[q.i], seed: q.i + 3, mark: q.i === focus }) })), P);
    o += mast;
    // rain gauge: water level stands for how favourable (wet) the weather is
    o += cyl(140, -14, 8, 0, 2, P) + tint("water", cyl(140, -14, 5.4, 2, 0.5 + 30 * wet, P, "lo", 24)) + L(k.segment([140 - 5.4 * 0.77, -14 + 5.4 * 0.64, 2], [140 - 5.4 * 0.77, -14 + 5.4 * 0.64, 36], P) + k.segment([140 + 5.4 * 0.77, -14 - 5.4 * 0.64, 2], [140 + 5.4 * 0.77, -14 - 5.4 * 0.64, 36], P) + k.ring(140, -14, 5.4, 36, P, 28) + [8, 14, 20, 26, 32].map((z) => k.sideArc(140, -14, 5.4, z, P, 18)).join(""), { tone: "mid" });
    o += lensBase + `<g class="lens">` + poly(k.circleRing(LENS[0], LENS[1], 21, 48).map(([x, y]) => [x, y, 4.4]), P, "fill:var(--leaf)", 'class="blade"');
    o += L([-14, -5, 5, 14].map((v) => { const w = Math.sqrt(21 * 21 - v * v); return k.lineOnTop([LENS[0] - w, LENS[1] + v], [LENS[0] + w, LENS[1] + v], 4.4, P); }).join(""), { className: "vein" });
    const kids = Math.round(R); seat.slice(1, kids + 1).forEach(([x, y]) => { o += poly(k.circleRing(x, y, 1.25, 10).map(([a, b]) => [a, b, 4.4]), P, "fill:var(--sick)"); });
    o += poly(k.circleRing(LENS[0], LENS[1], 2.2, 16).map(([a, b]) => [a, b, 4.4]), P, "fill:var(--sick-deep)") + `</g>` + L(k.ring(LENS[0], LENS[1], 21.5, 4.4, P, 48), { tone: "hi" });
    return o + counter(`{{day}} ${Math.round(day)}`);
  }
  return make(420, scene, 1.12);
})();

/* ---------- 3. sprinkled plot: y0, r, t ---------- */
export const fieldLogistic = (() => {
  const P = PB, rand = rng(77), order = SPOT.map(() => rand() * 3);
  const base = bedBase("{{spray}}");
  const bits = []; for (let i = 0; i < 50; i++) bits.push({ x: SOIL.x + 10 + rand() * (SOIL.w - 20), y: -49.5 + Math.floor(rand() * 4) * 33 + (rand() - 0.5) * 13, a: rand() * 6.28 });
  const seq = bits.map((q, i) => ({ q, i }));
  const debris = ({ x, y, a }) => { const c = Math.cos(a), s = Math.sin(a), pt = (u, v) => [x + c * u - s * v, y + s * u + c * v, 0.4]; return poly([pt(-4, 0), pt(-1, 2), pt(2, 1.6), pt(4.4, 0), pt(1.6, -1.8), pt(-1.4, -1.6)], P, "fill:var(--sick)", 'class="blade"') + L(k.pathOf([k.iso(pt(-4, 0), P), k.iso(pt(4.4, 0), P)], false), { className: "vein" }); };
  const HEAD = [-33, 0], rz = 52;
  const deck = box(112, -40, 58, 34, 0, 26, P, "mid", { r: 3, bevel: 0.8 }) + screws([[118, -34], [164, -34], [118, -12]], 26, P) + cyl(150, -22, 8, 26, 4, P, "hi", 36) + L(k.knurl(150, -22, 8, 26, 30, 40, P), { tone: "lo" });
  const pipe = box(108, 15, 30, 5, 0, 5, P, "mid", { r: 2 }) + cyl(144, 17.5, 9, 0, 8, P, "mid", 30) + cyl(144, 17.5, 3, 8, 8, P, "mid", 18) + cyl(144, 17.5, 11, 16, 3, P, "hi", 36) + L(k.knurl(144, 17.5, 11, 16, 19, 28, P) + [0, 1.05, 2.1].map((a) => k.lineOnTop([144 - 11 * Math.cos(a), 17.5 - 11 * Math.sin(a)], [144 + 11 * Math.cos(a), 17.5 + 11 * Math.sin(a)], 19, P)).join(""), { tone: "lo" });
  const bin = cyl(140, 62, 15, 0, 20, P, "mid", 40) + L([4, 16].map((z) => k.sideArc(140, 62, 15, z, P, 30)).join(""), { tone: "lo" }) + poly(k.circleRing(140, 62, 13.4, 40).map(([x, y]) => [x, y, 20]), P, "fill:var(--soil);stroke:var(--anatomy-mid);stroke-width:.6");
  const riser = () => cyl(HEAD[0], HEAD[1] + 16.5, 4, 0, 3, P, "mid", 20) + cyl(HEAD[0], HEAD[1] + 16.5, 1.5, 3, rz - 3, P, "hi", 14, { crease: "none" }) + cyl(HEAD[0], HEAD[1] + 16.5, 3.4, rz, 4, P, "hi", 20) + L(k.knurl(HEAD[0], HEAD[1] + 16.5, 3.4, rz, rz + 4, 14, P), { tone: "lo" });
  function scene({ y0, r, t, y }) {
    const sev = focal(y, order, 1.1), wet = clamp((r - 0.1) / 0.9, 0, 1), left = Math.round(y0 * 1000);
    let o = base + seq.slice(0, Math.max(1, left)).map(({ q }) => debris(q)).join("");
    o += byDepth([...SPOT.map((q) => ({ at: [q.x, q.y, 0], svg: plant(q.x, q.y, 3.5, P, { h: 19, len: 15, wide: 5.4, n: 8, sev: sev[q.i], seed: q.i + 51 }) })), { at: [HEAD[0], HEAD[1] + 16.5, 0], svg: riser() }], P);
    const reach = 18 + 92 * wet, drops = [];
    let spray = "";
    for (let a = 0; a < 12; a++) { const f = (a / 12) * 6.283 + 0.2, pts = []; const fx = clamp(1, 0, 1); for (let i = 0; i <= 14; i++) { const u = i / 14, d = reach * u * fx; const yy = 16.5 + Math.sin(f) * d; pts.push([HEAD[0] + Math.cos(f) * d, clamp(yy, -83, 83), rz + 4 + 16 * wet * 4 * u * (1 - u) * 0.6 - (rz + 3) * u * u]); } spray += line3(pts, P, { className: "spray" }); drops.push(pts[14]); }
    o += `<g style="opacity:${(0.25 + 0.75 * wet).toFixed(2)}">${spray}${drops.map((q) => { const s = k.iso(q, P); return `<circle class="drop" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="1.4"/>`; }).join("")}</g>`;
    const f = -2.2 + 4.4 * wet; o += deck + L(k.lineOnTop([150, -22], [150 + 7 * Math.sin(f), -22 - 7 * Math.cos(f)], 30, P), { tone: "lit" }) + dots3([[150, -22, 30]], P, { size: 1, tone: "hi" }) + pipe + bin;
    return o + counter(`T ${Math.round(t)}`);
  }
  return make(420, scene, 1.12);
})();

/* ---------- 4. soil box with a glass front ---------- */
export const soilBox = (() => {
  const B = { x: -160, y: -34, w: 320, d: 68, r: 3 }, BASE = { x: -176, y: -50, w: 352, d: 100, r: 6 }, HT = 84, F = B.y + B.d;
  const P = k.fitProjection([...k.boxCorners(BASE, -18, 0), [-150, -20, HT + 40], [150, 20, HT + 40]], W, 420, { pad: 20, azimuth: 62, elevation: 26 });
  const rand = rng(23), scl = [], N = 20;
  for (let i = 0; i < 90; i++) scl.push([-150 + rand() * 300, F, HT - 7 - 66 * Math.pow(rand(), 2.1), rand() * 0.6 + 1.5]);
  const PL = Array.from({ length: N }, (_, i) => ({ i, x: -142 + (i % 10) * 31.5, y: i < 10 ? -16 : 16 })), order = [13, 5, 17, 2, 10, 8, 15, 0, 19, 6, 12, 3, 16, 9, 11, 1, 18, 4, 14, 7], rank = []; order.forEach((p, r) => (rank[p] = r));
  let base = `<path class="iso-halo" d="${k.haloOf(BASE, -18, 10, P)}"/>` + feet(BASE, -12, P) + S(k.slabOf(BASE, -12, 12, P, 6, 1.4), { tone: "mid" }) + L(k.planOutline(k.insetPlan(BASE, 5), 0, P), { tone: "lo" }) + screws(k.corners(BASE, 10), 0, P);
  base += tint("wood", S(k.slabOf(B, 0, HT, P, 3, 0.8), { tone: "mid", inner: L([28, 56].map((z) => k.sideSeam(B, z, P, 3)).join(""), { tone: "lo" }) }));
  const face = (x0, x1, z0, z1, fill) => poly([[x0, F, z0], [x1, F, z0], [x1, F, z1], [x0, F, z1]], P, `fill:${fill};stroke:none`);
  base += face(-154, 154, 6, 78, "var(--soil)") + face(-154, 154, 6, 30, "var(--soil-deep)") + L(k.segment([-157, F, 30], [157, F, 30], P), { tone: "lo" });
  const grit = []; for (let i = 0; i < 170; i++) grit.push([-150 + rand() * 300, F, 8 + rand() * 67]); base += dots3(grit, P, { size: 0.55, tone: "lo" });
  let roots = "";
  PL.slice(10).forEach((q, j) => { const rr = rng(j + 9); for (let b = -2; b <= 2; b++) { const x = clamp(q.x + b * 2, -150, 150), pts = [[x, 78, 1]]; let xx = x, z = 78; const steps = 4 + (b === 0 ? 1 : 0); for (let i = 1; i <= steps; i++) { xx = clamp(xx + b * 1.8 + (rr() - 0.5) * 3, -152, 152); z -= 8 + rr() * 4; pts.push([xx, z, 1 - i / steps]); } const ring = [...pts.map(([a, c, w]) => [a - 0.9 * w, F, c]), ...pts.reverse().map(([a, c, w]) => [a + 0.9 * w, F, c])]; roots += poly(ring, P, "fill:var(--root);stroke:none"); } });
  const top = B; const lid = poly([[-154, -28, HT], [154, -28, HT], [154, 28, HT], [-154, 28, HT]], P, "fill:var(--soil);stroke:var(--anatomy-mid);stroke-width:.6");
  const crumbs = []; for (let i = 0; i < 130; i++) crumbs.push([-150 + rand() * 300, -25 + rand() * 50, HT]);
  let frame = "";
  const bar = (x, w, z, h) => S(k.slabOf({ x, y: F, w, d: 4, r: 0.5 }, z, h, P, 2, 0.3), { tone: "hi" });
  frame += bar(-160, 320, 0, 6) + [-160, -80, 0, 80, 154].map((x) => bar(x, x === -160 || x === 154 ? 6 : 3, 6, 72)).join("") + bar(-160, 320, 78, 6);
  frame += dots3([-157, -78.5, 1.5, 81.5, 157].flatMap((x) => [[x, F + 4, 3], [x, F + 4, 81]]), P, { size: 0.8, tone: "hi" });
  const glint = [[-70, 40], [20, 26], [100, 48]].map(([x, h]) => poly([[x, F, 78], [x + 9, F, 78], [x + 9 - h * 0.5, F, 78 - h], [x - h * 0.5, F, 78 - h]], P, "fill:#fff;opacity:.09;stroke:none")).join("");
  const plate = S(k.slabOf({ x: -30, y: F + 8, w: 60, d: 7, r: 1 }, 0, 0.8, P, 3), { tone: "lo" }) + k.faceTextSvg(k.topMatrix([0, F + 13.6], 0.9, P, "x"), "{{soil}}", { size: 5, tone: "mid", anchor: "middle" });
  const handles = [-20, 20].map((y) => S(G.disc(0, 5, 3, G.frameAlong([B.x + B.w, y, 60], [1, 0, 0]), P), { tone: "mid" })).join("") + box(B.x + B.w + 5, -23, 4, 46, 57, 6, P, "hi");
  function scene({ y0, Q, t, spread, y }) {
    const dead = y * N, isDead = (q) => clamp(dead - rank[q.i], 0, 1);
    let o = base + roots;
    scl.slice(0, Math.max(1, Math.round(60 * Q))).forEach(([x, yy, z, r]) => { const s = k.iso([x, yy, z], P); o += `<circle class="scl" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="${r.toFixed(1)}"/>`; });
    o += glint + lid + dots3(crumbs, P, { size: 0.55, tone: "lo" }) + frame + handles;
    const items = PL.map((q) => { const w = isDead(q); return { at: [q.x, q.y, 0], svg: (w > 0.5 ? poly(k.circleRing(q.x, q.y, 6 * w, 20).map(([a, b]) => [a, b, HT + 0.2]), P, "fill:var(--fungus);stroke:none") : "") + plant(q.x, q.y, HT, P, { h: 36, len: 15, wide: 5, n: 8, wilt: w, sev: w, seed: q.i + 101 }) }; });
    if (spread) PL.forEach((q) => { if (isDead(q) > 0.5) [q.i % 10 < 9 ? PL[q.i + 1] : null, q.i < 10 ? PL[q.i + 10] : null].forEach((m) => { if (m) items.push({ at: [q.x, q.y, -400], svg: L(k.segment([q.x, q.y, HT], [m.x, m.y, HT], P), { className: "thread" }) }); }); });
    return o + byDepth(items, P) + plate;
  }
  return make(420, scene, 1.08);
})();

/* ---------- 5. wind bench: gradient ---------- */
export const windBench = (() => {
  const T = { x: -210, y: -44, w: 400, d: 92, r: 5 }, SP = 46, X = (i) => -148 + i * SP;
  const P = k.fitProjection([...k.boxCorners(T, -46, 0), [X(0), 0, 72], [X(7), 0, 66], [-196, 0, 86]], W, 400, { pad: 16, azimuth: 58, elevation: 28 });
  let base = `<path class="iso-halo" d="${k.haloOf(T, -46, 14, P)}"/>`;
  base += byDepth(k.corners(T, 14).map(([x, y]) => ({ at: [x, y, 0], svg: cyl(x, y, 5, -46, 3, P, "lo") + box(x - 3.5, y - 3.5, 7, 7, -43, 33, P) })), P) + box(T.x + 14, T.y + T.d - 17, T.w - 28, 5, -34, 5, P, "mid");
  base += tint("wood", S(k.slabOf(T, -10, 10, P, 5, 1.4), { tone: "mid", inner: L(k.sideSeam(T, -5, P, 5), { tone: "faint" }) })) + screws(k.corners(T, 6), 0, P);
  base += L([-22, 0, 22].map((y) => k.lineOnTop([T.x, y], [T.x + T.w, y], 0, P)).join(""), { tone: "faint" });
  const R = { x: X(0) - 10, y: 32, w: SP * 7 + 20, d: 9, r: 1 };
  base += S(k.slabOf(R, 0, 1.6, P, 3), { tone: "hi" });
  const tk = k.topTicks(X(0), X(7), SP / 10, 10, R.y, 1.6, [2.4, 6], P); base += L(tk.minor, { tone: "lo" }) + L(tk.major, { tone: "hi" });
  for (let i = 0; i < 8; i++) base += k.faceTextSvg(k.topMatrix([X(i) + 1.6, R.y + 8.2], 1.6, P, "x"), String(i), { size: 5.4, tone: "hi" });
  const fF = G.frameOf([-190, 0, 50], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  const fan = cyl(-190, 0, 12, 0, 4, P, "mid", 32) + L(k.knurl(-190, 0, 12, 0, 4, 40, P), { tone: "lo" }) + cyl(-190, 0, 2.6, 4, 20, P, "mid", 16, { crease: "none" }) + S(G.disc(-12, -5, 8, fF, P), { tone: "mid" }) + S(G.ringBand(-5, 4, 23.5, 26, fF, P), { tone: "hi" });
  const blades = (turn) => { let o = ""; for (let b = 0; b < 4; b++) { const a = turn + (b * Math.PI) / 2, pt = (r, w) => G.pointOf(fF, 1, r, a + w); o += poly([pt(4, -0.3), pt(13, -0.42), pt(22, -0.3), pt(22, 0.16), pt(12, 0.14), pt(4, 0.3)], P, "fill:var(--anatomy-shade-1);stroke:var(--anatomy-mid);stroke-width:.6"); } return o + S(G.disc(0, 4, 5, fF, P), { tone: "hi" }) + L([10, 16.5, 23.5].map((r) => G.circleOf(fF, 4, r + 0, P, 48)).join("") + G.spokesOf(fF, 4, 5, 23.5, 16, P), { tone: "lo" }); };
  const pot = (x) => tint("clay", cyl(x, 0, 11, 0, 15, P, "mid", 36) + cyl(x, 0, 13, 15, 5, P, "mid", 36)) + poly(k.circleRing(x, 0, 11, 32).map(([a, b]) => [a, b, 20]), P, "fill:var(--soil);stroke:var(--anatomy-mid);stroke-width:.6") + dots3([[x - 5, 3, 20], [x + 4, 6, 20], [x + 1, -6, 20], [x - 3, -4, 20], [x + 6, -1, 20]], P, { size: 0.6, tone: "lo" });
  function scene({ a, b, x }) {
    let o = base + fan + blades(0.35);
    for (let i = 0; i < 8; i++) o += pot(X(i)) + plant(X(i), 0, 20, P, { h: 24, len: 17, wide: 6.2, n: 9, sev: gradient(a, b, i), seed: i + 201 });
    const half = Math.min(7.2, Math.log(2) / b);
    for (const [y, z] of [[-13, 62], [0, 70], [13, 62]]) { const p0 = [-184, y, z - 8], p1 = [X(0) + half * SP, y, z]; o += L(k.pathOf([p0, [X(0) - 14, y, z], p1].map((q) => k.iso(q, P)), false), { className: "spray" }); const s = k.iso(p1, P); o += `<circle class="drop" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="1.8"/>`; }
    const m = X(x); o += box(m - 6, 27, 12, 18, 1.6, 3, P, "hi", { lit: true }) + cyl(m, 36, 3, 4.6, 4, P, "hi", 18, { lit: true }) + cyl(m, 36, 0.9, 8.6, 34, P, "hi", 10, { lit: true, crease: "none" }) + S(G.sphereOf([m, 36, 44], 2.6, P), { tone: "hi", lit: true }) + L(k.lineOnTop([m, 27], [m, 33], 4.6, P), { tone: "lit" });
    return o;
  }
  return make(400, scene, 1.1);
})();

/* ---------- 6. platform scale with area blocks ---------- */
export const scaleBlocks = (() => {
  const B = { x: -178, y: -60, w: 356, d: 124, r: 7 }, TR = { x: -158, y: -32, w: 306, d: 44, r: 3 }, ST = 28, X = (i) => -145 + i * ST, Y0 = -20, TH = 24, Z0 = 14, Zs = 0.92, YB = -38;
  const P = k.fitProjection([...k.boxCorners(B, -22, 0), [-155, YB, 122], [150, YB, 122]], W, 430, { pad: 18, azimuth: 60, elevation: 27 });
  let base = `<path class="iso-halo" d="${k.haloOf(B, -22, 12, P)}"/>` + feet(B, -16, P) + S(k.slabOf(B, -16, 16, P, 7, 1.4), { tone: "mid", inner: L(k.sideSeam(B, -8, P, 7), { tone: "faint" }) }) + L(k.planOutline(k.insetPlan(B, 5), 0, P), { tone: "lo" }) + screws(k.corners(B, 11), 0, P);
  base += [-120, 120].map((x) => cyl(x, YB - 6, 5, 0, 4, P)).join("") + tint("wood", S(k.slabOf({ x: -158, y: YB - 4, w: 306, d: 4, r: 0.6 }, 4, 114, P, 2, 0.4), { tone: "mid", inner: L([0, 25, 50, 75, 100].map((v) => k.sideSeam({ x: -158, y: YB - 4, w: 306, d: 4, r: 0.6 }, Z0 + v * Zs, P, 2)).join(""), { tone: "lo" }) }));
  base += [0, 50, 100].map((v) => k.faceTextSvg(k.sideMatrix([-157, YB], Z0 + v * Zs + 1.4, P, "left"), String(v), { size: 5, tone: "mid" })).join("");
  base += byDepth([[-130, -20], [130, -20], [-130, 2], [130, 2]].map(([x, y]) => ({ at: [x, y, 0], svg: cyl(x, y, 4, 0, 9, P) + L(k.sideArc(x, y, 4, 4, P, 16), { tone: "lo" }) })), P) + S(k.slabOf(TR, 9, 5, P, 4, 0.8), { tone: "hi" }) + dots3(k.corners(TR, 5).map(([x, y]) => [x, y, 14]), P, { size: 0.7 });
  const DX = [146, 43], DR = 18.5, dial = cyl(DX[0], DX[1], DR, 0, 6, P, "hi", 64) + L(k.knurl(DX[0], DX[1], DR, 0, 6, 90, P), { tone: "lo" }) + L(k.ring(DX[0], DX[1], DR - 2, 6, P, 64), { tone: "lo" });
  const rt = k.radialTicks(DX[0], DX[1], DR - 3, 35, 5, 6, [1.6, 3.4], P); const dialT = L(rt.minor, { tone: "lo" }) + L(rt.major, { tone: "mid" });
  const ruler = { x: X(0) - 6, y: 16, w: ST * 10 + 12, d: 8, r: 1 }; base += S(k.slabOf(ruler, 0, 1.4, P, 3), { tone: "hi" }); const tk = k.topTicks(X(0), X(10), ST / 7, 7, ruler.y, 1.4, [2.4, 5], P); base += L(tk.minor, { tone: "lo" }) + L(tk.major, { tone: "hi" });
  const plate = S(k.slabOf({ x: -150, y: 38, w: 66, d: 12, r: 1 }, 0, 0.8, P, 3), { tone: "lo" }) + k.faceTextSvg(k.topMatrix([-117, 46.6], 0.9, P, "x"), "{{area}}", { size: 6, tone: "mid", anchor: "middle" });
  const FX = G.frameOf([0, Y0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);
  function scene({ levels, every, week, total }) {
    const { parts } = audpc(levels, every); let o = base;
    const zz = (v) => Z0 + v * Zs, hit = week;
    parts.forEach((q) => {
      const xa = X(q.i0) + 0.5, xb = X(q.i1) - 0.5, low = Math.min(q.y0, q.y1), on = q.i0 === hit || q.i1 === hit;
      if (low > 0.2) o += tint(on ? "blk on" : "blk", S(G.prismOf(FX, [[xa, Z0], [xb, Z0], [xb, zz(low)], [xa, zz(low)]], 0, TH, P), { tone: "hi" }));
      if (Math.abs(q.y1 - q.y0) > 0.4) o += tint(on ? "wdg on" : "wdg", S(G.prismOf(FX, q.y1 > q.y0 ? [[xa, zz(low)], [xb, zz(low)], [xb, zz(q.y1)]] : [[xa, zz(low)], [xb, zz(low)], [xa, zz(q.y0)]], 0, TH, P), { tone: "hi" }));
    });
    const yf = Y0 + TH + 0.4; o += line3(levels.map((v, i) => [X(i), yf, zz(v)]), P, { className: "curve" });
    levels.forEach((v, i) => { const s = k.iso([X(i), yf, zz(v)], P), used = i % every === 0; o += `<circle class="${used ? "peg" : "peg off"}${i === week ? " sel" : ""}" cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="${i === week ? 4 : 2.6}"/>`; });
    o += box(X(week) - 4, 24.5, 8, 7, 0, 5, P, "hi", { lit: true }) + L(k.lineOnTop([X(week), 24.5], [X(week), 31.5], 5, P), { tone: "lit" });
    const a = (total / 7000) * Math.PI * 2; o += dial + dialT + L(k.lineOnTop([DX[0] - Math.sin(a) * 4, DX[1] + Math.cos(a) * 4], [DX[0] + Math.sin(a) * (DR - 4.5), DX[1] - Math.cos(a) * (DR - 4.5)], 6.2, P), { tone: "lit", className: "needle", free: true }) + dots3([[...DX, 6.2]], P, { size: 1.6, tone: "hi" });
    return o + plate;
  }
  return make(430, scene, 1.08);
})();

/* ---------- specimens for diagnosis and treatment ---------- */
const SKIN = {
  mildew: () => ({ n: 5, r: 2.6, spot: "fill:#fbfbf6;stroke:#b9bfae;stroke-width:.4" }),
  blackspot: (i) => ({ fill: i % 3 ? null : "#c9b84e", n: 3, r: 2, spot: "fill:#2c211c" }),
  septoria: () => ({ n: 5, r: 1.5, spot: "fill:#c4c2b8;stroke:#3a2a20;stroke-width:.8" }),
  rust: () => ({ n: 4, r: 1.6, spot: "fill:#e58a1f;stroke:#a8551f;stroke-width:.5" }),
  graymold: (i) => ({ fill: i > 4 ? "#9c8f80" : null, n: 4, r: 2.4, spot: "fill:#a9aaa6;stroke:#7f807c;stroke-width:.4" }),
  blight: (i) => ({ fill: i % 2 ? "var(--sick)" : "color-mix(in srgb,var(--sick) 45%,var(--leaf))" }),
  fireblight: (i, n) => ({ fill: i > n / 2 ? "#5a2f1c" : null }),
  mosaic: () => ({ n: 5, r: 2.6, spot: "fill:#cfd98a" }),
  iron: (i, n) => ({ fill: i > n / 2 - 1 ? "#dfd65c" : null }),
  knot: () => ({ fill: "#b7b75a" }), club: () => ({ fill: "#a9b45c" }), gall: () => ({ fill: "#93ab58" }),
};
const ball = (c, r, P, cls) => tint(cls, S(G.sphereOf(c, r, P), { tone: "mid" }));
function laidRoots(x, y, z, P, r, count) {
  let o = ""; const rr = rng(31);
  for (let i = 0; i < 7; i++) { const a = 0.15 + i * 0.22, L0 = 26 + rr() * 8, pts = [0, 0.35, 0.7, 1].map((u) => [x + Math.cos(a) * L0 * u, y + Math.sin(a) * L0 * u + Math.sin(u * 5 + i) * 1.6, z]); o += line3(pts, P, { className: "rootline" }); for (let j = 1; j <= count; j++) { const u = j / (count + 0.6); o += ball([x + Math.cos(a) * L0 * u, y + Math.sin(a) * L0 * u, z + r * 0.6], r * (0.75 + rr() * 0.4), P, "rootball"); } }
  return o;
}
function patient(look, x, y, z, P, sc = 1) {
  const pot = tint("clay", cyl(x, y, 13 * sc, z, 15 * sc, P, "mid", 40) + cyl(x, y, 15 * sc, z + 15 * sc, 5 * sc, P, "mid", 40)), top = z + 20 * sc;
  const soilTop = poly(k.circleRing(x, y, 13 * sc, 32).map(([a, b]) => [a, b, top]), P, "fill:var(--soil);stroke:var(--anatomy-mid);stroke-width:.6");
  const base = { h: 38 * sc, len: 21 * sc, wide: 7.4 * sc, n: 9, seed: 305, skin: SKIN[look] };
  if (look === "damping") { let o = pot + soilTop; for (const [dx, dy, s] of [[-6, -4, 1], [5, -5, 2], [0, 3, 3], [-5, 6, 4], [7, 4, 5]]) o += plant(x + dx * sc, y + dy * sc, top, P, { h: 11 * sc, len: 9 * sc, wide: 3 * sc, n: 4, wilt: s === 2 ? 0 : 1, sev: s === 2 ? 0 : 1, seed: s + 400 }); return o; }
  if (look === "smut") { let o = pot + soilTop + plant(x, y, top, P, { h: 52 * sc, len: 30 * sc, wide: 3.6 * sc, n: 7, seed: 311 }); [[2, 2, 30, 6], [5, 0, 36, 5], [1, 4, 38, 4.4], [6, 4, 30, 4]].forEach(([a, b, c, r]) => (o += ball([x + a * sc, y + b * sc, top + c * sc], r * sc, P, "smutball"))); return o; }
  if (look === "broom") { let o = pot + soilTop + tint("dead", cyl(x, y, 2 * sc, top, 44 * sc, P, "mid", 12)); for (let t = 0; t < 4; t++) o += plant(x, y, top + (8 + t * 9) * sc, P, { h: 5, len: (22 - t * 4) * sc, wide: 1.5 * sc, n: 9, seed: 320 + t }); return o + plant(x + 9 * sc, y + 9 * sc, top + 20 * sc, P, { h: 9 * sc, len: 11 * sc, wide: 1.6 * sc, n: 14, seed: 333, skin: () => ({ fill: "#d8a53a" }) }); }
  let o = pot + soilTop;
  if (look === "southern") o += poly(k.circleRing(x, y, 8 * sc, 24).map(([a, b]) => [a, b, top + 0.2]), P, "fill:var(--fungus);stroke:none");
  o += plant(x, y, top, P, look === "southern" ? { ...base, skin: null, wilt: 0.45, sev: 0.35 } : base);
  if (look === "southern") { o += tint("white", cyl(x, y, 2.1 * sc, top, 9 * sc, P, "mid", 14)); [[5, 3], [-2, 7], [6, -3], [3, 7]].forEach(([a, b]) => (o += ball([x + a * sc, y + b * sc, top + 1], 1.4 * sc, P, "tanball"))); }
  if (look === "gall") o += ball([x + 2 * sc, y + 2 * sc, top + 4 * sc], 5.4 * sc, P, "gallball") + ball([x + 6 * sc, y - 1 * sc, top + 2.5 * sc], 3.4 * sc, P, "gallball");
  if (look === "knot") o += laidRoots(x + 13 * sc, y + 13 * sc, z + 0.4, P, 1.7 * sc, 4);
  if (look === "club") o += laidRoots(x + 13 * sc, y + 13 * sc, z + 0.4, P, 3.6 * sc, 2);
  if (look === "dodder") for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 46; i++) { const u = i / 46, a = s * 2.1 + u * 13, r = (2 + 11 * Math.abs(Math.sin(u * 5 + s))) * sc; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, top + (2 + u * 38) * sc]); } o += line3(pts, P, { className: "strand" }); }
  return o;
}

/* what the round screen shows; flat drawings in a 100-unit circle centred on 0,0 */
const many = (n, f, seed = 3) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => f(r, i)).join(""); };
const spotIn = (r, R = 40) => { const a = r() * 6.283, d = Math.sqrt(r()) * R; return [+(Math.cos(a) * d).toFixed(1), +(Math.sin(a) * d).toFixed(1)]; };
const LEAF = '<rect class="v-leaf" x="-52" y="-52" width="104" height="104"/><path class="v-vein" d="M-52 20L52 -24M-20 6L-30 -34M8 -5L0 -48M-4 -1L18 44M24 -12L46 24"/>';
const VIEW = {
  idle: () => '<path class="v-line" d="M-14 0H14M0 -14V14"/>',
  spots: () => LEAF + many(9, (r) => { const [x, y] = spotIn(r); return `<circle class="v-spot" cx="${x}" cy="${y}" r="${(4 + r() * 2).toFixed(1)}"/>`; }),
  pycnidia: () => '<rect class="v-leaf" x="-52" y="-52" width="104" height="104"/><circle class="v-spot" r="36" style="stroke-width:5"/>' + many(9, (r) => { const [x, y] = spotIn(r, 27); return `<circle class="v-dark" cx="${x}" cy="${y}" r="4.6"/><circle class="v-pore" cx="${x}" cy="${y}" r="1.3"/>`; }, 8),
  longspores: () => many(15, (r) => { const [x, y] = spotIn(r, 34), a = r() * 180; return `<path class="v-thread" transform="translate(${x} ${y}) rotate(${a.toFixed(0)})" d="M-15 0Q-5 ${(r() * 8 - 4).toFixed(1)} 15 1"/>`; }, 5),
  lemons: () => '<path class="v-stalk" d="M-6 50V8L-22 -14M-6 8L14 -18M-6 26L18 14"/>' + [[-22, -20, -20], [16, -24, 25], [24, 11, 70], [-30, 24, 50], [34, 34, -30]].map(([x, y, a]) => `<path class="v-spore" transform="translate(${x} ${y}) rotate(${a})" d="M0 -11Q8 -5 7 3Q4 10 0 10Q-4 10 -7 3Q-8 -5 0 -11ZM-1.6 -11L0 -14L1.6 -11"/>`).join(""),
  oospore: () => '<path class="v-cell" d="M-50 -18H50M-50 18H50M-22 -50V50M24 -50V50"/>' + [[2, 0, 13], [-36, 34, 9], [38, -34, 9]].map(([x, y, r]) => `<circle class="v-spore" cx="${x}" cy="${y}" r="${r}"/><circle class="v-spore" cx="${x}" cy="${y}" r="${(r * 0.7).toFixed(1)}" style="stroke-width:2.4"/>`).join(""),
  ooze: () => '<rect class="v-bark" x="-52" y="-52" width="104" height="104"/><path class="v-crack" d="M-30 -44Q-14 -10 -20 14T-4 48"/>' + [[-18, -10, 9], [-12, 14, 12], [-22, 32, 7], [4, -24, 6]].map(([x, y, r]) => `<circle class="v-ooze" cx="${x}" cy="${y}" r="${r}"/><path class="v-shine" d="M${x - r * 0.45} ${y - r * 0.3}Q${x - r * 0.2} ${y - r * 0.7} ${x + r * 0.2} ${y - r * 0.6}"/>`).join(""),
  stream: () => '<rect class="v-leaf" x="-52" y="-52" width="50" height="104"/><path class="v-crack" d="M-2 -50L1 -20L-3 6L1 50"/>' + many(190, (r) => { const u = Math.pow(r(), 1.5), y = -4 + (r() - 0.5) * (12 + u * 62); return `<circle class="v-bact" cx="${(2 + u * 46).toFixed(1)}" cy="${y.toFixed(1)}" r="1"/>`; }),
  still: () => '<rect class="v-leaf" x="-52" y="-52" width="50" height="104"/><path class="v-crack" d="M-2 -50L1 -20L-3 6L1 50"/>',
  empty: () => '<path class="v-cell" d="M-50 -30H50M-50 -4H50M-50 24H50M-34 -50V-30M-6 -50V-30M22 -50V-30M-20 -30V-4M10 -30V-4M38 -30V-4M-36 -4V24M-6 -4V24M24 -4V24M-20 24V50M10 24V50M36 24V50"/>',
  colonies: () => '<circle class="v-agar" r="44"/>' + many(26, (r) => { const [x, y] = spotIn(r, 36); return `<circle class="v-colony" cx="${x}" cy="${y}" r="${(1.6 + r() * 2.6).toFixed(1)}"/>`; }, 12),
  mould: () => '<circle class="v-agar" r="44"/>' + [[-16, -16], [16, -14], [-14, 17], [17, 16]].map(([x, y]) => `<circle class="v-mould" cx="${x}" cy="${y}" r="14"/><g transform="translate(${x} ${y})">${Array.from({ length: 16 }, (_, i) => `<path class="v-hair" transform="rotate(${i * 22.5})" d="M2 0L15 ${i % 2 ? 1.5 : -1.5}"/>`).join("")}</g><rect class="v-dark" x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8"/>`).join(""),
  blank: () => '<circle class="v-agar" r="44"/>' + [[-16, -16], [16, -14], [-14, 17], [17, 16]].map(([x, y]) => `<rect class="v-dark" x="${x - 2.4}" y="${y - 2.4}" width="4.8" height="4.8"/>`).join(""),
  elisapos: () => wells([1, 5, 6, 9]), elisaneg: () => wells([1]),
  mosaicview: () => LEAF + many(26, (r) => { const [x, y] = spotIn(r, 46), w = 5 + r() * 7; return `<path class="v-pale" d="M${x} ${y}l${w.toFixed(1)} ${(-r() * 5).toFixed(1)}l${(r() * 5).toFixed(1)} ${w.toFixed(1)}l${(-w).toFixed(1)} ${(r() * 4).toFixed(1)}Z"/>`; }, 21),
  ironview: () => '<rect class="v-yellow" x="-52" y="-52" width="104" height="104"/><path class="v-green" d="M-52 20L52 -24M-20 6L-30 -34M8 -5L0 -48M-4 -1L18 44M24 -12L46 24M-34 12L-22 46"/>',
  blightspot: () => LEAF + '<path class="v-lesion" d="M-40 -20Q-24 -42 0 -28Q26 -34 30 -8Q46 12 22 24Q4 44 -16 28Q-46 26 -40 -20Z"/><path class="v-lesion2" d="M-22 -10Q-8 -24 8 -12Q22 -6 14 8Q0 22 -14 12Q-28 6 -22 -10Z"/>',
  knots: () => '<path class="v-root" d="M-46 -30Q-10 -20 0 4T46 34M-46 14Q-20 10 0 4T40 -30M-6 2Q-16 26 -30 44"/>' + [[-28, -25, 7], [-6, -8, 9], [20, 18, 8], [-24, 12, 6], [22, -12, 7], [-18, 28, 6]].map(([x, y, r]) => `<circle class="v-knot" cx="${x}" cy="${y}" r="${r}"/>`).join(""),
  female: () => '<path class="v-knot" d="M-44 -6Q-20 -40 10 -34Q44 -26 42 4Q36 36 2 34Q-34 32 -44 -6Z"/><path class="v-pearl" d="M-20 2Q-12 -4 -4 -14Q12 -22 20 -6Q24 14 6 18Q-6 16 -20 2Z"/><path class="v-shine" d="M4 -12Q12 -12 14 -5"/>',
  worm: () => '<path class="v-worm" d="M-40 24Q-20 -26 4 4T42 -20"/><path class="v-spear" d="M42 -20L34 -14.5"/><path class="v-worm" style="stroke-width:5" d="M-36 -26Q-18 -40 -4 -26T18 -34"/>',
  strands: () => '<path class="v-stem" d="M-24 50V-50M24 50V-50"/><path class="v-strand" d="M-34 40Q-8 30 -30 20T-14 0Q-36 -10 -16 -20Q4 -30 32 -18T16 2Q38 10 14 20T34 40"/>',
  knobs: () => '<path class="v-stem" style="stroke-width:26" d="M-20 50V-50"/><path class="v-strand" style="stroke-width:11" d="M6 48Q-2 0 10 -48"/>' + [-26, -4, 18].map((y) => `<circle class="v-knob" cx="-4" cy="${y}" r="5.5"/>`).join(""),
  rot: () => '<path class="v-stem" style="stroke-width:5" d="M0 -10Q-4 -30 -34 -28"/><path class="v-root" style="stroke:var(--sick)" d="M0 -10V14M0 0Q-14 12 -22 40M0 4Q12 18 20 42M0 14Q-4 30 2 46"/><path class="v-line" d="M-50 -10H50"/>',
  down: () => LEAF + many(60, (r) => { const [x, y] = spotIn(r, 34); return `<path class="v-hair" d="M${x} ${y}l${(r() * 4 - 2).toFixed(1)} -7m0 3l3 -3"/>`; }, 9),
  phhigh: () => dial(56, "8"), phok: () => dial(0, "6"),
};
function wells(on) { let o = ""; for (let i = 0; i < 12; i++) o += `<circle class="${on.includes(i) ? "v-on" : "v-off"}" cx="${-27 + (i % 4) * 18}" cy="${-20 + Math.floor(i / 4) * 20}" r="7"/>`; return o; }
function dial(a) { return `<path class="v-arc" d="M-34 14A36 36 0 0 1 34 14"/>${[-70, -35, 0, 35, 70].map((d) => `<path class="v-line" transform="rotate(${d} 0 14)" d="M0 -26V-19"/>`).join("")}<path class="v-needle" transform="rotate(${a} 0 14)" d="M0 14V-14"/><circle class="v-dark" cx="0" cy="14" r="3"/>`; }

const padOf = (x, y, r, P, cls) => tint(cls, S(k.cylinder(x, y, r, 0, 1.4, P, 40), { tone: "mid" }));

export const clinicBench = (() => {
  const B = { x: -190, y: -84, w: 380, d: 168, r: 7 };
  const P = k.fitProjection([...k.boxCorners(B, -24, 0), [-120, -20, 92], [80, -50, 124], [168, -50, 124]], W, 410, { pad: 16, azimuth: 60, elevation: 30 });
  let base = `<path class="iso-halo" d="${k.haloOf(B, -24, 12, P)}"/>` + feet(B, -18, P) + tint("wood", S(k.slabOf(B, -18, 18, P, 7, 1.4), { tone: "mid", inner: L(k.sideSeam(B, -9, P, 7), { tone: "faint" }) })) + L(k.planOutline(k.insetPlan(B, 5), 0, P), { tone: "lo" }) + screws(k.corners(B, 11), 0, P);
  const TRAY = { x: -166, y: -48, w: 92, d: 100, r: 5 }; base += S(k.slabOf(TRAY, 0, 3, P, 5, 0.8), { tone: "mid" }) + L(k.planOutline(k.insetPlan(TRAY, 4), 3, P), { tone: "lo" });
  // monitor with a round window
  const MX = 118, MY = -54, MZ = 66, on = k.sideMatrix([MX, MY + 5], MZ, P, "left");
  const monitor = box(MX - 24, MY - 14, 48, 26, 0, 4, P, "mid", { r: 4 }) + box(MX - 6, MY - 5, 12, 6, 4, 18, P) + S(k.slabOf({ x: MX - 52, y: MY - 5, w: 104, d: 10, r: 3 }, 14, 104, P, 4, 0.8), { tone: "hi" }) + dots3([[-47, 19], [47, 19], [-47, 113], [47, 113]].map(([a, b]) => [MX + a, MY + 5, b]), P, { size: 0.9 });
  const scopeXY = [-22, -44];
  const scope = (hot) => { const [x, y] = scopeXY; return box(x - 17, y - 14, 34, 40, 0, 5, P, "hi", { r: 5, bevel: 0.8, lit: hot }) + box(x - 6, y - 12, 12, 10, 5, 42, P, "mid", { r: 2 }) + cyl(x + 9, y - 7, 4.4, 20, 4, P) + L(k.knurl(x + 9, y - 7, 4.4, 20, 24, 18, P), { tone: "lo" }) + box(x - 13, y - 2, 26, 24, 18, 3, P, "hi", { r: 2 }) + box(x - 8, y + 4, 16, 6, 21, 0.8, P, "lo", { r: 0.4 }) + cyl(x, y + 8, 3, 26, 9, P, "mid", 18) + cyl(x, y + 8, 6, 35, 5, P, "hi", 24) + box(x - 8, y - 12, 16, 26, 40, 8, P, "hi", { r: 3 }) + S(G.disc(0, 16, 4.6, G.frameAlong([x, y + 2, 48], [0, 0.35, 0.94]), P), { tone: "mid" }) + S(G.disc(16, 19, 5.6, G.frameAlong([x, y + 2, 48], [0, 0.35, 0.94]), P), { tone: "hi" }); };
  const dish = (hot) => padOf(-30, 44, 23, P, hot ? "pad on" : "pad") + S(k.cylinder(-30, 44, 17, 1.4, 5, P, 48), { tone: "hi", lit: hot }) + poly(k.circleRing(-30, 44, 15.4, 40).map(([a, b]) => [a, b, 6.4]), P, "fill:var(--agar);stroke:var(--anatomy-mid);stroke-width:.6");
  const glass = (hot) => padOf(26, 38, 19, P, hot ? "pad on" : "pad") + tint("water", cyl(26, 38, 9, 1.4, 13, P, "lo", 32)) + L(k.ring(26, 38, 9, 25, P, 32) + k.segment([26 - 9 * 0.866, 38 + 9 * 0.5, 14], [26 - 9 * 0.866, 38 + 9 * 0.5, 25], P) + k.segment([26 + 9 * 0.866, 38 - 9 * 0.5, 14], [26 + 9 * 0.866, 38 - 9 * 0.5, 25], P), { tone: "mid" });
  const plate = (hot, pos) => { let o = padOf(80, 38, 25, P, hot ? "pad on" : "pad") + S(k.slabOf({ x: 58, y: 22, w: 44, d: 32, r: 3 }, 1.4, 6, P, 4, 0.6), { tone: "hi", lit: hot }); for (let i = 0; i < 24; i++) { const x = 64 + (i % 6) * 6.4, y = 27.5 + Math.floor(i / 6) * 7, hit = pos && [1, 8, 9, 15].includes(i); o += poly(k.circleRing(x, y, 2.3, 14).map(([a, b]) => [a, b, 7.5]), P, `fill:${hit ? "var(--act)" : "var(--anatomy-shade-1)"};stroke:var(--anatomy-mid);stroke-width:.5`); } return o; };
  const meter = (hot) => padOf(142, 38, 22, P, hot ? "pad on" : "pad") + box(127, 28, 30, 20, 1.4, 8, P, "hi", { r: 3, bevel: 0.6, lit: hot }) + poly([[131, 32, 9.4], [148, 32, 9.4], [148, 41, 9.4], [131, 41, 9.4]], P, "fill:var(--window);stroke:var(--anatomy-mid);stroke-width:.6") + cyl(152, 43, 1.8, 9.4, 1.4, P, "mid", 14);
  function scene({ look, view, test }) {
    const is = (t) => test === t;
    let o = base + monitor + `<g transform="${on}"><circle class="v-bg" r="44"/><clipPath id="scr"><circle r="43"/></clipPath><g clip-path="url(#scr)"><g>${(VIEW[view] || VIEW.idle)()}</g></g><circle class="v-ring" r="44"/></g>`;
    o += scope(is("stereo") || is("compound")) + patient(look, -122, -6, 3, P, 1.42);
    return o + dish(is("culture")) + glass(is("stream")) + plate(is("elisa"), view === "elisapos") + meter(is("ph"));
  }
  return make(410, scene);
})();

export const treatBench = (() => {
  const B = { x: -154, y: -104, w: 308, d: 208, r: 8 };
  const P = k.fitProjection([...k.boxCorners(B, -24, 0), [0, 0, 112], [74, -76, 66]], W, 440, { pad: 14, azimuth: 50, elevation: 36 });
  const base = `<path class="iso-halo" d="${k.haloOf(B, -24, 12, P)}"/>` + feet(B, -18, P) + tint("wood", S(k.slabOf(B, -18, 18, P, 7, 1.4), { tone: "mid", inner: L(k.sideSeam(B, -9, P, 7), { tone: "faint" }) })) + L(k.planOutline(k.insetPlan(B, 5), 0, P), { tone: "lo" }) + screws(k.corners(B, 11), 0, P);
  const AT = { clean: [-124, -40], stock: [16, -78], rotate: [74, -76], resist: [126, -40], water: [128, 24], soil: [-124, 26], fung: [-80, 74], bact: [-24, 78], vector: [34, 78], bio: [92, 72] };
  const D3 = {
    clean: (x, y) => cyl(x, y, 11, 1.4, 17, P, "mid", 36) + L([5, 14].map((z) => k.sideArc(x, y, 11, z, P, 24)).join(""), { tone: "lo" }) + poly(k.circleRing(x, y, 9.8, 30).map(([a, b]) => [a, b, 18.4]), P, "fill:var(--soil-deep);stroke:var(--anatomy-mid);stroke-width:.6") + plant(x, y, 17, P, { h: 9, len: 11, wide: 4, n: 7, wilt: 1, sev: 1, seed: 71 }),
    stock: (x, y) => box(x - 12, y - 7, 15, 11, 1.4, 21, P, "hi", { r: 2.5 }) + poly([[x - 10, y + 4, 7], [x + 1, y + 4, 7], [x + 1, y + 4, 16], [x - 10, y + 4, 16]], P, "fill:var(--leaf);stroke:var(--anatomy-mid);stroke-width:.5") + cyl(x + 9, y + 3, 5, 1.4, 11, P, "mid", 24) + box(x + 8, y + 2, 2, 2, 12, 12, P, "hi", { r: 0.4 }),
    rotate: (x, y) => tint("clay", cyl(x, y, 9, 1.4, 11, P, "mid", 30)) + plant(x, y, 12.4, P, { h: 34, len: 23, wide: 2.8, n: 7, seed: 90 }),
    resist: (x, y) => tint("clay", cyl(x - 2, y, 9, 1.4, 11, P, "mid", 30)) + plant(x - 2, y, 12.4, P, { h: 21, len: 15, wide: 5.4, n: 8, seed: 93 }) + box(x + 9, y + 6, 1.2, 1.2, 1.4, 16, P, "mid", { r: 0.3 }) + box(x + 4, y + 6.6, 11, 1.4, 14, 9, P, "hi", { r: 0.5 }),
    water: (x, y) => cyl(x - 6, y, 2.2, 1.4, 26, P, "mid", 14) + cyl(x - 6, y, 5, 27, 3, P, "hi", 24) + L(k.knurl(x - 6, y, 5, 27, 30, 18, P), { tone: "lo" }) + box(x - 4, y - 1.4, 17, 2.8, 15, 2.8, P, "mid", { r: 1 }) + [0, 6, 12].map((d) => { const q = k.iso([x + d, y, 8 - d * 0.3], P); return `<circle class="drop" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="1.7"/>`; }).join(""),
    soil: (x, y) => tint("wood", S(k.slabOf({ x: x - 12, y: y - 8, w: 24, d: 16, r: 5 }, 1.4, 20, P, 6, 1.6), { tone: "mid", inner: L(k.sideSeam({ x: x - 12, y: y - 8, w: 24, d: 16, r: 5 }, 18, P, 6), { tone: "lo" }) })) + k.faceTextSvg(k.sideMatrix([x, y + 8], 8, P, "left"), "{{lime}}", { size: 6.4, tone: "hi", anchor: "middle" }),
    fung: (x, y) => cyl(x - 3, y, 9, 1.4, 21, P, "hi", 36) + L([6, 18].map((z) => k.sideArc(x - 3, y, 9, z, P, 22)).join(""), { tone: "lo" }) + cyl(x - 3, y, 4, 22.4, 4, P, "mid", 20) + cyl(x - 3, y, 1.4, 26.4, 6, P, "mid", 10) + box(x - 8, y - 1.4, 10, 2.8, 32, 2.6, P, "mid", { r: 1 }) + line3([[x + 4, y + 4, 19], [x + 11, y + 7, 22], [x + 13, y + 9, 8], [x + 13, y + 9, 3]], P, { tone: "hi" }) + box(x + 11, y + 7, 4, 4, 1.4, 3, P, "mid"),
    bact: (x, y) => cyl(x, y, 8, 1.4, 16, P, "hi", 32) + cyl(x, y, 4, 17.4, 3, P, "mid", 20) + cyl(x, y, 5, 20.4, 4.4, P, "mid", 24) + L(k.knurl(x, y, 5, 20.4, 24.8, 22, P) + k.sideArc(x, y, 8, 5, P, 22) + k.sideArc(x, y, 8, 14, P, 22), { tone: "lo" }),
    vector: (x, y) => box(x - 1, y - 2.6, 2, 2, 1.4, 34, P, "mid", { r: 0.4 }) + tint("sticky", box(x - 11, y - 0.6, 22, 1.4, 13, 23, P, "mid", { r: 0.5, bevel: 0 })) + dots3([[-7, 17], [-2, 22], [5, 18], [7, 28], [-5, 30], [1, 33], [3, 26]].map(([a, b]) => [x + a, y + 0.9, b]), P, { size: 1.1, tone: "hi" }),
    bio: (x, y) => tint("microbe", cyl(x, y, 9, 1.4, 13, P, "mid", 34)) + L(k.ring(x, y, 9, 21, P, 34) + k.segment([x - 6.9, y + 5.8, 14], [x - 6.9, y + 5.8, 21], P) + k.segment([x + 6.9, y - 5.8, 14], [x + 6.9, y - 5.8, 21], P), { tone: "mid" }) + cyl(x, y, 9.8, 21, 4, P, "hi", 34) + L(k.knurl(x, y, 9.8, 21, 25, 36, P), { tone: "lo" }),
  };
  function scene({ look, plan, verdict }) {
    const items = Object.entries(AT).map(([id, [x, y]]) => { const on = plan.includes(id), v = verdict ? verdict[id] : undefined; const cls = !on ? "pad" : verdict ? (v === 2 ? "pad good" : v === 1 ? "pad part" : v === 0 ? "pad bad" : "pad unk") : "pad on"; return { at: [x, y, 0], svg: padOf(x, y, 21, P, cls) + `<g style="opacity:${on ? 1 : 0.5}">${D3[id](x, y)}</g>` }; });
    items.push({ at: [0, 0, 0], svg: padOf(0, 0, 34, P, "pad") + patient(look, 0, -2, 1.4, P, 1.42) });
    return base + byDepth(items, P);
  }
  return make(440, scene);
})();
