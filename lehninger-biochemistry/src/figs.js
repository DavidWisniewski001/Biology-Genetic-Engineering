// Ten isometric machines, drawn with the anatomy kit (its functions are in scope once inlined).
// Every number a machine shows comes from model.mjs. Nothing here does arithmetic of its own.
const FW = 640, FH = 430;
const V = (P) => { const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180; return { ca: Math.cos(a), sa: Math.sin(a), ce: Math.cos(e), se: Math.sin(e) }; };
const S = (p, o) => solidSvg(p, o), Ln = (d, o) => lineSvg(d, o), Dt = (p, o) => dotsSvg(p, o);
const circ = (c, d, r, n = 36, from = 0) => Array.from({ length: n }, (_, i) => { const a = from + (i / n) * Math.PI * 2; return [c + r * Math.sin(a), d + r * Math.cos(a)]; });
const lerp = (a, b, t) => a + (b - a) * t;
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
const T01 = (v, lo, hi) => clampN((v - lo) / (hi - lo), 0, 1);
const L01 = (v, lo, hi) => T01(Math.log10(Math.max(v, 1e-30)), Math.log10(lo), Math.log10(hi));

// A convex prism lying along x or y. ring: points across the axis, as (other floor axis, z).
function prism(axis, ring, a0, a1, P) {
  const { ca, sa, ce, se } = V(P), n = ring.length;
  let area = 0; ring.forEach(([u, v], i) => { const [s, t] = ring[(i + 1) % n]; area += u * t - s * v; });
  const at = (u, v, a) => iso(axis === "y" ? [u, a, v] : [a, u, v], P);
  const front = ring.map(([u, v]) => at(u, v, a1)), back = ring.map(([u, v]) => at(u, v, a0));
  const shades = [[], [], [], []], top = [], crease = [], outline = [], face = [];
  ring.forEach(([u, v], i) => {
    const j = (i + 1) % n, [s, t] = ring[j], len = Math.hypot(s - u, t - v) || 1;
    let nu = (t - v) / len, nz = -(s - u) / len; if (area < 0) { nu = -nu; nz = -nz; }
    face[i] = (axis === "y" ? nu * ca : nu * sa) * ce + nz * se > 1e-6;
    if (!face[i]) { outline.push(pathOf([front[i], front[j]])); return; }
    const quad = pathOf([front[i], front[j], back[j], back[i]], true);
    if (nz > 0.55) top.push(quad); else shades[Math.min(3, Math.max(0, Math.floor(((axis === "y" ? nu * -sa : nu * ca) + nz * 0.35 + 1) * 2)))].push(quad);
    crease.push(pathOf([front[i], front[j]])); outline.push(pathOf([back[i], back[j]]));
  });
  ring.forEach((_, i) => { if (face[(i + n - 1) % n] !== face[i]) outline.push(pathOf([front[i], back[i]])); });
  shades[axis === "y" ? 2 : 0].push(pathOf(convexHullOf([...front, ...back]), true));
  return { fill: pathOf(convexHullOf([...front, ...back]), true), outline: outline.join(""), crease: crease.join(""), top: top.join(""), shades: shades.map((s) => s.join("")) };
}
function convexHullOf(pts) {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (src) => { const h = []; for (const q of src) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}

const box = (x, y, z, w, d, h, P, r = 1, bevel = 0) => slabOf({ x, y, w, d, r }, z, h, P, 3, bevel);
const yCyl = (x, z, r, y0, y1, P, n = 36) => prism("y", circ(x, z, r, n), y0, y1, P);
const xCyl = (y, z, r, x0, x1, P, n = 28) => prism("x", circ(y, z, r, n), x0, x1, P);
const yRing = (x, z, r, y, P, n = 48) => pathOf(circ(x, z, r, n).map(([u, v]) => iso([u, y, v], P)), true);
const wall = (at, z, text, P, size = 8, tone = "mid", anchor = "middle") => faceTextSvg(sideMatrix(at, z, P, "left"), text, { size, tone, anchor });
const flat = (at, z, text, P, size = 8, tone = "mid", anchor = "middle") => faceTextSvg(topMatrix(at, z, P, "x"), text, { size, tone, anchor });

function ball(p, r, P, cls, sign) {
  const [x, y] = iso(p, P), R = r * cameraOf(P).k;
  const mark = sign ? `<path class="iso-line ball-sign" d="M${x - R * .4} ${y}h${R * .8}${sign === "+" ? `M${x} ${y - R * .4}v${R * .8}` : ""}"/>` : "";
  return `<g class="iso-solid ${cls}"><circle class="ball-body" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/><ellipse class="ball-shine" cx="${(x - R * .28).toFixed(1)}" cy="${(y - R * .34).toFixed(1)}" rx="${(R * .5).toFixed(1)}" ry="${(R * .4).toFixed(1)}"/><circle class="ball-rim" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/>${mark}</g>`;
}
const screwsAt = (points, z, P) => Ln(points.map(([x, y]) => ring(x, y, 2, z, P, 14)).join(""), { tone: "lo" }) + Dt(points.map(([x, y]) => iso([x, y, z], P)), { size: .5 });

function bench(pl, P) {
  const H = 10, F = 5, out = [`<path class="iso-halo" d="${haloOf(pl, -H - F, H, P)}"/>`];
  const feet = [...corners(pl, 18)].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P));
  for (const [x, y] of feet) out.push(S(cylinder(x, y, 7, -H - F, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.4, -H - F + 1.6, F - 1.6, P, 24), { tone: "mid" }));
  out.push(S(slabOf(pl, -H, H, P, 6, 1.4), { tone: "mid", inner: Ln(sideSeam(pl, -H + 3, P, 6), { tone: "faint" }) }));
  out.push(Ln(planOutline(insetPlan(pl, 4), 0, P), { tone: "faint" }), screwsAt(corners(pl, 9), 0, P));
  return out.join("");
}
const plate = (x, y, w, text, P, d = 13, size = 8) => S(box(x, y, 0, w, d, 1.2, P, 1.5), { tone: "lo", crease: "faint" })
  + Dt([[x + 3, y + d / 2, 1.2], [x + w - 3, y + d / 2, 1.2]].map((p) => iso(p, P)), { size: .5 })
  + flat([x + w / 2, y + d / 2 + size * .36], 1.2, text, P, size, "mid");
const post = (x, y, z0, z1, r, P) => S(cylinder(x, y, r + 2, z0, 3, P, 22), { tone: "mid" })
  + S(cylinder(x, y, r, z0 + 3, z1 - z0 - 3, P, 22), { tone: "mid", crease: "none", inner: Ln(sideArc(x, y, r, z0 + 7, P, 14), { tone: "faint" }) });
