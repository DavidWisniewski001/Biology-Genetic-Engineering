// The five figures. Each has draw(state) -> svg markup and pins(state) -> numbered marks.
import { k, G, S, Ln, cls, bench, post, dial, needle, tube, tubeTop, mesh, paint, trapItems, stalk, plant, poly, rect, clamp, mix, mixHex } from "./draw.mjs";
import * as M from "./model.mjs";
const W = 640;
const fit = (pts, H, pad = 24, elevation = 30) => k.fitProjection(pts, W, H, { pad, elevation });
const Z = [0, 0, 1];

// ---------------- 1. trap on a clamp stand
export const fig1 = (() => {
  const H = 470, plate = { x: -92, y: -92, w: 184, d: 184, r: 9 };
  const P = fit([...k.boxCorners(plate, -17, 0), [0, 0, 118], [-70, 50, 118]], H, 22);
  const a = (45 + 17) * Math.PI / 180, h = [Math.cos(a), Math.sin(a), 0], C = [4, 4, 52], back = [C[0] - h[0] * 92, C[1] - h[1] * 92, 40];
  const D = [62, -46], T = [-66, 58];
  const still = bench(P, plate) + post(P, back[0], back[1], 0, 52) + S(k.slabOf({ x: back[0] - 7, y: back[1] - 7, w: 14, d: 14, r: 2.5 }, 32, 12, P, 4, 0.6)) + S(k.cylinder(back[0] + 9, back[1], 2.6, 35, 6, P, 20)) + Ln(k.knurl(back[0] + 9, back[1], 2.6, 35, 41, 18, P));
  const shadow = poly(P, k.circleRing(C[0], C[1], 44, 40).map(([x, y]) => [x, y, 0.2]), "shadow");
  const SCALE = 3; // top of the calcium tube
  function beetle(p, shake, shut) {
    const at = (d, e) => [p[0] + h[0] * d + shake, p[1] + h[1] * d, p[2] + e], o = [];
    if (!shut) for (const d of [-3, 1, 5]) for (const sd of [-1, 1]) { const b = at(d, 1.5), e = [b[0] - h[1] * sd * 8, b[1] + h[0] * sd * 8, p[2] - 2], m = [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2, p[2] + 5]; o.push(`<path class="leg" d="${k.pathOf([b, m, e].map((q) => k.iso(q, P)))}"/>`); }
    return cls("c-bug", o.join("") + S(G.sphereOf(at(-4, 3), 5.6, P)) + S(G.sphereOf(at(4, 3), 4.2, P)) + S(G.sphereOf(at(9.4, 3), 2.7, P)));
  }
  let last = null;
  return { H, P, still, farHairs: () => (last && last.near < 0 ? 3 : 0), pins(s) { return [[last.at(-last.near, s.shut > 0.5 ? 0.3 : -0.55, s.shut > 0.5 ? 0.98 : 0.86).p, -58, -34], [last.hairAt[last.near > 0 ? 1 : 4] || [0, 0, 0], 56, -92, s.shut < 0.6], [tubeTop(...T, M.TRAP.threshold / SCALE), -34, -16], [[D[0], D[1], 24], 40, -34], [[back[0], back[1], 54], 26, -30]]; },
    draw(s) { // shut, ca, since (seconds since last touch), bent, shake
      const bed = tube(P, T[0], T[1], s.ca / SCALE, { mark: M.TRAP.threshold / SCALE, liquid: "c-ca" });
      const dl = dial(P, D[0], D[1], { zones: [{ from: 0, to: 0.5, cls: "z-ok" }] }) + needle(P, D[0], D[1], s.since / 60);
      const t = trapItems(P, { o: C, h, n: Z, L: 46, H: 46, shut: s.shut, hairs: s.shut < 0.7, bent: s.bent });
      const st = stalk(P, [back[0] + h[0] * 7, back[1] + h[1] * 7, 38], [C[0] - h[0] * 46, C[1] - h[1] * 46, C[2]], 5, 9, 2);
      // the beetle stands in the fold: far lobe behind it, near lobe in front
      const bug = beetle([C[0] + s.bugAt * h[0], C[1] + s.bugAt * h[1], C[2] + (s.shut < 0.45 ? 6 : 15)], s.shake, s.shut >= 0.45), far = paint(t.items.filter((q) => !q.near)), near = paint(t.items.filter((q) => q.near)); last = t;
      return shadow + bed + paint(st) + (s.shut < 0.45 ? far + near + bug : far + bug + near) + dl;
    } };
})();

