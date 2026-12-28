// Figures 7 to 10. Same conventions as figs.mjs.
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as M from "./model.mjs";
export function build(kitFor, fit, W) {

/* 7. The sorting bench: a barrel, a gauge with two pockets, a lift and a surface rack ------- */
const F7 = (() => {
  const pl = { x: -132, y: -82, w: 264, d: 164, r: 7 }, H = 410;
  const P = fit(pl, [[-96, -52, 52], [96, -60, 70]], H, 58, 36), q = kitFor(P);
  const BAR = [-96, -46], bed = { x: -58, y: -34, w: 150, d: 30, r: 2.5 }, X = (i) => -48 + i * 13.4;
  const LIFT = [103, -19], SH = 44;
  const barrel = (() => {
    let o = q.cyl(BAR[0], BAR[1], 21, 0, 4, { tone: "lo" }, 44, 0.6);
    for (let i = 0; i < 4; i++) o += q.cyl(BAR[0], BAR[1], i === 1 || i === 2 ? 17 : 15, 4 + i * 11, 11, { tone: "mid" }, 40, 0.5) + q.L(k.sideArc(BAR[0], BAR[1], i === 1 || i === 2 ? 17 : 15, 9 + i * 11, P, 24), { tone: "faint" });
    o += q.L(k.ring(BAR[0], BAR[1], 9, 48, P, 28), { tone: "lo" }) + q.cyl(BAR[0], BAR[1], 13, 48, 3, { tone: "hi" }, 36, 0.6);
    o += q.front(BAR[0], BAR[1] + 22, 14, "26S", 6.4, "hi", "middle");
    return o;
  })();
  const chute = q.S(k.extrude([[-75, -40], [-75, -22], [-58, -22], [-58, -40]], 10, 3, P, { convex: true }), { tone: "mid" }) + q.box(-76, -41, 3, 20, 10, 6, { tone: "mid" }, 1, 0.4) + q.box(-76, -23, 20, 3, 10, 6, { tone: "mid" }, 1, 0.4);
  const deck = q.base(pl) + q.S(k.slabOf(bed, 0, 8, P, 4, 0.8), { tone: "mid" }) + q.L(k.planOutline(k.insetPlan(bed, 3), 8, P), { tone: "faint" }) + barrel + chute +
    q.box(-58, -40, 150, 5, 0, 13, { tone: "mid" }, 1, 0.5) + q.D([[-50, -37.5, 13], [84, -37.5, 13]], { size: 0.5 }) +
    // wall and surface shelf
    q.box(92, -58, 6, 118, 0, SH, { tone: "mid" }, 1.4, 0.6) + q.L([13, 28].map((z) => k.sideSeam({ x: 92, y: -58, w: 6, d: 118, r: 1.4 }, z, P, 2)).join(""), { tone: "faint" }) +
    q.box(76, -58, 46, 118, SH, 4, { tone: "mid" }, 2, 0.6) + q.L(k.planOutline({ x: 80, y: -54, w: 38, d: 110, r: 1.5 }, SH + 4, P), { tone: "faint" }) +
    q.D([[80, -54, SH + 4], [118, -54, SH + 4], [80, 52, SH + 4], [118, 52, SH + 4]], { size: 0.5 });
  const station = (i, on) => q.L(k.ring(X(i), -19, 5, 8, P, 18), { tone: on ? "mid" : "faint" });
  const pocket = (i, lit) => q.box(X(i) - 6.4, -26, 12.8, 14, 8, 7, { tone: "hi", lit }, 1.2, 0.5) + q.L(k.planOutline({ x: X(i) - 4, y: -24, w: 8, d: 10, r: 1 }, 15, P), { tone: lit ? "hi" : "faint" });
  const peg = (i, big, lit) => q.cyl(X(i), -19, big ? 4.4 : 2.4, 8, big ? 13 : 9, { tone: lit ? "hi" : "mid", lit, crease: "none" }, big ? 22 : 16) + (big ? q.L(k.ring(X(i), -19, 2.2, 21, P, 16), { tone: "lo" }) : "");
  const rackSlot = (j, full) => { const y = -48 + j * 8.6; return q.L(k.planOutline({ x: 84, y, w: 30, d: 5.4, r: 0.6 }, SH + 4, P, 2), { tone: "faint" }) + (full ? q.cyl(88, y + 2.7, 2.2, SH + 4, 7, { tone: "mid", crease: "none" }, 14) + q.box(84, y + 0.5, 30, 4.4, SH + 11, 3.4, { tone: "hi", lit: true }, 0.7, 0.35) + q.D([[110, y + 2.7, SH + 14.4]], { size: 0.5 }) : ""); };
  return {
    H, P, label: "A sorting bench. At the left a barrel, the proteasome, cuts a protein into short peptides and drops them down a chute onto a gauge. The gauge has a station for each residue, with two deep pockets under the anchor positions. A peptide whose anchor pegs drop into both pockets is carried up a lift through the wall and set in a rack on the surface shelf.",
    draw(s, a) {
      const r = M.epitopes(s), o = [deck], n = s.len;
      for (let i = 0; i < n; i++) o.push(station(i, true));
      o.push(pocket(1, true) + pocket(n - 1, true));
      const fit2 = a.fit, cur = a.peptide || "";
      let pegs = "";
      for (let i = 0; i < n; i++) { const anchor = i === 1 || i === n - 1; pegs += q.dz(anchor && fit2 > 0.5 ? -5 : 0, peg(i, anchor, anchor && fit2 > 0.5)); }
      o.push(pegs);
      if (cur) o.push(q.txt(X(0) - 3, 2, 8, cur.split("").join(" "), 5.6, "mid"));
      // lift
      o.push(q.box(LIFT[0] - 7, LIFT[1] - 9, 14, 18, 0, SH + 2, { tone: s.tap ? "hi" : "lo", lit: !!s.tap }, 1.4, 0.5) + q.L([12, 26, 40].map((z) => k.sideSeam({ x: LIFT[0] - 7, y: LIFT[1] - 9, w: 14, d: 18, r: 1.4 }, z, P, 2)).join(""), { tone: "faint" }) + (s.tap ? "" : q.box(LIFT[0] - 10, LIFT[1] - 12, 20, 24, 20, 5, { tone: "hi" }, 1.6, 0.6) + q.txt(LIFT[0], LIFT[1] + 1, 25, "TAP", 6, "hi", "middle")));
      for (let j = 0; j < 12; j++) o.push(rackSlot(j, j < Math.round(a.shown * 12)));
      o.push(q.front(96, 56, SH + 16, "surface", 6.4, "hi", "middle"));
      if (s.escape) o.push(q.box(80, 56, 36, 7, SH + 22, 4, { tone: "hi" }, 1.2, 0.5) + q.cyl(84, 59.5, 3, SH + 4, 18, { tone: "hi", crease: "none" }, 16) + q.cyl(112, 59.5, 3, SH + 4, 18, { tone: "hi", crease: "none" }, 16) + q.txt(96, 54, SH + 26, "US2", 5.4, "hi", "middle"));
      return o;
    },
  };
})();

/* 8. The display board: cards in slots, a hopper mouth, an IL-12 dial and three posts -------- */
const F8 = (() => {
  const pl = { x: -130, y: -78, w: 260, d: 156, r: 7 }, H = 400;
  const P = fit(pl, [[-100, -56, 92], [92, -34, 34], [92, 62, 10]], H, 56, 30), q = kitFor(P);
  const B = { x: -100, y: -56, w: 116, d: 6, r: 1.5 }, SX = (c) => -94 + c * 18.4, SZ = (r2) => 10 + r2 * 16;
  const board = q.box(B.x, B.y, B.w, B.d, 0, 82, { tone: "mid" }, 1.5, 0.6) + q.box(B.x - 4, B.y - 2, 6, 10, 0, 88, { tone: "mid" }, 1.4, 0.5) + q.box(B.x + B.w - 2, B.y - 2, 6, 10, 0, 88, { tone: "mid" }, 1.4, 0.5) +
    q.box(B.x - 4, B.y - 2, B.w + 10, 10, 88, 4, { tone: "mid" }, 1.4, 0.5) + q.D([[B.x - 1, B.y + 3, 92], [B.x + B.w + 1, B.y + 3, 92]], { size: 0.5 });
  const slots = (() => { let d = ""; for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 6; c++) { const x = SX(c), z = SZ(r2); d += k.pathOf([[x - 6, B.y, z], [x - 6, B.y, z + 11], [x + 6, B.y, z + 11], [x + 6, B.y, z], [x - 6, B.y, z]].map((q2) => k.iso(q2, P))); } return q.L(d, { tone: "faint" }); })();
  const card = (c, r2, out) => q.mv([0, -4.4 * out, 0], q.S(k.slabOf({ x: SX(c) - 5.4, y: B.y - 4.6, w: 10.8, d: 4.4, r: 0.6 }, SZ(r2) + 0.6, 9.8, P, 2, 0.4), { tone: "hi", lit: true, crease: "none" }));
  const JAW = [-42, 30];
  const jaw = (gap) => {
    const lip = (z, flip) => q.S(k.extrude([[JAW[0] - 30, JAW[1] - 16], [JAW[0] + 30, JAW[1] - 16], [JAW[0] + 22, JAW[1] + 16], [JAW[0] - 22, JAW[1] + 16]], z, 4, P, { convex: true, bevel: 0.5 }), { tone: flip ? "hi" : "mid", lit: flip });
    return q.box(JAW[0] - 34, JAW[1] - 20, 68, 42, 0, 5, { tone: "lo" }, 3, 0.6) + lip(5, false) + q.mv([0, 0, 9 + gap], lip(0, true)) +
      [-1, 1].map((sx) => q.cyl(JAW[0] + sx * 27, JAW[1] + 17, 2.4, 5, 9 + gap, { tone: "mid", crease: "none" }, 14)).join("") +
      q.front(JAW[0], JAW[1] + 24, -2, "uptake", 6.4, "hi", "middle");
  };
  const DIAL = [72, -34];
  const dialStill = q.cyl(DIAL[0], DIAL[1], 25, 0, 7, { tone: "mid" }, 56, 0.8) + q.L(k.knurl(DIAL[0], DIAL[1], 25, 0.8, 4, 72, P, 0.3), { tone: "lo" }) + q.L(k.sideArc(DIAL[0], DIAL[1], 25, 4, P, 36), { tone: "faint" }) +
    (() => { const t = k.radialTicks(DIAL[0], DIAL[1], 22, 20, 5, 7, [1.8, 3.4], P, -Math.PI * 0.75, Math.PI * 1.5); return q.L(k.ring(DIAL[0], DIAL[1], 22, 7, P, 56), { tone: "lo" }) + q.L(k.ring(DIAL[0], DIAL[1], 18.6, 7, P, 52), { tone: "faint" }) + q.L(t.minor, { tone: "lo" }) + q.L(t.major, { tone: "hi" }); })() + q.front(DIAL[0], DIAL[1] + 30, -2, "IL-12", 6.6, "hi", "middle");
  const post = (i, lit) => { const x = 36 + i * 30, y = 56; return q.box(x - 13, y - 7, 26, 15, 0, 5, { tone: "mid" }, 1.6, 0.5) + q.cyl(x, y, 6.4, 5, lit ? 15 : 7, { tone: lit ? "hi" : "mid", lit }, 26, 0.6) + q.D([[x - 9, y - 4, 5], [x + 9, y - 4, 5]], { size: 0.45 }) + q.front(x, y + 9, -1, ["TH1", "TH2", "off"][i], 6, lit ? "hi" : "mid", "middle"); };
  const still = q.base(pl) + board + slots + dialStill + q.box(16, 44, 100, 26, 0, 4, { tone: "lo" }, 3, 0.6);
  return {
    H, P, label: "A display board for a dendritic cell. Twenty-four slots hold cards, each a peptide shown in an MHC molecule; a card slides out when its peptide is recycled. A pair of jaws at the front is the cell's appetite for swallowing antigen: wide open when the cell is immature, shut when it has matured. A dial reads IL-12, and three posts stand for the three outcomes.",
    draw(s, a) {
      const d = M.dendritic(s), o = [still];
      let cards = ""; const n = Math.round(a.left * 24);
      for (let r2 = 3; r2 >= 0; r2--) for (let c = 0; c < 6; c++) { const i = r2 * 6 + c; if (i < n) cards += card(c, r2, 0); }
      o.push(cards, jaw(22 * a.eat));
      const g = -Math.PI * 0.75 + a.il12 * Math.PI * 1.5, dir = [Math.sin(g + Math.PI / 2) * -1, Math.cos(g + Math.PI / 2)];
      const tip = [DIAL[0] + Math.sin(g) * 19, DIAL[1] - Math.cos(g) * 19];
      o.push(`<g class="needle">${q.L(k.lineOnTop([DIAL[0] - (tip[0] - DIAL[0]) * 0.1, DIAL[1] - (tip[1] - DIAL[1]) * 0.1], tip, 7.2, P), { tone: "lit", free: "end" })}</g>` + q.cyl(DIAL[0], DIAL[1], 3.2, 7, 1.6, { tone: "hi" }, 18));
      o.push([0, 1, 2].map((i) => post(i, ["th1", "th2", "tolerance"][i] === d.fate)).join(""));
      return o;
    },
  };
})();

