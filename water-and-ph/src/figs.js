// Six isometric machines, drawn with the anatomy kit (iso-kit functions are in scope once inlined).
const FW = 640, FH = 430;
const V = (P) => { const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180; return { ca: Math.cos(a), sa: Math.sin(a), ce: Math.cos(e), se: Math.sin(e) }; };
const S = (p, o) => solidSvg(p, o), Ln = (d, o) => lineSvg(d, o), Dt = (p, o) => dotsSvg(p, o);
const circ = (c, d, r, n = 36, from = 0) => Array.from({ length: n }, (_, i) => { const a = from + (i / n) * Math.PI * 2; return [c + r * Math.sin(a), d + r * Math.cos(a)]; });

// A convex prism lying along x or y. ring: points in the plane across the axis, as (other floor axis, z).
function prism(axis, ring, a0, a1, P) {
  const { ca, sa, ce, se } = V(P), n = ring.length;
  let area = 0; ring.forEach(([u, v], i) => { const [s, t] = ring[(i + 1) % n]; area += u * t - s * v; });
  const at = (u, v, a) => iso(axis === "y" ? [u, a, v] : [a, u, v], P);
  const front = ring.map(([u, v]) => at(u, v, a1)), back = ring.map(([u, v]) => at(u, v, a0));
  const shades = [[], [], [], []], top = [], crease = [], outline = [], face = [];
  const h = axis === "y" ? [-sa, ca] : [-sa, ca];
  ring.forEach(([u, v], i) => {
    const j = (i + 1) % n, [s, t] = ring[j], len = Math.hypot(s - u, t - v) || 1;
    let nu = (t - v) / len, nz = -(s - u) / len; if (area < 0) { nu = -nu; nz = -nz; }
    face[i] = (axis === "y" ? nu * ca : nu * sa) * ce + nz * se > 1e-6;
    if (!face[i]) { outline.push(pathOf([front[i], front[j]])); return; }
    const quad = pathOf([front[i], front[j], back[j], back[i]], true);
    if (nz > 0.55) top.push(quad); else shades[Math.min(3, Math.max(0, Math.floor(((axis === "y" ? nu * h[0] : nu * h[1]) + nz * 0.35 + 1) * 2)))].push(quad);
    crease.push(pathOf([front[i], front[j]])); outline.push(pathOf([back[i], back[j]]));
  });
  ring.forEach((_, i) => { if (face[(i + n - 1) % n] !== face[i]) outline.push(pathOf([front[i], back[i]])); });
  shades[axis === "y" ? 2 : 0].push(pathOf(front, true));
  return { fill: pathOf(convexHull([...front, ...back]), true), outline: outline.join(""), crease: crease.join(""), top: top.join(""), shades: shades.map((s) => s.join("")) };
}
const box = (x, y, z, w, d, h, P, r = 1, bevel = 0) => slabOf({ x, y, w, d, r }, z, h, P, 3, bevel);
const yCyl = (x, z, r, y0, y1, P, n = 36) => prism("y", circ(x, z, r, n), y0, y1, P);
const xCyl = (y, z, r, x0, x1, P, n = 28) => prism("x", circ(y, z, r, n), x0, x1, P);
const yRing = (x, z, r, y, P, n = 48) => pathOf(circ(x, z, r, n).map(([u, v]) => iso([u, y, v], P)), true);
const wall = (at, z, text, P, size = 8, tone = "mid", anchor = "middle") => faceTextSvg(sideMatrix(at, z, P, "left"), text, { size, tone, anchor });
const flat = (at, z, text, P, size = 8, tone = "mid", anchor = "middle") => faceTextSvg(topMatrix(at, z, P, "x"), text, { size, tone, anchor });