const knob = (x, y, z, r, P) => S(cylinder(x, y, r * .55, z, 3, P, 18), { tone: "mid" })
  + S(cylinder(x, y, r, z + 3, 5, P, 26), { tone: "hi", crease: "lo" }) + Ln(knurl(x, y, r, z + 3, z + 8, 20, P), { tone: "lo" })
  + Dt([iso([x, y, z + 8], P)], { size: .6 });

// Vertical dial on the +y face. Angles are degrees clockwise from 12 o'clock.
function dial(cx, cz, r, y0, y1, P, { from = -135, span = 270, n = 10, every = 2, labels = [], size = 7.5 }) {
  const out = [S(yCyl(cx, cz, r, y0, y1, P, 56), { tone: "hi", crease: "lo" }), Ln(yRing(cx, cz, r - 2.4, y1, P, 56), { tone: "lo" })];
  const mi = [], ma = [];
  for (let i = 0; i <= n; i++) { const a = (from + span * i / n) * Math.PI / 180, big = i % every === 0, q = r - 2.4 - (big ? 3 : 1.8); (big ? ma : mi).push(segment([cx + Math.sin(a) * (r - 2.4), y1, cz + Math.cos(a) * (r - 2.4)], [cx + Math.sin(a) * q, y1, cz + Math.cos(a) * q], P)); }
  out.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
  labels.forEach((t, i) => { const a = (from + span * i / (labels.length - 1)) * Math.PI / 180, q = r - 2.4 - 5.4 - size * .62; out.push(wall([cx + Math.sin(a) * q, y1], cz + Math.cos(a) * q - size * .34, t, P, size, "mid")); });
  return out.join("");
}
function needle(cx, cz, r, y, deg, P, tone = "lit", w = 1.5) {
  const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return `<path class="iso-line" data-free="" data-tone="${tone}" style="stroke-width:${w}" d="${segment([cx - s * r * .22, y, cz - c * r * .22], [cx + s * r, y, cz + c * r], P)}"/>`;
}
const hub = (cx, cz, y, P) => S(yCyl(cx, cz, 2.4, y, y + 1.6, P, 16), { tone: "hi" });

