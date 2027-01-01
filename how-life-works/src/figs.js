// Ten isometric machines, drawn with the anatomy kit (iso-kit functions are in scope once inlined).
const FW = 640, FH = 440;
const V = (P) => { const a = P.azimuth * Math.PI / 180, e = P.elevation * Math.PI / 180; return { ca: Math.cos(a), sa: Math.sin(a), ce: Math.cos(e), se: Math.sin(e) }; };
const S = (p, o) => solidSvg(p, o), Ln = (d, o) => lineSvg(d, o), Dt = (p, o) => dotsSvg(p, o);
const circ = (c, d, r, n = 36, from = 0) => Array.from({ length: n }, (_, i) => { const a = from + (i / n) * Math.PI * 2; return [c + r * Math.sin(a), d + r * Math.cos(a)]; });
const lerp = (a, b, t) => a + (b - a) * t; // clampN comes from model.mjs
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");

// A convex prism lying along x or y. ring: points in the plane across the axis, as (other floor axis, z).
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
  const mark = sign ? `<path class="iso-line ball-sign" d="M${(x - R * .40).toFixed(1)} ${y.toFixed(1)}h${(R * .80).toFixed(1)}${sign === "+" ? `M${x.toFixed(1)} ${(y - R * .40).toFixed(1)}v${(R * .80).toFixed(1)}` : ""}"/>` : "";
  return `<g class="iso-solid ${cls || ""}"><circle class="ball-body" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/><ellipse class="ball-shine" cx="${(x - R * .28).toFixed(1)}" cy="${(y - R * .34).toFixed(1)}" rx="${(R * .52).toFixed(1)}" ry="${(R * .42).toFixed(1)}"/><circle class="ball-rim" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${R.toFixed(1)}"/>${mark}</g>`;
}
const screwsAt = (points, z, P) => Ln(points.map(([x, y]) => ring(x, y, 2, z, P, 14)).join(""), { tone: "lo" }) + Dt(points.map(([x, y]) => iso([x, y, z], P)), { size: .5 });

// The bench every machine stands on: a bevelled plate on four turned feet, with a seam,
// an inset groove and corner screws.
function bench(pl, P, H = 10) {
  const F = 5, out = [`<path class="iso-halo" d="${haloOf(pl, -H - F, H, P)}"/>`];
  const feet = [...corners(pl, 18)].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P));
  for (const [x, y] of feet) out.push(S(cylinder(x, y, 7, -H - F, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.4, -H - F + 1.6, F - 1.6, P, 24), { tone: "mid" }));
  out.push(S(slabOf(pl, -H, H, P, 6, 1.4), { tone: "mid", inner: Ln(sideSeam(pl, -H + 3, P, 6), { tone: "faint" }) }));
  out.push(Ln(planOutline(insetPlan(pl, 4), 0, P), { tone: "faint" }), screwsAt(corners(pl, 9), 0, P));
  return out.join("");
}
// An engraved label plate: a thin slab with two rivets and a line of text.
const label = (x, y, w, text, P, d = 13, size = 8, tone = "mid") => S(box(x, y, 0, w, d, 1.2, P, 1.5), { tone: "lo", crease: "faint" })
  + Dt([[x + 3, y + d / 2, 1.2], [x + w - 3, y + d / 2, 1.2]].map((p) => iso(p, P)), { size: .5 })
  + flat([x + w / 2, y + d / 2 + size * .36], 1.2, text, P, size, tone);
// A turned post with a collar at its foot and a seam partway up.
const post = (x, y, z0, z1, r, P) => S(cylinder(x, y, r + 2, z0, 3, P, 22), { tone: "mid" })
  + S(cylinder(x, y, r, z0 + 3, z1 - z0 - 3, P, 22), { tone: "mid", crease: "none", inner: Ln(sideArc(x, y, r, z0 + 7, P, 14), { tone: "faint" }) });
// A knurled thumb knob on a boss.
const knob = (x, y, z, r, h, P, lit) => S(cylinder(x, y, r * .55, z, 3, P, 18), { tone: "mid" })
  + S(cylinder(x, y, r, z + 3, h, P, 28), { tone: lit ? "hi" : "mid", lit })
  + Ln(knurl(x, y, r, z + 3, z + 3 + h, 28, P), { tone: "lo" })
  + Ln(sideArc(x, y, r, z + 3 + h * .5, P, 18), { tone: "faint" });

// A vertical dial on the +y face. Angles in degrees clockwise from 12 o'clock.
function dial(cx, cz, r, y0, y1, P, { from = -135, span = 270, n = 24, every = 6, labels = [], size = 8, unit }) {
  const out = [S(yCyl(cx, cz, r, y0, y1, P, 56), { tone: "hi", crease: "lo" }), Ln(yRing(cx, cz, r - 2.4, y1, P, 56), { tone: "lo" })];
  const mi = [], ma = [];
  for (let i = 0; i <= n; i++) { const a = (from + span * i / n) * Math.PI / 180, big = i % every === 0, q = r - 2.4 - (big ? 3 : 1.8); (big ? ma : mi).push(segment([cx + Math.sin(a) * (r - 2.4), y1, cz + Math.cos(a) * (r - 2.4)], [cx + Math.sin(a) * q, y1, cz + Math.cos(a) * q], P)); }
  out.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
  labels.forEach((t, i) => { const a = (from + span * i / (labels.length - 1)) * Math.PI / 180, q = r - 2.4 - 5.4 - size * .62; out.push(wall([cx + Math.sin(a) * q, y1], cz + Math.cos(a) * q - size * .34, t, P, size, "mid")); });
  if (unit) out.push(wall([cx, y1], cz - r + 5.6, unit, P, size * .86, "lo"));
  return out.join("");
}
function needle(cx, cz, r, y, deg, P, tone = "lit", w = 1.5) {
  const a = deg * Math.PI / 180, s = Math.sin(a), c = Math.cos(a);
  return `<path class="iso-line" data-free="" data-tone="${tone}" style="stroke-width:${w}" d="${segment([cx - s * r * .22, y, cz - c * r * .22], [cx + s * r, y, cz + c * r], P)}"/>`;
}
const hub = (cx, cz, y, P) => S(yCyl(cx, cz, 2.4, y, y + 1.6, P, 16), { tone: "hi" });
// A dial on a two-post stand, built as one piece.
const gauge = (cx, y, z0, r, P, opts) => {
  const o = [S(box(cx - r - 8, y - 4, 0, (r + 8) * 2, 16, 10, P, 3, .8), { tone: "mid" })];
  for (const dx of [-r + 2, r - 2]) o.push(post(cx + dx, y + 4, 10, z0 - r + 6, 3, P));
  o.push(dial(cx, z0, r, y - 1, y + 5, P, opts));
  return o.join("");
};