function ball(p, r, P, cls, sign) {
  const [x, y] = iso(p, P), R = r * cameraOf(P).k;
  const mark = sign ? `<path class="iso-line ball-sign" d="M${x - R * .42} ${y}h${R * .84}${sign === "+" ? `M${x} ${y - R * .42}v${R * .84}` : ""}"/>` : "";
  return `<g class="iso-solid ${cls}"><circle class="ball-body" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/><ellipse class="ball-shine" cx="${(x - R * .28).toFixed(1)}" cy="${(y - R * .34).toFixed(1)}" rx="${(R * .52).toFixed(1)}" ry="${(R * .42).toFixed(1)}"/><circle class="ball-rim" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/>${mark}</g>`;
}
function screwsAt(points, z, P) { return Ln(points.map(([x, y]) => ring(x, y, 2, z, P, 14)).join(""), { tone: "lo" }) + Dt(points.map(([x, y]) => iso([x, y, z], P)), { size: .5 }); }
function bench(pl, P) {
  const H = 10, F = 5, out = [`<path class="iso-halo" d="${haloOf(pl, -H - F, H, P)}"/>`];
  const feet = [...corners(pl, 18)].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P));
  for (const [x, y] of feet) out.push(S(cylinder(x, y, 7, -H - F, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.4, -H - F + 1.6, F - 1.6, P, 24), { tone: "mid" }));
  out.push(S(slabOf(pl, -H, H, P, 6, 1.4), { tone: "mid", inner: Ln(sideSeam(pl, -H + 3, P, 6), { tone: "faint" }) }));
  out.push(Ln(planOutline(insetPlan(pl, 4), 0, P), { tone: "faint" }), screwsAt(corners(pl, 9), 0, P));
  return out.join("");
}
const label = (x, y, w, text, P, d = 13, size = 8) => S(box(x, y, 0, w, d, 1.2, P, 1.5), { tone: "lo", crease: "faint" }) + Dt([[x + 3, y + d / 2, 1.2], [x + w - 3, y + d / 2, 1.2]].map((p) => iso(p, P)), { size: .5 }) + flat([x + w / 2, y + d / 2 + size * .36], 1.2, text, P, size, "mid");
// Vertical dial on the +y face. angles in degrees clockwise from 12 o'clock.
function dial(cx, cz, r, y0, y1, P, { from = -135, span = 270, n, every, labels, size = 8 }) {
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
const post = (x, y, z0, z1, r, P) => S(cylinder(x, y, r + 2, z0, 3, P, 22), { tone: "mid" }) + S(cylinder(x, y, r, z0 + 3, z1 - z0 - 3, P, 22), { tone: "mid", crease: "none", inner: Ln(sideArc(x, y, r, z0 + 7, P, 14), { tone: "faint" }) });
const cam = (pts, az = 60, el = 26, pad = 16) => {
  const P = fitProjection(pts, FW, FH, { pad, azimuth: az, elevation: el }), ys = pts.map((p) => iso(p, P)[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  P.H = Math.round(Math.min(FH, hi - lo + 44)); P.origin[1] += 16 - lo; return P;
};
const lerp = (a, b, t) => a + (b - a) * t, clampN = (v, a, b) => Math.min(b, Math.max(a, v));

const FIGS = {};

// ── 1. Force bench: two ions in a tray of dipole pointers ───────────────────
FIGS.solvent = () => {
  const pl = { x: -140, y: -66, w: 290, d: 124, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [104, -30, 108], [-110, -52, 60]], 58, 30);
  const X0 = -100, U = 12, xOf = (r) => X0 + r * U; // 1 ångström = 12 units
  const eps = [1, 1.9, 24.3, 78.5], bx = (i) => -112 + i * 34;
  const tray = { x: -122, y: -26, w: 168, d: 52, r: 4 };
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(-128, -62, 0, 138, 26, 22, P, 2, .6), { tone: "mid", inner: Ln(sideSeam({ x: -128, y: -62, w: 138, d: 26, r: 2 }, 17, P, 3), { tone: "faint" }) }), S(box(-128, -62, 22, 138, 4, 14, P, 1), { tone: "mid" }));
    return o.join("");
  };
  const bottles = (st) => eps.map((e, i) => {
    const x = bx(i), on = st.eps === e, z = 22, c = "c-ink" + (on ? " on" : "");
    return S(cylinder(x, -48, 10, z, 22, P, 30), { tone: on ? "lit" : "mid", lit: on, crease: "lo", inner: Ln(sideArc(x, -48, 10, z + 5, P, 20) + sideArc(x, -48, 10, z + 17, P, 20), { tone: "faint" }) })
      + S(cylinder(x, -48, 5, z + 22, 4, P, 20), { tone: "mid" }) + S(cylinder(x, -48, 6.4, z + 26, 6, P, 22), { tone: on ? "hi" : "mid" }) + Ln(knurl(x, -48, 6.4, z + 26, z + 32, 22, P), { tone: "lo" })
      + wall([x + 5.6, -39.6], z + 8, STR.fig1bottle[i], P, 8, on ? "hi" : "mid");
  }).join("");
  const trayS = () => S(slabOf(tray, 0, 7, P, 4, .8), { tone: "mid" }) + Ln(planOutline(insetPlan(tray, 3), 7, P, 4), { tone: "lo" }) + screwsAt(corners(tray, 6), 7, P);
  const pins = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) pins.push([-113 + i * 13.6, -17 + j * 11.4, ((i * 73 + j * 151 + i * j * 37) % 360) - 180]);
  const pointers = (v) => {
    const xb = xOf(v.r), xa = X0;
    let body = "", heads = "";
    const items = pins.filter(([x, y]) => Math.hypot(x - xa, y) > 12 && Math.hypot(x - xb, y) > 12 && !(y < 0 && Math.abs(x - xb) < 7));
    for (const [x, y, off] of items) {
      // field of + at xa and − at xb
      const f = (q, s) => { const dx = x - q, d = Math.hypot(dx, y) ** 3; return [s * dx / d, s * y / d]; };
      const [ax, ay] = f(xa, 1), [cx, cy] = f(xb, -1);
      const ang = Math.atan2(ay + cy, ax + cx) + (off * Math.PI / 180) * (1 - v.cancel);
      const c = Math.cos(ang), s = Math.sin(ang), h = 4.6;
      body += segment([x - c * h, y - s * h, 8.4], [x + c * h, y + s * h, 8.4], P);
      const [hx, hy] = iso([x + c * h, y + s * h, 8.4], P); heads += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="1.9"/>`;
    }
    const vac = v.fill;
    return `<g style="opacity:${vac.toFixed(2)}">${Ln(body, { tone: "mid", free: true })}<g class="pin-heads">${heads}</g></g>`;
  };
  const ion = (x, cls, sign) => S(cylinder(x, 0, 5.4, 7, 3, P, 20), { tone: "mid" }) + S(cylinder(x, 0, 1.8, 10, 10, P, 12), { tone: "mid", crease: "none" }) + ball([x, 0, 26], 8.8, P, cls, sign);
  const rail = { x: -122, y: 34, w: 168, d: 12, r: 1.5 };
  const ruler = () => {
    const o = [S(slabOf(rail, 0, 3, P, 3, .5), { tone: "mid" })], a = [], b = [];
    for (let r = 0; r <= 10; r += .5) (r % 2 ? a : b).push(lineOnTop([xOf(r), 34.4], [xOf(r), r % 2 ? 37 : 38.4], 3, P));
    o.push(Ln(a.join(""), { tone: "lo" }), Ln(b.join(""), { tone: "mid" }));
    for (let r = 0; r <= 10; r += 2) o.push(flat([xOf(r), 45], 3, String(r), P, 7.5));
    return o.join("");
  };
  const meter = () => {
    const o = [S(box(74, -52, 0, 60, 34, 12, P, 3, .8), { tone: "mid" })];
    for (const x of [86, 122]) o.push(post(x, -40, 12, 34, 3, P));
    o.push(S(box(78, -46, 34, 52, 12, 6, P, 2, .5), { tone: "mid" }));
    o.push(dial(104, 72, 36, -46, -34, P, { n: 32, every: 8, labels: ["1", "10", "100", "1k", "10k"], size: 8.5 }));
    o.push(wall([104, -34], 50, "pN", P, 9, "mid"));
    return o.join("");
  };
  const arm = (v) => {
    // sliding arm that carries the − ion, with a spring back to the meter's foot
    const x = xOf(v.r), c = coil(x + 8, 78, [-33, 5], 4, 10, "x", P);
    return `${S(box(x - 2, -30, 7, 4, 27, 3, P, .8), { tone: "mid" })}${Ln(c.back, { tone: "lo" })}${S(xCyl(-33, 5, 1.2, x + 4, 78, P, 10), { tone: "mid", crease: "none" })}${Ln(c.front, { tone: "mid" })}${S(box(x - 6, -37, 0, 12, 10, 12, P, 1.5, .4), { tone: "mid" })}`;
  };
  const mark = (v, cls = "") => { const x = xOf(v.r); return S(box(X0 - 2, 50, 0, x - X0 + 4, 3, 2.4, P, 1), { tone: "mid" }) + S(box(X0 - 2, 48, 0, 4, 7, 5, P, 1), { tone: "hi" }) + S(box(x - 2, 48, 0, 4, 7, 5, P, 1), { tone: "lit", lit: true }); };
  const deg = (f) => -135 + 270 * clampN(lg(f) / 4, 0, 1);
  return { P, H: P.H, vis: (st) => { const o = coulomb(st); return { r: st.r, cancel: o.cancelled, fill: st.eps === 1 ? 0 : 1, lf: deg(o.force) }; },
    layers: [base, (v, st) => bottles(st), trayS, (v) => arm(v), (v) => pointers(v), (v) => ion(X0, "c-red", "+") + ion(xOf(v.r), "c-blue", "-"), ruler, (v) => mark(v), meter, (v, st, bk) => needle(104, 72, 24, -33.8, bk.lf, P, "lo", 1.2) + needle(104, 72, 25, -33.6, v.lf, P) + hub(104, 72, -34, P), () => label(66, 26, 66, STR.fig1plate, P, 14, 8) + S(cylinder(98, 10, 6, 0, 7, P, 26), { tone: "mid" }) + Ln(knurl(98, 10, 6, 0, 7, 30, P), { tone: "lo" })] };
};

// ── 2. Two weights on one rope ──────────────────────────────────────────────
FIGS.rope = () => {
  const pl = { x: -112, y: -36, w: 224, d: 84, r: 8 };
  const top = 168, step = 10.4, zOf = (d) => top - d * step, X = 58;
  const P = cam([...boxCorners(pl, -15, 0), [-90, -10, 210], [90, -10, 210]], 60, 20, 14);
  const back = () => {
    const o = [bench(pl, P)];
    for (const x of [-92, 84]) o.push(S(box(x, -18, 0, 8, 12, 184, P, 1, .5), { tone: "mid" }));
    o.push(S(box(-30, -13, 0, 60, 6, 186, P, .2, .6), { tone: "mid" }));
    const mi = [], ma = [];
    for (let i = 0; i <= 14; i++) { const z = zOf(i); ma.push(segment([-30, -7, z], [-26, -7, z], P), segment([26, -7, z], [30, -7, z], P)); o.push(wall([0, -7], z - 3.2, i === 0 ? "1" : "10" + sup(-i), P, 8.6, i % 7 ? "mid" : "hi")); if (i < 14) for (let k = 1; k < 5; k++) mi.push(segment([-30, -7, z - k * step / 5], [-28, -7, z - k * step / 5], P), segment([28, -7, z - k * step / 5], [30, -7, z - k * step / 5], P)); }
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    o.push(Ln(rise([30, -7], 0, 184, P), { tone: "lo" }));
    for (const x of [-X, X]) for (const dx of [-15, 15]) { o.push(S(cylinder(x + dx, -9, 3.2, 0, 4, P, 16), { tone: "mid" }), S(cylinder(x + dx, -9, 1.3, 4, 186, P, 10), { tone: "mid", crease: "none" })); }
    return o.join("");
  };
  const beam = () => {
    const o = [S(box(-98, -20, 184, 196, 16, 14, P, 2, .8), { tone: "mid" })];
    o.push(screwsAt([[-88, -12], [88, -12]], 198, P));
    return o.join("");
  };
  const pulleys = (v) => [-X, X].map((x) => {
    const a = v.d / 9 * step * (x < 0 ? 1 : 1), sp = [0, 1, 2].map((k) => { const t = a + k * Math.PI * 2 / 3; return segment([x + 2.6 * Math.sin(t), 0, 190 + 2.6 * Math.cos(t)], [x + 9 * Math.sin(t), 0, 190 + 9 * Math.cos(t)], P); }).join("");
    return S(yCyl(x, 190, 11.5, -4, -2.4, P, 32), { tone: "mid" }) + S(yCyl(x, 190, 9, -2.4, -1, P, 32), { tone: "mid" }) + S(yCyl(x, 190, 11.5, -1, 0, P, 32), { tone: "hi", crease: "lo" }) + Ln(yRing(x, 190, 9, 0, P, 32) + sp, { tone: "lo" }) + S(yCyl(x, 190, 2.6, 0, 2, P, 14), { tone: "mid" });
  }).join("");
  const rope = (v) => {
    const pt = (x, z) => iso([x, -.8, z], P), zl = zOf(v.d), zr = zOf(14 - v.d);
    const arc = (x, a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = lerp(a0, a1, i / 8); return pt(x + 11 * Math.sin(a), 190 + 11 * Math.cos(a)); });
    const d = pathOf([pt(-X - 11, zl + 12), ...arc(-X, -Math.PI / 2, 0), ...arc(X, 0, Math.PI / 2), pt(X + 11, zr + 12)]);
    return `<path class="rope-out" d="${d}"/><path class="rope-in" d="${d}"/>`;
  };
  const weight = (x, dpt, cls, name, dir) => {
    const z = zOf(dpt), o = [];
    const rx = x + (x < 0 ? -11 : 11);
    o.push(`<g class="${cls}">`, S(box(x - 20, -5, z - 11, 40, 11, 22, P, 3, .8), { tone: "hi", crease: "lo", inner: Ln(sideSeam({ x: x - 20, y: -5, w: 40, d: 11, r: 3 }, z - 7, P, 3), { tone: "faint" }) }), `</g>`);
    o.push(wall([x + (dir < 0 ? 2 : 0), 6.1], z - 4.4, name, P, 13, "hi"));
    const px = dir > 0 ? x + 20 : x - 20;
    o.push(S(prism("y", [[px, z + 3], [px + dir * 9, z], [px, z - 3]], -4, 0, P), { tone: "lit", lit: true }));
    o.push(S(cylinder(rx, -.8, 2.4, z + 11, 3, P, 14), { tone: "mid" }));
    return o.join("");
  };
  const ghost = (x, dpt, dir) => { const z = zOf(dpt), a = dir > 0 ? -30 : 24; return Ln(segment([a, -6.8, z], [a + 6, -6.8, z], P), { tone: "lit", className: "ghost-mark" }); };
  const near = () => label(-32, 26, 64, STR.fig2plate, P, 14, 8.4) + [-X, X].map((x) => S(cylinder(x, 0, 12, 0, 3, P, 30), { tone: "lo" }) + Ln(ring(x, 0, 9, 3, P, 28), { tone: "faint" })).join("");
  return { P, H: P.H, vis: (st) => ({ d: clampN(ions(st).pH, 0, 14) }),
    layers: [back, near, (v, st, bk) => ghost(-X, bk.d, 1) + ghost(X, 14 - bk.d, -1), beam, (v) => pulleys(v), (v) => rope(v), (v) => weight(-X, v.d, "c-red", "H⁺", 1) + weight(X, 14 - v.d, "c-blue", "OH⁻", -1)] };
};

// ── 3. Counting tray and pH meter ───────────────────────────────────────────
FIGS.count = () => {
  const pl = { x: -146, y: -62, w: 292, d: 124, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [96, -30, 102]], 56, 32, 14);
  const tr = { x: -132, y: -52, w: 112, d: 104, r: 4 };
  const back = () => {
    const o = [bench(pl, P), S(slabOf(tr, 0, 7, P, 4, 1), { tone: "mid" }), Ln(planOutline(insetPlan(tr, 2.4), 7, P, 4), { tone: "faint" })];
    o.push(S(box(50, -54, 0, 84, 40, 14, P, 3, .8), { tone: "mid" }), S(box(58, -46, 14, 68, 14, 12, P, 2, .6), { tone: "mid" }));
    o.push(dial(92, 58, 38, -46, -32, P, { n: 28, every: 4, labels: ["0", "2", "4", "6", "8", "10", "12", "14"], size: 8.6 }), wall([92, -32], 33, "pH", P, 10, "mid"));
    for (const [x, t] of [[60, 5], [124, 5]]) o.push(S(yCyl(x, 7, t, -14, -10, P, 22), { tone: "mid" }), Ln(yRing(x, 7, 2.2, -10, P, 14), { tone: "lo" }));
    return o.join("");
  };
  const holes = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) holes.push([-121.5 + i * 10, -43 + j * 9.6]);
  const pegs = (n) => holes.map(([x, y], i) => { const w = i < n; return `<g class="${w ? "c-ink" : "c-blue"}">${S(cylinder(x, y, w ? 3.6 : 3.4, 7, w ? 13 : 4, P, 14), { tone: w ? "lit" : "mid", lit: w, crease: "lo" })}</g>`; }).join("");
  const glass = (st) => {
    const o = [], cx = 30, cy = 26;
    o.push(S(cylinder(cx, cy, 25, 0, 4, P, 40, .6), { tone: "mid" }));
    o.push(`<g class="c-blue pale">${S(cylinder(cx, cy, 20, 4, 24, P, 40), { tone: "lo", crease: "lo" })}</g>`);
    o.push(S(cylinder(cx + 4, cy - 2, 2.6, 28, 40, P, 14), { tone: "hi", crease: "none" }), S(cylinder(cx + 4, cy - 2, 4, 46, 10, P, 18), { tone: "mid" }), Ln(knurl(cx + 4, cy - 2, 4, 46, 56, 14, P), { tone: "lo" }), S(cylinder(cx + 4, cy - 2, 1.4, 68, 3, P, 10), { tone: "mid" }));
    const rim = (z) => ring(cx, cy, 20, z, P, 48), [lx, ly] = iso([cx, cy, 0], P), rr = 20 * cameraOf(P).k, h1 = iso([cx, cy, 4], P)[1], h2 = iso([cx, cy, 44], P)[1];
    o.push(Ln(rim(44), { tone: "mid" }), Ln(`M${lx - rr} ${h1}V${h2}M${lx + rr} ${h1}V${h2}`, { tone: "mid" }));
    for (const z of [12, 20, 28, 36]) o.push(Ln(pathOf(Array.from({ length: 5 }, (_, i) => { const a = 1.25 + i * .09; return iso([cx + 20 * Math.cos(a), cy + 20 * Math.sin(a), z], P); })), { tone: "mid", free: true }));
    return o.join("");
  };
  const cable = () => { const a = iso([34, 24, 71], P), b = iso([60, -10, 7], P); const d = `M${a[0]} ${a[1]}C${a[0]} ${a[1] - 34} ${b[0] - 6} ${b[1] - 60} ${b[0]} ${b[1]}`; return `<path class="rope-out" d="${d}"/><path class="rope-in" d="${d}"/>` + S(yCyl(60, 7, 3, -10, -6, P, 16), { tone: "mid" }); };
  const jar = () => S(cylinder(110, 24, 16, 0, 22, P, 36, .6), { tone: "mid", inner: Ln(sideArc(110, 24, 16, 4, P, 22) + sideArc(110, 24, 16, 18, P, 22), { tone: "faint" }) }) + S(cylinder(110, 24, 13, 22, 3, P, 30), { tone: "mid" }) + S(cylinder(110, 24, 15, 25, 7, P, 34, .5), { tone: "mid" }) + Ln(knurl(110, 24, 15, 25, 32, 40, P), { tone: "lo" }) + flat([110, 27], 32, "KOH", P, 9, "mid");
  const deg = (p) => -135 + 270 * clampN(p, 0, 14) / 14;
  return { P, H: P.H, vis: (st) => { const o = koh(st); return { a: deg(o.pH), n: Math.round(o.share * 100) }; },
    layers: [back, (v, st, bk) => needle(92, 58, 23, -31.8, bk.a, P, "lo", 1.2) + needle(92, 58, 25, -31.6, v.a, P) + hub(92, 58, -32, P), (v) => pegs(Math.round(v.n)), cable, glass, jar] };
};

// ── 4. The ramp and its follower ────────────────────────────────────────────
FIGS.ramp = () => {
  const pl = { x: -152, y: -46, w: 336, d: 92, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [-140, -20, 132], [172, -20, 100]], 62, 24, 12);
  const xOf = (p) => -136 + p * 18, LO = 12, HI = 84, zOf = (a) => LO + a * HI;
  const back = () => {
    const o = [bench(pl, P)];
    for (const y of [-33, -23]) o.push(S(box(-146, y, 0, 270, 4, 4, P, 1, .4), { tone: "mid" }));
    for (const x of [-150, 122]) o.push(S(box(x, -36, 0, 5, 20, 8, P, 1, .4), { tone: "mid" }));
    return o.join("");
  };
  const mast = (v) => {
    const x = xOf(v.pH), o = [S(box(x - 15, -36, 4, 30, 20, 6, P, 2, .5), { tone: "mid" }), S(box(x - 11, -24, 10, 22, 6, zOf(1) + 26 - 10, P, .2, .5), { tone: "mid" })], mi = [], ma = [];
    for (let i = 0; i <= 20; i++) { const z = zOf(i / 20); (i % 5 ? mi : ma).push(segment([x + 11, -18, z], [x + 11 - (i % 5 ? 2.4 : 3.6), -18, z], P)); }
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    o.push(Ln(rise([x + 11, -18], 10, zOf(1) + 26, P), { tone: "lo" }));
    [["0", 0], ["50", .5], ["100", 1]].forEach(([t, a]) => o.push(wall([x + .4, -18], zOf(a) - 2.4, t, P, 6.6)));
    o.push(S(box(x - 5, -18, zOf(1) + 18, 10, 22, 6, P, 1.2, .4), { tone: "mid" }));
    return o.join("");
  };
  const ramp = (pKa, y0, y1) => {
    const N = 84, pts = Array.from({ length: N + 1 }, (_, i) => { const p = 14 * i / N; return [xOf(p), zOf(weak({ pH: p, pKa }).a)]; });
    const f = pts.map(([x, z]) => iso([x, y1, z], P)), b = pts.map(([x, z]) => iso([x, y0, z], P));
    const fl = iso([pts[0][0], y1, 0], P), fr = iso([pts[N][0], y1, 0], P), br = iso([pts[N][0], y0, 0], P);
    const topF = pathOf([...f, ...[...b].reverse()], true), face = pathOf([fl, ...f, fr], true), end = pathOf([fr, f[N], b[N], br], true);
    const lines = []; for (let i = 1; i < 14; i++) { const z = zOf(weak({ pH: i, pKa }).a); lines.push(segment([xOf(i), y1, 0], [xOf(i), y1, z], P)); }
    return S({ fill: topF + face + end, top: topF, shades: [end, "", face, ""], crease: pathOf(f), outline: pathOf([fl, f[0], ...b, br, fr, fl]) + pathOf([fr, f[N], b[N]]) }, { tone: "hi", crease: "mid", inner: Ln(lines.join(""), { tone: "faint" }) })
      + screwsAt([], 0, P);
  };
  const rod = (v, st) => {
    const x = xOf(v.pH), z = zOf(weak({ pH: v.pH, pKa: v.pKa }).a), o = [];
    o.push(S(yCyl(x, z + 4, 4, -4, 4, P, 24), { tone: "lit", lit: true }), S(yCyl(x, z + 4, 1.3, 4, 6, P, 12), { tone: "mid" }));
    o.push(S(cylinder(x, 0, 1.8, z + 8, 46, P, 14), { tone: "lit", lit: true, crease: "none" }), S(cylinder(x, 0, 3, z + 54, 3, P, 16), { tone: "lit", lit: true }));
    return o.join("");
  };
  const collar = (v) => { const x = xOf(v.pH); return S(cylinder(x, 0, 4.4, zOf(1) + 16, 10, P, 20), { tone: "mid" }); };
  const strip = { x: -146, y: 18, w: 272, d: 15, r: 1.5 };
  const front = () => {
    const o = [S(slabOf(strip, 0, 2, P, 3), { tone: "lo", crease: "faint" })], mi = [], ma = [];
    for (let i = 0; i <= 28; i++) (i % 2 ? mi : ma).push(lineOnTop([xOf(i / 2), 18.6], [xOf(i / 2), i % 2 ? 21 : 23], 2, P));
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    for (let i = 0; i <= 14; i++) o.push(flat([xOf(i), 31], 2, String(i), P, 8.4, "mid"));
    return o.join("");
  };
  const marks = (v, bk) => {
    const a = xOf(v.pKa), b = xOf(v.pH);
    return S(box(a - 7, 9, 0, 14, 9, 10, P, 1.5, .4), { tone: "mid" }) + wall([a, 18.1], 1.8, "pK", P, 8, "hi")
      + S(extrude([[b, 34], [b + 5.6, 42.5], [b - 5.6, 42.5]], 0, 2.6, P), { tone: "lit", lit: true })
      + Ln(lineOnTop([xOf(bk.pH), 18.6], [xOf(bk.pH), 24.5], 2.05, P), { tone: "lit", className: "ghost-mark" });
  };
  const gauges = (v, st, bk) => {
    const a = weak({ pH: v.pH, pKa: v.pKa }).a, b = weak({ pH: bk.pH, pKa: bk.pKa }).a;
    const tube = (x, f, g, cls, name) => {
      const o = [S(cylinder(x, 0, 12, 0, LO - 4, P, 30, .5), { tone: "mid" }), S(cylinder(x, 0, 9, LO - 4, 4, P, 28), { tone: "mid" })];
      if (f > .004) o.push(`<g class="${cls}">${S(cylinder(x, 0, 7.4, LO, f * HI, P, 28), { tone: "hi", crease: "lo" })}</g>`);
      const [cx] = iso([x, 0, 0], P), w = 8.6 * cameraOf(P).k, z1 = iso([x, 0, LO], P)[1], z2 = iso([x, 0, zOf(1)], P)[1];
      o.push(Ln(`M${cx - w} ${z1}V${z2}M${cx + w} ${z1}V${z2}` + ring(x, 0, 8.6, zOf(1), P, 30), { tone: "mid" }));
      for (const q of [.25, .5, .75]) o.push(Ln(sideArc(x, 0, 8.6, zOf(q), P, 30), { tone: "lo" }));
      o.push(Ln(sideArc(x, 0, 8.6, zOf(g), P, 14), { tone: "lit", className: "ghost-mark" }));
      o.push(S(box(x - 13, 16, 0, 26, 13, 1.2, P, 1.5), { tone: "lo" }), flat([x, 26], 1.2, name, P, 9.4, "hi"));
      return o.join("");
    };
    return tube(140, 1 - a, 1 - b, "c-red", "HA") + tube(168, a, b, "c-blue", "A⁻");
  };
  return { P, H: P.H, vis: (st) => ({ pH: st.pH, pKa: st.pKa }),
    layers: [back, (v) => mast(v), (v) => ramp(v.pKa, -6, 6), (v, st) => rod(v, st), (v) => collar(v), front, (v, st, bk) => marks(v, bk), gauges] };
};

// ── 5. The divider and the pH dial ──────────────────────────────────────────
FIGS.buffer = () => {
  const pl = { x: -166, y: -56, w: 304, d: 104, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [30, -30, 134]], 60, 28, 12);
  const CX = -58, CW = 180, xOf = (s) => CX + s * CW, DX = 32, DZ = 82, DR = 46;
  const back = (v, st) => {
    const o = [bench(pl, P)];
    for (const x of [DX - 26, DX + 26]) o.push(post(x, -44, 0, 46, 3.4, P));
    o.push(S(box(DX - 36, -50, 36, 72, 12, 7, P, 2, .5), { tone: "mid" }));
    o.push(dial(DX, DZ, DR, -50, -37, P, { n: 60, every: 10, labels: [-3, -2, -1, 0, 1, 2, 3].map((d) => fmt(st.pKa + d, Number.isInteger(st.pKa) ? 0 : 1)), size: 9.4 }), wall([DX, -37], DZ - 26, "pH", P, 10.5, "mid"));
    return o.join("");
  };
  const deg = (d) => clampN(d, -3.05, 3.05) * 45;
  const hands = (v, st) => {
    const o = [], y = -36.8, a0 = v.p0, a1 = v.p1, n = 24;
    const arc = Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n) * Math.PI / 180; return iso([DX + 17 * Math.sin(a), y, DZ + 17 * Math.cos(a)], P); });
    if (Math.abs(a1 - a0) > .3) o.push(`<path class="swing" d="${pathOf([iso([DX, y, DZ], P), ...arc], true)}"/>`);
    o.push(needle(DX, DZ, 27, y, a0, P, "mid", 1.3), needle(DX, DZ, 29, y + .2, a1, P, "lit", 1.9), hub(DX, DZ, -37, P));
    return o.join("");
  };
  const chan = () => {
    const o = [S(box(CX - 8, -20, 0, CW + 16, 40, 6, P, 2, .6), { tone: "mid" }), S(box(CX - 8, -20, 6, CW + 16, 4, 24, P, 1), { tone: "mid" })];
    return o.join("");
  };
  const fill = (v) => {
    const s = clampN(v.s, .0001, .9999), o = [], y = -16, d = 28;
    if (s > .004) o.push(`<g class="c-blue">${S(box(CX, y, 6, s * CW, d, 18, P, .6), { tone: "hi", crease: "lo" })}</g>`);
    if (s > .1) o.push(wall([CX + s * CW / 2, y + d + .1], 10.5, "A⁻", P, 12, "hi"));
    const x = xOf(s);
    if (s < .996) o.push(`<g class="c-red">${S(box(x, y, 6, (1 - s) * CW, d, 18, P, .6), { tone: "hi", crease: "lo" })}</g>`);
    if (s < .9) o.push(wall([x + (1 - s) * CW / 2, y + d + .1], 10.5, "HA", P, 12, "hi"));
    return o.join("");
  };
  const ends = () => S(box(CX + CW, -20, 6, 8, 40, 24, P, 1.5, .5), { tone: "mid" }) + screwsAt([[CX + CW + 4, -14], [CX + CW + 4, 14]], 30, P);
  const lend = () => S(box(CX - 8, -20, 6, 8, 40, 24, P, 1.5, .5), { tone: "mid" }) + screwsAt([[CX - 4, -14], [CX - 4, 14]], 30, P);
  const divider = (v) => { const x = xOf(clampN(v.s, 0, 1)); return S(box(x - 2, -17, 6, 4, 31, 27, P, .8, .4), { tone: "lit", lit: true }) + S(box(x - 5, -7, 33, 10, 11, 5, P, 1.2, .4), { tone: "lit", lit: true }) + S(box(x - 2, 14, 7, 4, 9, 4, P, .8), { tone: "lit", lit: true }); };
  const rul = { x: CX - 8, y: 24, w: CW + 16, d: 15, r: 1.5 };
  const ruler = () => {
    const o = [S(slabOf(rul, 0, 2, P, 3), { tone: "lo", crease: "faint" })], mi = [], ma = [];
    for (let i = 0; i <= 20; i++) (i % 2 ? mi : ma).push(lineOnTop([xOf(i / 20), 24.6], [xOf(i / 20), i % 2 ? 27 : 28.8], 2, P));
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    for (let i = 0; i <= 10; i += 2) o.push(flat([xOf(i / 10), 37], 2, i * 10 + "", P, 8.2));
    return o.join("");
  };
  const ghost = (v) => Ln(lineOnTop([xOf(v.s0), 24.6], [xOf(v.s0), 31], 2.05, P), { tone: "lit", className: "ghost-mark" });
  const syringe = (v) => {
    // plunger travel: ±0.5 meq over ±22 units
    const o = [], z = 18, y = -1, t = v.add * 44, x0 = -118, x1 = -74;
    o.push(S(box(-124, -12, 0, 10, 22, 10, P, 1.5, .4), { tone: "mid" }), S(box(-84, -12, 0, 10, 22, 10, P, 1.5, .4), { tone: "mid" }));
    o.push(S(xCyl(y, z, 2.2, x0 - 32 + t, x0, P, 16), { tone: "lit", lit: true, crease: "none" }));
    o.unshift(S(xCyl(y, z, 9, x0 - 36 + t, x0 - 32 + t, P, 28), { tone: "lit", lit: true }));
    o.push(S(xCyl(y, z, 11, x0 - 2, x0, P, 30), { tone: "mid" }), S(xCyl(y, z, 8.6, x0, x1, P, 30), { tone: "mid", crease: "lo" }));
    const m = []; for (let i = 0; i <= 10; i++) { const x = x0 + 6 + i * 3.4; m.push(pathOf(Array.from({ length: 7 }, (_, k) => { const a = 1.25 - k * (i % 5 ? .06 : .11); return iso([x, y + 8.6 * Math.sin(a + .3), z + 8.6 * Math.cos(a + .3)], P); }))); }
    o.push(Ln(m.join(""), { tone: "mid", free: true }));
    o.push(S(xCyl(y, z, 5, x1, x1 + 4, P, 22), { tone: "mid" }), S(xCyl(y, z, 2.4, x1 + 4, CX - 8, P, 14), { tone: "mid", crease: "none" }));
    o.push(S(box(-126, 24, 0, 52, 15, 1.2, P, 1.5), { tone: "lo" }), flat([-100, 34.6], 1.2, v.add < -.0001 ? "HCl" : "KOH", P, 9.4, "hi"));
    return o.join("");
  };
  return { P, H: P.H, vis: (st) => { const o = buffer(st); return { s: clampN(o.a1 / st.total, 0, 1), s0: st.share, add: st.add, p0: deg(o.pH0 - st.pKa), p1: o.spent ? (st.add > 0 ? 137 : -137) : deg(o.pH1 - st.pKa) }; },
    layers: [back, hands, (v) => syringe(v), chan, lend, (v) => fill(v), (v) => divider(v), ends, ruler, (v) => ghost(v)] };
};

// ── 6. Proton posts ─────────────────────────────────────────────────────────
FIGS.posts = () => {
  const pl = { x: -146, y: -48, w: 306, d: 100, r: 8 };
  const P = cam([...boxCorners(pl, -15, 0), [-128, -14, 146], [124, -20, 118]], 60, 17, 12);
  const Z0 = 12, U = 8.4, zOf = (p) => Z0 + p * U;
  const xs = (n) => Array.from({ length: n }, (_, i) => (n > 4 ? -15 : -22) + (i - (n - 1) / 2) * (n > 4 ? 29 : 44));
  const back = () => {
    const o = [bench(pl, P), S(box(-138, -25, 0, 14, 12, 138, P, .2, .6), { tone: "mid" })], mi = [], ma = [];
    for (let i = 0; i <= 28; i++) (i % 2 ? mi : ma).push(segment([-124, -13, zOf(i / 2)], [-124 - (i % 2 ? 2 : 3.2), -13, zOf(i / 2)], P));
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    o.push(Ln(rise([-124, -13], 0, 138, P), { tone: "lo" }));
    for (let i = 0; i <= 14; i += 2) o.push(wall([-132.6, -13], zOf(i) - 2.6, String(i), P, 7.4, i === 7 ? "hi" : "mid"));
    o.push(S(box(-120, -20, 0, 8, 8, 138, P, 1, .4), { tone: "mid" }), S(box(74, -20, 0, 8, 8, 138, P, 1, .4), { tone: "mid" }));
    return o.join("");
  };
  const bar = (v, bk) => { const z = zOf(v.pH), zb = zOf(bk.pH);
    return Ln(segment([-112, -9.4, zb], [74, -9.4, zb], P), { tone: "lit", className: "ghost-mark" })
      + S(box(-112, -13.5, z - 2, 186, 4, 4, P, .8, .3), { tone: "lit", lit: true }) + [-116, 78].map((x) => S(box(x - 6, -21, z - 5, 12, 12, 10, P, 1.5, .4), { tone: "hi" })).join("") + S(prism("y", [[-122, z + 3], [-122, z - 3], [-128, z]], -13, -11, P), { tone: "lit", lit: true }); };
  const beam = () => S(box(-124, -23, 138, 210, 14, 6, P, 1.5, .5), { tone: "mid" });
  const posts = (v, st) => {
    const g = shifted(st.groups, v.shift), x = xs(g.length);
    return g.map(([pK, kind], i) => {
      const X = x[i], z = zOf(pK), lost = 1 / (1 + 10 ** (pK - v.pH)), o = [], amine = kind === "amine";
      o.push(S(box(X - 9, -9, 0, 18, 18, 4, P, 2, .5), { tone: "mid" }), S(cylinder(X, 0, 2.6, 4, Math.max(1, z - 4 - 3), P, 16), { tone: "mid", crease: "none" }));
      const arm = lost * 30;
      const cup = amine ? S(cylinder(X, 0, 9, z - 3, 3, P, 26), { tone: "hi" }) : S(box(X - 8, -8, z - 3, 16, 16, 3, P, 1, 0), { tone: "hi" });
      const chute = S(box(X - 3.6, 6, z - 3, 7.2, 33, 2, P, 1), { tone: "mid" }) + S(box(X - 5, 37, z - 3, 10, 3, 6, P, 1), { tone: "mid" });
      o.push(chute, cup, ball([X, arm, z + 7], 7, P, "c-red", ""));
      return o.join("");
    }).join("");
  };
  const plates = (v, st) => {
    const g = shifted(st.groups, v.shift), x = xs(g.length);
    return g.map(([pK, kind], i) => { const lost = 1 / (1 + 10 ** (pK - v.pH)), q = kind === "acid" ? -lost : 1 - lost; return `<g class="${q > .05 ? "c-red pale" : q < -.05 ? "c-blue pale" : ""}">${S(box(x[i] - 13.5, 39, 0, 27, 4, 13, P, 1, .3), { tone: "mid" })}</g>` + wall([x[i], 43.1], 3.2, fmtSigned(q, 1), P, 9, "hi"); }).join("");
  };
  const meter = () => S(box(94, -40, 0, 56, 34, 12, P, 3, .8), { tone: "mid" }) + post(110, -26, 12, 32, 3, P) + post(134, -26, 12, 32, 3, P)
    + dial(122, 66, 34, -34, -22, P, { n: 24, every: 4, labels: ["−3", "−2", "−1", "0", "+1", "+2", "+3"], size: 9 }) + S(box(94, 14, 0, 56, 4, 13, P, 1, .3), { tone: "mid" }) + wall([122, 18.1], 3.4, STR.fig6plate, P, 9, "mid");
  const deg = (q) => clampN(q, -3, 3) * 45;
  return { P, H: P.H, vis: (st) => ({ pH: st.pH, shift: st.shift }),
    layers: [back, (v, st, bk) => bar(v, bk), beam, (v, st) => posts(v, st), plates, meter, (v, st, bk) => needle(122, 66, 20, -21.8, deg(netCharge(shifted(bk.groups, bk.shift), bk.pH)), P, "lo", 1.2) + needle(122, 66, 22, -21.6, deg(netCharge(shifted(st.groups, v.shift), v.pH)), P) + hub(122, 66, -22, P)] };
};