// ---------------- 2. bladder in a glass cell
export const fig2 = (() => {
  const H = 460, plate = { x: -112, y: -74, w: 224, d: 148, r: 9 }, cell = { x: -84, y: -40, w: 146, d: 84, r: 0 }, CH = 100;
  const P = fit([...k.boxCorners(plate, -17, 0), ...k.boxCorners(cell, 0, CH + 4), [-92, 62, 112]], H, 20);
  const C = [-14, 2, 52], R = 40, X0 = -50, X1 = 44, T = [-92, 58], D = [88, -42];
  const rz = (x) => { const t = (x - X0) / (X1 - X0); return 38 * Math.sin(Math.PI * Math.min(1, 0.06 + t * 0.8)) ** 0.75 * (1 - 0.18 * t); };
  const half = (x, c, q) => rz(x) * 0.86 * Math.abs(c) * (1 - q * Math.exp(-((x + 8) ** 2) / 900) * c * c); // half-width at height angle
  const area = (q) => { let v = 0; for (let i = 0; i < 40; i++) { const x = mix(X0, X1, (i + 0.5) / 40); for (let j = 0; j < 40; j++) { const th = ((j + 0.5) / 40 - 0.5) * Math.PI; v += half(x, Math.cos(th), q) * rz(x) * Math.cos(th); } } return v; };
  const full = area(0);
  const dent = (lost) => { let a = 0, b = 3; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; 1 - area(m) / full < lost ? (a = m) : (b = m); } return a; };
  const DENT = Array.from({ length: 41 }, (_, i) => dent(i / 100));
  const q = (lost) => { const i = clamp(lost * 100, 0, 39.999), f = Math.floor(i); return mix(DENT[f], DENT[f + 1], i - f); };
  const door = [C[0] + X1, C[1], C[2]], RD = rz(X1);
  const still = bench(P, plate);
  const edges = (list) => list.map(([a, b]) => k.segment(a, b, P)).join("");
  const c0 = rect(cell, 2), c1 = rect(cell, CH);
  const backGlass = poly(P, rect(cell, 2), "water-floor") + poly(P, [c0[0], c0[1], c1[1], c1[0]], "glass-wall") + poly(P, [c0[0], c0[3], c1[3], c1[0]], "glass-wall") + Ln(edges([[c0[0], c1[0]]]), "lo");
  const frontGlass = poly(P, [c0[1], c0[2], c1[2], c1[1]], "glass-front") + poly(P, [c0[3], c0[2], c1[2], c1[3]], "glass-front") + poly(P, rect(cell, CH - 8), "water-top") + Ln(edges([[c0[1], c1[1]], [c0[2], c1[2]], [c0[3], c1[3]], [c1[0], c1[1]], [c1[1], c1[2]], [c1[2], c1[3]], [c1[3], c1[0]], [c0[1], c0[2]], [c0[2], c0[3]]]), "mid");
  const base = S(k.slabOf({ x: cell.x - 5, y: cell.y - 5, w: cell.w + 10, d: cell.d + 10, r: 3 }, 0, 2, P, 3, 0.4));
  function body(lost) {
    const quads = [], qq = q(lost), nx = 30, nt = 40, pt = (i, j) => { const x = mix(X0, X1, i / nx), th = (j / nt) * Math.PI * 2, c = Math.cos(th); return [C[0] + x, C[1] + Math.sign(c) * half(x, c, qq), C[2] + rz(x) * Math.sin(th)]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nt; j++) { const m = pt(i + 0.5, j + 0.5); quads.push({ p: [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)], up: [0, m[1] - C[1], m[2] - C[2]], front: "#bccf78", back: "#7c8c46" }); }
    const V = G.viewOf(P);
    return quads.flatMap((e, n) => {
      const m = e.p, nn = G.cross3(G.sub3(m[2], m[0]), G.sub3(m[3], m[1])), s = G.dot3(nn, e.up) < 0 ? -1 : 1;
      if (s * G.dot3(nn, V) <= 0) return [];
      const it = mesh([e], P, { lo: 0.5, span: 0.66 })[0]; if (!it) return [];
      if (Math.floor(n / nt) % 5 === 2) it.s += `<path class="rib" d="${k.pathOf([k.iso(m[0], P), k.iso(m[3], P)])}"/>`; // rings that show the shape of the wall
      return [it];
    });
  }
  const ringY = (r, x = 0.4) => Array.from({ length: 40 }, (_, i) => { const t = (i / 40) * Math.PI * 2; return [door[0] + x, door[1] + Math.cos(t) * r * 0.86, door[2] + Math.sin(t) * r]; });
  function prey(p, r, alpha = 1) {
    const o = []; for (const s of [-1, 1]) o.push(`<path class="leg" d="${k.pathOf([p, [p[0] + r * 0.2, p[1] + s * r * 1.5, p[2] + r * 1.3], [p[0] - r * 1.4, p[1] + s * r * 2, p[2] + r * 1.1]].map((v) => k.iso(v, P)))}"/>`);
    return `<g class="c-prey" opacity="${alpha}">${o.join("")}${S(G.sphereOf(p, r, P))}${S(G.sphereOf([p[0] - r * 0.75, p[1] + r * 0.5, p[2] + r * 0.5], r * 0.42, P))}</g>`;
  }
  return { H, P, still, pins() { return [[[C[0] - 8, C[1] + 26, C[2] + 4], -40, 76], [[door[0], door[1], door[2] + 4], 78, 22], [[door[0] + 16, door[1] - 13.6, door[2] + 32], 44, -30], [tubeTop(...T, 0.7), -26, -44], [[D[0], D[1], 24], 34, -34]]; },
    draw(s) { // lost 0..0.4, open 0..1, along 0..1 prey path, prey %, fate, flow 0..1, speed
      const r = (RD * s.prey) / 100, stuck = s.fate === "stuck";
      const px = stuck ? mix(door[0] + 34, door[0] + r * 0.72, s.along) : mix(door[0] + 34, C[0] + 6, s.along), p = [px, C[1], C[2]];
      const inside = !stuck && s.along > 0.42;
      const o = [tube(P, T[0], T[1], s.lost / 0.4, { liquid: "c-ca" }), base, backGlass];
      o.push(S(k.cylinder(C[0] - 20, C[1], 5, 2, 3, P, 24)), S(k.cylinder(C[0] - 20, C[1], 2.2, 5, 16, P, 18), "mid", "c-leaf"));
      o.push(paint(body(s.lost)));
      if (inside) o.push(prey(p, Math.min(r, 14), 0.42));
      // mouth: rim, dark opening, flap hinged at the top
      o.push(poly(P, ringY(RD + 1.6), "rim"), poly(P, ringY(RD - 0.8, 0.8), "mouth"));
      const sw = s.open * 1.25, flap = ringY(RD - 1.2, 0).map(([, y, z]) => { const d = door[2] + RD - z; return [door[0] + 1 - Math.sin(sw) * d, y, door[2] + RD - Math.cos(sw) * d]; });
      o.push(poly(P, flap, "flap"));
      for (const [dy, dz, l] of [[-6, 4, 8], [6, 4, 8]]) o.push(`<path class="hair2" d="${k.pathOf([[door[0] + 1, door[1] + dy * 0.4, door[2] - 2], [door[0] + 9, door[1] + dy, door[2] - 5 + dz]].map((v) => k.iso(v, P)))}"/>`);
      for (const y of [-8, 8]) { const a = [door[0], door[1] + y, door[2] + RD * 0.86], b = [door[0] + 16, door[1] + y * 1.7, door[2] + 32], c = [door[0] + 36, door[1] + y * 2.2, door[2] + 26]; o.push(`<path class="antenna" d="${k.pathOf([a, b, c].map((v) => k.iso(v, P)))}"/>`); for (const f of [0.3, 0.6, 0.9]) { const m = G.lerp3(b, c, f); o.push(`<path class="antenna thin" d="${k.pathOf([m, [m[0] + 4, m[1], m[2] + 9]].map((v) => k.iso(v, P)))}"/>`); } }
      if (!inside) o.push(prey(p, r));
      if (s.flow > 0.02) { const dots = []; for (let i = 0; i < 26; i++) { const t = (i * 0.37 + s.along * 1.7) % 1, an = i * 2.4, sp = mix(4, 30, t); dots.push([door[0] + 4 + t * 34, door[1] + Math.cos(an) * sp, door[2] + Math.sin(an) * sp * 0.8]); } o.push(`<g opacity="${s.flow}">${dots.map((d) => { const [x, y] = k.iso(d, P), [x2, y2] = k.iso([d[0] - 7, mix(d[1], door[1], 0.25), mix(d[2], door[2], 0.25)], P); return `<path class="flow" d="M${x.toFixed(1)} ${y.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}"/>`; }).join("")}</g>`); }
      o.push(frontGlass, dial(P, D[0], D[1], { r: 19 }), needle(P, D[0], D[1], s.speed / 6, { r: 19 }));
      return o.join("");
    } };
})();