// A graduated ruler strip on the bench with minor and major ticks hanging from its edge.
function rulerStrip(x0, x1, y, P, { step, every, fmtAt, size = 7.5, labelEvery }) {
  const pl = { x: Math.min(x0, x1) - 3, y, w: Math.abs(x1 - x0) + 6, d: 11, r: 1.5 };
  const o = [S(slabOf(pl, 0, 3, P, 3, .5), { tone: "mid" }),
    Ln(lineOnTop([Math.min(x0, x1) - 3, y + .6], [Math.max(x0, x1) + 3, y + .6], 3, P), { tone: "lo" })], mi = [], ma = [];
  const n = Math.round(Math.abs(x1 - x0) / step);
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), big = i % every === 0; (big ? ma : mi).push(lineOnTop([x, y + .6], [x, y + (big ? 8.4 : 5.4)], 3, P)); }
  o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
  if (fmtAt) for (let i = 0; i <= n; i += (labelEvery || every)) o.push(flat([lerp(x0, x1, i / n), y + 8.4 + size + 1], 3, fmtAt(i), P, size));
  return o.join("");
}
// A vertical scale beside a column: a flat strip with ticks on its side face and figures.
function sideScale(x, y, z0, z1, P, { n, every, fmtAt, size = 8, width = 7, foot = true }) {
  const o = [];
  // a bracket and a stem carry the strip down to the bench, so it stands on something
  if (foot && z0 > 2) o.push(S(box(x - 2, y - 1, 0, width + 4, 8, 6, P, 1.5, .5), { tone: "lo" }),
    S(box(x + width / 2 - 2, y + 1, 6, 4, 4, z0 - 6, P, .6), { tone: "lo", crease: "faint" }));
  o.push(S(box(x, y, z0, width, 6, z1 - z0, P, 1, .4), { tone: "mid" }));
  o.push(Ln(segment([x, y + 6, z0], [x, y + 6, z1], P) + segment([x + width, y + 6, z0], [x + width, y + 6, z1], P), { tone: "lo" }));
  const mi = [], ma = [];
  for (let i = 0; i <= n; i++) { const z = lerp(z0, z1, i / n), big = i % every === 0; (big ? ma : mi).push(segment([x, y + 6, z], [x + (big ? width : width * .6), y + 6, z], P)); }
  o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
  if (fmtAt) for (let i = 0; i <= n; i += every) o.push(wall([x + width + 2, y + 6], lerp(z0, z1, i / n) - size * .34, fmtAt(i), P, size, "mid", "start"));
  return o.join("");
}
// A stack of counter discs in a tube: how a count is shown as a real height.
function stack(x, y, r, z0, count, step, P, { tone = "mid", lit = false, max = 40 } = {}) {
  const whole = Math.min(max, Math.floor(count + 1e-9)), part = Math.min(max, count) - whole, o = [];
  for (let i = 0; i < whole; i++) o.push(S(cylinder(x, y, r, z0 + i * step, step * .78, P, 22), { tone, lit, crease: "faint" }));
  if (part > 0.02) o.push(S(cylinder(x, y, r, z0 + whole * step, step * .78 * part, P, 22), { tone, lit, crease: "faint" }));
  return o.join("");
}
// A glass column holding a level. The glass is drawn as outline only, so the
// fluid inside stays visible: a filled tube would paint over it.
function column(x, y, r, z0, h, fill, P, { accent = "lit", every = 0 } = {}) {
  const lv = clampN(fill, 0, 1) * h;
  const o = [S(cylinder(x, y, r + 2.4, z0 - 3, 3, P, 26), { tone: "lo" }),            // foot flange
    Ln(ring(x, y, r + 2.4, z0 - 3, P, 28), { tone: "faint" })];
  if (lv > 0.4) o.push(S(cylinder(x, y, r - 1.2, z0, lv, P, 26), { tone: accent, lit: accent === "lit", crease: "none",
    inner: Ln(sideArc(x, y, r - 1.2, z0 + lv * .55, P, 16), { tone: "faint" }) }));
  // the glass: two side lines, a rim at the top and a meniscus arc on the level
  const g = [segment([x - r, y, z0], [x - r, y, z0 + h], P), segment([x + r, y, z0], [x + r, y, z0 + h], P)];
  o.push(Ln(g.join(""), { tone: "lo" }), Ln(ring(x, y, r, z0 + h, P, 30), { tone: "lo" }), Ln(ring(x, y, r - 1.2, z0 + h, P, 30), { tone: "faint" }));
  o.push(Ln(ring(x, y, r, z0, P, 30), { tone: "faint" }));
  if (lv > 0.4) o.push(Ln(sideArc(x, y, r - 1.2, z0 + lv, P, 20), { tone: "hi" }));
  // graduation marks etched on the near face of the glass, hanging from the rim
  if (every > 0) { const t = []; for (let z = z0 + every; z < z0 + h - 1; z += every) t.push(segment([x - r, y, z], [x - r * .45, y, z], P)); o.push(Ln(t.join(""), { tone: "faint" })); }
  return o.join("");
}
const cam2 = (pts, az = 58, el = 28, pad = 16) => {
  const P = fitProjection(pts, FW, FH, { pad, azimuth: az, elevation: el }), ys = pts.map((p) => iso(p, P)[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  P.H = Math.round(Math.min(FH, hi - lo + 46)); P.origin[1] += 17 - lo; return P;
};

const FIGS = {};

// ── 1. The escapement press: one reaction pays for another ──────────────────
FIGS.coupling = () => {
  const pl = { x: -156, y: -74, w: 312, d: 148, r: 8 };
  const P = cam2([...boxCorners(pl, -15, 0), [-96, -40, 176], [112, -40, 176], [20, 56, 70]], 58, 27);
  // Energy is drawn as height: 1 kcal/mol is ZK units of travel on a rack.
  const ZK = 6.4, Z0 = 26, TOP = 26 + 20 * ZK;
  const zOf = (g) => Z0 + clampN(Math.abs(g), 0, 20) * ZK;
  const RX = -78, AX = 72; // the two racks
  const base = () => {
    const o = [bench(pl, P)];
    // The gear housing in the middle, on a raised plinth
    o.push(S(box(-34, -30, 0, 68, 54, 16, P, 3, .9), { tone: "mid", inner: Ln(sideSeam({ x: -34, y: -30, w: 68, d: 54, r: 3 }, 11, P, 3), { tone: "faint" }) }));
    o.push(Ln(planOutline(insetPlan({ x: -34, y: -30, w: 68, d: 54, r: 3 }, 5), 16, P, 3), { tone: "faint" }), screwsAt(corners({ x: -34, y: -30, w: 68, d: 54, r: 3 }, 7), 16, P));
    // Guide columns for each rack, two per side
    for (const x of [RX - 16, RX + 16, AX - 16, AX + 16]) o.push(post(x, -12, 0, TOP + 8, 3.4, P));
    // The cross-head that caps the columns
    for (const x of [RX, AX]) o.push(S(box(x - 22, -18, TOP + 8, 44, 12, 7, P, 2, .5), { tone: "mid" }), screwsAt([[x - 16, -12], [x + 16, -12]], TOP + 15, P));
    return o.join("");
  };
  // A toothed rack: a tall bar with teeth cut down its +y face
  const rack = (x) => {
    const o = [S(box(x - 5, -8, 10, 10, 7, TOP - 4, P, .6, .4), { tone: "mid", crease: "lo" })];
    o.push(Ln(segment([x - 5, -1, 10], [x - 5, -1, TOP + 6], P) + segment([x + 5, -1, 10], [x + 5, -1, TOP + 6], P), { tone: "lo" }));
    const t = []; for (let z = 18; z < TOP; z += 7) t.push(segment([x - 5, -1, z], [x + 5, -1, z], P));
    o.push(Ln(t.join(""), { tone: "lo" }));
    return o.join("");
  };
  const scaleFor = (x, lab) => sideScale(x + 24, -14, Z0, Z0 + 20 * ZK, P, { n: 20, every: 5, fmtAt: (i) => String(i), size: 8 }) + wall([x + 24, -8], Z0 + 20 * ZK + 9, lab, P, 8.4, "lo", "start");
  // A carrier block riding the rack, with two rollers and a tray of energy blocks
  const carrier = (x, z, n, lit) => {
    const o = [S(box(x - 20, -24, z, 40, 26, 11, P, 2, .6), { tone: lit ? "hi" : "mid", lit, inner: Ln(sideSeam({ x: x - 20, y: -24, w: 40, d: 26, r: 2 }, z + 7, P, 3), { tone: "faint" }) })];
    for (const dx of [-14, 14]) o.push(S(yCyl(x + dx, z + 5.5, 4.2, -26, -22, P, 20), { tone: "mid" }), Ln(yRing(x + dx, z + 5.5, 2, -22, P, 14), { tone: "faint" }));
    o.push(screwsAt([[x - 13, -20], [x + 13, -20]], z + 11, P));
    // the blocks this carrier holds: one per kcal/mol, in two rows
    const k = Math.min(20, Math.round(Math.abs(n)));
    for (let i = 0; i < k; i++) { const c = i % 10, r = i < 10 ? 0 : 1; o.push(S(box(x - 18 + c * 3.6, -20 + r * 9, z + 11, 3, 7, 4.4, P, .4), { tone: lit ? "hi" : "lo", crease: "faint" })); }
    return o.join("");
  };
  // The gear pair and the pawl that locks an uphill pair
  const gears = (v) => {
    const o = [];
    const deg = v.turn * 7;
    for (const [cx, r, dir] of [[-16, 15, 1], [16, 15, -1]]) {
      o.push(S(yCyl(cx, 42, r, -28, -22, P, 48), { tone: "hi", crease: "lo" }));
      const t = []; for (let i = 0; i < 18; i++) { const a = (deg * dir + i * 20) * Math.PI / 180; t.push(segment([cx + Math.sin(a) * (r - 3.4), -22, 42 + Math.cos(a) * (r - 3.4)], [cx + Math.sin(a) * r, -22, 42 + Math.cos(a) * r], P)); }
      o.push(Ln(t.join(""), { tone: "mid" }), Ln(yRing(cx, 42, r - 3.4, -22, P, 36), { tone: "faint" }), hub(cx, 42, -22, P));
    }
    // The pawl: an arm hinged on a bracket that is bolted to the gear housing,
    // held up by a coil spring, dropping into the teeth when the pair cannot run.
    const drop = v.lock * 6.4, PZ = 64;
    o.push(S(box(-6, 2, 16, 12, 10, PZ - 16, P, 1.5, .5), { tone: "mid" }));   // the bracket post
    o.push(S(yCyl(0, PZ, 3.4, 2, 14, P, 20), { tone: "mid" }), Ln(yRing(0, PZ, 1.6, 2, P, 12), { tone: "faint" })); // the hinge pin
    o.push(S(box(-3.4, -24, PZ - 3 - drop, 6.8, 26, 6, P, 1, .4), { tone: v.lock > .5 ? "lit" : "mid", lit: v.lock > .5 })); // the arm, reaching the gears
    o.push(S(yCyl(0, PZ - drop, 2.6, -26, -23, P, 16), { tone: "mid" }));      // the tooth at its tip
    const c = coil(-2, 10, [8, PZ + 11], 3.2, 6, "x", P);                       // the spring above the arm
    o.push(Ln(c.back, { tone: "lo" }), Ln(c.front, { tone: "mid" }));
    o.push(S(box(-5, 5, PZ + 14, 10, 8, 3, P, 1), { tone: "lo" }));             // the spring's top seat
    return o.join("");
  };
  // The phosphate token on its chute between the two racks
  const token = (v) => {
    const x = lerp(RX + 24, AX - 24, v.pass), z = Z0 + 78 + Math.sin(v.pass * Math.PI) * 9;
    return S(box(RX + 20, 24, Z0 + 70, AX - RX - 40, 10, 2.4, P, 1), { tone: "lo", crease: "faint" })
      + Ln(lineOnTop([RX + 20, 29], [AX - 20, 29], Z0 + 72.4, P), { tone: "faint" })
      + ball([x, 29, z + 4], 5.4, P, "c-token", "");
  };
  const MX = -120, MZ = 42;   // on the clear front-left of the bench, well off the mechanism
  const meter = (v, bk) => gauge(MX, -62, MZ, 24, P, { n: 24, every: 6, labels: ["−20", "0", "+20"], size: 8 })
    + needle(MX, MZ, 16, -56.6, bk.nd, P, "lo", 1.2) + needle(MX, MZ, 18, -56.4, v.nd, P) + hub(MX, MZ, -57, P);
  return {
    P, H: P.H,
    vis: (st) => { const o = coupling(st); return { dz: zOf(st.donor), az: zOf(st.acceptor), dn: Math.abs(st.donor), an: Math.abs(st.acceptor), lock: o.runs ? 0 : 1, pass: o.runs ? 1 : 0.18, turn: o.runs ? 1 : 0, nd: -135 + 270 * clampN((o.net + 20) / 40, 0, 1) }; },
    layers: [
      base,
      () => rack(RX) + rack(AX),
      (v) => carrier(RX, v.dz, v.dn, false),
      (v) => carrier(AX, v.az, v.an, true),
      (v) => token(v),
      (v) => gears(v),
      () => scaleFor(RX, "ΔG₁") + scaleFor(AX, "ΔG₂"),
      (v, st, bk) => meter(v, bk),
      () => label(-26, -66, 98, "net ΔG, kcal/mol", P, 14, 8) + knob(-132, 46, 0, 9, 11, P) + knob(132, 46, 0, 9, 11, P) + knob(126, -56, 0, 9, 11, P),
    ],
  };
};

// ── 2. The spontaneity beam: heat on one pan, disorder on the other ─────────
FIGS.spont = () => {
  const pl = { x: -150, y: -70, w: 300, d: 140, r: 8 };
  const PIV = 120, ARM = 96;
  const P = cam2([...boxCorners(pl, -15, 0), [-ARM, -20, 190], [ARM, -20, 190], [0, -20, PIV + 40]], 56, 26);
  const BK = 5.2; // one kcal/mol of block height
  const base = () => {
    const o = [bench(pl, P)];
    // the pillar that carries the knife edge
    o.push(S(box(-20, -22, 0, 40, 40, 22, P, 3, .9), { tone: "mid" }), screwsAt(corners({ x: -20, y: -22, w: 40, d: 40, r: 3 }, 7), 22, P));
    o.push(S(box(-11, -14, 22, 22, 24, PIV - 36, P, 2, .6), { tone: "mid", inner: Ln(sideSeam({ x: -11, y: -14, w: 22, d: 24, r: 2 }, PIV - 26, P, 3), { tone: "faint" }) }));
    o.push(S(box(-14, -16, PIV - 14, 28, 28, 7, P, 2, .5), { tone: "mid" }));
    // the knife edge itself, the one lit part of the stand
    o.push(S(prism("y", [[-5, PIV - 7], [5, PIV - 7], [0, PIV]], -14, 12, P), { tone: "hi", lit: true }));
    return o.join("");
  };
  // The arc scale: a curved bracket on two slim posts, with the ticks cut into its
  // lower edge. A full backing plate would hide the pillar and the beam behind it.
  const AC = PIV - 6, R0 = 64, R1 = 50, SPAN = 42;      // arc centre, outer and inner radii
  const ptOn = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, AC + Math.cos(deg * Math.PI / 180) * r];
  const arc = () => {
    const o = [];
    for (const sg of [-1, 1]) {                           // the posts that carry it
      const [px, pz] = ptOn(sg * SPAN, (R0 + R1) / 2);
      o.push(post(px, 20, 0, pz, 3.6, P));
    }
    const ring = [];
    for (let i = 0; i <= 24; i++) ring.push(ptOn(-SPAN + (SPAN * 2 * i) / 24, R0));
    for (let i = 24; i >= 0; i--) ring.push(ptOn(-SPAN + (SPAN * 2 * i) / 24, R1));
    o.push(S(prism("y", ring, 15, 25, P), { tone: "mid", crease: "lo" }));
    const inner = [];
    for (let i = -14; i <= 14; i++) { const q = ptOn(i * 3, R1); inner.push([q[0], 25, q[1]]); }
    for (const d of [-SPAN, SPAN]) { const q = ptOn(d, R1); inner[d < 0 ? "unshift" : "push"]([q[0], 25, q[1]]); }
    o.push(Ln(inner.slice(1).map((q, i) => segment(inner[i], q, P)).join(""), { tone: "lo" }));
    const mi = [], ma = [];
    for (let i = -14; i <= 14; i++) {
      const d = i * 3, big = i % 3 === 0;
      const a = ptOn(d, R1), b = ptOn(d, R1 + (big ? 7 : 4));
      (big ? ma : mi).push(segment([a[0], 25, a[1]], [b[0], 25, b[1]], P));
    }
    o.push(Ln(mi.join(""), { tone: "lo" }), Ln(ma.join(""), { tone: "mid" }));
    const lab = (d, t, tone, size) => { const [x, z] = ptOn(d, R1 + 11.5); return wall([x, 25], z - size * .34, t, P, size, tone); };
    o.push(lab(-25, "ΔG > 0", "mid", 6.8), lab(25, "ΔG < 0", "mid", 6.8), lab(0, "0", "hi", 9));
    return o.join("");
  };
  // the beam, its two pans and whatever stands in them
  const beam = (v) => {
    const t = v.tilt * Math.PI / 180, s = Math.sin(t), c = Math.cos(t);
    const end = (sg) => [sg * ARM * c, PIV + sg * ARM * -s * -1];
    const [lx, lz] = end(-1), [rx, rz] = end(1);
    const o = [S(prism("y", [[lx, lz - 3], [rx, rz - 3], [rx, rz + 3], [lx, lz + 3]], -5, 5, P), { tone: "hi", crease: "lo" })];
    o.push(S(yCyl(0, PIV + 3, 5.4, -7, 7, P, 24), { tone: "mid" }));
    // the pointer, hanging below the knife edge
    const pA = ptOn(-v.tilt, 18), pB = ptOn(-v.tilt, R1 + 4);
    o.push(`<path class="iso-line" data-free="end" data-tone="lit" style="stroke-width:1.8" d="${segment([pA[0], 20, pA[1]], [pB[0], 20, pB[1]], P)}"/>`);
    const pan = (x, z, n, lit, unitH) => {
      const p = [Ln(segment([x, -4, z], [x, -4, z - 16], P) + segment([x, 4, z], [x, 4, z - 16], P), { tone: "lo" })];
      p.push(S(box(x - 20, -16, z - 22, 40, 32, 6, P, 2, .5), { tone: "mid" }), Ln(planOutline(insetPlan({ x: x - 20, y: -16, w: 40, d: 32, r: 2 }, 4), z - 16, P, 3), { tone: "faint" }));
      const k = Math.min(14, Math.round(Math.abs(n)));
      for (let i = 0; i < k; i++) { const col = i % 7, row = i < 7 ? 0 : 1; p.push(S(box(x - 17 + col * 4.9, -13 + row * 14, z - 16 + row * 0, 4.2, 12, unitH, P, .4), { tone: lit ? "hi" : "lo", lit, crease: "faint" })); }
      return p.join("");
    };
    // left pan: enthalpy. right pan: T times entropy, whose blocks grow with temperature.
    return o.join("") + pan(lx, lz, v.dHn, false, BK) + pan(rx, rz, v.tdsn, true, BK * v.heat);
  };
  // the furnace under the right pan, with its own dial
  const furnace = (v) => {
    const o = [S(box(58, -46, 0, 76, 30, 18, P, 3, .8), { tone: "mid", inner: Ln(sideSeam({ x: 58, y: -46, w: 76, d: 30, r: 3 }, 12, P, 3), { tone: "faint" }) })];
    const bars = []; for (let i = 0; i < 7; i++) bars.push(segment([64 + i * 10.6, -46, 0], [64 + i * 10.6, -46, 18], P));
    o.push(Ln(bars.join(""), { tone: v.heat > .9 ? "mid" : "lo" }));
    o.push(knob(74, -31, 18, 8.5, 10, P, true), knob(124, -31, 18, 6.5, 8, P));
    o.push(label(58, -66, 76, "furnace, K", P, 12, 7.5));
    // heat shimmer as a short row of dotted risers, drawn only when the furnace is hot
    if (v.heat > .55) o.push(rep(5, (i) => fadeLineSvg([iso([66 + i * 10, -31, 28], P), iso([66 + i * 10, -31, 28 + 12 * v.heat], P)], { fade: [0, .8], tone: "faint" })));
    return o.join("");
  };
  return {
    P, H: P.H,
    vis: (st) => { const o = freeEnergy(st); return { dHn: Math.abs(st.dH), tdsn: Math.abs(o.tds), heat: clampN(st.T / 400, .35, 1.1), tilt: clampN(-o.dG * 1.5, -26, 26) }; },
    layers: [base, arc, (v) => furnace(v), (v) => beam(v), () => label(-142, -60, 106, "ΔG = ΔH − TΔS", P, 14, 8) + knob(-124, 48, 0, 9, 11, P) + knob(126, 48, 0, 9, 11, P)],
  };
};

// ── 3. The hill track: an enzyme changes the road, not the destination ──────
FIGS.barrier = () => {
  const pl = { x: -156, y: -62, w: 312, d: 128, r: 8 };
  const X0 = -118, X1 = 118, ZK = 3.0, FLOOR = 18;
  const P = cam2([...boxCorners(pl, -15, 0), [X0, -30, 182], [X1, 30, 182]], 74, 23);
  // the top edge of a rail: reactant shelf, a hump of height EA, then the product shelf
  const profile = (ea, dg) => {
    const zr = FLOOR + 40, zp = zr + dg * ZK, pts = [[X0, zr]];
    for (let i = 0; i <= 28; i++) { const t = i / 28, x = lerp(-62, 62, t), bump = Math.exp(-(((t - .5) * 3.4) ** 2)); pts.push([x, lerp(zr, zp, t) + ea * ZK * bump]); }
    pts.push([X1, zp]);
    return pts;
  };
  const railOf = (ea, dg, y0, y1, lit) => {
    const top = profile(ea, dg);
    const ring = [[X0, FLOOR], ...top, [X1, FLOOR]];
    return S(prism("y", ring, y0, y1, P), { tone: lit ? "hi" : "mid", crease: "lo", halo: false });
  };
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(X0 - 6, -44, 0, X1 - X0 + 12, 92, FLOOR, P, 3, .9), { tone: "lo", inner: Ln(sideSeam({ x: X0 - 6, y: -44, w: X1 - X0 + 12, d: 92, r: 3 }, FLOOR - 5, P, 3), { tone: "faint" }) }));
    o.push(screwsAt(corners({ x: X0 - 6, y: -44, w: X1 - X0 + 12, d: 92, r: 3 }, 9), FLOOR, P));
    return o.join("");
  };
  // the height gauge over the hump: a graduated post with a sliding collar at the peak
  const GX = 76;
  const gaugePost = (v) => {
    const zr = FLOOR + 40, o = [S(box(GX - 7, -40, FLOOR, 16, 16, 5, P, 1.5, .4), { tone: "mid" })];
    o.push(S(box(GX - 2, -36, FLOOR + 5, 6, 8, zr - FLOOR - 5, P, .8), { tone: "lo", crease: "faint" }));  // the stem up to the scale
    o.push(sideScale(GX - 3, -34, zr, zr + 40 * ZK, P, { n: 20, every: 5, fmtAt: (i) => String(i * 2), size: 7.6, width: 6, foot: false }));
    // two sliding collars: where the bare barrier peaks, and where the pressed one does
    for (const [z, tone, w] of [[zr + v.ea * ZK, "lo", 1.2], [zr + v.eacat * ZK, "lit", 2]]) o.push(`<path class="iso-line" data-tone="${tone}" style="stroke-width:${w}" d="${segment([GX - 6, -28, z], [GX + 7, -28, z], P)}"/>`);
    o.push(wall([GX + 1, -28], zr + 40 * ZK + 10, "Eᴀ", P, 9, "lo"));
    return o.join("");
  };
  // the enzyme: a shoe on a screw press that bears down on the front hump
  const press = (v) => {
    const top = profile(v.eacat, v.dg), peak = top.reduce((a, b) => (b[1] > a[1] ? b : a), top[0]);
    const CH = peak[1] + 30, o = [];
    for (const x of [-52, 52]) o.push(post(x, 34, FLOOR, CH, 4, P));              // the two columns
    o.push(S(box(-62, 28, CH, 124, 12, 9, P, 2, .6), { tone: "mid" }), screwsAt([[-52, 34], [52, 34]], CH + 9, P));
    o.push(S(cylinder(0, 34, 4.2, peak[1] + 9, CH - peak[1] - 9, P, 20), { tone: "mid", crease: "none" }),
      Ln(knurl(0, 34, 4.2, peak[1] + 12, CH - 4, 16, P), { tone: "faint" }));     // the screw
    o.push(S(box(-18, 12, peak[1] + 1, 36, 36, 8, P, 1.5, .4), { tone: v.on > .5 ? "lit" : "mid", lit: v.on > .5 })); // the shoe, on the front rail
    o.push(knob(0, 34, CH + 9, 9, 11, P, v.on > .5));
    return o.join("");
  };
  // a ball sitting on a rail at the given x
  const bead = (ea, dg, y, x, lit) => {
    const top = profile(ea, dg);
    let z = top[0][1];
    for (let i = 1; i < top.length; i++) if (top[i][0] >= x) { const [xa, za] = top[i - 1], [xb, zb] = top[i]; z = lerp(za, zb, (x - xa) / (xb - xa || 1)); break; }
    return ball([x, y, z + 5], 5, P, lit ? "c-token" : "", "");
  };
  const drop = (v) => {
    const zr = FLOOR + 40, zp = zr + v.dg * ZK;
    const o = [S(box(X1 - 2, -2, FLOOR, 8, 44, Math.max(6, zr - FLOOR + 8), P, 1.5, .4), { tone: "mid" })];
    o.push(`<path class="iso-line" data-tone="mid" style="stroke-width:1.1" d="${segment([X1 - 2, 42, zr], [X1 + 10, 42, zr], P)}"/>`);
    o.push(`<path class="iso-line" data-tone="lit" style="stroke-width:1.8" d="${segment([X1 - 2, 42, zp], [X1 + 10, 42, zp], P)}"/>`);
    o.push(Ln(segment([X1 + 4, 42, zp], [X1 + 4, 42, zr], P), { tone: "lo", dashed: true }));
    o.push(wall([X1 + 4, 42], (zr + zp) / 2 - 3, "ΔG", P, 9, "lo"));
    return o.join("");
  };
  return {
    P, H: P.H,
    vis: (st) => { const o = barrier(st); return { ea: o.EA, eacat: o.EAcat, dg: o.dGcat, on: st.drop > 0 ? 1 : 0, roll: 1 }; },
    layers: [
      base,
      (v) => railOf(v.ea, v.dg, -36, -16, false) + bead(v.ea, v.dg, -26, -90, false),
      (v) => gaugePost(v),
      (v) => railOf(v.eacat, v.dg, 14, 34, true) + bead(v.eacat, v.dg, 24, -90, true),
      (v) => drop(v),
      (v) => press(v),
      () => rulerStrip(-56, 56, 50, P, { step: 11.2, every: 5, fmtAt: null })
        + label(-150, 50, 84, "no enzyme", P, 12, 7.6) + label(74, 50, 84, "enzyme on", P, 12, 7.6)
        + flat([0, 42], FLOOR, "reactant → product", P, 7.6, "lo"),
    ],
  };
};