// A graduated glass column standing on the bench, filled to `t` of its height.
function column(x, y, r, h, t, P, { cls = "c-red", marks = 5, tone = "hi" } = {}) {
  const out = [S(cylinder(x, y, r + 1.6, 0, 2.4, P, 26), { tone: "lo" })];
  const fill = Math.max(0, t) * (h - 5);
  if (fill > .6) out.push(S(cylinder(x, y, r - 1.1, 2.4, fill, P, 26), { tone: "hi", crease: "none", className: cls }), Ln(ring(x, y, r - 1.1, 2.4 + fill, P, 26), { tone: "mid" }));
  out.push(S(cylinder(x, y, r, 2.4, h, P, 26), { tone, crease: "lo", flat: true, className: "glass", inner: Ln(sideArc(x, y, r, 2.4 + h * .5, P, 16), { tone: "faint" }) }));
  const ticks = [];
  for (let i = 0; i <= marks; i++) ticks.push(segment([x - r, y - r * .2, 4 + (h - 6) * i / marks], [x - r + (i % 2 ? 2.4 : 4.2), y - r * .2, 4 + (h - 6) * i / marks], P));
  out.push(Ln(ticks.join(""), { tone: "lo" }), S(cylinder(x, y, r + 1.2, 2.4 + h, 2, P, 26), { tone: "mid" }));
  return out.join("");
}
// A vertical scale tower with a sliding pointer at height t (0..1).
function tower(x, y, h, t, P, { marks = 4, labels = [] } = {}) {
  const out = [S(box(x - 7, y - 5, 0, 14, 10, 4, P, 1.5), { tone: "lo" }), S(box(x - 3, y - 3, 4, 6, 6, h, P, 1, .5), { tone: "mid", inner: Ln(rise([x - 3, y - 3], 8, 4 + h - 4, P), { tone: "faint" }) })];
  const mi = [], ma = [];
  for (let i = 0; i <= marks * 2; i++) { const z = 6 + (h - 10) * i / (marks * 2); (i % 2 ? mi : ma).push(segment([x + 3, y - 3, z], [x + 3 + (i % 2 ? 2.6 : 5), y - 3, z], P)); }
  out.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
  labels.forEach((t2, i) => out.push(wall([x + 9.4, y - 3], 6 + (h - 10) * i / (labels.length - 1) - 2.6, t2, P, 7, "mid", "start")));
  const z = 6 + (h - 10) * clampN(t, 0, 1);
  out.push(S(box(x - 6, y - 4.6, z - 2, 12, 9, 4, P, 1), { tone: "hi", className: "c-dark" }), Dt([iso([x, y - 4.6, z], P)], { size: .55 }));
  return out.join("");
}
const cam = (pts, az = 58, el = 30, pad = 16) => {
  const P = fitProjection(pts, FW, FH, { pad, azimuth: az, elevation: el }), ys = pts.map((p) => iso(p, P)[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  P.H = Math.round(Math.min(FH, hi - lo + 44)); P.origin[1] += 16 - lo; return P;
};
const ghostMark = (d) => `<path class="iso-line ghost-mark" data-free="" d="${d}"/>`;

const FIGS = {};

// ── 1. Purification train ────────────────────────────────────────────────────
FIGS.purify = () => {
  const pl = { x: -160, y: -70, w: 330, d: 142, r: 8 };
  const xs = [0, 1, 2, 3, 4, 5].map((i) => -130 + i * 42);
  const CH = 44, LH = 30, YH = 86;
  const P = cam([...boxCorners(pl, -15, 0), [xs[0], -24, 10 + CH], [xs[5] + 22, -6, 20 + LH], [136, 6, YH + 8], [-164, 44, 44], [-112, 44, 44]], 58, 29);
  const base = () => bench(pl, P) + plate(-154, 46, 60, "1 → 6", P) + plate(96, 46, 58, "yield", P);
  const station = (i) => (c) => {
    const x = xs[i], pad = { x: x - 16, y: -42, w: 32, d: 36, r: 2 }, on = c.sel > i - .5 && c.sel < i + .5;
    const o = [S(slabOf(pad, 0, 3, P, 3, .5), { tone: on ? "mid" : "lo", crease: "faint" })];
    if (on) o.push(Ln(planOutline(insetPlan(pad, 2), 3.2, P), { tone: "hi" }), screwsAt(corners(pad, 5), 3.2, P));
    o.push(flat([x, -9.5], 3.2, String(i + 1), P, 8.5, on ? "hi" : "lo"));
    o.push(column(x, -26, 9, 8 + CH * c["p" + i], Math.max(.05, c["p" + i]), P, { cls: "c-red", marks: 4 }));
    o.push(post(x + 15, -8, 3, 18, 3, P));
    o.push(S(box(x + 8, -15, 18, 14, 14, 3, P, 1.5), { tone: "lo" }));
    const f = c["s" + i];
    o.push(S(box(x + 9.4, -13.6, 21, 11.2, 11.2, 2 + LH * f, P, 1), { tone: "hi", crease: "none", className: "c-blue" }));
    o.push(Ln(rise([x + 8, -15], 21, 21 + LH + 3, P) + rise([x + 22, -15], 21, 21 + LH + 3, P), { tone: "faint" }));
    o.push(S(box(x + 8, -15, 21 + LH + 3, 14, 14, 2.4, P, 1.5), { tone: "mid" }), Dt([iso([x + 15, -8, 21 + LH + 5.4], P)], { size: .55 }));
    return o.join("");
  };
  const yieldTower = (c) => tower(136, 8, YH, c.yield, P, { marks: 5, labels: ["0", "", "50", "", "100"] });
  const foldDial = (c) => post(-138, 36, 0, 18, 5, P) + dial(-138, 44, 26, 30, 38, P, { n: 10, every: 2, labels: ["×1", "", "×14", "", "×200"] })
    + needle(-138, 44, 19, 38.2, -135 + 270 * clampN(c.fold, 0, 1), P) + hub(-138, 44, 38.2, P);
  return {
    H: P.H,
    vis: (s) => {
      const o = purifyRun(s), v = { sel: o.here, fold: L01(o.finalFold, 1, 200), yield: clampN(o.finalYield / 100, 0, 1) };
      o.rows.forEach((r, i) => { v["p" + i] = L01(r.protein, 20, 25000); v["s" + i] = L01(r.specific, 100, 25000); });
      return v;
    },
    layers: [base, foldDial, ...xs.map((_, i) => station(i)), yieldTower],
  };
};

// ── 2. Composition balance ───────────────────────────────────────────────────
FIGS.onetrp = () => {
  const pl = { x: -150, y: -68, w: 290, d: 136, r: 8 };
  const PX = -44, PZ = 68, ARM = 54;
  const P = cam([...boxCorners(pl, -15, 0), [PX - ARM - 18, -4, PZ + 16], [PX + ARM + 14, -4, PZ + 16], [102, 8, 104], [-130, 40, 20]], 56, 30);
  const base = () => bench(pl, P) + post(PX, -4, 0, PZ, 6, P) + S(cylinder(PX, -4, 9, PZ, 4, P, 26), { tone: "mid" })
    + plate(-142, 46, 70, "204 / 186", P) + plate(70, 46, 60, "min Mr", P);
  const pan = (x, z, r, deep, cls) => S(cylinder(x, -4, r, z, 1.6, P, 26), { tone: "mid" })
    + Ln(ring(x, -4, r - 2, z + 1.6, P, 26), { tone: "faint" })
    + Ln(segment([x - r + 1, -4, z + 1.6], [x, -4, z + deep], P) + segment([x + r - 1, -4, z + 1.6], [x, -4, z + deep], P), { tone: "lo" });
  const beam = (c) => {
    const a = c.lean * Math.PI / 180, dz = Math.sin(a) * ARM, dx = Math.cos(a) * ARM;
    const L = [PX - dx, PZ + 4 + dz], R = [PX + dx, PZ + 4 - dz];
    const o = [`<path class="iso-line" data-free="" data-tone="mid" style="stroke-width:3" d="${segment([L[0], -4, L[1]], [R[0], -4, R[1]], P)}"/>`];
    o.push(Dt([iso([L[0], -4, L[1]], P), iso([R[0], -4, R[1]], P)], { size: .7 }));
    o.push(Ln(rise([L[0], -4], L[1], L[1] - 15, P) + rise([R[0], -4], R[1], R[1] - 15, P), { tone: "lo" }));
    o.push(pan(L[0], L[1] - 17, 14, 4, "c-red"), pan(R[0], R[1] - 17, 9, 3, "c-blue"));
    o.push(ball([L[0], -4, L[1] - 7], 9, P, "c-red"));
    for (let i = 0; i < 3; i++) o.push(ball([R[0] - 3.4 + i * 3.4, -4, R[1] - 12 + (i % 2) * 2.4], 3, P, "c-blue"));
    o.push(hub(PX, PZ + 4, -4, P));
    return o.join("");
  };
  const minTower = (c) => tower(100, 8, 94, c.minH, P, { marks: 6, labels: ["0", "", "", "200k"] });
  const rack = (c) => {
    const bar = { x: -126, y: 14, w: 94, d: 22, r: 2 };
    const o = [S(slabOf(bar, 0, 4, P, 3, .5), { tone: "lo" }), Ln(planOutline(insetPlan(bar, 4), 4.2, P), { tone: "faint" }), screwsAt(corners(bar, 5), 4.2, P)];
    for (let i = 0; i < 6; i++) {
      const on = i < c.tokens, x = -116 + i * 15;
      o.push(S(cylinder(x, 25, 5.2, 4, on ? 8 : 1.6, P, 20), { tone: "hi", crease: "lo", className: on ? "c-blue" : undefined }));
      if (on) o.push(Ln(ring(x, 25, 5.2, 12, P, 20), { tone: "mid" }));
    }
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => { const o = onetrpRun(s); return { lean: clampN(-6 - s.pct * 7, -30, 30), minH: L01(o.minimum, 4000, 200000), tokens: Math.min(6, Math.max(0, o.rounded)) }; },
    layers: [base, rack, minTower, beam],
  };
};

// ── Rotor shared by the two enzyme benches ───────────────────────────────────
function rotorSvg(cx, cz, r, y0, y1, filled, P, n = 8) {
  const o = [S(yCyl(cx, cz, r, y0, y1, P, 48), { tone: "hi", crease: "lo" }), Ln(yRing(cx, cz, r - 4, y1, P, 40), { tone: "faint" })];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, px = cx + Math.sin(a) * (r - 8), pz = cz + Math.cos(a) * (r - 8), on = i < filled;
    o.push(S(yCyl(px, pz, 4.6, y1 - .4, y1 + (on ? 3 : 1), P, 18), { tone: "hi", crease: "lo", className: on ? "c-red" : undefined }));
    o.push(Ln(yRing(px, pz, 4.6, y1 + (on ? 3 : 1), P, 18), { tone: "lo" }));
  }
  o.push(hub(cx, cz, y1, P), Ln(yRing(cx, cz, r, y1, P, 48), { tone: "lo" }));
  return o.join("");
}

// ── 3. Saturation bench ──────────────────────────────────────────────────────
FIGS.saturate = () => {
  const pl = { x: -156, y: -70, w: 310, d: 142, r: 8 };
  const RX = 4, RZ = 60, RR = 28, CEIL = 100;
  const P = cam([...boxCorners(pl, -15, 0), [-100, -14, 92], [-54, 24, CEIL + 6], [RX, -24, RZ + RR + 8], [104, -16, 106], [-140, 46, 20]], 57, 29);
  const base = () => bench(pl, P) + S(slabOf({ x: -148, y: -18, w: 56, d: 48, r: 3 }, 0, 4, P, 3, .6), { tone: "lo" })
    + plate(-152, 44, 54, "[S]", P) + plate(54, 44, 76, "V₀ / Vmax", P);
  const hopper = (c) => {
    const o = [S(box(-142, -14, 4, 44, 40, 4, P, 2), { tone: "mid" })];
    const h = 6 + 56 * c.fill;
    o.push(S(box(-137, -9, 8, 34, 30, h, P, 2), { tone: "hi", crease: "none", className: "c-red" }));
    o.push(Ln(rise([-137, -9], 8, 72, P) + rise([-103, -9], 8, 72, P) + rise([-137, 21], 8, 72, P), { tone: "faint" }));
    o.push(S(box(-140, -12, 70, 40, 36, 3, P, 2), { tone: "mid" }), screwsAt([[-136, -8], [-104, -8]], 73, P));
    o.push(post(-120, -14, 4, 16, 3.4, P), S(xCyl(-14, 16, 3.4, -120, RX - RR + 8, P, 18), { tone: "mid" }));
    o.push(Dt([iso([-120, -14, 16], P), iso([RX - RR + 8, -14, 16], P)], { size: .6 }));
    return o.join("");
  };
  const stands = () => post(-48, 24, 0, CEIL, 4.4, P) + post(56, 24, 0, CEIL, 4.4, P);
  const ceilingBar = () => S(box(-54, 18, CEIL, 116, 12, 4, P, 1.5), { tone: "mid" })
    + Dt([iso([-48, 24, CEIL], P), iso([56, 24, CEIL], P)], { size: .55 });
  const riser = (c) => {
    const h = 6 + (CEIL - 10) * clampN(c.frac, 0, 1);
    return S(box(-3, 27, 0, 14, 8, h, P, 1.5), { tone: "hi", crease: "lo", className: "c-dark" }) + Dt([iso([4, 31, h], P)], { size: .6 });
  };
  const rotor = (c) => rotorSvg(RX, RZ, RR, -20, -8, Math.round(c.sat * 8), P, 8) + post(RX, -14, 0, RZ - RR + 6, 7, P);
  const tach = (c) => post(104, -16, 0, 52, 6, P) + dial(104, 76, 26, -22, -12, P, { n: 10, every: 2, labels: ["0", "", "½", "", "1"] })
    + needle(104, 76, 20, -12.2, -135 + 270 * clampN(c.frac, 0, 1), P) + hub(104, 76, -12.2, P);
  return {
    H: P.H,
    vis: (s) => { const o = saturateRun(s); return { fill: L01(o.S, .05, 2e4), sat: o.saturation, frac: o.fraction }; },
    layers: [base, hopper, stands, riser, ceilingBar, rotor, tach],
  };
};

// ── 4. Inhibitor bench ───────────────────────────────────────────────────────
FIGS.inhibit = () => {
  const pl = { x: -156, y: -72, w: 312, d: 146, r: 8 };
  const RX = 0, RZ = 56, RR = 26, TOP = 96;
  const P = cam([...boxCorners(pl, -15, 0), [-98, -44, 76], [98, -44, 76], [-46, 26, TOP + 6], [46, 26, TOP + 6], [RX, -22, RZ + RR + 6], [-140, 48, 20]], 57, 29);
  const base = () => bench(pl, P) + plate(-140, 48, 58, "Km rail", P) + plate(66, 48, 60, "V₀", P);
  const valve = (x, key, cls) => (c) => {
    const t = c[key];
    const o = [post(x, -44, 0, 40, 5, P), S(cylinder(x, -44, 11, 40, 15, P, 28), { tone: "hi", crease: "lo", inner: Ln(sideArc(x, -44, 11, 48, P, 16), { tone: "faint" }) })];
    o.push(S(cylinder(x, -44, 6, 55, 4, P, 20), { tone: "mid" }), knob(x, -44, 59, 9, P));
    o.push(S(box(x - 5, -40, 14, 10, 44, 5, P, 1), { tone: "lo" }));
    o.push(S(box(x - 3.4, -38, 16.4, 6.8, 6 + 34 * t, 2.4, P, .8), { tone: "hi", crease: "none", className: cls }));
    o.push(Ln(segment([x, -44, 40], [x, -44, 55], P), { tone: "faint" }));
    o.push(Ln(segment([x, 4, 16.4], [RX + (x < 0 ? -RR + 5 : RR - 5), 4, 16.4], P), { tone: "lo" }));
    o.push(Dt([iso([x, 4, 16.4], P), iso([RX + (x < 0 ? -RR + 5 : RR - 5), 4, 16.4], P)], { size: .55 }));
    return o.join("");
  };
  const stands = () => post(-40, 26, 0, TOP, 4.4, P) + post(40, 26, 0, TOP, 4.4, P);
  const ceiling = (c) => {
    const z = 30 + (TOP - 30) * clampN(c.ceil, 0, 1);
    return S(box(-46, 20, z, 92, 12, 4, P, 1.5), { tone: "mid" }) + Dt([iso([-40, 26, z], P), iso([40, 26, z], P)], { size: .55 });
  };
  const rail = (c) => {
    const r0 = { x: -52, y: 46, w: 104, d: 10, r: 1.5 }, xOf = (t) => -50 + 100 * clampN(t, 0, 1);
    const o = [S(slabOf(r0, 0, 3, P, 3, .5), { tone: "mid" })];
    const a = [], b = [];
    for (let i = 0; i <= 20; i++) (i % 5 ? a : b).push(lineOnTop([-50 + i * 5, 46.4], [-50 + i * 5, 46.4 + (i % 5 ? 2.4 : 4)], 3, P));
    o.push(Ln(a.join(""), { tone: "lo" }), Ln(b.join(""), { tone: "mid" }));
    o.push(ghostMark(segment([xOf(c.kmTrue), 48, 3], [xOf(c.kmTrue), 48, 14], P)));
    o.push(S(box(xOf(c.kmApp) - 4, 44, 3, 8, 9, 9, P, 1), { tone: "hi", className: "c-dark" }), Dt([iso([xOf(c.kmApp), 48.5, 12], P)], { size: .55 }));
    return o.join("");
  };
  const rotor = (c) => rotorSvg(RX, RZ, RR, -18, -6, Math.round(c.sat * 8), P, 8) + post(RX, -12, 0, RZ - RR + 6, 7, P);
  return {
    H: P.H,
    vis: (s) => {
      const o = inhibitRun(s);
      return { a: T01(Math.log10(s.alpha), 0, 1), b: T01(Math.log10(s.alphaP), 0, 1), ceil: 1 / s.alphaP, sat: o.saturation, kmTrue: L01(o.Km, 1, 200), kmApp: L01(o.appKm, 1, 200) };
    },
    layers: [base, rail, valve(-96, "a", "c-red"), valve(96, "b", "c-blue"), stands, ceiling, rotor],
  };
};

// ── 5. Double-reciprocal plotter ─────────────────────────────────────────────
FIGS.plot = () => {
  const pl = { x: -160, y: -76, w: 320, d: 154, r: 8 };
  const bed = { x: -100, y: -56, w: 198, d: 116, r: 3 };
  const X0 = -88, X1 = 88, Z0 = 44, Z1 = -44;
  const P = cam([...boxCorners(pl, -15, 0), [X0 - 24, -58, 54], [X1, -66, 32], [-150, 62, 10], [150, 62, 10]], 54, 34);
  const px = (u) => lerp(X0, X1, clampN(u, -.12, 1.08));
  const py = (v) => lerp(Z0, Z1, clampN(v, -.08, 1.08));
  const base = () => {
    const o = [bench(pl, P), S(slabOf(bed, 0, 2.6, P, 4, .6), { tone: "lo" }), Ln(planOutline(insetPlan(bed, 5), 2.7, P), { tone: "faint" })];
    const g = [];
    for (let i = 1; i <= 8; i++) g.push(lineOnTop([px(i / 8), py(0)], [px(i / 8), py(1)], 2.7, P), lineOnTop([px(0), py(i / 8)], [px(1), py(i / 8)], 2.7, P));
    o.push(Ln(g.join(""), { tone: "faint" }));
    o.push(`<path class="iso-line" data-tone="mid" style="stroke-width:1.3" d="${lineOnTop([px(0), py(-.06)], [px(0), py(1.06)], 2.7, P)}${lineOnTop([px(-.1), py(0)], [px(1.06), py(0)], 2.7, P)}"/>`);
    o.push(Dt([iso([px(0), py(1.06), 2.7], P), iso([px(1.06), py(0), 2.7], P)], { size: .6 }));
    o.push(screwsAt(corners(bed, 7), 2.7, P), plate(-156, 62, 66, "1/[S] →", P), plate(86, 62, 62, "↑ 1/V₀", P));
    return o.join("");
  };
  const posts = (c) => {
    const z = py(0);
    return post(X0 - 15, z, 2.6, 20, 4, P) + S(box(X0 - 21, z - 6, 20, 12, 12, 3, P, 1), { tone: "lo" })
      + S(box(X0 - 20, z - 5, 23, 10, 10, 1.6 + 22 * clampN(c.inter, 0, 1), P, 1), { tone: "hi", className: "c-dark" })
      + Dt([iso([X0 - 21, z - 6, 20 + 1.6 + 22 * clampN(c.inter, 0, 1)], P)], { size: .55 });
  };
  const gantry = (c) => {
    const x = px(c.pen), z = py(c.penY);
    const o = [S(box(X0 - 6, -66, 2.6, 182, 9, 5, P, 1.5), { tone: "mid" }), Ln(topTicks(X0, X1, 11, 2, -66, 7.6, [3, 5], P, "x"), { tone: "lo" })];
    o.push(S(box(x - 9, -68, 7.6, 18, 13, 7, P, 1.5), { tone: "hi", crease: "lo" }));
    o.push(S(box(x - 3.4, -58, 7.6, 6.8, 104, 3.4, P, 1), { tone: "mid" }));
    o.push(S(box(x - 7, z - 7, 3.4, 14, 14, 9, P, 2), { tone: "hi", crease: "lo", className: "c-dark" }), knob(x, z, 12.4, 5.2, P));
    o.push(Dt([iso([x, z, 2.8], P)], { size: .8 }));
    return o.join("");
  };
  const ink = (c) => {
    const o = [];
    if (c.has) o.push(`<path class="iso-line pen-free" data-free="" d="${lineOnTop([px(c.ax), py(c.ay)], [px(c.bx), py(c.by)], 2.8, P)}"/>`);
    if (c.hasI) o.push(`<path class="iso-line pen-inh" data-free="" d="${lineOnTop([px(c.cx), py(c.cy)], [px(c.dx), py(c.dy)], 2.8, P)}"/>`);
    const dots = [], dotsI = [];
    for (let i = 0; i < 10; i++) { if (c["fx" + i] >= 0) dots.push(iso([px(c["fx" + i]), py(c["fy" + i]), 2.9], P)); if (c["ix" + i] >= 0) dotsI.push(iso([px(c["ix" + i]), py(c["iy" + i]), 2.9], P)); }
    if (dots.length) o.push(`<g class="pt-free">${Dt(dots, { size: 2.6 })}</g>`);
    if (dotsI.length) o.push(`<g class="pt-inh">${Dt(dotsI, { size: 2.6 })}</g>`);
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => {
      const o = plotRun(s), all = [...o.free, ...(o.inh || [])];
      const xm = Math.max(...all.map(([a]) => 1 / a)) * 1.15 || 1, ym = Math.max(...all.map(([, b]) => 1 / b)) * 1.2 || 1;
      const v = { pen: clampN(o.used / Math.max(1, o.available), 0, 1), inter: clampN((o.intercept || 0) / ym, 0, 1), has: o.fit.slope != null ? 1 : 0, hasI: o.fitI && o.fitI.slope != null ? 1 : 0 };
      v.ax = 0; v.ay = (o.fit.intercept || 0) / ym; v.bx = 1; v.by = (o.fit.slope != null ? o.fit.intercept + o.fit.slope * xm : 0) / ym;
      v.cx = 0; v.cy = o.fitI ? (o.fitI.intercept || 0) / ym : 0; v.dx = 1; v.dy = o.fitI ? (o.fitI.intercept + o.fitI.slope * xm) / ym : 0;
      for (let i = 0; i < 10; i++) {
        const f = o.free[i], g = o.inh && o.inh[i];
        v["fx" + i] = f ? (1 / f[0]) / xm : -1; v["fy" + i] = f ? (1 / f[1]) / ym : 0;
        v["ix" + i] = g ? (1 / g[0]) / xm : -1; v["iy" + i] = g ? (1 / g[1]) / ym : 0;
      }
      v.penY = v.by; return v;
    },
    layers: [base, ink, posts, gantry],
  };
};

// ── 6. Turnover counter ──────────────────────────────────────────────────────
FIGS.turnover = () => {
  const pl = { x: -150, y: -70, w: 296, d: 140, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [-110, -36, 78], [-38, -36, 82], [100, -12, 78], [-130, 48, 20]], 57, 30);
  const base = () => bench(pl, P) + plate(-144, 46, 56, "μg", P) + plate(-66, 46, 54, "g", P) + plate(24, 46, 96, "per minute", P);
  const scalePan = (x, t, r, cls) => {
    const h = 6 + 30 * clampN(t, 0, 1);
    return post(x, -36, 0, 26, 5, P) + S(cylinder(x, -36, r, 26, 1.8, P, 28), { tone: "mid" })
      + Ln(ring(x, -36, r - 2.4, 27.8, P, 24), { tone: "faint" })
      + S(cylinder(x, -36, r - 4, 27.8, h, P, 26), { tone: "hi", crease: "none", className: cls + " mass" })
      + Ln(ring(x, -36, r - 4, 27.8 + h, P, 24), { tone: "mid" });
  };
  const shaft = (c) => {
    const o = [post(-16, 12, 0, 26, 4, P), post(44, 12, 0, 26, 4, P)];
    o.push(S(xCyl(12, 26, 3.2, -16, 44, P, 20), { tone: "mid" }));
    const a = c.spin * Math.PI / 180, teeth = [];
    for (let i = 0; i < 16; i++) { const t = a + i * Math.PI / 8; teeth.push(segment([4, 12 + Math.sin(t) * 9, 26 + Math.cos(t) * 9], [4, 12 + Math.sin(t) * 12.4, 26 + Math.cos(t) * 12.4], P)); }
    o.push(S(prism("x", circ(12, 26, 12.4, 28), 0, 4, P), { tone: "hi", crease: "lo" }), Ln(teeth.join(""), { tone: "lo" }));
    o.push(Dt([iso([44, 12, 26], P)], { size: .6 }));
    return o.join("");
  };
  const counter = (c) => {
    const o = [post(28, -4, 0, 30, 5, P), post(92, -4, 0, 30, 5, P)];
    o.push(S(box(18, -14, 30, 86, 22, 7, P, 2), { tone: "lo" }));
    o.push(S(box(20, -12, 37, 82, 18, 24, P, 2, .8), { tone: "mid", inner: Ln(sideSeam({ x: 20, y: -12, w: 82, d: 18, r: 2 }, 54, P, 4), { tone: "faint" }) }));
    const digits = c.digits || "0000";
    o.push(S(box(24, -13.6, 40, 74, 2, 17, P, 1), { tone: "hi", className: "c-dark" }));
    for (let i = 0; i < 4; i++) o.push(wall([34 + i * 18, -11.5], 45, digits[i] || "0", P, 12, "hi"));
    o.push(Ln(Array.from({ length: 3 }, (_, i) => segment([43 + i * 18, -11.5, 40], [43 + i * 18, -11.5, 57], P)).join(""), { tone: "faint" }));
    o.push(S(box(20, -12, 61, 82, 18, 3, P, 2), { tone: "mid" }), screwsAt([[24, -8], [98, -8]], 64, P));
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => {
      const o = turnoverRun(s), k = o.kcat || 0;
      const e = k > 0 ? Math.floor(Math.log10(k)) : 0, m = k > 0 ? k / 10 ** e : 0;
      return { ez: L01(s.enzymeUg, .5, 60), co: L01(s.substrateG, .02, 1.2), spin: (k / 1e5) % 360, digits: `${Math.floor(m)}${Math.round((m % 1) * 10) % 10}e${Math.min(9, Math.max(0, e))}` };
    },
    layers: [base, (c) => scalePan(-110, c.ez, 13, "c-red"), (c) => scalePan(-38, c.co, 17, "c-blue"), shaft, counter],
  };
};

