// Figures: each takes the current state and its model result and returns SVG, built from the isometric kit.
const VW = 640, VH = 400;
const S = (paths, style) => solidSvg(paths, style), L = (d, tone = "lo", free) => lineSvg(d, { tone, free }), D = (pts, size = 0.5, tone = "mid") => dotsSvg(pts, { size, tone });
const rnd = (i) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const poly = (pts, P, cls) => `<path class="${cls}" d="${pathOf(pts.map((p) => iso(p, P)), true)}"/>`;
const dotAt = (p, r, P, cls, extra = "") => { const [x, y] = iso(p, P); return `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"${extra}/>`; };
const bench = (w, d, top, az = 62) => { const plan = { x: -w / 2, y: -d / 2, w, d, r: 8 }; return { plan, P: fitProjection([...boxCorners(plan, -17, 0), [0, -d / 2, top], [-w / 2 + 20, 0, top], [w / 2 - 20, 0, top]], VW, VH, { pad: 14, azimuth: az }) }; };

function benchSvg({ plan, P }, ruler = true) {
  const o = [`<path class="iso-halo" d="${haloOf(plan, -17, 12, P)}"/>`];
  for (const [x, y] of [...corners(plan, 20)].sort((a, b) => depthOf([...a, 0], P) - depthOf([...b, 0], P))) o.push(S(cylinder(x, y, 7, -17, 1.6, P, 24), { tone: "lo" }), S(cylinder(x, y, 5.4, -15.4, 3.4, P, 24), { tone: "mid" }));
  o.push(S(slabOf(plan, -12, 12, P, 8, 1.4), { tone: "mid", inner: L(sideSeam(plan, -7, P, 8), "faint") }), L(planOutline(insetPlan(plan, 4), 0, P), "lo"));
  const sc = corners(plan, 9);
  o.push(L(sc.map(([x, y]) => ring(x, y, 2, 0, P, 14)).join(""), "lo"), D(sc.map(([x, y]) => iso([x, y, 0], P))));
  if (ruler) {
    const s = { x: plan.x + 22, y: plan.y + plan.d - 12, w: plan.w - 44, d: 5, r: 1 }, t = topTicks(s.x + 4, s.x + s.w - 4, 5, 5, s.y, 0.6, [1.8, 3.2], P);
    o.push(S(slabOf(s, 0, 0.6, P, 3), { tone: "lo", crease: "none" }), L(t.minor, "lo", true), L(t.major, "mid", true));
  }
  return o.join("");
}

// A glass tank in two halves: everything inside is drawn between back and front.
function tank(t, h, level, P, { gravel = 4, cover = false, tint = "w", strength = 1, rim = true } = {}) {
  const { x, y, w, d } = t, X = x + w, Y = y + d, g = 1.4;
  const back = [S(slabOf({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 1.5 }, 0, 2, P, 2), { tone: "mid" })];
  back.push(poly([[x, y, 2], [X, y, 2], [X, y, h], [x, y, h]], P, "glass"), poly([[x, y, 2], [x, Y, 2], [x, Y, h], [x, y, h]], P, "glass"));
  back.push(L(segment([x, y, 2], [x, y, h], P), "faint"));
  if (gravel) {
    back.push(`<g class="gravel">${S(slabOf({ x: x + g, y: y + g, w: w - 2 * g, d: d - 2 * g, r: 0.5 }, 2, gravel, P, 1), { tone: "lo" })}</g>`);
    const pts = []; for (let i = 0; i < w * d / 60; i++) pts.push(iso([x + 4 + rnd(i) * (w - 8), y + 4 + rnd(i + 99) * (d - 8), 2 + gravel], P));
    back.push(`<g class="grit">${D(pts, 0.7, "mid")}</g>`);
  }
  const wz = 2 + Math.max(0, level), front = [];
  if (level > 0) {
    const op = ` style="opacity:${strength}"`;
    front.push(`<g class="${tint}"${op}>`, poly([[x, Y, 2], [X, Y, 2], [X, Y, wz], [x, Y, wz]], P, "wat-l"), poly([[X, y, 2], [X, Y, 2], [X, Y, wz], [X, y, wz]], P, "wat-r"), poly([[x, y, wz], [X, y, wz], [X, Y, wz], [x, Y, wz]], P, "wat-t"), `</g>`);
    front.push(L(onTop([[x, y], [X, y], [X, Y], [x, Y]], wz, P, true), "mid"));
  }
  front.push(L(onTop([[x, y], [X, y], [X, Y], [x, Y]], 2, P, true), "mid"));
  front.push(L(segment([X, Y, 2], [X, Y, h], P) + segment([x, Y, 2], [x, Y, h], P) + segment([X, y, 2], [X, y, h], P), "hi"));
  const glint = (a, b, f) => L(segment([x + w * f, Y, 2 + h * a], [x + w * (f + 0.05), Y, 2 + h * b], P), "faint", true);
  front.push(glint(0.55, 0.85, 0.06), glint(0.62, 0.8, 0.1));
  if (rim) {
    front.push(L(onTop([[x, y], [X, y], [X, Y], [x, Y]], h, P, true), "hi"), L(onTop([[x + 2, y + 2], [X - 2, y + 2], [X - 2, Y - 2], [x + 2, Y - 2]], h, P, true), "mid"));
  }
  if (cover) front.push(`<g class="lid">${S(slabOf({ x: x - 1, y: y - 1, w: w + 2, d: d + 2, r: 1 }, h, 1.6, P, 2), { tone: "hi" })}${S(slabOf({ x: X - 16, y: Y - 9, w: 9, d: 5, r: 1.5 }, h + 1.6, 2.4, P, 3), { tone: "mid" })}</g>`);
  return { back: back.join(""), front: front.join(""), wz, floor: 2 + gravel };
}