// ── 4. The tally rack: where 32 ATP come from ──────────────────────────────
FIGS.ledger = () => {
  const pl = { x: -170, y: -70, w: 340, d: 144, r: 8 };
  const P = cam2([...boxCorners(pl, -15, 0), [-150, -30, 150], [150, 30, 150]], 54, 26);
  const BAYS = [-140, -72, -4], BW = 58, Z0 = 14, DS = 5.2;
  const TX = 86; // the totaliser
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(-152, -44, 0, 212, 72, Z0, P, 3, .9), { tone: "lo", inner: Ln(sideSeam({ x: -152, y: -44, w: 212, d: 72, r: 3 }, Z0 - 5, P, 3), { tone: "faint" }) }));
    o.push(screwsAt(corners({ x: -152, y: -44, w: 212, d: 72, r: 3 }, 9), Z0, P));
    // dividers between the bays, each a thin upright plate
    for (const x of [-148, -80, -12, 56]) {
      o.push(S(box(x, -40, Z0, 5, 64, 86, P, .8, .4), { tone: "mid", crease: "lo" }));
      o.push(Ln(segment([x, -40, Z0 + 76], [x + 5, -40, Z0 + 76], P) + segment([x, -40, Z0 + 10], [x + 5, -40, Z0 + 10], P), { tone: "faint" }));
      o.push(Dt([[x + 2.5, -40, Z0 + 83], [x + 2.5, -40, Z0 + 4]].map((q) => iso(q, P)), { size: .5 }));
    }
    o.push(S(box(-152, -44, Z0 + 86, 212, 72, 6, P, 3, .5), { tone: "mid" }));
    o.push(Ln(planOutline(insetPlan({ x: -152, y: -44, w: 212, d: 72, r: 3 }, 6), Z0 + 92, P, 3), { tone: "faint" }),
      screwsAt(corners({ x: -152, y: -44, w: 212, d: 72, r: 3 }, 11), Z0 + 92, P));
    return o.join("");
  };
  // one bay: three tubes (ATP, NADH, FADH2) with their discs, and a name plate
  const bay = (x, row, dim) => {
    const o = [];
    const tube = (dx, r, n, tone, lit) => S(cylinder(x + dx, -8, r + 1.4, Z0, 2.4, P, 22), { tone: "lo" })
      + stack(x + dx, -8, r, Z0 + 2.4, n, DS, P, { tone: dim ? "lo" : tone, lit: lit && !dim, max: 16 })
      + Ln(sideArc(x + dx, -8, r + 1.4, Z0 + 1.2, P, 16), { tone: "faint" });
    o.push(tube(13, 7, row.atp, "hi", true), tube(30, 5.6, row.nadh, "mid", false), tube(44, 4.4, row.fadh, "mid", false));
    o.push(Ln(rep(3, (i) => ring(x + [13, 30, 44][i], -8, [8.4, 7, 5.8][i], Z0, P, 18)), { tone: "faint" }));
    return o.join("");
  };
  const names = () => BAYS.map((x, i) => flat([x + BW / 2 + 4, 20], Z0, ["glycolysis", "pyruvate oxidation", "citric acid cycle"][i], P, 7.2, "lo")).join("")
    + label(TX - 18, 34, 70, "total ATP", P, 12, 7.6);
  // the two conversion wheels at the front, geared to the output
  const wheels = (v) => {
    const o = [];
    [[-84, v.pn, "ATP per NADH"], [-16, v.pf, "ATP per FADH₂"]].forEach(([x, val, name]) => {
      const WZ = 30;
      o.push(S(box(x - 19, 34, 0, 38, 22, 18, P, 2.5, .7), { tone: "mid", inner: Ln(sideSeam({ x: x - 19, y: 34, w: 38, d: 22, r: 2.5 }, 12, P, 3), { tone: "faint" }) }));
      o.push(S(yCyl(x, WZ, 12, 50, 56, P, 40), { tone: "hi", crease: "lo" }), Ln(yRing(x, WZ, 9, 56, P, 32), { tone: "faint" }));
      const t = []; for (let i = 0; i < 24; i++) { const a = i * 15 * Math.PI / 180; t.push(segment([x + Math.sin(a) * 9, 56, WZ + Math.cos(a) * 9], [x + Math.sin(a) * 12, 56, WZ + Math.cos(a) * 12], P)); }
      o.push(Ln(t.join(""), { tone: "lo" }), hub(x, WZ, 56, P));
      const a = (-120 + 240 * clampN((val - 1) / 2, 0, 1)) * Math.PI / 180;
      o.push(`<path class="iso-line" data-free="end" data-tone="lit" style="stroke-width:1.8" d="${segment([x, 56.4, WZ], [x + Math.sin(a) * 8.6, 56.4, WZ + Math.cos(a) * 8.6], P)}"/>`);
      o.push(label(x - 31, 60, 62, name, P, 11, 7, "lo"));
    });
    return o.join("");
  };
  // the oxygen valve: a lever with a handle that shuts the last two bays
  const valve = (v) => {
    const o = [S(box(14, 34, 0, 44, 20, 14, P, 2, .6), { tone: "mid" }), S(cylinder(36, 44, 5.4, 14, 5, P, 22), { tone: "mid" })];
    const a = (v.o2 ? -38 : 44) * Math.PI / 180;
    o.push(`<path class="iso-line" data-tone="${v.o2 ? "lit" : "lo"}" style="stroke-width:2.4" d="${segment([36, 44, 19], [36 + Math.sin(a) * 22, 44, 19 + Math.cos(a) * 22], P)}"/>`);
    o.push(ball([36 + Math.sin(a) * 22, 44, 19 + Math.cos(a) * 22], 4.4, P, v.o2 ? "c-token" : "", ""));
    o.push(label(10, 60, 54, v.o2 ? "O₂ open" : "O₂ shut", P, 11, 7.4, v.o2 ? "hi" : "mid"));
    return o.join("");
  };
  // the totaliser: one tall column of ATP discs beside a graduated strip
  const totaliser = (v) => {
    const o = [S(box(TX - 18, -22, Z0, 44, 36, 5, P, 2, .5), { tone: "mid" })];
    o.push(stack(TX, -4, 9, Z0 + 5, v.total / 2, DS * 1.06, P, { tone: "hi", lit: true, max: 18 }));
    o.push(sideScale(TX + 14, 0, Z0 + 5, Z0 + 5 + 16 * DS * 1.06, P, { n: 16, every: 4, fmtAt: (i) => String(i * 2), size: 7.6, width: 6 }));
    o.push(Ln(ring(TX, -4, 10.4, Z0 + 5, P, 20), { tone: "faint" }));
    return o.join("");
  };
  const marks = (bk) => Ln(rep(1, () => segment([TX - 13, -22, Z0 + 5 + bk.total / 2 * DS * 1.06], [TX + 13, -22, Z0 + 5 + bk.total / 2 * DS * 1.06], P)), { tone: "lo", dashed: true });
  return {
    P, H: P.H,
    vis: (st) => { const o = ledger(st); return { total: o.total, pn: st.perNADH, pf: st.perFADH2, o2: st.oxygen ? 1 : 0, rows: o.rows }; },
    layers: [
      base,
      (v) => BAYS.map((x, i) => bay(x, v.rows[i], !v.o2 && i > 0)).join(""),
      (v, st, bk) => totaliser(v) + marks(bk),
      names,
      (v) => wheels(v),
      (v) => valve(v),
    ],
  };
};