// ── 7. Phosphorylation potential bench ───────────────────────────────────────
FIGS.atp = () => {
  const pl = { x: -152, y: -70, w: 300, d: 140, r: 8 };
  const PX = 26, PZ = 78, ARM = 40, CH = 62;
  const P = cam([...boxCorners(pl, -15, 0), [-118, -24, CH + 12], [PX - ARM - 10, -8, PZ + 24], [92, -16, 112], [-130, 48, 20]], 57, 29);
  const base = () => bench(pl, P) + post(PX, -8, 0, PZ, 6, P) + S(cylinder(PX, -8, 9, PZ, 4, P, 26), { tone: "mid" })
    + plate(-136, 46, 104, "ATP · ADP · Pi", P) + plate(40, 46, 80, "kJ/mol", P);
  const pipes = (c) => [["atp", -118, "c-red"], ["adp", -82, "c-blue"], ["pi", -46, "c-blue"]]
    .map(([k, x, cls]) => column(x, -24, 11, CH, c[k], P, { cls, marks: 5 }) + flat([x, 18], 1, k === "pi" ? "Pi" : k.toUpperCase(), P, 7.5, "lo")).join("");
  const beam = (c) => {
    const a = c.lean * Math.PI / 180, dz = Math.sin(a) * ARM, dx = Math.cos(a) * ARM;
    const L = [PX - dx, PZ + 4 + dz], R = [PX + dx, PZ + 4 - dz];
    return `<path class="iso-line" data-free="" data-tone="mid" style="stroke-width:3" d="${segment([L[0], -8, L[1]], [R[0], -8, R[1]], P)}"/>`
      + Dt([iso([L[0], -8, L[1]], P), iso([R[0], -8, R[1]], P)], { size: .7 })
      + Ln(rise([L[0], -8], L[1], L[1] - 8, P) + rise([R[0], -8], R[1], R[1] - 8, P), { tone: "lo" })
      + ball([L[0], -8, L[1] - 13], 5.4, P, "c-red") + ball([R[0] - 4, -8, R[1] - 12], 4.2, P, "c-blue") + ball([R[0] + 4, -8, R[1] - 12], 4.2, P, "c-blue")
      + hub(PX, PZ + 4, -8, P);
  };
  const deg = (v) => -135 + 270 * clampN((v + 80) / 80, 0, 1);
  const gauge = (c) => {
    const o = [post(92, -16, 0, 54, 6, P), dial(92, 80, 28, -22, -12, P, { n: 10, every: 2, labels: ["−80", "", "−40", "", "0"] })];
    o.push(ghostMark(segment([92 + Math.sin(c.ghost) * 9, -12.2, 80 + Math.cos(c.ghost) * 9], [92 + Math.sin(c.ghost) * 22, -12.2, 80 + Math.cos(c.ghost) * 22], P)));
    o.push(needle(92, 80, 22, -12.2, c.deg, P), hub(92, 80, -12.2, P));
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => {
      const o = atpRun(s);
      return { atp: L01(s.atp, .02, 20), adp: L01(s.adp, .002, 20), pi: L01(s.pi, .02, 40), lean: clampN(Math.log(o.Q) * 2.4, -30, 30), deg: deg(o.dG), ghost: deg(-30.5) * Math.PI / 180 };
    },
    layers: [base, pipes, gauge, beam],
  };
};