// ---------------- 3. terrarium. Height scale: 2 units = 1 cm. Tubes drawn half length.
export const fig3 = (() => {
  const H = 560, U = 2, plate = { x: -112, y: -70, w: 224, d: 146, r: 9 }, tank = { x: -72, y: -48, w: 142, d: 92, r: 0 };
  const LZ = 138, P = fit([...k.boxCorners(plate, -17, 0), ...k.boxCorners(tank, 0, LZ + 26)], H, 18, 26);
  const T = [-96, 58], D = [92, -46], PLANT = 24; // plants with pot, in units
  const c0 = rect(tank, 2), topZ = LZ - 8, c1 = rect(tank, topZ), seg = (l) => l.map(([a, b]) => k.segment(a, b, P)).join("");
  const still = bench(P, plate);
  const base = S(k.slabOf({ x: tank.x - 4, y: tank.y - 4, w: tank.w + 8, d: tank.d + 8, r: 3 }, 0, 2, P, 3, 0.4));
  const backG = poly(P, rect(tank, 9), "water-top") + poly(P, [c0[0], c0[1], c1[1], c1[0]], "glass-wall") + poly(P, [c0[0], c0[3], c1[3], c1[0]], "glass-wall") + Ln(seg([[c0[0], c1[0]]]));
  const frontG = poly(P, [c0[1], c0[2], c1[2], c1[1]], "glass-front") + poly(P, [c0[3], c0[2], c1[2], c1[3]], "glass-front") + Ln(seg([[c0[1], c1[1]], [c0[2], c1[2]], [c0[3], c1[3]], [c0[1], c0[2]], [c0[2], c0[3]]]), "mid");
  const lampY = (i) => -2 + (i - 2.5) * 12;
  function fixture(n, glow) {
    const o = [], on = (i) => i >= Math.floor((6 - n) / 2) && i < Math.floor((6 - n) / 2) + n;
    o.push(S(k.slabOf({ x: tank.x - 3, y: tank.y - 3, w: 9, d: tank.d + 6, r: 1.5 }, topZ, 18, P, 3, 0.6)));
    for (let i = 0; i < 6; i++) {
      const F = G.frameOf([tank.x + 6, lampY(i), LZ + 1], [1, 0, 0], [0, 1, 0], [0, 0, 1]), len = tank.w - 12;
      if (on(i) && glow > 0.02) o.push(`<path class="glow" style="opacity:${(0.5 * glow).toFixed(2)}" d="${k.pathOf([k.iso(G.pointOf(F, 5, 0, 0), P), k.iso(G.pointOf(F, len - 5, 0, 0), P)])}"/>`);
      o.push(cls(on(i) && glow > 0.02 ? "c-lamp" : "c-off", S(G.disc(4, len - 4, 3.4, F, P), "mid")), S(G.disc(0, 4, 3.9, F, P)), S(G.disc(len - 4, len, 3.9, F, P)));
    }
    o.push(S(k.slabOf({ x: tank.x + tank.w - 6, y: tank.y - 3, w: 9, d: tank.d + 6, r: 1.5 }, topZ, 18, P, 3, 0.6)));
    o.push(S(k.slabOf({ x: tank.x + 2, y: -8, w: tank.w - 6, d: 12, r: 1.5 }, topZ + 18, 3, P, 3, 0.5)), S(k.slabOf({ x: -34, y: -10, w: 52, d: 16, r: 2 }, topZ + 21, 8, P, 3, 0.8)));
    o.push(Ln([-24, -18, -12, -6].map((x) => k.lineOnTop([x, -10], [x, 6], topZ + 29, P)).join(""), "faint"));
    return o.join("");
  }
  return { H, P, still, plantZ: (dist) => LZ - 3 - dist * U,
    pins(s) { const pz = LZ - 3 - s.dist * U; return [[[tank.x + 40, lampY(5), LZ + 3], -96, -34], [[52, 6, pz - 13], 78, -6], [[tank.x + 40, tank.y + tank.d - 3, pz - PLANT - 1], -34, 66], [tubeTop(...T, M.FLOOR / 18), -30, 24], [[D[0], D[1], 24], 34, -30]]; },
    draw(s) { // n lamps, dist cm, pct, day, glow, tint
      const pz = LZ - 3 - s.dist * U, fl = pz - PLANT, o = [tube(P, T[0], T[1], s.day / 18, { mark: M.FLOOR / 18, liquid: "c-sun" }), base, backG];
      const pl = { x: tank.x + 3, y: tank.y + 3, w: tank.w - 6, d: tank.d - 6, r: 1 };
      for (const [x, y] of [[pl.x + 6, pl.y + 6], [pl.x + 6, pl.y + pl.d - 6], [pl.x + pl.w - 6, pl.y + 6], [pl.x + pl.w - 6, pl.y + pl.d - 6]]) if (fl > 6) o.push(S(k.cylinder(x, y, 3, 2, fl - 5, P, 18), "mid", "", { crease: "none" }));
      o.push(S(k.slabOf(pl, fl - 3, 3, P, 2, 0.4)));
      let g = ""; for (let i = 1; i < 14; i++) g += k.lineOnTop([pl.x + (pl.w * i) / 14, pl.y], [pl.x + (pl.w * i) / 14, pl.y + pl.d], fl, P); for (let i = 1; i < 9; i++) g += k.lineOnTop([pl.x, pl.y + (pl.d * i) / 9], [pl.x + pl.w, pl.y + (pl.d * i) / 9], fl, P);
      o.push(Ln(g, "lo"), poly(P, rect(pl, fl), "lightpool", `style="opacity:${clamp(s.glow * s.pct / 16, 0, 0.75).toFixed(2)}"`));
      for (const [x, y, t] of [[-44, -26, 0.3], [8, -26, 0.9], [-44, 24, 0.5], [8, 24, 0.1], [46, 0, 0.6]]) o.push(plant(P, x, y, fl, { size: 0.84, tint: s.tint, red: s.tint, turn: t }));
      o.push(fixture(s.n, s.glow), frontG, dial(P, D[0], D[1], { r: 19, zones: [{ from: M.FLOOR / 14, to: 1, cls: "z-ok" }] }), needle(P, D[0], D[1], (s.pct * s.glow) / 14, { r: 19 }));
      return o.join("");
    } };
})();