// ── 5. The six-slot carousel: what one triose phosphate costs ───────────────
FIGS.calvin = () => {
  const pl = { x: -150, y: -84, w: 300, d: 168, r: 8 };
  const CX = 14, CY = 0, CR = 62;
  const P = cam2([...boxCorners(pl, -15, 0), [CX, CY, 96], [-128, -40, 150], [128, 40, 60]], 52, 30);
  const base = () => {
    const o = [bench(pl, P, 11)];
    o.push(S(cylinder(CX, CY, CR + 12, 0, 12, P, 64), { tone: "lo", inner: Ln(sideArc(CX, CY, CR + 12, 7, P, 36), { tone: "faint" }) }));
    o.push(Ln(ring(CX, CY, CR + 7, 12, P, 56), { tone: "faint" }), screwsAt(circ(CX, CY, CR + 9.6, 8).map(([a, b]) => [a, b]), 12, P));
    return o.join("");
  };
  // the turntable with six cups on a bolt circle
  const table = (v) => {
    const o = [S(cylinder(CX, CY, CR, 12, 7, P, 64), { tone: "hi", crease: "lo" })];
    o.push(Ln(radialTicks(CX, CY, CR, 36, 6, 19, [4, 8], P).minor, { tone: "lo" }), Ln(radialTicks(CX, CY, CR, 36, 6, 19, [4, 8], P).major, { tone: "mid" }));
    o.push(Ln(ring(CX, CY, CR - 12, 19, P, 48), { tone: "faint" }));
    for (let i = 0; i < 6; i++) {
      const a = (v.turn * 60 + i * 60) * Math.PI / 180, x = CX + Math.sin(a) * 38, y = CY + Math.cos(a) * 38;
      const full = i < Math.round(v.filled);
      o.push(S(cylinder(x, y, 11, 19, 3, P, 26), { tone: "mid" }));
      o.push(S(cylinder(x, y, 9.4, 22, 13, P, 26), { tone: full ? "lit" : "mid", lit: full, crease: "lo", flat: !full }));
      o.push(Ln(sideArc(x, y, 9.4, 28, P, 18), { tone: "faint" }));
      if (full) o.push(ball([x, y, 38], 5.4, P, "c-token", ""));
    }
    o.push(S(cylinder(CX, CY, 13, 19, 9, P, 30), { tone: "mid" }), Ln(knurl(CX, CY, 13, 19, 28, 30, P), { tone: "faint" }), S(cylinder(CX, CY, 5, 28, 5, P, 18), { tone: "hi" }));
    return o.join("");
  };
  // the export chute to the front, and the regenerator drum at the back
  const chute = (v) => {
    const o = [S(prism("x", [[-96, 12], [-54, 12], [-54, 20], [-96, 26]], CX - 12, CX + 12, P), { tone: "mid", crease: "lo" })];
    o.push(Ln(segment([CX - 12, -92, 26], [CX - 12, -54, 20], P) + segment([CX + 12, -92, 26], [CX + 12, -54, 20], P), { tone: "lo" }));
    o.push(S(box(CX - 18, -112, 0, 36, 22, 14, P, 2, .6), { tone: "mid" }));
    o.push(column(CX, -101, 11, 14, 46, clampN(v.exported / 4, 0, 1), P));
    o.push(sideScale(CX + 15, -106, 14, 60, P, { n: 8, every: 2, fmtAt: (i) => String(i / 2), size: 7.4, width: 6 }));
    o.push(label(CX - 36, -128, 72, "triose out", P, 12, 7.6));
    return o.join("");
  };
  const DY = 88, DZ = 36, DR = 20, DX0 = -16, DX1 = 44;
  const drum = (v) => {
    const o = [];
    for (const x of [DX0 - 7, DX1 + 1]) o.push(S(box(x, DY - 16, 0, 6, 32, DZ, P, 1.5, .5), { tone: "lo" })); // the two bearing stands
    o.push(S(xCyl(DY, DZ, DR, DX0, DX1, P, 40), { tone: "hi", crease: "lo" }));
    // ribs running along the drum, ending on the rims so nothing stops in mid-surface
    const rb = [];
    for (let i = 0; i < 9; i++) { const a = (v.turn * 40 + i * 20 - 80) * Math.PI / 180, uy = DY + Math.sin(a) * DR, uz = DZ + Math.cos(a) * DR; rb.push(segment([DX0, uy, uz], [DX1, uy, uz], P)); }
    o.push(Ln(rb.join(""), { tone: "faint" }));
    for (const x of [DX0, DX1]) o.push(Ln(pathOf(circ(DY, DZ, DR, 40).map(([u, w]) => iso([x, u, w], P)), true), { tone: "lo" }));
    const t = []; for (let i = 0; i < 16; i++) { const a = (v.turn * 40 + i * 22.5) * Math.PI / 180; t.push(segment([DX1, DY + Math.sin(a) * (DR - 5), DZ + Math.cos(a) * (DR - 5)], [DX1, DY + Math.sin(a) * DR, DZ + Math.cos(a) * DR], P)); }
    o.push(Ln(t.join(""), { tone: "mid" }), S(xCyl(DY, DZ, 3.4, DX1, DX1 + 7, P, 16), { tone: "mid" }));
    o.push(label(-34, DY + 26, 92, "RuBP rebuilt", P, 12, 7.6));
    return o.join("");
  };
  // the two column gauges on the left: ATP and NADPH spent
  const meters = (v, bk) => {
    const o = [];
    [[-116, v.atp, bk.atp, "ATP"], [-86, v.nadph, bk.nadph, "NADPH"]].forEach(([x, val, ref, name]) => {
      o.push(S(box(x - 12, -22, 0, 24, 28, 12, P, 2, .6), { tone: "mid" }));
      o.push(column(x, -8, 10, 12, 96, clampN(val / 24, 0, 1), P));
      o.push(Ln(segment([x - 10, -8, 12 + clampN(ref / 24, 0, 1) * 96], [x + 10, -8, 12 + clampN(ref / 24, 0, 1) * 96], P), { tone: "lo", dashed: true }));
      o.push(label(x - 24, 42, 48, name, P, 11, 7.2, "mid"));
    });
    o.push(sideScale(-70, -14, 12, 108, P, { n: 12, every: 3, fmtAt: (i) => String(i * 2), size: 7.4, width: 6 }));
    return o.join("");
  };
  // the CO2 inlet: a pipe with a flange and a counter wheel
  const inlet = (v) => {
    const o = [S(box(86, -70, 0, 54, 26, 16, P, 2, .6), { tone: "mid" })];
    o.push(S(xCyl(-57, 26, 6.4, 76, 112, P, 22), { tone: "mid", crease: "none" }));
    o.push(S(xCyl(-57, 26, 10, 74, 78, P, 24), { tone: "mid" }), Ln(pathOf(circ(-57, 26, 10, 30).map(([u, w]) => iso([78, u, w], P)), true), { tone: "faint" }));
    o.push(knob(113, -57, 16, 8.5, 10, P));
    o.push(label(84, -86, 60, "CO₂ in", P, 12, 7.6));
    o.push(Ln(rep(Math.min(8, Math.round(v.co2)), (i) => segment([74 - i * 6, -57, 26], [70 - i * 6, -57, 26], P)), { tone: "lit", free: "start" }));
    return o.join("");
  };
  return {
    P, H: P.H,
    vis: (st) => { const o = calvin(st); return { turn: 0, filled: Math.min(6, o.triose), exported: o.exported, atp: o.atp, nadph: o.nadph, co2: st.co2 }; },
    layers: [base, (v) => table(v), (v) => drum(v), (v) => chute(v), (v, st, bk) => meters(v, bk), (v) => inlet(v)],
  };
};