// ── 8. Pump bench ────────────────────────────────────────────────────────────
FIGS.pump = () => {
  const pl = { x: -156, y: -74, w: 312, d: 148, r: 8 };
  const WALLZ = 62, CH = 70;
  const P = cam([...boxCorners(pl, -15, 0), [-74, -18, CH + 12], [-3, 2, 120], [48, -18, CH + 12], [104, -18, 112], [-140, 50, 20]], 57, 29);
  const base = () => bench(pl, P) + plate(-150, 50, 70, "source", P) + plate(-44, 50, 56, "Δψ", P) + plate(28, 50, 104, "kJ/mol · ATP", P);
  const membrane = () => {
    const w = { x: -8, y: -58, w: 10, d: 112, r: 1 };
    return S(slabOf(w, 0, WALLZ, P, 3, .8), { tone: "lo", inner: Ln(sideSeam(w, 30, P, 3), { tone: "faint" }) })
      + Ln(Array.from({ length: 10 }, (_, i) => segment([-8, -54 + i * 11.6, 6], [-8, -54 + i * 11.6, WALLZ - 6], P)).join(""), { tone: "faint" })
      + S(slabOf({ x: -10, y: -60, w: 14, d: 116, r: 2 }, WALLZ, 4, P, 3, .6), { tone: "mid" });
  };
  const pipes = (c) => column(-74, -18, 12, CH, c.c1, P, { cls: "c-red", marks: 5 }) + column(48, -18, 12, CH, c.c2, P, { cls: "c-blue", marks: 5 });
  const cells = (c) => {
    const bar = { x: -44, y: 22, w: 72, d: 24, r: 2 };
    const o = [S(slabOf(bar, 0, 5, P, 3, .5), { tone: "lo" }), Ln(planOutline(insetPlan(bar, 4), 5.2, P), { tone: "faint" })];
    for (let i = 0; i < 6; i++) {
      const on = i < c.volts, x = -36 + i * 11;
      o.push(S(cylinder(x, 34, 4.2, 5, on ? 14 : 4, P, 18), { tone: "hi", crease: "lo", className: on && c.charged ? "c-dark" : undefined }));
      o.push(Dt([iso([x, 34, 5 + (on ? 14 : 4)], P)], { size: .5 }));
    }
    o.push(Ln(segment([-36, 34, 20], [19, 34, 20], P), { tone: c.charged ? "mid" : "faint" }));
    return o.join("");
  };
  const pumpBody = (c) => {
    const o = [S(box(-22, -6, WALLZ + 4, 38, 18, 9, P, 2), { tone: "mid" })];
    o.push(S(cylinder(-3, 2, 11, WALLZ + 13, 20, P, 28), { tone: "hi", crease: "lo", inner: Ln(sideArc(-3, 2, 11, WALLZ + 23, P, 16), { tone: "faint" }) }));
    const stroke = 5 + 14 * clampN(c.stroke, 0, 1);
    o.push(S(cylinder(-3, 2, 4, WALLZ + 33, stroke, P, 18), { tone: "mid" }), knob(-3, 2, WALLZ + 33 + stroke, 8, P));
    o.push(Ln(segment([-19, 2, WALLZ + 8], [-74, 2, WALLZ + 8], P) + segment([-74, 2, WALLZ + 8], [-74, -18, CH - 2], P), { tone: "lo" }));
    o.push(Ln(segment([13, 2, WALLZ + 8], [48, 2, WALLZ + 8], P) + segment([48, 2, WALLZ + 8], [48, -18, CH - 2], P), { tone: "lo" }));
    o.push(Dt([iso([-74, -18, CH - 2], P), iso([48, -18, CH - 2], P)], { size: .6 }));
    return o.join("");
  };
  const gauge = (c) => {
    const o = [post(104, -18, 0, 54, 6, P), dial(104, 80, 26, -24, -14, P, { n: 10, every: 2, labels: ["0", "", "20", "", "40"] })];
    o.push(needle(104, 80, 20, -14.2, -135 + 270 * clampN(c.need, 0, 1), P), hub(104, 80, -14.2, P));
    const tray = { x: 72, y: 24, w: 62, d: 22, r: 2 };
    o.push(S(slabOf(tray, 0, 4, P, 3, .5), { tone: "lo" }), Ln(planOutline(insetPlan(tray, 4), 4.2, P), { tone: "faint" }));
    for (let i = 0; i < 4; i++) { const on = c.coins > i; o.push(S(cylinder(80 + i * 15, 35, 6, 4, on ? 3.4 : .9, P, 22), { tone: "hi", crease: "lo", className: on ? "c-dark" : undefined })); }
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => {
      const o = pumpRun(s);
      return { c1: .1, c2: clampN(.1 + s.lRatio / 9, 0, 1), volts: Math.round(clampN(Math.abs(s.dPsi) / .15, 0, 1) * 6), charged: s.Z !== 0 ? 1 : 0, stroke: clampN(o.dG / 45, 0, 1), need: clampN(o.dG / 40, 0, 1), coins: clampN(Math.abs(o.atp) * 4, 0, 4) };
    },
    layers: [base, pipes, membrane, cells, pumpBody, gauge],
  };
};