const FISH = { silver: {}, neon: { tall: 0.13 }, danio: { tall: 0.13 }, gourami: { tall: 0.24 }, paradise: { tall: 0.17 }, gold: { tall: 0.22 }, guppyF: { tall: 0.2 }, guppyM: { tall: 0.14, tail: 0.24 } };
function fish([x, y, z], len, P, { kind = "silver", dir = 1, still = false, i = 0 } = {}) {
  const { tall = 0.2, tail = 0.17 } = FISH[kind], at = ([u, v]) => iso([x + dir * u * len, y, z + v * len], P), up = [], lo = [];
  for (let k = 0; k <= 14; k++) { const s = k / 14, u = 0.5 - s * 0.9, v = tall * Math.sin(Math.PI * Math.min(1, s * 0.93 + 0.02)) ** 0.8; up.push([u, v]); lo.push([u, -v * 0.95]); }
  const tailP = [[-0.36, 0.03], [-0.72, tail], [-0.62, 0], [-0.72, -tail], [-0.36, -0.03]], dorsal = [[0.12, tall * 0.92], [-0.08, tall + 0.1], [-0.24, tall * 0.62]], anal = [[-0.02, -tall * 0.9], [-0.2, -tall - 0.08], [-0.28, -tall * 0.5]];
  const band = [[0.38, 0.045], [-0.36, 0.03], [-0.36, -0.02], [0.38, 0]];
  const d = (pts, close = true) => pathOf(pts.map(at), close);
  const [ex, ey] = at([0.36, tall * 0.25]);
  const bars = kind === "gourami" ? `<path class="f-bar" d="${[0.2, 0.08, -0.04, -0.16, -0.26].map((u) => { const s = (0.5 - u) / 0.9, v = tall * Math.sin(Math.PI * (s * 0.93 + 0.02)) ** 0.8 * 0.85; return pathOf([at([u, v]), at([u - 0.05, -v])]); }).join("")}"/>` : "";
  return `<g class="fish f-${kind}${still ? "" : " swim"}" style="--d:${dir};animation-delay:${(-i * 1.3).toFixed(1)}s"><path class="f-fin" d="${d(tailP)}${d(dorsal)}${d(anal)}"/><path class="f-body" d="${d([...up, ...lo.reverse()])}"/><path class="f-band" d="${d(band)}"/>${bars}<path class="f-gill" d="${pathOf([at([0.24, tall * 0.6]), at([0.2, 0]), at([0.25, -tall * 0.6])])}"/><circle class="f-eye" cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${Math.max(0.8, len * P.scale * 0.035).toFixed(1)}"/></g>`;
}
function broadPlant(x, y, z, h, P, n = 7, pot = true) {
  const o = pot ? [S(cylinder(x, y, 6, z, 6, P, 20, 0.5), { tone: "mid" }), S(cylinder(x, y, 7, z + 6, 2, P, 20), { tone: "mid" })] : [], zz = z + (pot ? 8 : 0), leaves = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.4, r = h * 0.42 * (0.6 + rnd(i + x) * 0.5), H = h * (0.7 + rnd(i * 3 + y) * 0.35); leaves.push({ a, r, H, k: Math.sin(a) }); }
  for (const { a, r, H } of leaves.sort((p, q) => p.k - q.k)) {
    const b = iso([x, y, zz], P), t = iso([x + Math.cos(a) * r, y + Math.sin(a) * r, zz + H * 0.86], P), m = iso([x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45, zz + H * 0.75], P), w = H * P.scale * 0.13;
    const f = (p) => p.map((v) => v.toFixed(1)).join(" ");
    o.push(`<path class="leaf" d="M${f(b)}Q${f([m[0] - w, m[1]])} ${f(t)}Q${f([m[0] + w, m[1] + w * 0.6])} ${f(b)}Z"/><path class="vein" d="M${f(b)}Q${f(m)} ${f(t)}"/>`);
  }
  return o.join("");
}
function finePlant(x, y, z, h, P, stems = 3) {
  let stem = "", lf = "";
  for (let s = 0; s < stems; s++) {
    const bx = x + (s - (stems - 1) / 2) * 5, by = y + (s % 2) * 4 - 2, H = h * (0.8 + rnd(s + x) * 0.25), lean = (rnd(s * 7 + y) - 0.5) * 8, at = (t, dx = 0, dz = 0) => iso([bx + lean * t * t + dx, by, z + H * t + dz], P);
    stem += pathOf(Array.from({ length: 9 }, (_, i) => at(i / 8)));
    for (let i = 1; i <= Math.round(H / 3); i++) { const t = i / Math.round(H / 3), r = 5 * (1 - t * 0.6); lf += pathOf([at(t, -r, 2.2), at(t), at(t, r, 2.2)]); }
  }
  return `<path class="fine" d="${lf}"/><path class="stem" d="${stem}"/>`;
}
const rock = (x, y, z, r, h, P, i = 0) => S(extrude(Array.from({ length: 9 }, (_, k) => { const a = k / 9 * Math.PI * 2, q = r * (0.78 + rnd(k + i * 9) * 0.3); return [x + Math.cos(a) * q * 1.25, y + Math.sin(a) * q]; }), z, h, P, { bevel: 1 }), { tone: "mid" });
function bubbles(x, y, z0, z1, n, P, spread = 3) { let o = ""; for (let i = 0; i < n; i++) o += dotAt([x + (rnd(i) - 0.5) * spread, y, z0 + (z1 - z0) * (i + 0.5) / n], (0.9 + rnd(i + 5) * 1.1).toFixed(1), P, "bub", ` style="animation-delay:${(-rnd(i) * 3).toFixed(1)}s"`); return o; }
function foamFilter(x, y, z, top, P, { air = 8, film = 0 } = {}) {
  const o = [S(cylinder(x, y, 6, z, 2, P, 22), { tone: "mid" }), S(cylinder(x, y, 9, z + 2, 18, P, 30, 0.8), { tone: "mid" }), L([5, 9, 13, 17].map((k) => sideArc(x, y, 9, z + k, P, 18)).join(""), "faint")], F = [];
  for (let i = 0; i < film * 70; i++) { const a = 1.08 + (rnd(i) - 0.5) * 2.5; F.push(iso([x + Math.cos(a) * 9, y + Math.sin(a) * 9, z + 3.5 + rnd(i + 40) * 15], P)); }
  o.push(`<g class="film">${D(F, 1.1, "hi")}</g>`, S(cylinder(x, y, 2.4, z + 20, top - z - 20, P, 16), { tone: "mid", crease: "none" }), S(cylinder(x, y, 3.4, top - 4, 5, P, 18), { tone: "mid" }));
  return o.join("") + (air ? bubbles(x + 7, y, z + 24, top + 2, air, P, 5) : "");
}
function heater(x, y, z, h, P, on) { return S(cylinder(x, y, 2.2, z, h, P, 16), { tone: "mid" }) + (on ? `<path class="coil" d="${pathOf(Array.from({ length: 25 }, (_, i) => iso([x + (i % 2 ? 1.3 : -1.3), y + 1.4, z + 3 + i * h * 0.022], P)))}"/>` : "") + S(cylinder(x, y, 2.8, z + h, 5, P, 16), { tone: "hi" }); }
function thermo(x, y, z, h, frac, P) {
  const f = clampN(frac, 0, 1), top = z + 7 + (h - 9) * f;
  return S(slabOf({ x: x - 5, y: y - 1.5, w: 10, d: 3, r: 1 }, z, h + 3, P, 3, 0.4), { tone: "mid" }) +
    `<path class="mt-bg" d="${segment([x, y + 1.6, z + 7], [x, y + 1.6, z + h - 1], P)}"/><path class="mt" d="${segment([x, y + 1.6, z + 5], [x, y + 1.6, top], P)}"/>` + dotAt([x, y + 1.6, z + 5], 3.4, P, "bulb") + L(Array.from({ length: 6 }, (_, i) => segment([x + 2.4, y + 1.5, z + 7 + (h - 9) * i / 5], [x + 5, y + 1.5, z + 7 + (h - 9) * i / 5], P)).join(""), "mid", true);
}
const hose = (pts, P) => { const d = pathOf(pts.map((p) => iso(p, P))); return `<path class="hose-e" d="${d}"/><path class="hose-b" d="${d}"/>`; };
function vial(x, y, z, r, h, frac, cls, P) {
  const f = clampN(frac, 0, 1), o = [S(cylinder(x, y, r + 1.4, z, 2.4, P, 24), { tone: "mid" })];
  o.push(`<g class="clear">${S(cylinder(x, y, r, z + 2.4, h, P, 28), { tone: "mid", crease: "none" })}</g>`);
  if (f > 0.004) o.push(`<g class="liq ${cls}">${S(cylinder(x, y, r - 0.8, z + 2.6, Math.max(0.5, (h - 2) * f), P, 28), { tone: "lo" })}</g>`);
  o.push(L([0.25, 0.5, 0.75].map((k) => sideArc(x, y, r, z + 2.6 + (h - 2) * k, P, 14)).join(""), "lo"), L(ring(x, y, r, z + 2.4 + h, P, 28), "hi"), L(ring(x, y, r - 1.2, z + 2.4 + h, P, 28), "lo"));
  return o.join("");
}
const wrapSvg = (label, body) => figureSvg({ width: VW, height: VH, label, body });