// ── 6. The sorting gate: rubisco cannot tell CO2 from O2 ───────────────────
FIGS.rubisco = () => {
  const pl = { x: -150, y: -76, w: 300, d: 152, r: 8 };
  const GZ = 96, P = cam2([...boxCorners(pl, -15, 0), [-20, -30, GZ + 56], [120, 30, GZ]], 56, 27);
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(-104, -44, 0, 150, 76, 16, P, 3, .9), { tone: "lo", inner: Ln(sideSeam({ x: -104, y: -44, w: 150, d: 76, r: 3 }, 11, P, 3), { tone: "faint" }) }));
    o.push(screwsAt(corners({ x: -104, y: -44, w: 150, d: 76, r: 3 }, 9), 16, P));
    for (const x of [-96, 36]) o.push(post(x, -32, 16, GZ + 42, 4, P));
    o.push(S(box(-102, -38, GZ + 42, 144, 12, 7, P, 2, .5), { tone: "mid" }));
    return o.join("");
  };
  // the hopper above the active site, holding a mixture of two kinds of ball
  const hopper = (v) => {
    const o = [S(prism("y", [[-66, GZ + 14], [6, GZ + 14], [-14, GZ + 40], [-46, GZ + 40]], -24, 18, P), { tone: "mid", crease: "lo" })];
    o.push(Ln(segment([-46, 18, GZ + 40], [-46, -24, GZ + 40], P) + segment([-14, 18, GZ + 40], [-14, -24, GZ + 40], P), { tone: "faint" }));
    // the mixture inside: how many of each kind, from the dial
    const n = 14, oxy = Math.round(clampN(v.oxyShare, 0, 1) * n);
    for (let i = 0; i < n; i++) { const c = i % 7, r = i < 7 ? 0 : 1; o.push(ball([-42 + c * 5.4 + r * 2.4, -12 + r * 12, GZ + 30 + r * 5], 3.6, P, i < oxy ? "c-oxy" : "c-token", "")); }
    o.push(label(-70, 14, 78, "CO₂ and O₂", P, 11, 7.4));
    return o.join("");
  };
  // the active site: a gate block whose two slots change width with the specificity cam
  const gate = (v) => {
    const w = clampN(v.oxyShare, 0.02, 0.98), o = [];
    o.push(S(box(-62, -26, GZ - 14, 64, 44, 18, P, 2, .6), { tone: "hi", lit: true, inner: Ln(sideSeam({ x: -62, y: -26, w: 64, d: 44, r: 2 }, GZ - 2, P, 3), { tone: "faint" }) }));
    o.push(Ln(planOutline(insetPlan({ x: -62, y: -26, w: 64, d: 44, r: 2 }, 5), GZ + 4, P, 3), { tone: "faint" }));
    // the two outlet slots, drawn as closed recesses whose widths sum to the block
    const split = -62 + 6 + (64 - 12) * (1 - w);
    o.push(Ln(planOutline({ x: -56, y: -20, w: split + 56, d: 32, r: 1 }, GZ + 4, P, 2), { tone: "mid" }));
    o.push(Ln(planOutline({ x: split + 2, y: -20, w: Math.max(3, -62 + 58 - split), d: 32, r: 1 }, GZ + 4, P, 2), { tone: "red" }));
    // the cam: a wedge on a screw that sets where the split falls
    o.push(S(prism("x", [[-40, GZ + 4], [-40, GZ + 22], [-16, GZ + 22]], split - 3, split + 3, P), { tone: "mid", crease: "lo" }));
    o.push(S(xCyl(-28, GZ + 22, 3.4, split - 3, split + 30, P, 18), { tone: "mid", crease: "none" }));
    o.push(knob(split + 34, -28, GZ + 18, 7.5, 9, P));
    return o.join("");
  };
  // two chutes down to two bins, with a vent over the loss bin
  const bins = (v, bk) => {
    const o = [];
    [[56, v.carb, bk.carb, "carbon fixed", "lit"], [102, v.oxy, bk.oxy, "carbon given back", "red"]].forEach(([x, val, ref, name, acc]) => {
      o.push(S(box(x - 17, -24, 0, 34, 40, 14, P, 2, .6), { tone: "mid" }));
      o.push(column(x, -8, 13, 14, 72, clampN(val, 0, 1), P, { accent: acc }));
      o.push(Ln(segment([x - 13, -8, 14 + clampN(ref, 0, 1) * 72], [x + 13, -8, 14 + clampN(ref, 0, 1) * 72], P), { tone: "lo", dashed: true }));
      o.push(label(x === 56 ? -14 : 54, 62, x === 56 ? 64 : 84, name, P, 13, 7.2));
    });
    o.push(sideScale(76, -14, 14, 86, P, { n: 10, every: 5, fmtAt: (i) => (i ? String(i * 10) + "%" : "0"), size: 7.2, width: 6 }));
    // the chutes from the gate to the bins
    o.push(S(prism("x", [[-18, GZ - 14], [-18, GZ - 6], [12, 20], [12, 12]], 40, 56, P), { tone: "mid", crease: "lo" }));
    o.push(S(prism("x", [[-6, GZ - 14], [-6, GZ - 6], [16, 20], [16, 12]], 88, 102, P), { tone: "mid", crease: "lo" }));
    return o.join("");
  };
  const mix = (v) => {
    const MX = -96, MZ = 36;
    const o = [gauge(MX, 46, MZ, 22, P, { n: 24, every: 6, labels: ["1", "10", "100", "1k"], size: 7.6, unit: "O₂ : CO₂" })];
    o.push(needle(MX, MZ, 15, 51.4, -135 + 270 * clampN(lg(Math.max(.1, v.ratio)) / 3, 0, 1), P), hub(MX, MZ, 51, P));
    o.push(label(-150, 62, 68, "turnover " + v.rate.toFixed(1) + " /s", P, 13, 7.4, "hi"));
    return o.join("");
  };
  return {
    P, H: P.H,
    vis: (st) => { const o = rubisco(st); return { oxyShare: o.oxyShare, carb: clampN(1 - o.lostShare, 0, 1), oxy: clampN(o.lostShare, 0, 1), ratio: st.ratio, rate: st.rate }; },
    layers: [base, (v) => hopper(v), (v) => gate(v), (v, st, bk) => bins(v, bk), (v) => mix(v)],
  };
};