// ── 9. Symport winch ─────────────────────────────────────────────────────────
FIGS.symport = () => {
  const pl = { x: -150, y: -72, w: 300, d: 144, r: 8 };
  const PY = 96, LX = -56, TX = 52;
  const P = cam([...boxCorners(pl, -15, 0), [LX - 24, -12, PY + 20], [TX + 14, -12, PY + 20], [TX + 10, 8, 122], [-130, 50, 20]], 56, 29);
  const base = () => bench(pl, P) + post(LX, -4, 0, PY, 7, P)
    + plate(-140, 48, 72, "Na⁺ in", P) + plate(16, 48, 86, "glucose ↑", P);
  const pulley = () => S(yCyl(LX, PY, 12, -10, -2, P, 36), { tone: "hi", crease: "lo" })
    + Ln(yRing(LX, PY, 8, -2, P, 30), { tone: "faint" }) + hub(LX, PY, -2, P)
    + S(box(LX - 16, -13, PY + 10, 32, 14, 4, P, 2), { tone: "mid" })
    + Dt([iso([LX, -6, PY + 10], P)], { size: .55 });
  const chain = (c) => {
    const drop = 12 + 44 * (1 - clampN(c.drop, 0, 1));
    const o = [Ln(segment([LX - 12, -6, PY], [LX - 12, -6, PY - drop], P), { tone: "mid" })];
    o.push(S(xCyl(-6, PY + 12, 1.6, LX, TX, P, 12), { tone: "mid" }));
    for (let i = 0; i < c.n; i++) {
      const z = PY - drop - i * 16;
      o.push(S(box(LX - 20, -13, z - 11, 16, 14, 11, P, 1.5), { tone: "hi", crease: "lo", className: "c-red" }));
      o.push(Ln(segment([LX - 12, -6, z], [LX - 12, -6, z - 11], P), { tone: "lo" }), Dt([iso([LX - 12, -6, z], P)], { size: .5 }));
    }
    return o.join("");
  };
  const towerR = (c) => {
    const o = [tower(TX + 10, 2, 110, c.height, P, { marks: 4, labels: ["1", "10²", "10⁴"] })];
    const z = 18 + 88 * clampN(c.height, 0, 1);
    o.push(Ln(segment([TX, -6, PY + 12], [TX, -6, z + 13], P), { tone: "mid" }));
    o.push(S(box(TX - 9, -14, z, 18, 16, 13, P, 2), { tone: "hi", crease: "lo", className: "c-blue" }));
    o.push(Dt([iso([TX, -6, z + 13], P)], { size: .6 }));
    o.push(Ln(segment([TX + 9, -6, z + 6], [TX + 3, -1, z + 6], P), { tone: "faint" }), Dt([iso([TX + 3, -1, z + 6], P)], { size: .5 }));
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => { const o = symportRun(s); return { n: clampN(Math.round(s.n), 1, 3), drop: clampN(o.perIon / 16, 0, 1), height: clampN(Math.log10(Math.max(o.maxRatio, 1)) / 4, 0, 1) }; },
    layers: [base, chain, towerR, pulley],
  };
};