const FIGS = {
  mix(s, r, label) {
    const B = bench(330, 104, 128), P = B.P, o = [benchSvg(B)], K = 0.052;
    const T = { x: -52, y: -30, w: 104, d: 62 }, TH = 62, cap = 100;
    const vessel = (x, dh, used) => {
      const v = [], z = 74, h = 50, R = 21;
      for (const [dx, dy] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) v.push(S(cylinder(x + dx, -6 + dy, 2.2, 0, z - 6, P, 14), { tone: "mid", crease: "none" }));
      v.push(S(slabOf({ x: x - 24, y: -30, w: 48, d: 48, r: 4 }, 20, 3, P, 4, 0.5), { tone: "lo" }), S(slabOf({ x: x - 26, y: -32, w: 52, d: 52, r: 5 }, z - 6, 6, P, 5, 0.7), { tone: "mid" }));
      const lv = clampN(1 - used / cap, 0.02, 1) * (h - 4), dots = [];
      v.push(`<g class="clear">${S(cylinder(x, -6, R, z, h, P, 44), { tone: "mid", crease: "none" })}</g><g class="liq l-water">${S(cylinder(x, -6, R - 1, z + 1, lv, P, 44), { tone: "lo" })}</g>`);
      for (let i = 0; i < dh * cap * K * (lv / (h - 4)); i++) { const a = 1.08 + (rnd(i + x) - 0.5) * 2.7; dots.push(iso([x + Math.cos(a) * (R - 1.5), -6 + Math.sin(a) * (R - 1.5), z + 3 + rnd(i * 3 + 7) * Math.max(0, lv - 5)], P)); }
      v.push(`<g class="min">${D(dots, 1.25, "hi")}</g>`, L([12, 24, 36].map((k) => sideArc(x, -6, R, z + k, P, 20)).join(""), "lo"), S(cylinder(x, -6, R + 1, z + h, 3, P, 44, 0.6), { tone: "mid" }), S(cylinder(x, -6, 6, z + h + 3, 4, P, 24), { tone: "mid" }), L(knurl(x, -6, 6, z + h + 3, z + h + 7, 22, P), "lo"));
      return v.join("");
    };
    const spout = (from, to, on) => { const a = Math.min(from, to), w = Math.abs(to - from), sgn = Math.sign(to - from); return S(slabOf({ x: a, y: -3, w, d: 6, r: 2 }, 78, 5, P, 3), { tone: "mid" }) + S(cylinder(to, 0, 3.6, 72, 11, P, 18), { tone: "mid" }) + S(slabOf({ x: from + sgn * 12 - 4, y: -4, w: 8, d: 8, r: 1.5 }, 76.5, 8, P, 3, 0.4), { tone: "mid" }) + S(slabOf({ x: from + sgn * 12 - 1.4, y: -8, w: 2.8, d: 16, r: 1.2 }, 84.5, 2.2, P, 3), { tone: "hi", lit: on }); };
    o.push(vessel(-124, s.tap, r.tapL), vessel(124, s.soft, r.softL));
    const lv = r.possible ? s.volume / cap * (TH - 8) : 0, t = tank(T, TH, lv, P, { gravel: 0 });
    o.push(t.back);
    const jet = (x, on) => (on ? `<path class="jet" d="${segment([x, 0, 72], [x, 0, t.wz], P)}"/>` : "");
    if (r.possible) { const n = Math.round(r.result * s.volume * K), pts = []; for (let i = 0; i < n; i++) pts.push(iso([T.x + 5 + rnd(i + 3) * (T.w - 10), T.y + 5 + rnd(i + 60) * (T.d - 10), 4 + rnd(i + 200) * Math.max(0, lv - 5)], P)); o.push(`<g class="min">${D(pts, 1.25, "hi")}</g>`, jet(-30, r.tapL > 0.01), jet(30, r.softL > 0.01)); }
    o.push(t.front, spout(-104, -30, r.tapL > 0.01), spout(104, 30, r.softL > 0.01));
    return wrapSvg(label, o);
  },

  ph(s, r, label) {
    const B = bench(330, 116, 84), P = B.P, o = [benchSvg(B, false)], u = 7.2, tone = (p) => `ph-${clampN(Math.round((p - 5) * 2), 0, 6)}`;
    o.push(S(slabOf({ x: -142, y: -40, w: 74, d: 38, r: 3 }, 0, 12, P, 4, 0.8), { tone: "mid" }), S(slabOf({ x: -142, y: -40, w: 74, d: 6, r: 1.5 }, 12, 34, P, 3, 0.4), { tone: "mid" }));
    o.push(vial(-122, -18, 12, 9, 44, 0.72, tone(s.from), P), vial(-88, -18, 12, 9, 44, 0.72, tone(s.to), P));
    for (let i = 0; i < 7; i++) o.push(`<g class="liq ph-${i}">${S(slabOf({ x: -141 + i * 10.4, y: 4, w: 9, d: 12, r: 1 }, 0, 3, P, 2), { tone: "lo" })}</g>`);
    const blocks = (x0, y0, n) => {
      const q = [S(slabOf({ x: x0 - 4, y: y0 - 4, w: 10 * u + 8, d: 10 * u + 8, r: 3 }, 0, 2, P, 4, 0.4), { tone: "lo" })], gridOf = (w, d, k, z, open) => {
        let g = ""; const X = x0 + w * u, Y = y0 + d.to * u, y1 = y0 + d.from * u;
        for (let i = 1; i < w; i++) g += segment([x0 + i * u, Y, z], [x0 + i * u, Y, z + k], P) + (open ? segment([x0 + i * u, y1, z + k], [x0 + i * u, Y, z + k], P) : "");
        for (let j = d.from + 1; j < d.to; j++) g += segment([X, y0 + j * u, z], [X, y0 + j * u, z + k], P) + (open ? segment([x0, y0 + j * u, z + k], [X, y0 + j * u, z + k], P) : "");
        return g; };
      let left = n, z = 2;
      while (left > 0) {
        const full = left >= 100, rows = full ? 10 : Math.floor(left / 10), ones = full ? 0 : left % 10, top = left <= 100 || true;
        if (rows) { const p = { x: x0, y: y0, w: 10 * u, d: rows * u, r: 0 }; q.push(S(slabOf(p, z, u, P, 1), { tone: "hi", lit: false, inner: L(gridOf(10, { from: 0, to: rows }, u, z, top), "lo") })); }
        if (ones) { const p = { x: x0, y: y0 + rows * u, w: ones * u, d: u, r: 0 }; q.push(S(slabOf(p, z, u, P, 1), { tone: "hi", inner: L(gridOf(ones, { from: rows, to: rows + 1 }, u, z, top), "lo") })); }
        left -= full ? 100 : left; z += u;
      }
      return q.join(""); };
    const n = Math.round(r.factor), least = r.more === "acid" ? [1, n] : [n, 1];
    o.push(`<g class="cubes c-from">${blocks(-48, -44, r.delta === 0 ? 1 : least[0])}</g><g class="cubes c-to">${blocks(66, -44, r.delta === 0 ? 1 : least[1])}</g>`);
    const st = { x: -60, y: 40, w: 208, d: 10, r: 1.5 }, px = (p) => st.x + 8 + (p - 5) / 3 * (st.w - 16), tk = topTicks(px(5), px(8) + 0.1, (st.w - 16) / 30, 5, st.y, 3, [3, 6], P);
    o.push(S(slabOf(st, 0, 3, P, 3, 0.4), { tone: "mid" }), L(tk.minor, "lo", true), L(tk.major, "mid", true));
    const rider = (p, cls) => `<g class="${cls}">${S(slabOf({ x: px(p) - 2.6, y: st.y - 3, w: 5.2, d: 16, r: 1 }, 3, 4, P, 2, 0.4), { tone: "hi" })}${S(cylinder(px(p), st.y + 5, 2.2, 7, 5, P, 16), { tone: "hi" })}</g>`;
    o.push(rider(s.from, "r-from"), rider(s.to, "r-to"));
    return wrapSvg(label, o);
  },

  cycle(s, r, label) {
    const B = bench(330, 108, 98), P = B.P, o = [benchSvg(B)], now = r.rows[s.day], T = { x: -146, y: -36, w: 158, d: 68 }, t = tank(T, 84, 70, P, { gravel: 6, tint: now.a + now.n > 1 ? "w murk" : "w" });
    o.push(t.back, heater(-134, -26, 14, 50, P, s.temp > 18), foamFilter(-112, -14, t.floor, 78, P, { air: Math.round(s.hours / 2), film: clampN(now.x / 1.2, 0, 1) }), broadPlant(-14, -18, t.floor, 46, P, 8));
    o.push(rock(-52, -16, t.floor, 9, 8, P, 2), finePlant(-76, -24, t.floor, 44, P, 3));
    const n = Math.max(1, Math.round(s.load * 3));
    for (let i = 0; i < n; i++) o.push(fish([-108 + (i % 4) * 28 + (i > 3 ? 12 : 0), -6 + (i % 3) * 12, 32 + ((i * 17) % 36)], 23, P, { kind: "danio", dir: i % 2 ? -1 : 1, i }));
    o.push(t.front);
    o.push(S(slabOf({ x: 32, y: -34, w: 116, d: 52, r: 3 }, 0, 8, P, 4, 0.7), { tone: "mid" }), S(slabOf({ x: 32, y: -34, w: 116, d: 5, r: 1.5 }, 8, 50, P, 3), { tone: "mid" }));
    const top = Math.max(4, ...r.rows.map((q) => Math.max(q.a, q.n)));
    [["am", now.a / top], ["ni", now.n / top], ["na", now.o / Math.max(10, ...r.rows.map((q) => q.o))]].forEach(([c, f], i) => o.push(vial(54 + i * 36, -6, 8, 11, 66, f, `l-${c}`, P)));
    o.push(S(slabOf({ x: 32, y: 12, w: 116, d: 5, r: 1.5 }, 8, 9, P, 3), { tone: "mid" }), D([38, 90, 142].map((x) => iso([x, 17, 12.5], P)), 0.8));
    return wrapSvg(label, o);
  },

  food(s, r, label) {
    const B = bench(340, 108, 88), P = B.P, o = [benchSvg(B)], b0 = -152;
    o.push(S(slabOf({ x: b0, y: -42, w: 176, d: 44, r: 3 }, 0, 14, P, 4, 0.7), { tone: "mid", inner: L(sideSeam({ x: b0, y: -42, w: 176, d: 44, r: 3 }, 9, P, 4), "faint") }), S(slabOf({ x: b0, y: -42, w: 176, d: 5, r: 1.5 }, 14, 58, P, 3), { tone: "mid" }));
    o.push(S(slabOf({ x: b0 + 4, y: -37, w: 168, d: 4, r: 1.5 }, 66, 4, P, 3), { tone: "mid" }));
    for (let i = 0; i < 6; i++) {
      const x = b0 + 17 + i * 28.4, y = -14, c = r.list[i], used = !!c, st = !used ? "off" : s.day < c.set ? "off" : s.day < c.from ? "set" : s.day < c.to ? "ready" : "done";
      o.push(`<g class="bottle b-${st}">`, S(cylinder(x, y, 10.5, 14, 2, P, 28), { tone: "mid" }), `<g class="${used ? "clear" : "ghost"}">${S(cylinder(x, y, 9.5, 16, 34, P, 28), { tone: used ? "mid" : "faint", crease: "none" })}</g>`);
      if (st !== "off") {
        o.push(`<g class="liq ${st === "ready" ? "l-shrimp" : "l-brine"}">${S(cylinder(x, y, 8.7, 16.5, 28, P, 28), { tone: "lo" })}</g>`);
        const pts = []; for (let k = 0; k < (st === "ready" ? 34 : st === "set" ? 12 : 0); k++) { const a = 1.08 + (rnd(k + i * 9) - 0.5) * 2.4; pts.push(iso([x + Math.cos(a) * 8, y + Math.sin(a) * 8, 18 + rnd(k * 3 + i) * (st === "ready" ? 12 : 25)], P)); }
        o.push(`<g class="${st === "ready" ? "shr" : "egg-s"}">${D(pts, st === "ready" ? 1.3 : 0.8, "hi")}</g>`, st === "set" ? bubbles(x, y + 9, 19, 42, 5, P, 8) : "");
      }
      o.push(S(cylinder(x, y, 4.4, 50, 7, P, 20), { tone: used ? "mid" : "faint" }));
      if (used) o.push(S(cylinder(x, y, 3.6, 57, 3, P, 18), { tone: "hi" }), hose([[x, y, 60], [x, y, 68], [x, -33, 68]], P));
      o.push("</g>");
    }
    const T = { x: 44, y: -36, w: 106, d: 66 }, t = tank(T, 56, 42, P, { gravel: 0 }), fed = s.day >= r.from && s.day <= r.to ? r.list.some((c) => s.day >= c.from && s.day < c.to) : null;
    o.push(t.back, foamFilter(60, -20, 2, 52, P, { air: 5 }), finePlant(134, -22, 2, 36, P, 4));
    if (s.day < r.hatch) { const e = []; for (let i = 0; i < 40; i++) e.push(iso([92 + rnd(i) * 26, -10 + rnd(i + 50) * 20, 3], P)); o.push(S(slabOf({ x: 88, y: -14, w: 34, d: 28, r: 2 }, 2, 1.6, P, 3), { tone: "mid" }), `<g class="eggs">${D(e, 1.6, "hi")}</g>`); }
    else { const free = s.day >= r.feed; for (let i = 0; i < 16; i++) { const p = [62 + rnd(i) * 76, -20 + rnd(i + 30) * 40, free ? 10 + rnd(i + 60) * 30 : 4 + rnd(i + 60) * 5]; o.push(`<g class="${fed === false ? "hungry" : ""}">${fish(p, 5.5 + Math.min(5, Math.max(0, s.day - r.hatch) * 0.35), P, { kind: "neon", dir: i % 2 ? 1 : -1, i, still: !free })}</g>`); } if (fed) { const e = []; for (let i = 0; i < 26; i++) e.push(iso([60 + rnd(i + 9) * 80, -22 + rnd(i + 80) * 44, 8 + rnd(i + 33) * 34], P)); o.push(`<g class="shr">${D(e, 1.1, "hi")}</g>`); } }
    o.push(t.front);
    return wrapSvg(label, o);
  },

  dose(s, r, label) {
    const B = bench(330, 118, 86), P = B.P, o = [benchSvg(B)], k = 1.5, w = s.length * k, d = s.width * k, T = { x: -140 + (150 - w) / 2 + 4, y: -d / 2 - 8, w, d }, t = tank(T, 38 * k + 2, s.depth * k, P, { gravel: 5 });
    o.push(t.back);
    const X = T.x + w, Y = T.y + d;
    o.push(foamFilter(T.x + 13, T.y + 13, t.floor, 38 * k - 2, P, { air: 6 }), rock(T.x + w * 0.52, T.y + d * 0.42, t.floor, Math.min(9, d * 0.18), 9, P, 1), rock(T.x + w * 0.68, T.y + d * 0.56, t.floor, Math.min(6, d * 0.13), 5, P, 4), finePlant(X - 12, T.y + 10, t.floor, Math.max(10, s.depth * k * 0.8), P, 3));
    if (s.depth > 14) o.push(fish([T.x + w * 0.46, T.y + d * 0.6, t.floor + 8 + s.depth * k * 0.35], 22, P, { kind: "gourami", dir: -1 }));
    const conc = s.per10 / 10 * r.left; o.push(`<g class="dyed" style="--c:${(0.12 + conc * 0.55).toFixed(2)}">${t.front}</g>`);
    let tick = ""; for (let c = 0; c <= 38; c += 2) tick += segment([X, Y, 2 + c * k], [X, Y - (c % 10 ? 3 : 6), 2 + c * k], P); o.push(L(tick, "mid", true));
    o.push(L(segment([X, Y, 2 + s.depth * k], [X, T.y, 2 + s.depth * k], P), "lit"));
    o.push(S(slabOf({ x: 48, y: -40, w: 96, d: 66, r: 4 }, 0, 5, P, 5, 0.7), { tone: "mid" }));
    o.push(S(cylinder(68, -18, 13, 5, 34, P, 32, 0.6), { tone: "mid" }), `<g class="liq l-dye">${S(cylinder(68, -18, 13.3, 12, 16, P, 32), { tone: "lo" })}</g>`, S(cylinder(68, -18, 6, 39, 5, P, 22), { tone: "mid" }), S(cylinder(68, -18, 7, 44, 9, P, 24), { tone: "mid" }), L(knurl(68, -18, 7, 44, 53, 26, P), "lo"));
    const cap = 80, H = 62, f = clampN(r.dose / cap, 0, 1), cx = 112, cy = -4;
    o.push(S(cylinder(cx, cy, 15, 5, 3, P, 32, 0.5), { tone: "mid" }), vial(cx, cy, 8, 9.5, H, f, "l-dye", P), L(Array.from({ length: 9 }, (_, i) => sideArc(cx, cy, 9.5, 10.6 + (H - 2) * i / 8, P, 10)).join(""), "lo"));
    return wrapSvg(label, o);
  },

  eggs(s, r, label) {
    const B = bench(250, 124, 118), P = B.P, k = 2.5, T = { x: -92, y: -46, w: 184, d: 88 }, H = 30 * k + 12, lv = s.depth * k, t = tank(T, H, lv + (r.nest ? 2 : 0), P, { gravel: r.nest ? 3 : 0, cover: s.cover }), o = [benchSvg(B), t.back], z = t.floor;
    const [xa, ya] = [-70, -26];
    o.push(finePlant(64, -30, z, Math.max(14, lv * 0.85), P, 4), finePlant(-26, -34, z, Math.max(12, lv * 0.75), P, 3));
    if (!r.nest && s.marbles) { const m = []; for (let j = 0; j < 9; j++) for (let i = 0; i < 20; i++) m.push([T.x + 6 + i * 9 + (j % 2) * 4.4, T.y + 6 + j * 9.4]); o.push(m.map(([x, y], i) => { const [a, b] = iso([x, y, z + 4], P), R = 4.1 * P.scale; return `<circle class="marble m${i % 5}" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${R.toFixed(1)}"/><circle class="shine" cx="${(a - R * 0.35).toFixed(1)}" cy="${(b - R * 0.4).toFixed(1)}" r="${(R * 0.2).toFixed(1)}"/>`; }).join("")); }
    if (r.nest) o.push(rock(-52, 14, z, 11, 9, P, 5));
    o.push(S(cylinder(xa, ya, 4, z, 6, P, 18), { tone: "mid" }), hose([[xa, ya, z + 6], [xa, ya - 6, z + 10], [xa, ya - 12, H + 4], [xa - 4, T.y - 8, H + 4], [xa - 4, T.y - 10, 0]], P).replace(/$/, ""), bubbles(xa, ya, z + 8, t.wz, s.air === "strong" ? 26 : 6, P, s.air === "strong" ? 26 : 4));
    const mid = Math.max(z + 9, z + lv * 0.45), size = Math.min(38, 14 + lv * 0.85);
    const kinds = { danio: ["danio", "danio"], dwarfGourami: ["gourami", "silver"], paradisefish: ["paradise", "silver"] }[s.species];
    const eggs = (n, x, y, z0, z1, cls, sp = 60) => Array.from({ length: n }, (_, i) => { const ex = x + (rnd(i) - 0.5) * sp, ey = y + (rnd(i + 70) - 0.5) * 34, a = iso([ex, ey, z0], P), b = iso([ex, ey, z1], P); return `<circle class="egg ${cls}" cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" r="3" style="--from:${(a[1] - b[1]).toFixed(1)}px;animation-delay:${(-rnd(i + 9) * 4).toFixed(2)}s"/>`; }).join("");
    if (r.where === "gaps") o.push(eggs(22, 8, 6, mid, z + 2.5, "ok", 110)); else if (r.where === "bare") o.push(eggs(22, 8, 6, mid, z + 0.5, "risk", 110));
    o.push(fish([18, 0, mid], size, P, { kind: kinds[0], dir: 1, i: 1 }), fish([-16, 14, mid + (r.nest ? 2 : 4)], size * (r.nest ? 0.95 : 1), P, { kind: kinds[1], dir: r.nest ? 1 : -1, i: 2 }));
    if (!r.nest) for (let i = 0; i < 3; i++) o.push(fish([44 - i * 34, 26 - i * 6, mid - 2 + i * 3], size * 0.9, P, { kind: "danio", dir: i % 2 ? 1 : -1, i: i + 3 }));
    if (r.nest && !r.nestStands) o.push(eggs(20, 20, 0, mid, r.where === "surface" ? t.wz - 1 : z + 0.5, "risk", 80));
    o.push(t.front.split('<g class="lid">')[0]);
    if (r.nest) { const N = r.nestStands ? 74 : 9, q = []; for (let i = 0; i < N; i++) { const a = rnd(i) * 6.28, R = Math.sqrt(rnd(i + 31)) * (r.nestStands ? 24 : 60); q.push([30 + Math.cos(a) * R * 1.1, -4 + Math.sin(a) * R * 0.7, t.wz + (r.nestStands ? Math.max(0, 4.5 - R * 0.16) : 0)]); } q.sort((a, b) => a[1] - b[1]); o.push(q.map((p, i) => dotAt(p, (2.4 + rnd(i) * 1.8).toFixed(1), P, "foam")).join("")); if (r.nestStands) o.push(eggs(20, 30, 2, s.species === "paradisefish" ? mid : mid, t.wz + 2, "ok", 34)); }
    if (s.cover) o.push('<g class="lid">' + t.front.split('<g class="lid">')[1]);
    return wrapSvg(label, o);
  },

  broods(s, r, label) {
    const B = bench(340, 112, 112), P = B.P, o = [benchSvg(B)], born = r.births.filter((b) => b.day <= s.day + 1e-6).length, bornFry = born * r.broodSize, fullTanks = Math.ceil(bornFry / s.perTank);
    const T = { x: -154, y: -36, w: 118, d: 62 }, t = tank(T, 70, 56, P, { gravel: 4 });
    o.push(t.back, finePlant(-138, -20, t.floor, 46, P, 4), finePlant(-104, -26, t.floor, 50, P, 4), finePlant(-56, -20, t.floor, 44, P, 4), foamFilter(-78, -22, t.floor, 64, P, { air: 5 }));
    const next = r.births.find((b) => b.day > s.day), since = next ? 1 - (next.day - s.day) / r.gestation : 0;
    o.push(fish([-100, 6, 36], 34, P, { kind: "guppyF", dir: 1 }), next ? dotAt([-110, 6, 33.5], (1.2 + since * 2.6).toFixed(1), P, "gravid") : "");
    const justBorn = born && s.day - r.births[born - 1].day < 5; if (justBorn) for (let i = 0; i < 12; i++) o.push(fish([-146 + rnd(i) * 98, -14 + rnd(i + 20) * 34, 14 + rnd(i + 50) * 36], 6, P, { kind: "guppyM", dir: i % 2 ? 1 : -1, i }));
    o.push(t.front);
    const x0 = -16, w = 166, cw = 38, sh = [4, 38, 72];
    for (const x of [x0, x0 + w - 4]) o.push(S(slabOf({ x, y: -40, w: 4, d: 4, r: 1 }, 0, 106, P, 2), { tone: "mid" }));
    sh.forEach((z, row) => {
      o.push(S(slabOf({ x: x0, y: -40, w, d: 38, r: 1.5 }, z, 3, P, 2, 0.4), { tone: "mid" }));
      for (let c = 0; c < 4; c++) { const i = row * 4 + c, on = i < fullTanks, need = i < r.tanks, p = { x: x0 + 7 + c * 40, y: -34, w: cw - 4, d: 26 }, up = (str) => `<g transform="${translateAlong(P, [0, 0, z + 3])}">${str}</g>`, m = tank(p, 24, on ? 18 : 0, P, { gravel: on ? 1.5 : 0 }); let f = ""; if (on) for (let q = 0; q < 6; q++) f += fish([p.x + 6 + rnd(q + i) * 22, p.y + 6 + rnd(q + i + 9) * 14, 6 + rnd(q * 3 + i) * 11], 5.5, P, { kind: "guppyM", dir: q % 2 ? 1 : -1, i: q }); o.push(`<g class="${need ? "" : "spare"}">${up(m.back + f + m.front)}</g>`); }
      for (const x of [x0, x0 + w - 4]) o.push(S(slabOf({ x, y: -6, w: 4, d: 4, r: 1 }, z + 3, row < 2 ? 31 : 31, P, 2), { tone: "mid" }));
    });
    o.push(S(slabOf({ x: x0 + 6, y: 16, w: 132, d: 20, r: 3 }, 0, 6, P, 4, 0.6), { tone: "mid" }));
    for (let i = 0; i < 5; i++) { const x = x0 + 22 + i * 25, used = i < born, plan = i < s.broods; o.push(S(cylinder(x, 26, 8, 6, 1.6, P, 24), { tone: "lo" })); if (plan && !used) o.push(`<g class="liq l-milt">${S(cylinder(x, 26, 6, 7.6, 8, P, 24, 0.6), { tone: "hi" })}</g>`); else o.push(L(ring(x, 26, 5, 7.6, P, 24), used ? "mid" : "faint")); }
    return wrapSvg(label, o);
  },

  season(s, r, label) {
    const B = bench(340, 116, 96), P = B.P, o = [benchSvg(B)], b = { x: -152, y: -44, w: 236, d: 80, r: 0 }, H = 62, Y = 36, X = 84, wz = 55, z0 = 9, day = s.day, icy = r.temp < 4;
    o.push(`<g class="earth">${S(slabOf({ ...b, r: 2 }, 0, H, P, 2, 0.8), { tone: "mid" })}</g>`);
    const wx0 = -138, wx1 = 70, wy0 = -34, prof = [[wx0, wz], [wx0, 20], [wx0 + 12, z0], [-6, z0], [8, 34], [44, 38], [wx1, wz]];
    o.push(poly([[wx0, wy0, H], [wx1, wy0, H], [wx1 + 5, Y, H], [wx0, Y, H]], P, "pit"), poly([[wx0, wy0, wz], [wx1, wy0, wz], [wx1, Y, wz], [wx0, Y, wz]], P, "pit2"));
    o.push(poly([[wx0, Y, H], ...prof.map(([x, z]) => [x, Y, z]), [wx1 + 5, Y, H]], P, "cut"), `<g class="w">${poly(prof.map(([x, z]) => [x, Y, z]), P, "wat-l")}${poly([[wx0, wy0, wz], [wx1, wy0, wz], [wx1, Y, wz], [wx0, Y, wz]], P, "wat-t")}</g>`);
    o.push(L(pathOf([[wx0, H], ...prof, [wx1 + 5, H]].map(([x, z]) => iso([x, Y, z], P))), "hi"), L(onTop([[wx0, wy0], [wx1, wy0], [wx1, Y], [wx0, Y]], wz, P, true), "mid"));
    let st = ""; for (let i = 0; i < 46; i++) { const x = b.x + 5 + rnd(i) * 226, z = 2 + rnd(i + 20) * 5; const q = iso([x, Y, z], P); st += `<circle class="pebble" cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${(0.8 + rnd(i + 3) * 1.4).toFixed(1)}"/>`; } o.push(st);
    const grass = []; for (let i = 0; i < 54; i++) { const x = i < 30 ? b.x + 3 + rnd(i) * 230 : wx1 + 8 + rnd(i) * 5, y = i < 30 ? b.y + 2 + rnd(i + 7) * 6 : b.y + rnd(i + 5) * 76; grass.push(segment([x, y, H], [x + rnd(i) * 3 - 1.5, y, H + 4 + rnd(i + 2) * 5], P)); } o.push(`<path class="fine" d="${grass.join("")}"/>`);
    const f = (x, z, o2) => fish([x, Y, z], o2.len || 26, P, o2), kind = { goldfish: "gold", bitterling: "silver", pumpkinseed: "paradise" }[s.species];
    [16, 34, 52].forEach((x, i) => { const base = i < 2 ? 36 : 43; o.push(finePlant(x, Y, base, 13, P, 2)); if (r.spawning && s.species === "goldfish") o.push(Array.from({ length: 9 }, (_, q) => dotAt([x - 5 + rnd(q + i * 9) * 10, Y, base + 2 + rnd(q + 40 + i) * 10], 1.7, P, "egg ok still")).join("")); });
    if (s.species === "bitterling") { if (s.mussel) { const at = ([u, v]) => iso([-64 + u * 13, Y, z0 + 5 + v * 7], P), sh = Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283; return [Math.cos(a) * (Math.cos(a) > 0 ? 1 : 0.8), Math.sin(a) * 0.72]; }); o.push(`<path class="mussel" d="${pathOf(sh.map(at), true)}"/>`, L([0.75, 0.5, 0.28].map((q) => pathOf(sh.map(([u, v]) => at([u * q - 0.2 * (1 - q), v * q - 0.2 * (1 - q)])), true)).join(""), "mid")); if (r.spawning) o.push(Array.from({ length: 7 }, (_, q) => dotAt([-72 + q * 2.6, Y, z0 + 4 + rnd(q) * 4], 1.4, P, "egg ok still")).join("")); } }
    if (s.species === "pumpkinseed") { o.push(`<path class="nest" d="${pathOf([[-92, 9], [-82, 13], [-70, 9.6], [-54, 9.6], [-42, 13], [-32, 9]].map(([x, z]) => iso([x, Y, z], P)), true)}"/>`); if (r.spawning) o.push(Array.from({ length: 16 }, (_, q) => dotAt([-70 + rnd(q) * 17, Y, 11 + rnd(q + 4) * 2], 1.5, P, "egg ok still")).join("")); }
    const slow = r.temp < 10;
    if (r.spawning && s.species === "goldfish") o.push(f(-2, 44, { kind, dir: 1 }), f(-38, 42, { kind, dir: 1, len: 24, i: 2 }), f(-72, 38, { kind, dir: 1, len: 24, i: 3 }));
    else if (r.spawning) o.push(f(-62, 27, { kind, dir: 1 }), f(-34, 34, { kind, dir: -1, len: 24, i: 2 }));
    else { const z = slow ? 17 : 36; o.push(f(-104, z + 3, { kind, dir: 1, still: slow }), f(-42, z + (slow ? 0 : 6), { kind, dir: -1, len: 24, i: 2, still: slow }), f(-74, z + (slow ? 4 : -9), { kind, dir: 1, len: 22, i: 3, still: slow })); }
    if (icy) o.push(`<g class="ice">${poly([[wx0, wy0, wz], [wx1, wy0, wz], [wx1, Y, wz], [wx0, Y, wz]], P, "ice-t")}${poly([[wx0, Y, wz], [wx1, Y, wz], [wx1 - 6, Y, wz - 3.5], [wx0, Y, wz - 3.5]], P, "ice-s")}</g>`);
    o.push(S(cylinder(122, -10, 20, 0, 5, P, 40, 0.7), { tone: "mid" }), L(ring(122, -10, 16, 5, P, 36), "lo"), thermo(122, -10, 5, 84, r.temp / 30, P));
    return wrapSvg(label, o);
  },
};