// ── 7. The stepped sluice: where the sunlight on a leaf goes ───────────────
FIGS.budget = () => {
  const pl = { x: -170, y: -62, w: 340, d: 124, r: 8 };
  const P = cam2([...boxCorners(pl, -15, 0), [-150, -30, 168], [150, 30, 40]], 52, 27);
  const XS = [-134, -72, -10, 52], BW = 52, HZ = [136, 110, 84, 58];
  const base = () => {
    const o = [bench(pl, P)];
    // the staircase the basins stand on
    XS.forEach((x, i) => o.push(S(box(x - 6, -40, 0, BW + 12, 70, HZ[i] - 26, P, 3, .8), { tone: "lo", inner: Ln(sideSeam({ x: x - 6, y: -40, w: BW + 12, d: 70, r: 3 }, HZ[i] - 32, P, 3), { tone: "faint" }) })));
    XS.forEach((x, i) => {
      o.push(screwsAt([[x + 2, -34], [x + BW - 2, -34]], HZ[i] - 26, P));
      const rb = [];                                            // ribs on the step's near face, rim to rim
      for (let k = 1; k < 5; k++) { const rx = x - 6 + (BW + 12) * k / 5; rb.push(segment([rx, 30, 0], [rx, 30, HZ[i] - 26], P)); }
      o.push(Ln(rb.join(""), { tone: "faint" }), Ln(segment([x - 6, 30, 10], [x + BW + 6, 30, 10], P), { tone: "faint" }));
    });
    o.push(S(box(104, -40, 0, 56, 70, 20, P, 3, .8), { tone: "lo" }));
    return o.join("");
  };
  // one basin: a shallow tank holding a level, with a spill gate on its far side
  const basin = (i, left, take) => {
    const x = XS[i], z = HZ[i] - 26, pln = { x, y: -34, w: BW, d: 58, r: 2 };
    const o = [S(slabOf(pln, z, 7, P, 3, .6), { tone: "mid" })];
    const lv = clampN(left / 100, 0, 1) * 30;
    if (lv > .6) o.push(S(slabOf(insetPlan(pln, 4), z + 7, lv, P, 3), { tone: "lit", lit: true, crease: "none" }));
    o.push(Ln(planOutline(insetPlan(pln, 4), z + 7 + lv, P, 3), { tone: "hi" }));
    o.push(S(prism("y", [[x, z + 7], [x + 3, z + 7], [x + 3, z + 44], [x, z + 44]], -34, 24, P), { tone: "mid", crease: "lo" }));
    o.push(S(prism("y", [[x + BW - 3, z + 7], [x + BW, z + 7], [x + BW, z + 44], [x + BW - 3, z + 44]], -34, 24, P), { tone: "mid", crease: "lo" }));
    // the gate itself, raised by how much this step takes out
    const g = clampN(take / 60, 0, 1) * 24;
    o.push(S(box(x + 8, 22, z + 7 + g, BW - 16, 4, 22, P, .8, .4), { tone: "hi", lit: true }));
    o.push(S(box(x + 6, 20, z + 29 + g, BW - 12, 8, 3, P, 1), { tone: "mid" }));
    o.push(S(cylinder(x + BW / 2, 24, 3, z + 29 + g, 12, P, 16), { tone: "mid", crease: "none" }), knob(x + BW / 2, 24, z + 41 + g, 6.5, 8, P));
    // what the gate spills, as a short curtain of dotted lines behind the basin
    if (take > 1) o.push(Ln(rep(5, (k) => segment([x + 10 + k * 8, 26, z + 7 + g], [x + 10 + k * 8, 34, z - 6], P)), { tone: "faint", dotted: true, free: "end" }));
    return o.join("");
  };
  // the measuring jar at the end
  const jar = (v, bk) => {
    const JH = 50, jz = (p) => 24 + clampN(p / 10, 0, 1) * JH;
    const o = [S(cylinder(132, -6, 22, 20, 4, P, 36), { tone: "lo" })];
    o.push(column(132, -6, 19, 24, JH, clampN(v.yieldPct / 10, 0, 1), P, { every: JH / 10 }));
    o.push(Ln(segment([113, -6, jz(bk.yieldPct)], [151, -6, jz(bk.yieldPct)], P), { tone: "lo", dashed: true }));
    o.push(sideScale(153, -2, 24, 24 + JH, P, { n: 10, every: 5, fmtAt: (i) => String(i), size: 7.6, width: 6 }));
    o.push(label(98, 38, 76, "carbohydrate, %", P, 12, 7.2));
    return o.join("");
  };
  // the inlet above the first basin: a hundred units of light arriving
  const inlet = () => {
    const o = [S(box(-150, -24, HZ[0] + 18, 44, 40, 10, P, 2, .6), { tone: "mid" })];
    o.push(S(prism("y", [[-146, HZ[0] - 6], [-114, HZ[0] - 6], [-118, HZ[0] + 18], [-142, HZ[0] + 18]], -20, 16, P), { tone: "mid", crease: "lo" }));
    o.push(S(box(-152, -26, HZ[0] + 46, 48, 44, 9, P, 2, .6), { tone: "lo" }));   // the lamp hood
    for (const dx of [-148, -112]) o.push(S(box(dx, -22, HZ[0] + 28, 5, 36, 18, P, 1), { tone: "lo", crease: "faint" })); // its two legs
    o.push(Ln(rep(6, (i) => segment([-144 + i * 6, -2, HZ[0] + 46], [-144 + i * 6, -2, HZ[0] + 28], P)), { tone: "lit" }));
    o.push(flat([-128, -4], HZ[0] + 55, "100 units", P, 9, "hi"));
    return o.join("");
  };
  // the chutes carrying what is left from one basin to the next
  const links = () => XS.slice(0, 3).map((x, i) => S(prism("y", [[x + BW, HZ[i] - 19], [XS[i + 1], HZ[i + 1] - 19], [XS[i + 1], HZ[i + 1] - 13], [x + BW, HZ[i] - 13]], -14, 10, P), { tone: "mid", crease: "lo" })).join("")
    + S(prism("y", [[XS[3] + BW, HZ[3] - 19], [112, 28], [112, 34], [XS[3] + BW, HZ[3] - 13]], -14, 10, P), { tone: "mid", crease: "lo" });
  const plates = () => XS.map((x, i) => label(x - 4, 40, BW + 10, ["outside visible", "reflected", "heat", "synthesis"][i], P, 12, 6.8)).join("");
  return {
    P, H: P.H,
    vis: (st) => { const o = budget(st); return { left: o.steps.map((s) => s.left), take: [st.invisible, st.reflected, st.heat, st.synthesis], yieldPct: o.yield }; },
    layers: [
      base, inlet, links,
      (v) => XS.map((_, i) => basin(i, v.left[i], v.take[i])).join(""),
      (v, st, bk) => jar(v, bk),
      plates,
    ],
  };
};