/* 9. The rolling track: a channel with hooks, a cell on it, and a hatch underneath ----------- */
const F9 = (() => {
  const pl = { x: -134, y: -76, w: 268, d: 152, r: 7 }, H = 380;
  const P = fit(pl, [[-110, -44, 48], [110, -44, 48]], H, 60, 30), q = kitFor(P);
  const floor = { x: -112, y: -34, w: 224, d: 56, r: 2 }, FZ = 16, HATCH = 70;
  const wall = (y, h2) => q.box(-112, y, 224, 5, FZ, h2, { tone: "mid" }, 1.2, 0.5) + q.D([[-100, y + 2.5, FZ + h2], [100, y + 2.5, FZ + h2]], { size: 0.5 });
  const hookAt = (x, y, on) => q.cyl(x, y, 1.5, FZ, 6, { tone: on ? "mid" : "faint", crease: "none" }, 10) + q.box(x - 0.9, y - 1.4, 4.2, 2.8, FZ + 6, 2.2, { tone: on ? "mid" : "faint", crease: "none" }, 0.7);
  const hooks = (on) => { const list = []; for (let x = -104; x < 108; x += 7.4) { if (x > HATCH - 17 && x < HATCH + 17) continue; for (const y of [-16, 14]) list.push([x, y]); }
    return list.sort((m2, n) => q.depth(m2[0], m2[1]) - q.depth(n[0], n[1])).map(([x, y]) => hookAt(x, y, on)).join(""); };
  const pads = (() => { let d = ""; for (let x = -100; x < 104; x += 14.8) { if (x > HATCH - 19 && x < HATCH + 19) continue; d += k.planOutline({ x: x - 4, y: -4, w: 8, d: 8, r: 0.8 }, FZ, P, 2); } return d; })();
  const WHEEL = [-116, 42];
  const still = q.base(pl) + q.S(k.slabOf(floor, 0, FZ, P, 3, 0.8), { tone: "mid", inner: q.L(k.sideSeam(floor, 6, P, 3), { tone: "faint" }) }) + wall(-40, 15) + wall(30, 9) +
    q.L(k.planOutline({ x: HATCH - 17, y: -17, w: 34, d: 34, r: 1.5 }, FZ, P), { tone: "lo" }) +
    q.cyl(WHEEL[0], WHEEL[1], 5, 0, 26, { tone: "mid" }, 20) + q.front(0, 48, -2, "vessel floor", 6.6, "hi", "middle");
  const cell = (x, lit, squash) => {
    const R = 19 + 4 * squash, h = 17 - 5 * squash;
    let feet = ""; for (let i = 0; i < 14; i++) { const g = (i / 14) * 2 * Math.PI, px = x + Math.cos(g) * (R - 2.5), py = -1 + Math.sin(g) * (R - 2.5); if (Math.abs(Math.sin(g)) > 0.25) feet += q.cyl(px, py, 1.1, FZ - 4, 7, { tone: "mid", crease: "none" }, 8); }
    return feet + q.cyl(x, -1, R, FZ + 1, h, { tone: "hi", lit }, 44, 1) + q.L(k.knurl(x, -1, R, FZ + 1, FZ + 1 + h, 46, P, 0.3), { tone: "lo" }) + q.L(k.ring(x, -1, 13, FZ + 1 + h, P, 32), { tone: "faint" });
  };
  const paddle = (turn) => { let o = ""; for (let i = 0; i < 6; i++) { const g = turn + (i / 6) * 2 * Math.PI; if (Math.cos(g) < 0) continue; o += q.S(k.extrude([[WHEEL[0], WHEEL[1] - 1.4], [WHEEL[0] + Math.cos(g) * 15, WHEEL[1] - 1.4 + Math.sin(g) * 15], [WHEEL[0] + Math.cos(g) * 15, WHEEL[1] + 1.4 + Math.sin(g) * 15], [WHEEL[0], WHEEL[1] + 1.4]], 20, 6, P, { convex: true }), { tone: "mid" }); } return o + q.cyl(WHEEL[0], WHEEL[1], 3.4, 20, 8, { tone: "hi" }, 18); };
  return {
    H, P, label: "A channel stands for a blood vessel. Its floor carries rows of hooks, the selectins, and flat pads, the adhesion molecules the integrins grip. A cell rides along the channel, slowing as its own hooks catch. When it stops over the hatch it squashes down and passes through the floor into the tissue below. A paddle wheel at the near end turns with the flow.",
    draw(s, a) {
      const r = M.rolling(s), o = [still];
      o.push(hooks(s.selectin > 0.05), q.L(pads, { tone: s.integrin > 0.05 ? "mid" : "faint" }));
      o.push(paddle(a.wheel));
      const x = r.stick ? HATCH : a.x;
      o.push(cell(x, r.stick, r.stick ? a.squash : 0));
      if (a.through > 0.02) o.push(q.cyl(HATCH, -1, 15, -5, 8, { tone: "hi", lit: true }, 40, 0.8) + q.L(k.ring(HATCH, -1, 9, 3, P, 26), { tone: "faint" }));
      let d = ""; for (let i = 0; i < 5; i++) { const x0 = -92 + i * 42, x1 = x0 + 14 * s.flow; d += k.lineOnTop([x0, -1], [x1, -1], FZ + 20, P) + k.onTop([[x1 - 4.5, -3.4], [x1, -1], [x1 - 4.5, 1.4]], FZ + 20, P, true); }
      o.push(q.L(d, { tone: "faint", free: "start" }));
      return o;
    },
  };
})();