// ── 10. c-ring gearbox ───────────────────────────────────────────────────────
FIGS.cring = () => {
  const pl = { x: -156, y: -72, w: 312, d: 146, r: 8 };
  const WX = -92, WZ = 60, WR = 28, GX = 4, GZ = 62, GR = 32, CX = 92, CZ = 60, CR = 20;
  const P = cam([...boxCorners(pl, -15, 0), [WX, -16, WZ + WR + 6], [GX, -16, GZ + GR + 8], [CX, -16, CZ + CR + 6], [-140, 48, 20]], 57, 29);
  const base = () => bench(pl, P) + post(WX, -12, 0, WZ - WR + 6, 6, P) + post(GX, -12, 0, GZ - GR + 6, 7, P) + post(CX, -12, 0, CZ - CR + 6, 6, P)
    + plate(-148, 48, 76, "H⁺ in", P) + plate(44, 48, 88, "3 ATP / turn", P);
  const wheel = (c) => {
    const o = [S(yCyl(WX, WZ, WR, -18, -8, P, 44), { tone: "hi", crease: "lo" }), Ln(yRing(WX, WZ, WR - 6, -8, P, 36), { tone: "faint" })];
    for (let i = 0; i < 10; i++) {
      const a = c.spin + i * Math.PI / 5, bx = WX + Math.sin(a) * (WR - 8), bz = WZ + Math.cos(a) * (WR - 8);
      o.push(S(yCyl(bx, bz, 4.6, -8.4, -5.4, P, 16), { tone: "hi", crease: "lo", className: "c-red" }), Ln(yRing(bx, bz, 4.6, -5.4, P, 16), { tone: "lo" }));
    }
    o.push(hub(WX, WZ, -8, P), Ln(yRing(WX, WZ, WR, -8, P, 44), { tone: "lo" }));
    o.push(S(xCyl(-13, WZ, 2.4, WX + WR - 2, GX - GR + 2, P, 14), { tone: "mid" }));
    o.push(Dt([iso([WX + WR - 2, -13, WZ], P), iso([GX - GR + 2, -13, GZ], P)], { size: .6 }));
    return o.join("");
  };
  const ringGear = (c) => {
    const n = Math.round(c.teeth);
    const o = [S(yCyl(GX, GZ, GR, -20, -8, P, 52), { tone: "hi", crease: "lo" }), Ln(yRing(GX, GZ, GR - 9, -8, P, 40), { tone: "faint" })];
    for (let i = 0; i < n; i++) {
      const a = -c.spin * .8 + (i / n) * Math.PI * 2;
      const tx = GX + Math.sin(a) * (GR - 5), tz = GZ + Math.cos(a) * (GR - 5);
      o.push(S(yCyl(tx, tz, 3.8, -8.4, -4.6, P, 14), { tone: "hi", crease: "lo", className: "c-dark" }), Ln(yRing(tx, tz, 3.8, -4.6, P, 14), { tone: "lo" }));
    }
    o.push(hub(GX, GZ, -8, P), Ln(yRing(GX, GZ, GR, -8, P, 52), { tone: "lo" }));
    o.push(S(xCyl(-13, GZ, 2.4, GX + GR - 2, CX - CR + 2, P, 14), { tone: "mid" }));
    o.push(Dt([iso([GX + GR - 2, -13, GZ], P), iso([CX - CR + 2, -13, CZ], P)], { size: .6 }));
    // the phosphate tap: one more proton per ATP, drawn leaving the ring and going down to the bench
    o.push(Ln(segment([GX - 6, -13, GZ - GR], [GX - 6, -13, 14], P) + segment([GX - 6, -13, 14], [GX - 30, -13, 14], P), { tone: "lo" }));
    o.push(S(cylinder(-30, -13, 5.4, 4, 10, P, 20), { tone: "hi", crease: "lo", className: "c-red" }));
    o.push(Dt([iso([GX - 6, -13, GZ - GR], P), iso([-30, -13, 14], P)], { size: .55 }));
    return o.join("");
  };
  const crank = (c) => {
    const o = [S(yCyl(CX, CZ, CR, -18, -8, P, 40), { tone: "hi", crease: "lo" })];
    for (let i = 0; i < 3; i++) {
      const a = c.spin * .5 + i * Math.PI * 2 / 3, lx = CX + Math.sin(a) * (CR - 7), lz = CZ + Math.cos(a) * (CR - 7);
      o.push(S(yCyl(lx, lz, 6, -8.4, -4.6, P, 20), { tone: "hi", crease: "lo", className: "c-blue" }), Ln(yRing(lx, lz, 6, -4.6, P, 20), { tone: "lo" }));
    }
    o.push(hub(CX, CZ, -8, P), Ln(yRing(CX, CZ, CR, -8, P, 40), { tone: "lo" }));
    return o.join("");
  };
  const tally = (c) => {
    const bar = { x: -112, y: 18, w: 224, d: 18, r: 2 };
    const o = [S(slabOf(bar, 0, 4, P, 3, .5), { tone: "lo" }), Ln(planOutline(insetPlan(bar, 3), 4.2, P), { tone: "faint" })];
    const a = [], b = [];
    for (let i = 0; i <= 36; i++) (i % 6 ? a : b).push(lineOnTop([-106 + i * 6, 18.6], [-106 + i * 6, 18.6 + (i % 6 ? 2.4 : 4.2)], 4.2, P));
    o.push(Ln(a.join(""), { tone: "lo" }), Ln(b.join(""), { tone: "mid" }));
    const xOf = (v) => -106 + 216 * clampN(v / 36, 0, 1);
    o.push(ghostMark(segment([xOf(32), 20, 4], [xOf(32), 20, 14], P)));
    o.push(S(box(xOf(c.total) - 4, 20, 4, 8, 11, 9, P, 1.2), { tone: "hi", className: "c-dark" }), Dt([iso([xOf(c.total), 25.5, 13], P)], { size: .55 }));
    return o.join("");
  };
  return {
    H: P.H,
    vis: (s) => { const o = cringRun(s); return { teeth: s.c, spin: (s.c * .37 + s.hNADH * .11) % (Math.PI * 2), total: o.total }; },
    layers: [base, tally, wheel, ringGear, crank],
  };
};