// ── 8. The ratio beam: counting butterflies you cannot count ───────────────
FIGS.recapture = () => {
  const pl = { x: -156, y: -72, w: 312, d: 144, r: 8 };
  const P = cam2([...boxCorners(pl, -15, 0), [-140, -46, 34], [140, 46, 160]], 56, 28);
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(-140, -46, 0, 160, 80, 14, P, 3, .9), { tone: "lo", inner: Ln(sideSeam({ x: -140, y: -46, w: 160, d: 80, r: 3 }, 9, P, 3), { tone: "faint" }) }));
    o.push(screwsAt(corners({ x: -140, y: -46, w: 160, d: 80, r: 3 }, 9), 14, P));
    return o.join("");
  };
  // a sample tray with a lid rail and a row of butterflies as marked or plain tokens
  const tray = (x, y, w, d, n, marked, name) => {
    const pln = { x, y, w, d, r: 2 };
    const o = [S(slabOf(pln, 14, 8, P, 3, .6), { tone: "mid" }), Ln(planOutline(insetPlan(pln, 4), 22, P, 3), { tone: "faint" }), screwsAt(corners(pln, 7), 22, P)];
    const cols = 6, k = Math.min(18, Math.round(n));
    for (let i = 0; i < k; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      const bx = x + 9 + c * ((w - 18) / (cols - 1)), by = y + 9 + r * 10;
      o.push(S(cylinder(bx, by, 3.6, 22, 2.4, P, 14), { tone: i < marked ? "lit" : "lo", lit: i < marked, crease: "faint" }));
      if (i < marked) o.push(Ln(ring(bx, by, 2, 24.4, P, 12), { tone: "hi" }));
    }
    o.push(label(x, 38, w, name, P, 12, 7.2));
    return o.join("");
  };
  // the proportional beam: a lever whose long arm is C and short arm is R
  const beam = (v) => {
    const PX = 44, PZ = 92, L = 70, t = clampN(Math.atan2(v.lift, 1) * 18, -22, 22) * Math.PI / 180;
    const o = [S(box(PX - 22, -20, 14, 44, 40, 10, P, 3, .8), { tone: "lo" }),
      S(box(PX - 9, -12, 24, 18, 24, PZ - 30, P, 2, .6), { tone: "mid", inner: Ln(sideSeam({ x: PX - 9, y: -12, w: 18, d: 24, r: 2 }, PZ - 16, P, 3), { tone: "faint" }) })];
    o.push(Ln(rep(3, (i) => segment([PX - 9, 12, 34 + i * 18], [PX + 9, 12, 34 + i * 18], P)), { tone: "faint" }));
    o.push(S(box(PX - 13, -16, PZ - 6, 26, 32, 6, P, 2, .5), { tone: "mid" }), S(prism("y", [[PX - 4, PZ], [PX + 4, PZ], [PX, PZ + 5]], -14, 14, P), { tone: "hi", lit: true }));
    const ax = (sg, len) => [PX + sg * len * Math.cos(t), PZ + 5 + sg * len * -Math.sin(t) * -1];
    const short = clampN(v.arm, .08, 1) * L;
    const [lx, lz] = ax(-1, short), [rx, rz] = ax(1, L);
    o.push(S(prism("y", [[lx, lz - 3], [rx, rz - 3], [rx, rz + 3], [lx, lz + 3]], -4, 4, P), { tone: "hi", crease: "lo" }));
    o.push(S(yCyl(PX, PZ + 5, 4.4, -6, 6, P, 22), { tone: "mid" }));
    // tick marks along the long arm: where the ratio is read
    o.push(Ln(rep(7, (i) => { const [tx, tz] = ax(1, L * (i + 1) / 7); return segment([tx, 4, tz - 3], [tx, 4, tz + 3], P); }), { tone: "lo" }));
    // hangers and their weights
    o.push(Ln(segment([lx, 0, lz], [lx, 0, lz - 11], P), { tone: "lo" }), Ln(segment([rx, 0, rz], [rx, 0, rz - 11], P), { tone: "lo" }));
    o.push(S(cylinder(lx, 0, 6.4, lz - 17, 6, P, 22), { tone: "mid" }), S(cylinder(rx, 0, 6.4, rz - 17, 6, P, 22), { tone: "mid" }));
    o.push(wall([lx, 7], lz - 24, "R", P, 8.4, "lo"), wall([rx, 7], rz - 24, "C", P, 8.4, "lo"));
    return o.join("");
  };
  // the population column the beam reads
  const col = (v, bk) => {
    const o = [S(cylinder(120, -4, 20, 14, 5, P, 34), { tone: "lo" })];
    o.push(column(120, -4, 17, 19, 118, clampN(v.N / 1200, 0, 1), P));
    o.push(Ln(segment([103, -4, 19 + clampN(bk.N / 1200, 0, 1) * 118], [137, -4, 19 + clampN(bk.N / 1200, 0, 1) * 118], P), { tone: "lo", dashed: true }));
    o.push(sideScale(139, 0, 19, 137, P, { n: 12, every: 3, fmtAt: (i) => String(i * 100), size: 7.4, width: 6 }));
    o.push(label(94, 38, 56, "N, butterflies", P, 12, 7));
    return o.join("");
  };
  return {
    P, H: P.H,
    vis: (st) => { const o = recapture(st); return { N: o.N === null ? 0 : o.N, arm: st.C ? st.R / st.C : 1, lift: o.N === null ? -1 : clampN(o.N / 900, 0, 1.2), M: st.M, C: st.C, R: st.R }; },
    layers: [
      base,
      (v) => tray(-132, -38, 56, 30, Math.round(v.M / 8), Math.round(v.M / 8), "day 1: marked"),
      (v) => tray(-62, -38, 70, 30, Math.round(v.C / 8), Math.round(v.R / 8), "day 2: caught"),
      (v) => beam(v),
      (v, st, bk) => col(v, bk),
      () => label(14, 53, 118, "N = (C ÷ R) × M", P, 15, 9, "hi"),
    ],
  };
};