/* 10. The risk beam: four counter stacks and a tilting beam on a log arc --------------------- */
const F10 = (() => {
  const pl = { x: -132, y: -80, w: 264, d: 160, r: 7 }, H = 400;
  const P = fit(pl, [[-100, -56, 96], [100, -56, 96]], H, 54, 32), q = kitFor(P);
  const COL = [[-92, 30, "with"], [-48, 30, "without"], [48, 30, "with"], [92, 30, "without"]];
  const PIV = [0, -34], ARC = 46;
  const stackOf = (x, y, n, lit) => { let o = q.cyl(x, y, 16, 0, 3, { tone: "lo" }, 36, 0.5) + q.cyl(x, y, 2.2, 3, 60, { tone: "mid", crease: "none" }, 14); for (let i = 0; i < n; i++) o += q.cyl(x, y, 13, 3 + i * 5.2, 4.4, { tone: lit ? "hi" : "mid", lit }, 34, 0.6); return o; };
  const base = q.base(pl) + q.box(-108, 18, 76, 26, 0, 4, { tone: "lo" }, 3, 0.6) + q.box(32, 18, 76, 26, 0, 4, { tone: "lo" }, 3, 0.6) +
    q.front(-70, 50, -3, "patients", 7, "hi", "middle") + q.front(70, 50, -3, "controls", 7, "hi", "middle") +
    q.cyl(PIV[0], PIV[1], 13, 0, 6, { tone: "mid" }, 36, 0.6) + q.S(k.extrude([[PIV[0] - 9, PIV[1] - 9], [PIV[0] + 9, PIV[1] - 9], [PIV[0] + 2, PIV[1] + 40], [PIV[0] - 2, PIV[1] + 40]], 6, 52, P, { convex: true, bevel: 0.6 }), { tone: "mid" }) +
    (() => { // arc scale
      let d = "", m = "", t = "";
      const arc = [];
      for (let i = 0; i <= 40; i++) { const u = i / 40, g = (-0.62 + 1.24 * u) * Math.PI / 2, x = PIV[0] + Math.sin(g) * ARC, z = 58 + Math.cos(g) * ARC - ARC + 30; const big = i % 10 === 0; arc.push([x, PIV[1] + 42, z]); d += k.rise([x, PIV[1] + 42], z, z + (big ? 6 : 3), P); }
      d += k.pathOf(arc.map((q2) => k.iso(q2, P)));
      [[0, "1"], [10, "3"], [20, "10"], [30, "30"], [40, "100"]].forEach(([i, w]) => { const u = i / 40, g = (-0.62 + 1.24 * u) * Math.PI / 2, x = PIV[0] + Math.sin(g) * ARC, z = 58 + Math.cos(g) * ARC - ARC + 30; t += q.front(x, PIV[1] + 42, z + 11, w, 6, "hi", "middle"); });
      return q.L(d, { tone: "lo", free: "end" }) + t;
    })();
  return {
    H, P, label: "A beam balance. Four stacks of counters stand on the bench: patients with and without the HLA antigen on the left, controls with and without it on the right. A beam over the pivot tilts with the cross ratio of the four stacks, and a pointer reads the relative risk on an arc marked 1, 3, 10, 30 and 100.",
    draw(s, a) {
      const r = M.risk(s), o = [base];
      const stacks = [[COL[0], Math.round(a.p * 10), true], [COL[1], Math.round((1 - a.p) * 10), false], [COL[2], Math.round(a.c * 10), true], [COL[3], Math.round((1 - a.c) * 10), false]];
      stacks.sort((m2, n) => q.depth(m2[0][0], m2[0][1]) - q.depth(n[0][0], n[0][1]));
      o.push(stacks.map(([c, n, lit]) => stackOf(c[0], c[1], n, lit)).join(""));
      const u = M.clamp(a.rr, 0, 1), g = (-0.62 + 1.24 * u) * Math.PI / 2;
      const bx = Math.sin(g), bz = Math.cos(g), L = 40;
      o.push(q.S(k.extrude([[PIV[0] - bx * L, PIV[1] + 42 - 2.4], [PIV[0] + bx * L, PIV[1] + 42 - 2.4], [PIV[0] + bx * L, PIV[1] + 42 + 2.4], [PIV[0] - bx * L, PIV[1] + 42 + 2.4]], 56 - bz * 2, 4, P, { convex: true, bevel: 0.5 }), { tone: "hi", lit: true }));
      const px = PIV[0] + bx * ARC, pz = 58 + bz * ARC - ARC + 30;
      o.push(`<g class="needle">${q.L(k.segment([PIV[0], PIV[1] + 42, 58], [px, PIV[1] + 42, pz], P), { tone: "lit", free: "end" })}</g>` + q.cyl(PIV[0], PIV[1] + 40, 3, 56, 4, { tone: "hi" }, 18));
      return o;
    },
  };
})();

return { f7: F7, f8: F8, f9: F9, f10: F10 };
}
