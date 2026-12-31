// Eight benches. Each exports H, P, still, draw(state) and pins(state).
import { k, G, S, Ln, cls, poly, rect, ZF, bench, post, plate, dial, needle, dialAt, column, columnTop, petri, vial, rack, panel, pegs, pinsOf, faceLabel, clamp, mix } from "./draw.mjs";
const W = 640;
const fit = (pts, H, pad = 22, elevation = 30) => k.fitProjection(pts, W, H, { pad, elevation });
const ring = (n, r, phase = 0) => Array.from({ length: n }, (_, i) => { const a = phase + (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r]; });

// =================================================================== 1. leaf-disk bench
export const fig1 = (() => {
  const H = 440, plan = { x: -126, y: -86, w: 252, d: 172, r: 9 };
  const TURN = [30, 2], TR = 50, BORE = [-74, -40], BOX = [96, 36];
  const P = fit([...k.boxCorners(plan, -17, 0), [BORE[0], BORE[1], 104], [BOX[0], BOX[1], 74], [TURN[0], TURN[1], 30]], H, 20);
  const LEAF = [-86, 30];
  // a tobacco leaf blade: a lobed outline on a wax block
  const leafRing = (() => { const o = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; const r = 32 * (1 + 0.26 * Math.cos(a * 2) + 0.07 * Math.sin(a * 5)); o.push([LEAF[0] + Math.cos(a) * r * 1.05, LEAF[1] + Math.sin(a) * r * 0.76]); } return o; })();
  const HOLES = [[-104, 18], [-88, 12], [-72, 18], [-104, 38], [-88, 44], [-72, 38], [-96, 28], [-80, 28]];
  const still = (() => {
    const o = [bench(P, plan)];
    // wax cutting block under the leaf
    o.push(S(k.slabOf({ x: LEAF[0] - 42, y: LEAF[1] - 28, w: 84, d: 56, r: 3 }, 0, 4, P, 3, 0.8), "lo"));
    // the leaf itself, with eight disks punched out
    o.push(cls("c-leaf", k.solidSvg(k.extrude(leafRing, 4, 1.6, P), { tone: "hi", crease: "faint" })));
    let d = "";
    for (const [x, y] of HOLES) { o.push(poly(P, k.circleRing(x, y, 5.4, 20).map(([a, b]) => [a, b, 4.1]), "hole")); d += k.ring(x, y, 5.4, 5.6, P, 20); }
    o.push(Ln(d, "faint"));
    o.push(Ln(k.lineOnTop([LEAF[0] - 30, LEAF[1] - 1], [LEAF[0] + 30, LEAF[1] + 3], 5.6, P), "mid", { free: true }));
    // the borer: a column on a dovetail rail with a knurled head
    o.push(S(k.slabOf({ x: BORE[0] - 13, y: BORE[1] - 13, w: 26, d: 26, r: 3 }, 0, 5, P, 3, 0.8)));
    o.push(post(P, BORE[0], BORE[1], 5, 92, 4.5));
    o.push(S(k.slabOf({ x: BORE[0] - 9, y: BORE[1] - 9, w: 18, d: 18, r: 2.4 }, 92, 7, P, 3, 0.8), "hi"));
    o.push(Ln(k.knurl(BORE[0], BORE[1], 4.5, 60, 76, 26, P)));
    const t = k.sideTicks(16, 86, 5, 4, BORE[1] - 13, BORE[0] - 13, [2.4, 4.6], P, "y");
    o.push(Ln(t.minor), Ln(t.major, "mid"));
    // the turntable the dishes ride on
    o.push(S(k.cylinder(TURN[0], TURN[1], TR + 9, 0, 3, P, 64), "lo"));
    o.push(S(k.cylinder(TURN[0], TURN[1], TR + 5.4, 3, 2.4, P, 64), "mid", "", { inner: Ln(k.sideArc(TURN[0], TURN[1], TR + 5.4, 4.2, P, 40), "faint") }));
    o.push(Ln(k.ring(TURN[0], TURN[1], TR + 1, 5.4, P, 64), "faint"));
    o.push(S(k.cylinder(TURN[0], TURN[1], 7, 5.4, 4, P, 24)), Ln(k.knurl(TURN[0], TURN[1], 7, 5.4, 9.4, 28, P)));
    // the rooting box: a clear Magenta box on a plinth
    o.push(S(k.slabOf({ x: BOX[0] - 24, y: BOX[1] - 24, w: 48, d: 48, r: 3 }, 0, 4, P, 3, 0.8), "lo"));
    o.push(plate(P, { x: -24, y: plan.y + 10, w: 44, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: BOX[0] - 20, y: plan.y + 10, w: 40, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  const DISH_MAX = 12;
  function box(n) {
    const o = [], b = { x: BOX[0] - 20, y: BOX[1] - 20, w: 40, d: 40, r: 1.5 };
    o.push(cls("c-agar", S(k.slabOf(k.insetPlan(b, 3), 4, 7, P, 2), "mid", "", { crease: "none" })));
    for (let i = 0; i < Math.min(9, Math.round(n)); i++) {
      const x = b.x + 7 + (i % 3) * 13, y = b.y + 7 + Math.floor(i / 3) * 13, h = 13 + (i % 4) * 3;
      o.push(cls("c-leaf", S(k.cylinder(x, y, 1.1, 11, h, P, 10), "mid", "", { crease: "none" })));
      o.push(cls("c-leaf", S(G.sphereOf([x, y, 11 + h], 3.2, P, { steps: 20 }), "hi")));
      o.push(cls("c-root", Ln(k.segment([x, y, 11], [x + 2.4, y - 2.4, 5], P) + k.segment([x, y, 11], [x - 2.6, y + 1.6, 5], P), "mid")));
    }
    o.push(cls("c-glass", S(k.slabOf(b, 4, 56, P, 2, 0.6), "hi", "", { crease: "none" })));
    o.push(S(k.slabOf({ x: b.x - 1.6, y: b.y - 1.6, w: b.w + 3.2, d: b.d + 3.2, r: 2 }, 60, 5, P, 2, 0.8)));
    return o.join("");
  }
  return {
    H, P, still,
    draw(s) {
      const o = [];
      // the borer rides down onto the leaf
      const bz = mix(74, 10, clamp(s.punch, 0, 1));
      o.push(S(k.cylinder(BORE[0], BORE[1] - 34, 7.4, bz, 16, P, 26), "hi", "", { crease: "lo" }));
      o.push(Ln(k.ring(BORE[0], BORE[1] - 34, 6.2, bz, P, 26), "faint"));
      o.push(S(k.cylinder(BORE[0], BORE[1] - 17, 3, bz + 9, 5, P, 16)));
      o.push(Ln(k.segment([BORE[0], BORE[1] - 4.5, bz + 11.5], [BORE[0], BORE[1] - 32, bz + 11.5], P), "mid"));
      // the dishes on the turntable, each holding up to eight disks
      const n = clamp(Math.round(s.dishes), 0, DISH_MAX), lit = clamp(s.litDisks, 0, 8);
      const items = [];
      for (let i = 0; i < n; i++) {
        const a = s.turn + (i / DISH_MAX) * Math.PI * 2, x = TURN[0] + Math.cos(a) * TR, y = TURN[1] + Math.sin(a) * TR * 0.98;
        let g = petri(P, x, y, 7.8, 15, { fill: i < s.selected ? "c-select" : "c-agar" });
        for (const [dx, dy] of ring(8, 8.4, a)) {
          const on = i < s.selected ? (((i * 3 + Math.round(dx * dy)) % 8) < lit) : true;
          g += cls(on ? "c-leaf" : "c-dead", S(k.cylinder(x + dx, y + dy, 2.7, 10.8, 1.1, P, 14), "hi", "", { crease: "faint" }));
        }
        items.push({ z: k.depthOf([x, y, 0], P), s: g });
      }
      o.push(items.sort((a, b) => a.z - b.z).map((i) => i.s).join(""));
      o.push(box(s.plantlets));
      o.push(pegs(P, 58, -64, 4, s.bars, { pitch: 17, hmax: 52, r: 4.2, on: "c-mark" }));
      return o.join("");
    },
    pins(s) {
      return pinsOf(P, [
        [[-86, 30, 6], -44, -38],
        [[BORE[0], BORE[1] - 34, mix(74, 10, clamp(s.punch, 0, 1)) + 16], -34, -18],
        [[TURN[0] + TR * 0.2, TURN[1] - TR * 0.96, 12], 14, -40],
        [[BOX[0], BOX[1], 56], 40, -26],
        [[58, -64, 3.6 + (s.bars?.[0] ?? 1) * 52], 32, -24],
      ]);
    },
  };
})();

// =================================================================== 2. the gene gun
export const fig2 = (() => {
  const H = 480, plan = { x: -130, y: -84, w: 260, d: 168, r: 9 };
  const C = [-18, 0]; // chamber centre
  const CH = { x: C[0] - 54, y: C[1] - 46, w: 108, d: 92, r: 3 };
  const P = fit([...k.boxCorners(plan, -17, 0), [C[0], C[1], 190], [-96, 54, 46], [110, 14, 30]], H, 20);
  // heights: target shelf, stopping screen, macrocarrier, rupture disk
  const Zt = 24, Zs = Zt + 38, Zm = Zs + 26, Zr = Zm + 40, TOP = Zr + 22;
  const still = (() => {
    const o = [bench(P, plan)];
    // chamber: floor, back and left walls, a post at each front corner
    o.push(S(k.slabOf(CH, 0, 6, P, 3, 1), "lo", "", { inner: Ln(k.sideSeam(CH, 3, P, 3), "faint") }));
    o.push(S(k.slabOf({ x: CH.x, y: CH.y + CH.d - 3, w: CH.w, d: 3, r: 0.4 }, 6, TOP - 6, P, 2, 0.4), "mid"));
    o.push(S(k.slabOf({ x: CH.x, y: CH.y, w: 3, d: CH.d, r: 0.4 }, 6, TOP - 6, P, 2, 0.4), "mid"));
    for (const [x, y] of [[CH.x + CH.w - 2, CH.y + 2], [CH.x + CH.w - 2, CH.y + CH.d - 2], [CH.x + 2, CH.y + 2]]) o.push(S(k.cylinder(x, y, 2.6, 6, TOP - 6, P, 16)));
    o.push(S(k.slabOf({ x: CH.x - 3, y: CH.y - 3, w: CH.w + 6, d: CH.d + 6, r: 3 }, TOP, 6, P, 3, 1), "hi"));
    // helium line and valve above the lid
    o.push(S(k.cylinder(C[0], C[1], 9, TOP + 6, 10, P, 28)), Ln(k.knurl(C[0], C[1], 9, TOP + 6, TOP + 16, 34, P)));
    o.push(S(k.cylinder(C[0], C[1], 4.2, TOP + 16, 12, P, 20)));
    o.push(S(k.cylinder(C[0] + 34, C[1] - 30, 7, TOP + 2, 26, P, 24), "lo"));
    o.push(Ln(k.segment([C[0], C[1], TOP + 26], [C[0] + 34, C[1] - 30, TOP + 26], P), "mid"));
    o.push(S(G.sphereOf([C[0] + 34, C[1] - 30, TOP + 28], 5, P, { steps: 24 })));
    // the three shelf rails inside, each on two pins
    for (const z of [Zt, Zs, Zm]) {
      const sh = { x: CH.x + 7, y: CH.y + 7, w: CH.w - 14, d: CH.d - 14, r: 2 };
      o.push(S(k.slabOf(sh, z, 2.2, P, 2, 0.4), "mid", "", { crease: "faint" }));
      o.push(Ln(k.planOutline(k.insetPlan(sh, 5), z + 2.2, P), "faint"));
    }
    // the gap ruler: a post on the right wall with ticks
    const RX = CH.x + CH.w + 9, RY = CH.y + 12;
    o.push(S(k.slabOf({ x: RX, y: RY, w: 3.4, d: 10, r: 0.5 }, 6, TOP - 6, P, 2, 0.4), "lo"));
    const t = k.sideTicks(10, TOP - 8, 4, 5, RY, RX + 3.4, [2.6, 5], P, "y");
    o.push(Ln(t.minor), Ln(t.major, "mid"));
    // the coating station: a vial of gold and a macrocarrier disc on a small plinth
    o.push(S(k.slabOf({ x: 62, y: -6, w: 54, d: 46, r: 3 }, 0, 5, P, 3, 0.8), "lo"));
    o.push(rack(P, { x: 66, y: -2, w: 46, d: 38, r: 2.5 }, [[78, 16], [100, 16]], { z: 5, hh: 9, r: 5.4 }));
    o.push(plate(P, { x: -26, y: plan.y + 9, w: 52, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: 70, y: plan.y + 9, w: 44, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [];
      // rupture disk in its retaining cap, coloured by burst pressure
      const burst = clamp(s.burst, 0, 1);
      o.push(S(k.cylinder(C[0], C[1], 13, Zr, 3.4, P, 32), "lo"));
      o.push(cls(s.psiClass, S(k.cylinder(C[0], C[1], 10.4, Zr + 3.4, 1.6, P, 32), "mid", "", { crease: "faint" })));
      if (burst > 0.02) o.push(Ln(ring(8, 9, 0.3).map(([x, y]) => k.segment([C[0], C[1], Zr + 4.3], [C[0] + x * burst, C[1] + y * burst, Zr + 4.3], P)).join(""), "mid"));
      o.push(S(k.cylinder(C[0], C[1], 14.5, Zr + 5, 5, P, 32), "hi"), Ln(k.knurl(C[0], C[1], 14.5, Zr + 5, Zr + 10, 40, P)));
      // the macrocarrier, with the coated gold on its underside
      const fly = clamp(s.fly, 0, 1);
      const mz = Zm + 2.2;
      o.push(S(k.cylinder(C[0], C[1], 15, mz, 1.4, P, 32), "mid", "", { crease: "faint" }));
      o.push(Ln(k.ring(C[0], C[1], 11, mz + 1.4, P, 28), "faint"));
      if (fly < 0.25) o.push(cls("c-gold", k.dotsSvg(ring(14, 8, 0.4).map(([x, y]) => k.iso([C[0] + x, C[1] + y, mz - 0.6], P)), { size: 1.6 })));
      // the stopping screen: a mesh disc in a ring
      o.push(S(k.cylinder(C[0], C[1], 14, Zs + 2.2, 1.6, P, 32), "lo"));
      let mesh = "";
      for (let i = -3; i <= 3; i++) { const a = i * 3.2; mesh += k.segment([C[0] + a, C[1] - 10, Zs + 3.8], [C[0] + a, C[1] + 10, Zs + 3.8], P) + k.segment([C[0] - 10, C[1] + a, Zs + 3.8], [C[0] + 10, C[1] + a, Zs + 3.8], P); }
      o.push(Ln(mesh, "faint"));
      // the particle cloud on its way down
      if (fly > 0.02) {
        const z = mix(mz - 1, Zt + 8, fly), spread = mix(2, 13, fly);
        const pts = [];
        for (let i = 0; i < 26; i++) { const a = (i * 2.399), r = spread * Math.sqrt((i + 0.5) / 26); pts.push(k.iso([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 0.95, z + Math.sin(i) * 2], P)); }
        o.push(cls("c-gold", k.dotsSvg(pts, { size: 2.3 })));
      }
      // the target: a dish of explants on the bottom shelf
      o.push(petri(P, C[0], C[1], Zt + 2.2, 24, { fill: "c-agar" }));
      const n = clamp(Math.round(s.explants), 1, 14);
      for (const [dx, dy] of ring(n, 13.5, s.turn)) {
        o.push(cls(fly > 0.92 ? "c-hit" : "c-leaf", S(G.sphereOf([C[0] + dx, C[1] + dy * 0.96, Zt + 6.6], 3.4, P, { steps: 18 }), "hi")));
      }
      // the pressure dial on the bench, and the coating vials
      o.push(dial(P, -96, 54, { r: 20, h: 14, zones: [{ from: 0, to: 1, cls: "z-ok" }], ticks: 20, every: 5 }));
      o.push(needle(P, -96, 54, s.psiFrac, { r: 20, h: 14 }));
      o.push(vial(P, 78, 16, 14, { fill: 0.55, liquid: "c-gold" }));
      o.push(vial(P, 100, 16, 14, { fill: 0.4, liquid: "c-dna" }));
      o.push(pegs(P, -58, 62, 4, s.bars, { pitch: 19, hmax: 50, r: 4.2 }));
      return o.join("");
    },
    pins() {
      return pinsOf(P, [
        [[C[0], C[1], Zr + 10], -42, -26],
        [[C[0] + 14, C[1], Zm + 3], 48, -16],
        [[C[0] - 13, C[1], Zs + 4], -48, -8],
        [[C[0], C[1] + 22, Zt + 6], 16, 42],
        [[-96, 54, 34], -34, -26],
      ]);
    },
  };
})();

// =================================================================== 3. the pulse bench
export const fig3 = (() => {
  const H = 440, plan = { x: -128, y: -84, w: 256, d: 168, r: 9 };
  const CU = [-56, 6], DISH = [62, 10], DIAL = [-6, -56];
  const P = fit([...k.boxCorners(plan, -17, 0), [CU[0], CU[1], 108], [DIAL[0], DIAL[1], 46]], H, 20);
  const GAP = 18, CW = 44, CHgt = 58; // the cuvette, drawn far larger than 4 mm
  const still = (() => {
    const o = [bench(P, plan)];
    // the cuvette holder: a slotted block with two contact bars
    o.push(S(k.slabOf({ x: CU[0] - 36, y: CU[1] - 34, w: 72, d: 68, r: 3 }, 0, 9, P, 3, 1), "lo"));
    for (const sx of [-1, 1]) {
      o.push(S(k.slabOf({ x: CU[0] + sx * (GAP / 2 + 4) - 3, y: CU[1] - 24, w: 6, d: 48, r: 1 }, 9, 5, P, 2, 0.5)));
      o.push(S(k.cylinder(CU[0] + sx * 28, CU[1] - 26, 3.4, 9, 16, P, 18)));
    }
    // the capacitor bank: three cans behind the holder
    for (let i = 0; i < 3; i++) {
      const x = CU[0] - 24 + i * 24, y = CU[1] + 46;
      o.push(S(k.cylinder(x, y, 9, 0, 4, P, 28), "lo"));
      o.push(S(k.cylinder(x, y, 7.6, 4, 30, P, 28), "mid", "", { inner: Ln(k.sideArc(x, y, 7.6, 18, P, 22), "faint") }));
      o.push(S(k.cylinder(x, y, 8.4, 34, 3, P, 28), "hi"));
      o.push(Ln(k.ring(x, y, 5, 37, P, 24), "faint"));
    }
    o.push(Ln(k.lineOnTop([CU[0] - 28, CU[1] + 36], [CU[0] + 20, CU[1] + 36], 0.5, P), "faint", { free: true }));
    // the culture dish plinth and the G418 bottle
    o.push(S(k.slabOf({ x: DISH[0] - 34, y: DISH[1] - 34, w: 68, d: 68, r: 3 }, 0, 5, P, 3, 0.8), "lo"));
    o.push(S(k.cylinder(112, -52, 10, 0, 3, P, 30), "lo"));
    o.push(cls("c-glass", S(G.solidOf([[3, 9.4], [26, 9.4], [31, 5], [38, 5]], ZF(112, -52, 0), P), "mid", "", { crease: "none" })));
    o.push(S(k.cylinder(112, -52, 5.6, 38, 4, P, 22), "hi"));
    o.push(plate(P, { x: CU[0] - 26, y: plan.y + 9, w: 52, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: DISH[0] - 22, y: plan.y + 9, w: 44, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [];
      const zc = 14, fire = clamp(s.fire, 0, 1);
      // the two aluminium electrodes and the suspension between them
      for (const sx of [-1, 1]) o.push(S(k.slabOf({ x: CU[0] + sx * (GAP / 2 + 1.6) - 1.6, y: CU[1] - 16, w: 3.2, d: 32, r: 0.3 }, zc, CHgt - 10, P, 2, 0.3), "hi"));
      const inner = { x: CU[0] - GAP / 2, y: CU[1] - 16, w: GAP, d: 32, r: 0.4 };
      o.push(cls("c-buffer", S(k.slabOf(inner, zc, 30, P, 2), "mid", "", { crease: "none" })));
      // protoplasts: spheres that take a pore when the pulse fires
      const cells = [];
      for (let i = 0; i < 11; i++) {
        const x = CU[0] + ((i % 3) - 1) * 5.4, y = CU[1] - 12 + ((i * 7) % 25), z = zc + 5 + ((i * 11) % 20);
        cells.push({ z: k.depthOf([x, y, z], P), s: cls(fire > 0.3 ? "c-open" : "c-cell", S(G.sphereOf([x, y, z], 3.6, P, { steps: 18 }), "hi")) });
      }
      o.push(cells.sort((a, b) => a.z - b.z).map((c) => c.s).join(""));
      // the DNA in the gap, drawn as short coils
      for (let i = 0; i < 5; i++) {
        const x = CU[0] - 6 + i * 3.1, y = CU[1] - 10 + ((i * 9) % 22), z = zc + 7 + ((i * 13) % 18);
        o.push(cls("c-dna", Ln(k.segment([x, y, z], [x + 3, y + 2.4, z + 3], P) + k.segment([x + 3, y + 2.4, z + 3], [x + 0.6, y + 5, z + 5.4], P), "mid")));
      }
      o.push(cls("c-glass", S(k.slabOf({ x: CU[0] - GAP / 2 - 4, y: CU[1] - 20, w: GAP + 8, d: 40, r: 0.6 }, zc - 2, CHgt, P, 2, 0.4), "hi", "", { crease: "none" })));
      // the field arrow between the plates, as a stack of short rules
      if (fire > 0.05) {
        let d = "";
        for (let j = 0; j < 5; j++) { const z = zc + 6 + j * 5.2; d += k.segment([CU[0] - GAP / 2 + 1.4, CU[1] + 20, z], [CU[0] + GAP / 2 - 1.4, CU[1] + 20, z], P); }
        o.push(cls("c-live", Ln(d, "hi")));
      }
      // the agarose dish: microcalli, one lit for each transformant
      o.push(petri(P, DISH[0], DISH[1], 5, 28, { fill: "c-agar", deep: 5 }));
      const grid = [];
      for (let i = 0; i < 44; i++) {
        const a = i * 2.399, r = 24 * Math.sqrt((i + 0.5) / 44);
        const x = DISH[0] + Math.cos(a) * r, y = DISH[1] + Math.sin(a) * r * 0.95;
        const alive = i / 44 < s.platingFrac;
        if (!alive) continue;
        grid.push(cls("c-callus", S(G.sphereOf([x, y, 9.4], 2.1, P, { steps: 14 }), "hi")));
      }
      o.push(grid.join(""));
      o.push(dial(P, DIAL[0], DIAL[1], { r: 22, h: 14, zones: [{ from: s.zone[0], to: s.zone[1], cls: "z-ok" }, { from: s.hot[0], to: s.hot[1], cls: "z-warn" }], ticks: 20, every: 5 }));
      o.push(needle(P, DIAL[0], DIAL[1], s.voltFrac, { r: 22, h: 14 }));
      o.push(pegs(P, -10, 62, 4, s.bars, { pitch: 18, hmax: 50, r: 4.2 }));
      return o.join("");
    },
    pins() {
      return pinsOf(P, [
        [[CU[0] - GAP / 2 - 1.6, CU[1] - 16, 50], -42, -22],
        [[CU[0], CU[1] - 16, 30], 8, 44],
        [[CU[0], CU[1] + 46, 37], 34, -30],
        [[DISH[0] + 18, DISH[1] - 18, 10], 42, -22],
        [[DIAL[0], DIAL[1], 38], -34, -28],
      ]);
    },
  };
})();

// =================================================================== 4. the GUS well
export const fig4 = (() => {
  const H = 460, plan = { x: -128, y: -84, w: 256, d: 168, r: 9 };
  const WELL = [-30, 6], R = 26, WH = 76, METER = [74, -48];
  const P = fit([...k.boxCorners(plan, -17, 0), [WELL[0], WELL[1], 148], [METER[0], METER[1], 50]], H, 20);
  const still = (() => {
    const o = [bench(P, plan)];
    // the plate deck: a tray with eight shallow wells, one of them the big one
    o.push(S(k.slabOf({ x: WELL[0] - 46, y: WELL[1] - 48, w: 92, d: 96, r: 3 }, 0, 8, P, 3, 1), "lo"));
    const holes = [];
    for (let i = 0; i < 6; i++) holes.push([WELL[0] - 34 + (i % 2) * 68, WELL[1] - 34 + Math.floor(i / 2) * 32]);
    o.push(rack(P, { x: WELL[0] - 44, y: WELL[1] - 46, w: 88, d: 92, r: 2.5 }, holes, { z: 8, hh: 5, r: 7 }));
    // the lamp arm and the detector arm, on two posts
    for (const [side, ang] of [[-1, "ex"], [1, "em"]]) {
      const x = WELL[0] + side * 60, y = WELL[1] + 34;
      o.push(post(P, x, y, 8, 96, 4));
      o.push(S(k.slabOf({ x: Math.min(x, WELL[0]) + (side < 0 ? 0 : -34), y: y - 7, w: 34, d: 14, r: 2 }, 96, 9, P, 2, 0.8), "hi"));
      o.push(S(k.cylinder(x - side * 30, y, 6.4, 90, 7, P, 24), ang === "ex" ? "hi" : "mid"));
      o.push(Ln(k.ring(x - side * 30, y, 4.2, 90, P, 22), "faint"));
    }
    o.push(plate(P, { x: -108, y: plan.y + 9, w: 48, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: METER[0] - 22, y: plan.y + 9, w: 44, d: 15, r: 1.5 }, 0));
    // the meter housing
    o.push(S(k.slabOf({ x: METER[0] - 30, y: METER[1] - 22, w: 60, d: 44, r: 3 }, 0, 6, P, 3, 1), "lo"));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [], z0 = 13;
      // the well, filled in the order the protocol pipettes it
      const layers = [["c-substrate", s.substrate], ["c-buffer", s.buffer], ["c-extract", s.extract]];
      let z = z0;
      for (const [c, frac] of layers) {
        const hh = frac * WH;
        if (hh > 0.4) o.push(cls(c, S(k.cylinder(WELL[0], WELL[1], R - 2, z, hh, P, 44), "mid", "", { crease: "none" })));
        z += hh;
      }
      // the 4-MU made so far, as a lit core rising through the mix
      if (s.made > 0.004) o.push(cls("c-mu", S(k.cylinder(WELL[0], WELL[1], (R - 3) * clamp(Math.sqrt(s.made), 0.08, 1), z0, (z - z0) * 0.97, P, 40), "hi", "", { crease: "none" })));
      o.push(cls("c-glass", S(k.cylinder(WELL[0], WELL[1], R, z0 - 1, WH + 10, P, 48), "hi", "", { crease: "none" })));
      o.push(S(k.cylinder(WELL[0], WELL[1], R + 2.4, z0 - 4, 4, P, 48), "mid"));
      o.push(Ln(k.knurl(WELL[0], WELL[1], R + 2.4, z0 - 4, z0, 56, P)));
      o.push(S(k.cylinder(WELL[0], WELL[1], R + 2, z0 + WH + 9, 3.4, P, 48), "lo"));
      // the two band marks: the floor and the ceiling of the readable window
      for (const [at, c] of [[s.floorFrac, "c-floor"], [s.ceilFrac, "c-mark"]]) {
        const zz = z0 + clamp(at, 0, 1) * WH;
        o.push(cls(c, Ln(k.ring(WELL[0], WELL[1], R + 1.2, zz, P, 48) + k.ring(WELL[0], WELL[1], R + 1.2, zz + 1.8, P, 48), "hi")));
      }
      // the beam: a line of dots in and a line of dots out
      const beam = (from, to, c) => cls(c, k.dotsSvg(Array.from({ length: 9 }, (_, i) => k.iso([mix(from[0], to[0], i / 8), mix(from[1], to[1], i / 8), mix(from[2], to[2], i / 8)], P)), { size: 0.9 }));
      const hit = [WELL[0], WELL[1] + 34, z0 + WH * 0.5];
      o.push(beam([WELL[0] - 30, WELL[1] + 34, 90], hit, "c-ex"));
      if (s.made > 0.002) o.push(beam(hit, [WELL[0] + 30, WELL[1] + 34, 90], "c-em"));
      // the meter: the reading climbs with the fluorescence
      o.push(dial(P, METER[0], METER[1], { r: 23, h: 12, zones: [{ from: 0, to: s.floorMeter, cls: "z-dim" }, { from: s.floorMeter, to: 1, cls: "z-ok" }], ticks: 25, every: 5 }));
      o.push(needle(P, METER[0], METER[1], s.meter, { r: 23, h: 12 }));
      o.push(column(P, 108, 24, s.clock, { h: 72, r: 7, liquid: "c-time", board: true }));
      o.push(pegs(P, -112, 60, 4, s.bars, { pitch: 18, hmax: 50, r: 4.2 }));
      return o.join("");
    },
    pins(s) {
      const z0 = 13;
      return pinsOf(P, [
        [[WELL[0] - R, WELL[1], z0 + 10], -38, 16],
        [[WELL[0] - R - 1, WELL[1], z0 + clamp(s.ceilFrac, 0, 1) * WH], -40, -24],
        [[WELL[0] - R - 1, WELL[1], z0 + clamp(s.floorFrac, 0, 1) * WH], -44, 22],
        [[WELL[0] - 60, WELL[1] + 34, 96], -22, -26],
        [[METER[0], METER[1], 32], 34, -30],
      ]);
    },
  };
})();

// =================================================================== 5. the CAT bench
export const fig5 = (() => {
  const H = 450, plan = { x: -130, y: -86, w: 260, d: 172, r: 9 };
  const BLOCK = [-84, 18], TANK = [34, 4], CASS = [106, -44];
  const P = fit([...k.boxCorners(plan, -17, 0), [TANK[0], TANK[1], 118], [BLOCK[0], BLOCK[1], 74], [-114, -62, 100]], H, 20);
  const TW = 86, TD = 54, TH = 86; // tank
  const TANKPLAN = { x: TANK[0] - TW / 2, y: TANK[1] - TD / 2, w: TW, d: TD, r: 1 };
  const SPOTS = [["origin", 0.08], ["3-AC", 0.4], ["1-AC", 0.58], ["1,3-AC", 0.78]];
  const still = (() => {
    const o = [bench(P, plan)];
    // the 37 degree heating block, with six wells
    o.push(S(k.slabOf({ x: BLOCK[0] - 26, y: BLOCK[1] - 24, w: 52, d: 48, r: 3 }, 0, 6, P, 3, 1), "lo"));
    const holes = [];
    for (let i = 0; i < 6; i++) holes.push([BLOCK[0] - 14 + (i % 2) * 28, BLOCK[1] - 14 + Math.floor(i / 2) * 14]);
    o.push(rack(P, { x: BLOCK[0] - 24, y: BLOCK[1] - 22, w: 48, d: 44, r: 2.5 }, holes, { z: 6, hh: 14, r: 5.2 }));
    o.push(S(k.cylinder(BLOCK[0] + 20, BLOCK[1] - 30, 7, 0, 10, P, 24), "hi"), Ln(k.knurl(BLOCK[0] + 20, BLOCK[1] - 30, 7, 0, 10, 24, P)));
    // the perspex screen between the operator and the block
    o.push(panel(P, { at: [BLOCK[0] - 32, BLOCK[1] + 32], along: "x", w: 70, h: 46, z: 0, t: 2.4, tone: "hi", cl: "c-perspex" }));
    o.push(S(k.slabOf({ x: BLOCK[0] - 34, y: BLOCK[1] + 30, w: 74, d: 7, r: 1 }, 0, 3, P, 2, 0.5), "lo"));
    // the TLC tank: a glass box on a plinth, lined with filter paper
    o.push(S(k.slabOf({ x: TANKPLAN.x - 6, y: TANKPLAN.y - 6, w: TW + 12, d: TD + 12, r: 3 }, 0, 5, P, 3, 1), "lo"));
    o.push(S(k.slabOf({ x: TANKPLAN.x, y: TANKPLAN.y + TD - 2, w: TW, d: 2, r: 0.3 }, 5, TH, P, 2, 0.3), "lo"));
    // the cassette on its stand
    o.push(S(k.slabOf({ x: CASS[0] - 22, y: CASS[1] - 16, w: 44, d: 32, r: 2 }, 0, 4, P, 3, 0.8), "lo"));
    o.push(plate(P, { x: BLOCK[0] - 24, y: plan.y + 9, w: 48, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: TANK[0] - 24, y: plan.y + 9, w: 48, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [];
      // the reaction tube in the block, and two more in reserve
      o.push(vial(P, BLOCK[0] - 14, BLOCK[1] - 14, 15, { fill: 0.7, liquid: "c-react" }));
      o.push(vial(P, BLOCK[0] + 14, BLOCK[1] - 14, 15, { fill: 0.5, liquid: "c-label" }));
      o.push(vial(P, BLOCK[0] - 14, BLOCK[1], 15, { fill: 0.3, liquid: "c-buffer" }));
      // solvent in the tank, and the plate standing in it
      const sol = 5 + 8;
      o.push(cls("c-solvent", S(k.slabOf(k.insetPlan(TANKPLAN, 2), 5, 8, P, 2), "mid", "", { crease: "none" })));
      const PX = TANK[0] - TW / 2 + 10, PW = TW - 20;
      o.push(S(k.slabOf({ x: PX, y: TANK[1] + 6, w: PW, d: 1.6, r: 0.2 }, 5, TH - 14, P, 2, 0.2), "hi"));
      // the front: the solvent line and the four spot rows
      const lane = (i) => PX + 7 + i * ((PW - 14) / 3);
      const zAt = (f) => 5 + 10 + f * (TH - 34);
      o.push(cls("c-front", Ln(k.segment([PX + 2, TANK[1] + 6, zAt(s.front)], [PX + PW - 2, TANK[1] + 6, zAt(s.front)], P), "mid")));
      SPOTS.forEach(([, f], i) => {
        const strength = clamp(s.spots[i] ?? 0, 0, 1);
        if (strength < 0.02) return;
        const rr = 1.4 + 4.4 * Math.sqrt(strength);
        o.push(cls(i === 0 ? "c-cold" : "c-hot", S(G.sphereOf([lane(1) + (i - 1.5) * 9, TANK[1] + 5.4, zAt(f)], rr, P, { steps: 16 }), "hi")));
      });
      o.push(cls("c-glass", S(k.slabOf(TANKPLAN, 5, TH, P, 2, 0.4), "hi", "", { crease: "none" })));
      o.push(S(k.slabOf({ x: TANKPLAN.x - 2, y: TANKPLAN.y - 2, w: TW + 4, d: TD + 4, r: 1.6 }, 5 + TH, 4, P, 2, 0.8)));
      // the film in its cassette: the same spots, darker
      o.push(panel(P, { at: [CASS[0] - 20, CASS[1] - 2], along: "x", w: 40, h: 52, z: 4, t: 2, tone: "lo", cl: "c-film" }));
      SPOTS.forEach(([, f], i) => {
        const strength = clamp(s.spots[i] ?? 0, 0, 1);
        if (strength < 0.02 || i === 0) return;
        o.push(cls("c-dark", S(G.sphereOf([CASS[0] - 12 + i * 8, CASS[1] - 1.4, 4 + 10 + f * 34], 1.2 + 3.4 * Math.sqrt(strength), P, { steps: 14 }), "hi")));
      });
      o.push(S(k.slabOf({ x: CASS[0] - 22, y: CASS[1] - 4, w: 44, d: 2.6, r: 0.4 }, 4, 56, P, 2, 0.4), "mid", "", { crease: "none" }));
      o.push(column(P, -114, -62, s.doseFrac, { h: 66, r: 7, liquid: "c-hot", board: true }));
      o.push(pegs(P, 26, 62, 4, s.bars, { pitch: 20, hmax: 36, r: 4.2 }));
      return o.join("");
    },
    pins() {
      return pinsOf(P, [
        [[BLOCK[0] - 14, BLOCK[1] - 14, 32], -40, -22],
        [[BLOCK[0], BLOCK[1] + 32, 42], -38, 22],
        [[TANK[0] - TW / 2 + 17, TANK[1] + 6, 5 + 10 + 0.58 * (TH - 34)], -26, -30],
        [[TANK[0], TANK[1] - TD / 2, 13], 18, 38],
        [[CASS[0], CASS[1] - 2, 56], 32, -26],
      ]);
    },
  };
})();

// =================================================================== 6. the copy-number light box
export const fig6 = (() => {
  const H = 450, plan = { x: -130, y: -86, w: 260, d: 172, r: 9 };
  const BOX = { x: -104, y: -44, w: 150, d: 96, r: 4 }, STACK = [86, 30];
  const P = fit([...k.boxCorners(plan, -17, 0), [STACK[0], STACK[1], 96], [BOX.x, BOX.y, 30]], H, 20);
  const LANES = ["H", "E", "B"], REF = [0.5, 2, 5, 10];
  const still = (() => {
    const o = [bench(P, plan)];
    // the light box: a shallow case with a bright screen and a hinged lid rail
    o.push(S(k.slabOf(BOX, 0, 12, P, 4, 1.4), "lo", "", { inner: Ln(k.sideSeam(BOX, 6, P, 4), "faint") }));
    o.push(cls("c-lightbox", S(k.slabOf(k.insetPlan(BOX, 6), 12, 1.6, P, 3), "hi", "", { crease: "faint" })));
    o.push(Ln(k.planOutline(k.insetPlan(BOX, 10), 13.6, P), "faint"));
    for (const [x, y] of k.corners(BOX, 7)) { o.push(Ln(k.ring(x, y, 2, 12, P, 14))); }
    o.push(k.dotsSvg(k.corners(BOX, 7).map(([x, y]) => k.iso([x, y, 12], P)), { size: 0.55 }));
    o.push(S(k.cylinder(BOX.x + BOX.w - 12, BOX.y - 7, 5, 0, 10, P, 22), "hi"), Ln(k.knurl(BOX.x + BOX.w - 12, BOX.y - 7, 5, 0, 10, 20, P)));
    // the transfer stack behind: tray, gel, membrane, paper, weight
    const tray = { x: STACK[0] - 34, y: STACK[1] - 28, w: 68, d: 56, r: 2 };
    o.push(S(k.slabOf(tray, 0, 9, P, 3, 1), "lo"));
    o.push(cls("c-ssc", S(k.slabOf(k.insetPlan(tray, 3), 2, 5, P, 2), "mid", "", { crease: "none" })));
    let z = 9;
    for (const [h, c] of [[2.4, "c-gel"], [1.2, "c-membrane"], [2.2, "c-paper"], [14, "c-towel"]]) {
      o.push(cls(c, S(k.slabOf(k.insetPlan(tray, 9), z, h, P, 2, 0.3), "mid", "", { crease: "faint" })));
      z += h;
    }
    o.push(cls("c-glass", S(k.slabOf(k.insetPlan(tray, 7), z, 2, P, 2, 0.3), "hi", "", { crease: "none" })));
    o.push(S(k.cylinder(STACK[0], STACK[1], 11, z + 2, 9, P, 28), "hi"));
    o.push(Ln(k.knurl(STACK[0], STACK[1], 11, z + 2, z + 11, 30, P)));
    o.push(plate(P, { x: -104, y: plan.y + 9, w: 52, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: STACK[0] - 24, y: plan.y + 9, w: 48, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [], FZ = 14.4;
      // the film lying on the screen: three genomic lanes and four reference spots
      const film = { x: BOX.x + 12, y: BOX.y + 12, w: BOX.w - 24, d: BOX.d - 24, r: 1 };
      o.push(cls("c-filmlit", S(k.slabOf(film, FZ, 0.8, P, 2), "hi", "", { crease: "faint" })));
      const laneX = (i) => film.x + 16 + i * 17;
      let rules = "";
      for (let i = 0; i < 3; i++) rules += k.lineOnTop([laneX(i) - 7, film.y + 5], [laneX(i) - 7, film.y + film.d - 5], FZ + 0.8, P);
      rules += k.lineOnTop([film.x + 62, film.y + 5], [film.x + 62, film.y + film.d - 5], FZ + 0.8, P);
      o.push(Ln(rules, "faint", { free: true }));
      // genomic bands: size on the lane, darkness on the copy number
      for (let i = 0; i < 3; i++) for (const [at, cop] of s.bands[i]) {
        const y = film.y + 10 + at * (film.d - 20), w = 11, hh = 1.2 + clamp(cop / 15, 0, 1) * 2.4;
        o.push(cls("c-band", S(k.slabOf({ x: laneX(i) - w / 2, y: y - hh / 2, w, d: hh, r: 0.3 }, FZ + 0.8, 0.7, P, 2), "hi", "", { crease: "none" })));
      }
      // the reference ladder: four spots whose width follows the mass loaded
      REF.forEach((c, i) => {
        const x = film.x + 76 + i * 15, y = film.y + film.d / 2;
        const wide = 2.2 + clamp(s.ladder[i], 0, 1) * 5.2;
        o.push(cls("c-ref", S(k.slabOf({ x: x - wide / 2, y: y - 5, w: wide, d: 10, r: 0.6 }, FZ + 0.8, 0.7, P, 2), "hi", "", { crease: "none" })));
        o.push(faceLabel(P, [x, film.y + film.d - 4], FZ + 1.6, String(c), { size: 4.4, tone: "mid" }));
      });
      LANES.forEach((t, i) => o.push(faceLabel(P, [laneX(i), film.y + 4], FZ + 1.6, t, { size: 4.6, tone: "mid" })));
      // the dial that sets how much DNA goes in each lane
      o.push(dial(P, 96, -52, { r: 19, h: 12, zones: [{ from: s.okFrom, to: s.okTo, cls: "z-ok" }], ticks: 20, every: 5 }));
      o.push(needle(P, 96, -52, s.loadFrac, { r: 19, h: 12 }));
      o.push(pegs(P, -112, -70, 4, s.bars, { pitch: 18, hmax: 44, r: 4.2 }));
      return o.join("");
    },
    pins() {
      const film = { x: BOX.x + 12, y: BOX.y + 12, w: BOX.w - 24, d: BOX.d - 24 };
      return pinsOf(P, [
        [[film.x + 16, film.y + 30, 15.2], -36, -26],
        [[film.x + 76, film.y + film.d / 2, 15.2], 4, -36],
        [[film.x + 121, film.y + film.d / 2, 15.2], 40, -22],
        [[STACK[0], STACK[1], 40], 36, -28],
        [[96, -52, 28], 38, -22],
      ]);
    },
  };
})();

// =================================================================== 7. the seed sorter
export const fig7 = (() => {
  const H = 470, plan = { x: -124, y: -84, w: 248, d: 168, r: 9 };
  const HOP = [-44, 10], BINX = [22, 54, 86], DISH = [-96, -40];
  const P = fit([...k.boxCorners(plan, -17, 0), [HOP[0], HOP[1], 160], [BINX[2], -20, 80]], H, 20);
  const Zg1 = 104, Zg2 = 68, Zb = 12;
  const still = (() => {
    const o = [bench(P, plan)];
    // the hopper on four legs, with a sight slot and a ruler
    for (const [x, y] of [[HOP[0] - 20, HOP[1] - 18], [HOP[0] + 20, HOP[1] - 18], [HOP[0] - 20, HOP[1] + 18], [HOP[0] + 20, HOP[1] + 18]]) o.push(post(P, x, y, 0, 118, 3.4));
    o.push(cls("c-glass", S(G.solidOf([[0, 26], [26, 26], [40, 7], [46, 7]], ZF(HOP[0], HOP[1], 118), P), "hi", "", { crease: "none" })));
    o.push(S(k.cylinder(HOP[0], HOP[1], 28, 162, 4, P, 40)), Ln(k.knurl(HOP[0], HOP[1], 28, 162, 166, 44, P)));
    o.push(S(k.cylinder(HOP[0], HOP[1], 7.6, Zg1 + 8, 6, P, 24), "lo"));
    // the two gates, each a hinged flap on a pivot
    for (const [z, x] of [[Zg1, HOP[0]], [Zg2, HOP[0] + 16]]) {
      o.push(S(k.cylinder(x - 13, HOP[1], 3, z, 4, P, 16)), S(k.cylinder(x + 13, HOP[1], 3, z, 4, P, 16)));
      o.push(S(k.slabOf({ x: x - 15, y: HOP[1] - 15, w: 30, d: 4, r: 0.6 }, z - 1, 14, P, 2, 0.4), "lo"));
      o.push(S(k.slabOf({ x: x - 15, y: HOP[1] + 11, w: 30, d: 4, r: 0.6 }, z - 1, 14, P, 2, 0.4), "lo"));
    }
    // a chute from gate to gate
    o.push(S(k.slabOf({ x: HOP[0] - 9, y: HOP[1] - 13, w: 46, d: 2.4, r: 0.4 }, Zg2 + 6, 26, P, 2, 0.3), "lo"));
    o.push(S(k.slabOf({ x: HOP[0] - 9, y: HOP[1] + 11, w: 46, d: 2.4, r: 0.4 }, Zg2 + 6, 26, P, 2, 0.3), "lo"));
    // the three bins, on a stepped shelf
    o.push(S(k.slabOf({ x: BINX[0] - 18, y: -26, w: BINX[2] - BINX[0] + 36, d: 52, r: 3 }, 0, Zb - 4, P, 3, 1), "lo"));
    // the two plates at the left: one with kanamycin, one without
    o.push(S(k.slabOf({ x: DISH[0] - 24, y: DISH[1] - 22, w: 48, d: 76, r: 3 }, 0, 4, P, 3, 0.8), "lo"));
    o.push(plate(P, { x: BINX[0] - 16, y: plan.y + 9, w: 48, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: DISH[0] - 22, y: plan.y + 9, w: 44, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  const seedCloud = (cx, cy, z, n, cl, spread = 20, tall = 26) => {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = i * 2.399, r = spread * Math.sqrt((i + 0.5) / Math.max(1, n)); pts.push(k.iso([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, z + ((i * 7) % tall)], P)); }
    return cls(cl, k.dotsSvg(pts, { size: 1.15 }));
  };
  return {
    H, P, still,
    draw(s) {
      const o = [];
      // the seeds waiting in the hopper
      o.push(seedCloud(HOP[0], HOP[1], 124, clamp(Math.round(s.inHopper), 0, 60), "c-seed", 21, 30));
      // the gates swing by how much they let through
      for (const [z, x, open] of [[Zg1, HOP[0], s.gate1], [Zg2, HOP[0] + 16, s.gate2]]) {
        const a = clamp(open, 0, 1) * 1.15;
        const tip = [x - 13 + 26 * Math.cos(a), HOP[1], z + 2 - 26 * Math.sin(a) * 0.9];
        o.push(S(k.slabOf({ x: Math.min(x - 13, tip[0]), y: HOP[1] - 11, w: Math.abs(tip[0] - (x - 13)) + 2, d: 22, r: 0.6 }, Math.min(z + 2, tip[2]), 2.2, P, 2, 0.3), "hi", "", { crease: "faint" }));
        o.push(S(k.cylinder(x - 13, HOP[1], 2.2, z + 1, 3, P, 14), "mid"));
      }
      // what each gate rejects falls to its own bin; the rest goes on
      const col = ["c-dead", "c-bleach", "c-green"];
      BINX.forEach((x, i) => {
        const b = { x: x - 15, y: -20, w: 30, d: 40, r: 1.2 };
        o.push(cls("c-glass", S(k.slabOf(b, Zb - 4, 56, P, 2, 0.4), "hi", "", { crease: "none" })));
        const fill = clamp(s.bins[i], 0, 1);
        if (fill > 0.004) o.push(cls(col[i], S(k.slabOf(k.insetPlan(b, 2), Zb - 2, fill * 50, P, 2), "mid", "", { crease: "faint" })));
        o.push(S(k.slabOf({ x: b.x - 2, y: b.y - 2, w: b.w + 4, d: b.d + 4, r: 1.6 }, Zb + 52, 3.4, P, 2, 0.6)));
        const t = k.sideTicks(Zb, Zb + 50, 5, 4, b.y, b.x, [2, 3.6], P, "y");
        o.push(Ln(t.minor), Ln(t.major, "mid"));
      });
      // seeds in flight
      if (s.flow > 0.02) {
        o.push(seedCloud(HOP[0] + 3, HOP[1], Zg2 + 14, 9, "c-seed", 7, 18));
        o.push(seedCloud(BINX[1], 0, Zb + 50, 6, "c-seed", 8, 14));
      }
      // the two scoring plates: with kanamycin and without
      for (const [i, cl] of [[0, "c-kan"], [1, "c-agar"]]) {
        const y = DISH[1] + i * 42;
        o.push(petri(P, DISH[0], y, 5, 21, { fill: cl }));
        const n = 12;
        for (let j = 0; j < n; j++) {
          const a = j * 2.399, r = 16 * Math.sqrt((j + 0.5) / n);
          const green = i === 0 ? j / n < s.plateKan : j / n >= s.plateMut;
          o.push(cls(green ? "c-green" : i === 0 ? "c-bleach" : "c-mutant", S(k.cylinder(DISH[0] + Math.cos(a) * r, y + Math.sin(a) * r * 0.9, 1, 8.6, green ? 7 : 3.6, P, 10), "hi", "", { crease: "none" })));
        }
      }
      o.push(pegs(P, -104, 60, 4, s.bars, { pitch: 17, hmax: 44, r: 4 }));
      return o.join("");
    },
    pins() {
      return pinsOf(P, [
        [[HOP[0], HOP[1] - 26, 140], -36, -26],
        [[HOP[0] - 13, HOP[1] - 11, Zg1 + 4], -40, -16],
        [[HOP[0] + 3, HOP[1] - 11, Zg2 + 4], 42, -14],
        [[BINX[1], -20, Zb + 40], 10, -40],
        [[DISH[0] - 16, DISH[1] + 16, 10], -34, 22],
      ]);
    },
  };
})();

// =================================================================== 8. the dilution bench
export const fig8 = (() => {
  const H = 450, plan = { x: -130, y: -84, w: 260, d: 168, r: 9 };
  const T0 = -84, PITCH = 36, TY = 18, STRIP = -30, DOSE = [104, -42];
  const P = fit([...k.boxCorners(plan, -17, 0), [T0, TY, 110], [DOSE[0], DOSE[1], 92]], H, 20);
  const NAMES = ["A", "B", "C", "D"];
  const still = (() => {
    const o = [bench(P, plan)];
    // a stepped rack: each tube sits one step lower than the last
    for (let i = 0; i < 4; i++) {
      const x = T0 + i * PITCH, h = 26 - i * 4;
      o.push(S(k.slabOf({ x: x - 15, y: TY - 15, w: 30, d: 30, r: 2.5 }, 0, h, P, 3, 0.8), "lo", "", { inner: Ln(k.sideSeam({ x: x - 15, y: TY - 15, w: 30, d: 30, r: 2.5 }, h / 2, P, 3), "faint") }));
      o.push(Ln(k.ring(x, TY, 9, h, P, 24), "faint"));
      o.push(poly(P, k.circleRing(x, TY, 9, 24).map(([a, b]) => [a, b, h - 1.4]), "hole"));
      o.push(plate(P, { x: x - 11, y: TY - 23, w: 22, d: 6, r: 1 }, h - 3));
    }
    // the rail the pipette rides on
    o.push(post(P, T0 - 18, TY + 34, 0, 92, 4));
    o.push(post(P, T0 + 3 * PITCH + 18, TY + 34, 0, 92, 4));
    o.push(S(k.slabOf({ x: T0 - 22, y: TY + 30, w: 3 * PITCH + 44, d: 8, r: 1.4 }, 92, 7, P, 3, 0.8), "mid", "", { inner: Ln(k.sideSeam({ x: T0 - 22, y: TY + 30, w: 3 * PITCH + 44, d: 8, r: 1.4 }, 95.5, P, 3), "faint") }));
    const t = k.topTicks(T0 - 14, T0 + 3 * PITCH + 14, 6, 6, TY + 30, 99, [2.4, 4.4], P);
    o.push(Ln(t.minor), Ln(t.major, "mid"));
    // the microwell strip at the front, in a frame
    o.push(S(k.slabOf({ x: T0 - 6, y: STRIP - 15, w: 3 * PITCH + 12, d: 30, r: 2.5 }, 0, 7, P, 3, 0.8), "lo"));
    o.push(rack(P, { x: T0 - 4, y: STRIP - 13, w: 3 * PITCH + 8, d: 26, r: 2 }, NAMES.map((_, i) => [T0 + i * PITCH, STRIP]), { z: 7, hh: 5, r: 9 }));
    // the dose gauge post
    o.push(S(k.slabOf({ x: DOSE[0] - 22, y: DOSE[1] - 18, w: 44, d: 36, r: 3 }, 0, 5, P, 3, 0.8), "lo"));
    o.push(plate(P, { x: T0 - 6, y: plan.y + 9, w: 52, d: 15, r: 1.5 }, 0));
    o.push(plate(P, { x: DOSE[0] - 20, y: plan.y + 9, w: 40, d: 15, r: 1.5 }, 0));
    return o.join("");
  })();
  return {
    H, P, still,
    draw(s) {
      const o = [];
      // the four tubes in their steps, each with the level the chain gives it
      for (let i = 0; i < 4; i++) {
        const x = T0 + i * PITCH, h = 26 - i * 4;
        o.push(vial(P, x, TY, h - 1.4, { r: 7.4, h: 24, fill: clamp(s.levels[i], 0, 1), liquid: "c-nptii", cap: false }));
        o.push(faceLabel(P, [x, TY - 20], h - 2, NAMES[i], { size: 4.2, tone: "mid" }));
      }
      // the pipette on the rail: it hangs over the tube it is working on
      const px = mix(T0, T0 + 3 * PITCH, clamp(s.carriage, 0, 1));
      o.push(S(k.slabOf({ x: px - 9, y: TY + 28, w: 18, d: 12, r: 1.5 }, 86, 10, P, 2, 0.6), "hi"));
      o.push(S(k.cylinder(px, TY + 34, 4.6, 62, 24, P, 22), "mid"), Ln(k.knurl(px, TY + 34, 4.6, 66, 82, 20, P)));
      o.push(S(k.cylinder(px, TY + 34, 7, 86, 4, P, 24), "lo"));
      const tipZ = mix(58, 34, clamp(s.dip, 0, 1));
      o.push(cls("c-tip", S(G.solidOf([[0, 0.9], [16, 3.4], [16, 4.2]], ZF(px, TY + 34, tipZ), P), "hi", "", { crease: "none" })));
      if (s.drop > 0.02) o.push(cls("c-nptii", S(G.sphereOf([px, TY + 34, tipZ - 4 - s.drop * 10], 1.8, P, { steps: 14 }), "hi")));
      // the wells at the front: the yellow deepens with the standard in them
      for (let i = 0; i < 4; i++) {
        const x = T0 + i * PITCH, f = clamp(s.wells[i], 0, 1);
        o.push(cls("c-glass", S(k.cylinder(x, STRIP, 8.6, 12, 16, P, 30), "hi", "", { crease: "none" })));
        if (f > 0.01) o.push(cls(s.inRange[i] ? "c-pnp" : "c-pnpbad", S(k.cylinder(x, STRIP, 7.2, 12, 2 + f * 12, P, 28), "mid", "", { crease: "none" })));
        o.push(S(k.cylinder(x, STRIP, 9.4, 28, 2, P, 30), "lo"));
      }
      // the linear-range window: a frame over the two wells that qualify
      o.push(Ln(k.planOutline({ x: T0 - 14, y: STRIP - 16, w: 3 * PITCH + 28, d: 32, r: 2 }, 7.2, P), "mid", { free: false }));
      // the dose column: a log scale with the book's three methods marked
      o.push(column(P, DOSE[0], DOSE[1], s.dose, { h: 72, r: 7, liquid: "c-hot", board: true, marks: s.doseMarks }));
      o.push(pegs(P, -112, 58, 4, s.bars, { pitch: 18, hmax: 42, r: 4.2 }));
      return o.join("");
    },
    pins(s) {
      const px = mix(T0, T0 + 3 * PITCH, clamp(s.carriage, 0, 1));
      return pinsOf(P, [
        [[T0, TY, 26], -32, -24],
        [[px, TY + 34, mix(58, 34, clamp(s.dip, 0, 1))], 0, -40],
        [[T0 + 3 * PITCH, TY, 10], 34, -22],
        [[T0 + PITCH, STRIP, 28], -8, 40],
        [[DOSE[0], DOSE[1], 76], 34, -24],
      ]);
    },
  };
})();

export const FIGS = [fig1, fig2, fig3, fig4, fig5, fig6, fig7, fig8];