// ── 9. The column and its governor: exponential against logistic ──────────
FIGS.growth = () => {
  const pl = { x: -140, y: -66, w: 280, d: 132, r: 8 };
  const TOP = 214, Z0 = 16;
  const P = cam2([...boxCorners(pl, -15, 0), [-70, -20, TOP + 16], [90, 20, TOP + 16]], 58, 21, 14);
  const CX = -30;
  const base = () => {
    const o = [bench(pl, P)];
    o.push(S(box(CX - 34, -36, 0, 68, 64, Z0, P, 3, .9), { tone: "lo" }), screwsAt(corners({ x: CX - 34, y: -36, w: 68, d: 64, r: 3 }, 9), Z0, P));
    for (const x of [CX - 28, CX + 28]) o.push(post(x, -24, Z0, TOP + 10, 3.6, P));
    o.push(S(box(CX - 34, -30, TOP + 10, 68, 14, 7, P, 2, .5), { tone: "mid" }), screwsAt([[CX - 26, -24], [CX + 26, -24]], TOP + 17, P));
    return o.join("");
  };
  // the counter column: one disc per slice of the population
  const stackCol = (v) => stack(CX, 0, 17, Z0, clampN(v.N / v.K, 0, 1.02) * 26, (TOP - Z0 - 10) / 26, P, { tone: "hi", lit: true, max: 27 })
    + Ln(ring(CX, 0, 18.4, Z0, P, 26), { tone: "faint" });
  // the ceiling plate at K, on two threaded rods
  const ceiling = (v) => {
    const z = Z0 + clampN(1, 0, 1) * (TOP - Z0 - 10) + 2, o = [];
    o.push(S(box(CX - 34, -24, z, 68, 48, 5, P, 2, .5), { tone: "lit", lit: true }));
    o.push(Ln(planOutline(insetPlan({ x: CX - 34, y: -24, w: 68, d: 48, r: 2 }, 5), z + 5, P, 3), { tone: "faint" }));
    o.push(wall([CX, 24], z + 9, "K = " + Math.round(v.K), P, 8.4, "hi"));
    return o.join("");
  };
  // the governor: an arm whose gap over the stack is the room left, (K − N)/K
  const governor = (v) => {
    const zN = Z0 + clampN(v.N / v.K, 0, 1) * (TOP - Z0 - 10), o = [];
    o.push(S(box(CX + 30, -12, zN, 34, 24, 6, P, 1.5, .5), { tone: "hi", crease: "lo" }));
    o.push(S(cylinder(CX + 58, 0, 4.4, zN + 6, 10, P, 20), { tone: "mid", crease: "none" }));
    o.push(S(box(CX + 46, -16, Z0, 24, 32, 7, P, 2, .5), { tone: "mid" }));
    o.push(sideScale(CX + 36, 14, Z0, TOP - 4, P, { n: 10, every: 5, fmtAt: (i) => (i % 5 ? "" : (i / 10).toFixed(1)), size: 7.6, width: 7 }));
    o.push(Ln(segment([CX + 36, 20, zN], [CX + 36, 20, Z0 + (TOP - Z0 - 10)], P), { tone: "lit" }));
    return o.join("");
  };
  // the year dial and the mode lever at the front
  const dials = (v) => {
    const o = [gauge(78, -34, 62, 23, P, { n: 20, every: 5, labels: ["0", "20", "40"], size: 8, unit: "years" })];
    o.push(needle(78, 62, 16, -28.6, -135 + 270 * clampN(v.t / 40, 0, 1), P), hub(78, 62, -29, P));
    o.push(S(box(-122, 28, 0, 52, 24, 14, P, 2, .6), { tone: "mid" }));
    const a = (v.logistic ? 40 : -40) * Math.PI / 180;
    o.push(S(cylinder(-96, 40, 5, 14, 5, P, 20), { tone: "mid" }), `<path class="iso-line" data-tone="lit" style="stroke-width:2.4" d="${segment([-96, 40, 19], [-96 + Math.sin(a) * 20, 40, 19 + Math.cos(a) * 20], P)}"/>`);
    o.push(ball([-96 + Math.sin(a) * 20, 40, 19 + Math.cos(a) * 20], 4.2, P, "c-token", ""));
    o.push(label(-124, 56, 56, v.logistic ? "logistic" : "exponential", P, 11, 7, "hi"));
    o.push(knob(118, 40, 0, 9, 11, P), knob(-122, 40, 0, 9, 11, P));
    return o.join("");
  };
  const marks = (bk) => Ln(segment([CX - 20, -18, Z0 + clampN(bk.N / bk.K, 0, 1) * (TOP - Z0 - 10)], [CX + 20, -18, Z0 + clampN(bk.N / bk.K, 0, 1) * (TOP - Z0 - 10)], P), { tone: "lo", dashed: true });
  return {
    P, H: P.H,
    vis: (st) => { const o = growth(st); return { N: o.N, K: st.K, t: st.t, room: o.room, logistic: st.mode === "logistic" ? 1 : 0 }; },
    layers: [base, (v) => stackCol(v), (v, st, bk) => ceiling(v) + marks(bk), (v) => governor(v), (v) => dials(v), () => label(-68, 40, 96, "N, individuals", P, 14, 8)],
  };
};

// ── 10. The cascade of hoppers: a cohort of 250 eggs ──────────────────────
FIGS.lifetable = () => {
  const pl = { x: -168, y: -62, w: 336, d: 124, r: 8 };
  const P = cam2([...boxCorners(pl, -15, 0), [-150, -30, 184], [150, 30, 40]], 52, 27);
  const XS = [-140, -70, 0, 70], HW = 56, HZ = [146, 114, 82, 50];
  const base = () => {
    const o = [bench(pl, P)];
    XS.forEach((x, i) => { const pln = { x: x - 5, y: -38, w: HW + 10, d: 68, r: 3 }; o.push(S(slabOf(pln, 0, HZ[i] - 34, P, 3, .8), { tone: "lo", inner: Ln(sideSeam(pln, HZ[i] - 40, P, 3), { tone: "faint" }) }), screwsAt([[x + 2, -32], [x + HW - 2, -32]], HZ[i] - 34, P)); });
    o.push(S(box(130, -38, 0, 42, 68, 16, P, 3, .8), { tone: "lo" }));
    return o.join("");
  };
  // One stage: a bin that tapers to a neck, a shutter under it set by the
  // survivorship, a tray of beads in front of it, and a loss spout on the near side.
  const hopper = (i, start, cohort, survive, perDay) => {
    const x = XS[i], z = HZ[i] - 34, o = [];
    o.push(S(prism("y", [[x + 16, z], [x + HW - 16, z], [x + HW, z + 46], [x, z + 46]], -30, 24, P), { tone: "mid", crease: "lo" }));
    o.push(Ln(segment([x + 16, 24, z], [x, 24, z + 46], P) + segment([x + HW - 16, 24, z], [x + HW, 24, z + 46], P), { tone: "faint" }));
    o.push(Ln(segment([x + 2, 24, z + 40], [x + HW - 2, 24, z + 40], P), { tone: "faint" }));   // a rib round the bin
    // the shutter, in a frame under the neck: how far it is open is the survivorship
    const g = clampN(survive, 0, 1) * 15;
    for (const dx of [12, HW - 16]) o.push(S(box(x + dx, -28, z - 20, 4, 52, 22, P, .6), { tone: "lo" }));   // the two guides
    o.push(S(box(x + 14, 22, z - 19 + g, HW - 30, 4, 18, P, .8, .4), { tone: "hi", lit: true }));
    o.push(Ln(segment([x + 14, 26, z - 13 + g], [x + HW - 16, 26, z - 13 + g], P), { tone: "faint" }));
    o.push(S(cylinder(x + HW / 2 - 1, 24, 3, z - 1 + g, 10, P, 16), { tone: "mid", crease: "none" }), knob(x + HW / 2 - 1, 24, z + 9 + g, 5.6, 7, P));
    // the tray in front, one bead per tenth of the cohort entering this stage
    const pln = { x: x + 2, y: 30, w: HW - 4, d: 26, r: 2 };
    o.push(S(slabOf(pln, z, 5, P, 3, .5), { tone: "lo" }), Ln(planOutline(insetPlan(pln, 3), z + 5, P, 3), { tone: "faint" }));
    const k = Math.min(15, Math.round((start / cohort) * 15)), kept = Math.round(k * clampN(survive, 0, 1));
    for (let j = 0; j < k; j++) { const c = j % 5, r = Math.floor(j / 5); o.push(ball([x + 10 + c * 9, 36 + r * 8, z + 8 + r * 3], 3.8, P, j < kept ? "c-token" : "c-oxy", "")); }
    // the loss spout on the near side, its mouth as wide as the loss per day
    const spout = clampN(perDay / 18, 0.06, 1) * 20;
    o.push(S(prism("x", [[-30, z + 10], [-30 - spout, z + 10], [-30 - spout, z + 16], [-30, z + 16]], x + 14, x + HW - 14, P), { tone: "mid", crease: "lo" }));
    o.push(S(box(x + 12, -34 - spout, z + 8, HW - 24, 5, 10, P, 1), { tone: "lo" }));
    const tz = Math.max(0, z - 34), tpl = { x: x + 8, y: -48 - spout, w: HW - 16, d: 20, r: 2 };
    o.push(S(box(tpl.x, tpl.y, 0, tpl.w, tpl.d, tz + 5, P, 2, .5), { tone: "lo" }), Ln(planOutline(insetPlan(tpl, 3), tz + 5, P, 3), { tone: "faint" }));
    o.push(rep(4, (j) => fadeLineSvg([iso([x + 17 + j * 8, -34 - spout, z + 8], P), iso([x + 17 + j * 8, -42 - spout, tz + 5], P)], { fade: [0, .7], tone: "faint" })));
    return o.join("");
  };
  // the chutes from one hopper to the next
  const links = () => XS.slice(0, 3).map((x, i) => S(prism("y", [[x + HW, HZ[i] - 54], [XS[i + 1], HZ[i + 1] - 48], [XS[i + 1], HZ[i + 1] - 42], [x + HW, HZ[i] - 48]], -16, 10, P), { tone: "mid", crease: "lo" })).join("")
    + S(prism("y", [[XS[3] + HW, HZ[3] - 54], [136, 22], [136, 28], [XS[3] + HW, HZ[3] - 48]], -16, 10, P), { tone: "mid", crease: "lo" });
  const out = (v, bk) => {
    const o = [S(cylinder(151, -4, 17, 16, 4, P, 32), { tone: "lo" })];
    o.push(column(151, -4, 14, 20, 64, clampN(v.adults / 250, 0, 1) * 3.4, P));
    o.push(Ln(segment([137, -4, 20 + clampN(bk.adults / 250, 0, 1) * 3.4 * 64], [165, -4, 20 + clampN(bk.adults / 250, 0, 1) * 3.4 * 64], P), { tone: "lo", dashed: true }));
    o.push(label(128, -56, 48, "adults", P, 12, 7.6));
    return o.join("");
  };
  const plates = (v) => XS.map((x, i) => label(x - 6, 60, HW + 12, ["egg", "larva", "pupa", "adult"][i] + " · " + Math.round(v.alive[i]) + " · " + Math.round(v.days[i]) + " d", P, 12, 6.6)).join("");
  return {
    P, H: P.H,
    vis: (st) => { const o = lifeTable(st); return { alive: o.alive, adults: o.adults, survive: st.survive, days: st.days, perDay: o.rows.map((r) => r.perDay), cohort: st.cohort }; },
    layers: [
      base, links,
      (v) => XS.map((_, i) => hopper(i, v.alive[i], v.cohort, i < 3 ? v.survive[i] : 1, i < 3 ? v.perDay[i] : 0)).join(""),
      (v, st, bk) => out(v, bk),
      (v) => plates(v),
    ],
  };
};