// ---------------- 4. water tray with a bottle feeder and a meter
export const fig4 = (() => {
  const H = 460, plate = { x: -118, y: -76, w: 236, d: 152, r: 9 }, tr = { x: -76, y: -50, w: 152, d: 98, r: 5 }, TH = 20, WZ = 14;
  const P = fit([...k.boxCorners(plate, -17, 0), [-60, -34, 124]], H, 22);
  const D = [98, -48], B = [-52, -26], pots = [[-6, -26, 0.2], [44, -26, 0.8], [-44, 22, 0.5], [4, 22, 0.1]], rnd = Array.from({ length: 150 }, (_, i) => [(i * 0.6180339) % 1, (i * 0.7548776 + 0.13) % 1]);
  const still = bench(P, plate), inner = k.insetPlan(tr, 4);
  const spots = rnd.map(([a, b]) => [inner.x + 3 + a * (inner.w - 6), inner.y + 3 + b * (inner.d - 6)]).filter(([x, y]) => pots.every(([p, q]) => Math.hypot(x - p, y - q) > 18) && Math.hypot(x - B[0], y - B[1]) > 17);
  function bottle(level) {
    const F = G.frameOf([B[0], B[1], WZ - 6], Z, [1, 0, 0], [0, 1, 0]), shape = (top) => [[0, 4.4], [8, 4.4], [8, 5.4], [11, 5.4], [11, 4.6, 1], [20, 9, 1], [32, 15, 1], [Math.max(33, top), 15]];
    const o = [], lv = mix(34, 82, level);
    for (const [x, y] of [[-16, -16], [16, -16], [-16, 16]]) o.push(S(k.cylinder(B[0] + x, B[1] + y, 1.5, 2, 58, P, 14), "mid", "", { crease: "none" }));
    const wet = (a, b) => cls("c-water2", S(G.disc(a, b, 15, F, P), "mid", "", { crease: "none" }));
    o.push(cls("c-water2", S(G.solidOf(shape(Math.min(lv, 48)), F, P), "mid", "", { crease: "none" })), cls("c-glass", S(G.solidOf(shape(48), F, P), "mid", "", { crease: "none" })), S(G.disc(47, 52, 17.4, F, P)));
    if (lv > 52.5) o.push(wet(52, lv)); o.push(cls("c-glass", S(G.solidOf([[52, 15], [80, 15], [86, 15, 1], [90, 11, 1], [91, 8]], F, P), "mid")));
    o.push( S(k.cylinder(B[0] + 16, B[1] + 16, 1.5, 2, 58, P, 14), "mid", "", { crease: "none" }));
    return o.join("");
  }
  return { H, P, still, pins() { return [[[B[0], B[1], 92], -40, -12], [[44, 26, WZ + 3], 34, 84], [[pots[2][0] - 2, pots[2][1] + 14, 18], -40, 62], [[60, -2, 46], 34, -58], [[D[0], D[1], 24], 32, -32]]; },
    draw(s) { // now ppm, level 0..1, tint
      const o = [], dirt = clamp(s.now / 400, 0, 1);
      o.push(S(k.slabOf(tr, 0, 3, P, 5)));
      o.push(cls("c-tray", S(k.slabOf(tr, 0, TH, P, 5, 0.6), "mid", "", { inner: Ln(k.sideSeam(tr, 5, P, 5), "faint") })));
      o.push(`<path class="traywell" d="${k.planOutline(k.insetPlan(tr, 3), TH, P, 5)}"/>`);
      const wp = k.roundedPlan ? k.ringOf(k.insetPlan(tr, 4.5), 5).map(([x, y]) => [x, y, WZ + 3]) : rect(inner, WZ);
      o.push(`<path d="${k.pathOf(wp.map((p) => k.iso(p, P)), true)}" fill="${mixHex("#9fcfe0", "#b7a97e", dirt * 1.4)}" class="surf"/>`);
      const n = Math.round(clamp(s.now / 400, 0, 1) * spots.length);
      o.push(`<g class="salt">${spots.slice(0, n).map(([x, y]) => { const [a, b] = k.iso([x, y, WZ + 3], P); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.5"/>`; }).join("")}</g>`);
      const list = [{ d: B[0] + B[1], s: bottle(s.level) }, ...pots.map(([x, y, t]) => ({ d: x + y, s: plant(P, x, y, 3.4, { size: 1.18, turn: t, tint: s.tint, red: s.tint }) + crust(x, y, s.now) }))];
      o.push(list.sort((a, b) => a.d - b.d).map((i) => i.s).join(""));
      // front wall of the tray again, over the pots
      o.push(cls("c-tray", front(TH)));
      const w0 = [72, -2, 13], cable = [[78, -4, 44], [96, -20, 46], [D[0], D[1] + 6, 30]];
      o.push(S(k.cylinder(w0[0] - 12, w0[1], 2.6, WZ + 3, 26, P, 18), "hi"), S(k.cylinder(w0[0] - 12, w0[1], 3.6, WZ + 20, 12, P, 20)), Ln(k.knurl(w0[0] - 12, w0[1], 3.6, WZ + 20, WZ + 32, 20, P)));
      const c = (t) => { const a = [w0[0] - 12, w0[1], WZ + 32], b = [70, -10, 78], e = [D[0], D[1] + 8, 60], f = [D[0], D[1] + 14, 20]; const u = 1 - t; return [0, 1, 2].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * e[i] + t ** 3 * f[i]); };
      o.push(`<path class="cable" d="${k.pathOf(Array.from({ length: 21 }, (_, i) => k.iso(c(i / 20), P)))}"/>`);
      o.push(dial(P, D[0], D[1], { ticks: 24, every: 3, zones: [{ from: 0, to: 0.125, cls: "z-ok" }, { from: 0.125, to: 0.25, cls: "z-warn" }, { from: 0.25, to: 1, cls: "z-bad" }] }), needle(P, D[0], D[1], s.now / 400));
      return o.join("");
    } };
  function front(z) {
    const ring = k.ringOf(tr, 5), inr = k.ringOf(k.insetPlan(tr, 3), 5), vis = (p) => p[0] + p[1]; // near half only
    const cut = (r) => { const i0 = r.reduce((b, p, i) => (p[0] - p[1] > r[b][0] - r[b][1] ? i : b), 0), out = []; for (let i = 0; i < r.length; i++) { const p = r[(i0 + i) % r.length], n = r[(i0 + i + 1) % r.length]; out.push(p); if (p[0] - p[1] === Math.min(...r.map((q) => q[0] - q[1]))) break; } return out.length > r.length * 0.7 ? out : out; };
    const a = cut(ring), b = cut(inr);
    const up = a.map(([x, y]) => [x, y, z]), dn = a.map(([x, y]) => [x, y, 0]).reverse(), inn = b.map(([x, y]) => [x, y, z]).reverse();
    return `<path class="tray-face" d="${k.pathOf([...up, ...dn].map((p) => k.iso(p, P)), true)}"/><path class="tray-lip" d="${k.pathOf([...up, ...inn].map((p) => k.iso(p, P)), true)}"/>`;
  }
  function crust(x, y, now) { const t = clamp((now - 60) / 300, 0, 1); if (!t) return ""; const F = G.frameOf([x, y, 3.4], Z, [1, 0, 0], [0, 1, 0]); return `<path class="crust" style="opacity:${(0.25 + 0.75 * t).toFixed(2)};stroke-width:${(1 + 3 * t).toFixed(1)}" d="${G.arcOf(F, 17, 14.7, P)}"/>`; }
})();

// ---------------- 5. twelve-pin temperature gauge and a refrigerator
export const fig5 = (() => {
  const H = 480, plate = { x: -142, y: -58, w: 284, d: 118, r: 9 }, Zs = (c) => 14 + (c + 6) * 2.35, P = fit([...k.boxCorners(plate, -17, 0), [-120, -30, Zs(40)], [100, -30, Zs(40)]], H, 18, 28);
  const X = (m) => -122 + m * 15.6, Y = 4, bed = { x: -134, y: -10, w: 196, d: 28, r: 3 }, board = { x: -134, y: -26, w: 196, d: 5, r: 1 }, FR = { x: 82, y: -36, w: 44, d: 46, r: 3 };
  const face = board.y + board.d, band = (a, b, c) => poly(P, [[board.x, face, Zs(a)], [board.x + board.w, face, Zs(a)], [board.x + board.w, face, Zs(b)], [board.x, face, Zs(b)]], c);
  let grid = "", tick = ""; for (let t = 0; t <= 35; t += 5) { grid += k.segment([board.x, face, Zs(t)], [board.x + board.w, face, Zs(t)], P); }
  const nums = [0, 10, 20, 30].map((t) => k.faceTextSvg(k.sideMatrix([board.x + 2, face], Zs(t) + 1.4, P, "left"), t + "°", { size: 6.4, tone: "mid" })).join("");
  const still = bench(P, plate, { strip: false }) + S(k.slabOf(board, 0, Zs(40), P, 2, 0.5), "lo") + band(20, 28, "z-ok") + band(-1, 9, "z-cold") + Ln(grid, "lo") + nums;
  function fridge(on, tint) {
    const o = [S(k.slabOf(FR, 0, 4, P, 4)), cls("c-fridge", S(k.slabOf(FR, 4, 88, P, 4, 1)))], y = FR.y + FR.d, q = (x0, x1, z0, z1) => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
    if (on > 0) {
      o.push(poly(P, q(FR.x + 4, FR.x + FR.w - 4, 9, 87), "fridge-in"), Ln(k.segment([FR.x + 4, y, 60], [FR.x + FR.w - 4, y, 60], P), "mid"));
      o.push(`<g transform="${k.translateAlong(P, [0, 0, 0])}">${plant(P, FR.x + 22, y - 15, 10, { size: 0.8, tint, red: tint * 0.7, turn: 0.4, leaves: 4 })}</g>`);
      // glass door over the lit inside
      o.push(poly(P, q(FR.x + 4, FR.x + FR.w - 4, 9, 87), "fridge-glass"), Ln(k.segment([FR.x + 14, y, 87], [FR.x + 4, y, 66], P), "faint"), S(k.slabOf({ x: FR.x + 4, y: y + 1, w: 3, d: 3, r: 1 }, 40, 26, P, 2)));
    } else { o.push(cls("c-fridge", S(k.slabOf({ x: FR.x, y, w: FR.w, d: 5, r: 1.5 }, 5, 86, P, 3, 0.8))), S(k.slabOf({ x: FR.x + 4, y: y + 5, w: 3, d: 3, r: 1 }, 40, 26, P, 2))); }
    return o.join("");
  }
  return { H, P, still, X, pins(s) { return [[[X(6), Y, Zs(s.months[6]) + 4], 14, -34], [[board.x + board.w - 4, face, Zs(24)], 26, -36], [[board.x + 4, face, Zs(7)], -58, -14], [[X(0) + 5, Y, Zs(M.WILM.c[0])], -34, 34], [[FR.x + 22, FR.y + FR.d, 88], 40, -42]]; },
    draw(s) { // months[12], cold[], fridgeOn, tint, start (show start rings)
      const o = [S(k.slabOf(bed, 0, 12, P, 4, 0.8), "mid", "", { inner: Ln(k.sideSeam(bed, 6, P, 4), "faint") })];
      for (let m = 0; m < 12; m++) {
        const t = s.months[m], z = Zs(clamp(t, -5, 39)), c = s.cold.includes(m) ? "c-cold" : t >= 20 - 1e-6 && t <= 28 + 1e-6 ? "c-leaf" : t > 28 ? "c-hot" : t <= 9 + 1e-6 ? "c-cool" : "c-pin", x = X(m), w = Zs(M.WILM.c[m]);
        o.push(S(k.cylinder(x, Y, 5.6, 12, 1.6, P, 24)), cls(c, S(k.cylinder(x, Y, 4, 13.6, Math.max(0.5, z - 13.6), P, 22), "mid", "", { crease: "lo" })), cls(c, S(k.cylinder(x, Y, 5.4, z, 3, P, 24, 0.4), "hi")));
        const F = G.frameOf([x, Y, 0], Z, [1, 0, 0], [0, 1, 0]), up = w > z + 3; o.push(`<path class="ghost" d="${up ? k.ring(x, Y, 6.6, w, P, 28) : G.arcOf(F, w, 6.6, P)}"/>`);
        const [tx, ty] = k.iso([x, bed.y + bed.d + 7, 0], P); o.push(`<text class="mon" x="${tx.toFixed(1)}" y="${(ty + 3).toFixed(1)}">${s.names[m]}</text>`);
      }
      o.push(fridge(s.fridge, s.tint)); return o.join("");
    } };
})();
// ---------------- header picture
export const hero = (() => {
  const H = 520, P = k.fitProjection([[-70, -70, 0], [70, 70, 0], [0, 0, 118], [-58, 58, 40], [58, -58, 40]], W, H, { pad: 6 });
  const a = (45 + 20) * Math.PI / 180, h = [Math.cos(a), Math.sin(a), 0];
  return { H, P, draw(shut) { const t = trapItems(P, { o: [0, 0, 26], h, n: Z, L: 62, H: 62, shut, nu: 22, nv: 10, cilia: 17, hairs: shut < 0.7 }); return paint(stalk(P, [-h[0] * 150, -h[1] * 150, -26], [-h[0] * 61, -h[1] * 61, 26], 8, 13, 6)) + `<g class="big">${paint(t.items)}</g>`; } };
})();
