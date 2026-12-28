// Static art for the four benches. Moving parts are drawn by live.js into the data-p groups.
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as G from "./vendor/anatomy/lathe.mjs";
export const W = 640, H = 430;
const S = k.solidSvg, L = k.lineSvg, D = k.dotsSvg;
const slot = (id, body = "") => `<g data-p="${id}">${body}</g>`;
const cls = (c, body) => `<g class="${c}">${body}</g>`;

function kit(P) {
  const at = (p) => k.iso(p, P);
  const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  const screw = (pts, z, r = 1.7) => L(pts.map(([x, y]) => k.ring(x, y, r, z, P, 14)).join(""), { tone: "lo" }) + D(pts.map(([x, y]) => at([x, y, z])), { size: 0.55 });
  const cyl = (x, y, r, z, h, tone = "mid", n = 32, o = {}) => S(k.cylinder(x, y, r, z, h, P, n, o.bevel || 0), { tone, ...o });
  const box = (x, y, w, d, r, z, h, tone = "mid", b = 0.6, o = {}) => S(k.slabOf({ x, y, w, d, r }, z, h, P, 5, b), { tone, ...o });
  const bench = (PL) => {
    const o = [`<path class="iso-halo" d="${k.haloOf(PL, -17, 12, P)}"/>`];
    for (const [x, y] of byDepth(k.corners(PL, 20))) o.push(cyl(x, y, 7, -17, 1.6, "lo", 28), cyl(x, y, 5.4, -15.4, 3.4, "mid", 28));
    const seam = L(k.sideSeam(PL, -8.5, P, 8), { tone: "faint" });
    o.push(S(k.slabOf(PL, -12, 12, P, 8, 1.6), { tone: "mid", inner: seam }));
    o.push(L(k.planOutline(k.insetPlan(PL, 5), 0, P), { tone: "faint" }), screw(k.corners(PL, 11), 0, 2.2));
    // maker's plate, front left corner
    const lp = { x: PL.x + 22, y: PL.y + PL.d - 21, w: 34, d: 12, r: 1.5 };
    o.push(S(k.slabOf(lp, 0, 0.8, P, 4), { tone: "lo" }), L(k.planOutline(k.insetPlan(lp, 1.6), 0.8, P, 4), { tone: "faint" }));
    o.push(L([[8, 26, 3.8], [8, 21, 6], [8, 24, 8.2]].map(([a, b, y]) => k.lineOnTop([lp.x + a, lp.y + y], [lp.x + b, lp.y + y], 0.8, P)).join(""), { tone: "lo", free: true }));
    o.push(D([at([lp.x + 4, lp.y + 6, 0.8]), at([lp.x + 30, lp.y + 6, 0.8])], { size: 0.5 }));
    // ruler strip along the front edge
    const st = { x: PL.x + 66, y: PL.y + PL.d - 15, w: PL.w - 90, d: 7, r: 1 };
    o.push(S(k.slabOf(st, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
    const t = k.topTicks(st.x + 4, st.x + st.w - 4, 4, 5, st.y + 0.8, 0.6, [2, 3.8], P);
    o.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
    return o.join("");
  };
  const dial = (x, y, z, r, h = 9) => {
    const top = z + h, t = k.radialTicks(x, y, r - 3, 50, 5, top, [1.4, 3], P);
    return cyl(x, y, r, z, h, "hi", 64, { bevel: 0.8, crease: "lo" }) + L(k.knurl(x, y, r, top - 3.4, top, 84, P, 0.3), { tone: "lo" }) + L(k.sideArc(x, y, r, top - 3.4, P, 40), { tone: "faint" })
      + L(k.ring(x, y, r - 2.2, top, P, 64), { tone: "lo" }) + L(t.minor, { tone: "lo" }) + L(t.major, { tone: "mid" }) + L(k.ring(x, y, 1.6, top, P, 16), { tone: "mid" });
  };
  // glass: the back half goes under the filling, the front half over it
  const f = (Math.PI / 180) * P.azimuth;
  const glassBack = (x, y, r, z, h) => `<path class="gl" d="${k.cylinder(x, y, r, z, h, P, 56).fill}"/>` + L(k.ring(x, y, r, z, P, 56), { tone: "faint" }) + L(k.ring(x, y, r - 1.6, z + h, P, 56), { tone: "faint" });
  const glassFront = (x, y, r, z, h, n, every = 5) => {
    const p = (a, zz) => [x + r * Math.cos(a), y + r * Math.sin(a), zz];
    const arc = (a0, a1, zz) => k.pathOf(Array.from({ length: 9 }, (_, i) => at(p(a0 + ((a1 - a0) * i) / 8, zz))));
    const a = f + 0.75; let mi = "", ma = "";
    for (let i = 1; i < n; i++) { const zz = z + (h * i) / n; if (i % every) mi += arc(a, a - 0.28, zz); else ma += arc(a, a - 0.55, zz); }
    return L(k.segment(p(a, z), p(a, z + h), P), { tone: "faint" }) + L(mi, { tone: "lo" }) + L(ma, { tone: "mid" }) + L(k.cylinder(x, y, r, z, h, P, 56).outline, { tone: "mid" }) + L(k.ring(x, y, r, z + h, P, 56), { tone: "hi" })
      + `<path class="shine" d="${k.pathOf([p(f - 0.62, z + 5), p(f - 0.62, z + h - 5)].map(at))}"/>`;
  };
  const up = (x, y, z) => G.frameAlong([x, y, z], [0, 0, 1]);
  const ball = (r) => S(G.sphereOf([0, 0, 0], r, P, { steps: 32 }), {});
  return { P, at, byDepth, screw, cyl, box, bench, dial, glassBack, glassFront, up, ball };
}

function fig1() {
  const PL = { x: -168, y: -62, w: 336, d: 124, r: 9 };
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [-112, -10, 74], [2, -28, 142], [126, 0, 104]], W, H, { pad: 34, azimuth: 52, elevation: 32 });
  const b = kit(P), { cyl, box, screw } = b;
  const bx = -112, py = -12;
  // balance
  let bal = box(-154, -48, 84, 96, 6, 0, 4, "lo") + S(k.slabOf({ x: -150, y: -44, w: 76, d: 88, r: 6 }, 4, 20, P, 6, 1.2), { tone: "mid", inner: L(k.sideSeam({ x: -150, y: -44, w: 76, d: 88, r: 6 }, 9, P, 6), { tone: "faint" }) });
  bal += screw(k.corners({ x: -150, y: -44, w: 76, d: 88 }, 6), 24);
  bal += cyl(bx, py, 13, 24, 2, "mid") + cyl(bx, py, 8, 26, 3, "mid") + L(k.sideArc(bx, py, 8, 27.5, P, 16), { tone: "faint" });
  const pan = cyl(bx, py, 5, 24, 9, "mid", 24) + cyl(bx, py, 34, 32, 2.4, "hi", 72, { bevel: 0.6 }) + L(k.ring(bx, py, 30, 34.4, P, 64), { tone: "lo" }) + L(k.ring(bx, py, 26, 34.4, P, 64), { tone: "faint" });
  // one mushroom, built once and placed ten times
  const F = b.up(0, 0, 0);
  const stem = G.solidOf([[0, 3.6], [1, 3.4], [9, 2.7]], F, P), cap = G.solidOf([[7.4, 8.4], [8.4, 9.4, 1], [10.6, 9, 1], [13, 7, 1], [14.6, 4, 1], [15.3, 0.6, 1]], F, P);
  const mush = S(stem, { tone: "mid" }) + S(cap, { tone: "hi" }) + D(G.dotsOf(F, 12, 7.9, 9, P, { fade: [0.1, 0.5] }), { size: 0.45, tone: "lo" });
  const spots = [[0, 0], [21, 0], [-21, 0], [10.5, 18.2], [-10.5, -18.2], [-10.5, 18.2], [10.5, -18.2], [11, 6, 13], [-11, 5, 13], [0, -11, 13]];
  const order = spots.map((s, i) => ({ s, i })).sort((p, q) => (p.s[2] || 0) - (q.s[2] || 0) || k.depthOf([p.s[0], p.s[1], 0], P) - k.depthOf([q.s[0], q.s[1], 0], P));
  const defs = `<defs><g id="mush" class="mush">${mush}</g></defs>`;
  const pile = order.map(({ s, i }) => { const o0 = k.iso([0, 0, 0], P), o1 = k.iso([bx + s[0], py + s[1], 34.4 + (s[2] || 0)], P); return `<g data-m="${i}" transform="translate(${(o1[0] - o0[0]).toFixed(1)} ${(o1[1] - o0[1]).toFixed(1)})"><use href="#mush"/></g>`; }).join("");
  // drying rack: hot plate under two tubes
  const rack = (x, y, r, w) => box(x - w / 2, y - w / 2, w, w, 5, 0, 8, "mid", 0.8, { inner: L(k.sideSeam({ x: x - w / 2, y: y - w / 2, w, d: w, r: 5 }, 3, P, 5), { tone: "faint" }) }) + screw(k.corners({ x: x - w / 2, y: y - w / 2, w, d: w }, 4.5), 8, 1.3) + cyl(x, y, r + 4, 8, 2, "mid", 56) + L(k.knurl(x, y, r + 4, 8, 10, 48, P), { tone: "lo" });
  const water = [2, -28, 25], dry = [30, 28, 17], le = [112, 0, 19];
  const post = cyl(112, -36, 7, 0, 4) + cyl(112, -36, 3, 4, 104, "mid", 24, { crease: "none" }) + L([30, 84].map((z) => k.sideArc(112, -36, 3, z, P, 12)).join(""), { tone: "faint" }) + cyl(112, -36, 3.8, 108, 2.4)
    + box(105, -43, 14, 14, 3, 56, 10) + box(109.5, -30, 5, 12, 1, 59, 4);
  const clampRing = L(k.sideArc(112, 0, 20.4, 59, P, 40), { tone: "mid" }) + L(k.sideArc(112, 0, 20.4, 63, P, 40), { tone: "mid" });
  const body = defs + b.bench(PL) + bal + slot("needle0") + slot("pan", pan + pile)
    + b.dial(bx, 32, 24, 13, 5) + slot("needle")
    + rack(water[0], water[1], water[2], 62) + b.glassBack(...water, 10, 100) + slot("water") + b.glassFront(...water, 10, 100, 20)
    + rack(dry[0], dry[1], dry[2], 46) + b.glassBack(...dry, 10, 80) + slot("dry") + b.glassFront(...dry, 10, 80, 20)
    + post + rack(le[0], le[1], le[2], 50) + b.glassBack(...le, 10, 90) + slot("le") + b.glassFront(...le, 10, 90, 20) + clampRing;
  return { P, body, meta: { water, dry, le, dial: [bx, 32, 29, 13], pan: [bx, py] } };
}

function fig2() {
  const PL = { x: -165, y: -86, w: 330, d: 172, r: 9 };
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [0, -80, 24]], W, H, { pad: 30, azimuth: 55, elevation: 44 });
  const b = kit(P), { cyl, box, screw } = b;
  const gx = [-104, -56, -8, 40, 88];
  const tray = (x, y, w, d) => box(x, y, w, d, 5, 0, 3, "mid", 0.6) + L(k.planOutline({ x: x + 4, y: y + 4, w: w - 8, d: d - 8, r: 3 }, 3, P, 5), { tone: "lo" }) + screw(k.corners({ x, y, w, d }, 2.2), 3, 0.9);
  // the membrane: a wall of two leaflets, with a lipid head for every dot
  const wall = { x: -140, y: -11, w: 262, d: 22, r: 3 };
  const heads = []; for (let x = -136; x <= 118; x += 5) for (const y of [-7.4, 7.4]) if (gx.every((g) => Math.abs(x - g) > 17)) heads.push([x, y, 17]);
  const seam = L(k.sideSeam(wall, 9, P, 4) + k.sideSeam(wall, 14, P, 4), { tone: "faint" });
  const w = S(k.slabOf(wall, 0, 17, P, 4, 0.8), { tone: "mid", inner: seam }) + L(k.lineOnTop([-140, 0], [122, 0], 17, P), { tone: "faint" })
    + L(heads.map(([x, y, z]) => k.ring(x, y, 1.9, z, P, 14)).join(""), { tone: "lo" }) + D(heads.map(b.at), { size: 0.5 });
  const drum = (x) => cyl(x, 0, 16.5, 17, 1.4, "mid", 48) + L(k.ring(x, 0, 14.8, 18.4, P, 40), { tone: "faint" }) + cyl(x, 0, 13, 18.4, 5, "hi", 48, { bevel: 0.6 }) + L(k.knurl(x, 0, 13, 18.4, 23.4, 40, P), { tone: "lo" });
  const mouth = (x, side) => box(x - 8, side > 0 ? 11 : -21, 16, 10, 1.5, 3, 2.2, "mid", 0.4);
  const bar = (x) => box(x - 19, -4, 38, 8, 2, 23.4, 4, "hi", 0.6) + screw([[x - 14, 0], [x + 14, 0]], 27.4, 1.4) ;
  const spots = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) spots.push([-124 + c * 20.6 + ((r * 7 + c * 5) % 9) - 4, -66 + r * 11.4 + ((c * 3 + r) % 5) - 2]);
  const rank = spots.map((_, i) => i).sort((p, q) => ((p * 29) % 48) - ((q * 29) % 48));
  const pool = spots.map((s, i) => ({ s, i })).sort((p, q) => k.depthOf([...p.s, 0], P) - k.depthOf([...q.s, 0], P));
  const o = k.iso([0, 0, 0], P), ballAt = ([x, y], z) => { const e = k.iso([x, y, z], P); return `translate(${(e[0] - o[0]).toFixed(1)} ${(e[1] - o[1]).toFixed(1)})`; };
  const ball = `<use href="#mol"/>`, defs = `<defs>${cls("le", b.ball(4.2)).replace("<g ", '<g id="mol" ')}</defs>`;
  const trough = box(-140, 46, 232, 14, 3, 3, 1.6, "mid", 0.3) + `<path class="slot" d="${k.planOutline({ x: -136, y: 50, w: 224, d: 6, r: 3 }, 4.6, P, 6)}"/>`;
  const body = defs + b.bench(PL) + tray(-140, -78, 262, 58) + pool.map(({ s, i }) => `<g data-b="${rank.indexOf(i)}" transform="${ballAt(s, 7.2)}">${ball}</g>`).join("")
    + gx.map((x) => mouth(x, -1)).join("") + slot("before") + w + tray(-140, 11, 262, 50) + trough + gx.map((x) => mouth(x, 1)).join("") + slot("after")
    + gx.map((x, i) => drum(x) + slot("rotor" + i) + `<g data-bar="${i}">${bar(x)}</g>`).join("")
    + k.wireSvg(b.at([-176, -20, 24]), b.at([-117, 0, 21]), { tone: "hi", ends: "to" })
    + cyl(142, 34, 9, 0, 6) + cyl(142, 34, 5, 6, 12, "mid", 24) + b.dial(142, 34, 18, 19, 8) + slot("needle");
  return { P, body, meta: { gx, dial: [142, 34, 26, 19], ball } };
}

function fig3() {
  const PL = { x: -132, y: -66, w: 264, d: 132, r: 9 };
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [0, 0, 196], [-60, -40, 196]], W, H, { pad: 20, azimuth: 48, elevation: 26 });
  const b = kit(P), { cyl, box, screw } = b;
  const tx = 0, ty = 0, tr = 36, tz = 52, th = 94;
  const legs = b.byDepth([[-30, -26], [30, -26], [-30, 26], [30, 26]]);
  const leg = ([x, y]) => cyl(x, y, 5.5, 0, 2.4, "mid", 24) + cyl(x, y, 2.8, 2.4, 41.6, "mid", 20, { crease: "none" }) + L(k.sideArc(x, y, 2.8, 14, P, 10), { tone: "faint" });
  const cup = [0, 0, 19];
  const deck = box(-42, -38, 84, 76, 8, 44, 5, "mid", 0.8) + screw(k.corners({ x: -42, y: -38, w: 84, d: 76 }, 6), 49, 1.6) + cyl(tx, ty, tr + 3.5, 49, 3, "mid", 72) + L(k.knurl(tx, ty, tr + 3.5, 49, 52, 72, P), { tone: "lo" });
  const spout = cyl(0, 0, 6, 38, 6, "mid", 24) + cyl(0, 0, 3.4, 33, 5, "mid", 20);
  const pz = 190, px = -62, pyy = -44;
  const mast = cyl(px, pyy, 9, 0, 5) + cyl(px, pyy, 4, 5, pz - 5, "mid", 28, { crease: "none" }) + L([40, 80, 120, 160].map((z) => k.sideArc(px, pyy, 4, z, P, 14)).join(""), { tone: "faint" }) + cyl(px, pyy, 5, pz, 3);
  const F = b.up(0, 0, 168);
  const hop = S(G.solidOf([[-9, 2.6], [-3, 2.6], [9, 15], [20, 15]], F, P), { tone: "hi" }) + L(k.sideArc(0, 0, 15, 184, P, 24), { tone: "faint" }) + `<path class="slot" d="${k.ring(0, 0, 12.4, 188, P, 40)}"/>` + slot("feed");
  const arm = box(px - 7, pyy - 7, 14, 14, 3, 172, 10) + S(k.extrude([[px + 4, pyy + 1], [px + 7, pyy - 3], [-8, -13], [-13, -7]], 174, 5, P), { tone: "mid" });
  const lid = L(k.ring(0, 0, tr - 6, tz + th, P, 56), { tone: "faint" });
  const day = b.dial(98, 14, 14, 24, 9), dayBase = cyl(98, 14, 12, 0, 4) + cyl(98, 14, 7, 4, 10, "mid", 28);
  const body = b.bench(PL) + mast + legs.slice(0, 2).map(leg).join("") + cyl(0, 0, 24, 0, 2, "mid", 48) + b.glassBack(...cup, 2, 20) + slot("cup") + slot("dripout") + b.glassFront(...cup, 2, 20, 5)
    + spout + legs.slice(2).map(leg).join("") + deck + b.glassBack(tx, ty, tr, tz, th) + slot("tank") + slot("dripin") + b.glassFront(tx, ty, tr, tz, th, 20) + lid + slot("mark") + arm + hop
    + dayBase + day + slot("needle");
  return { P, body, meta: { tank: [tx, ty, tr, tz, th], cup, dial: [98, 14, 23, 24], ball: cls("le", b.ball(2.5)) } };
}

export const zOf = (E) => 24 + (0.24 - E) * 210;
function fig4() {
  const PL = { x: -140, y: -62, w: 280, d: 124, r: 9 };
  const P = k.fitProjection([...k.boxCorners(PL, -17, 0), [-86, -34, 166], [86, -34, 166]], W, H, { pad: 58, azimuth: 84, elevation: 27 });
  const b = kit(P), { cyl, box, screw } = b;
  const post = (x) => {
    let o = box(x - 13, -47, 26, 26, 4, 0, 5) + screw(k.corners({ x: x - 13, y: -47, w: 26, d: 26 }, 4), 5, 1.4) + box(x - 8, -39, 16, 7, 1, 5, 158, "mid", 0.4);
    let mi = "", ma = "";                                   // one tick per 0.02 V, long ones each 0.1 V
    for (let i = -11; i <= 18; i++) { const z = zOf(-0.02 * i); if (z < 8 || z > 160) continue; const s = k.segment([x - 8, -32, z], [x - 8 + (i % 5 ? 3 : 7), -32, z], P); if (i % 5) mi += s; else ma += s; }
    return o + L(mi, { tone: "lo" }) + L(ma, { tone: "mid" }) + cyl(x, -35.5, 6, 163, 3) + L(k.knurl(x, -35.5, 6, 163, 166, 28, P), { tone: "lo" });
  };
  // shelves are built with their floor at z = 0 and lifted by the page
  const tray = (x) => box(x - 12, -43, 24, 14, 3, -8, 14) + screw([[x - 8, -36], [x + 8, -36]], 6, 1.2) + box(x - 5, -30, 10, 16, 1, -7, 4)
    + box(x - 30, -20, 60, 46, 5, -3, 3, "hi", 0.6) + L(k.planOutline({ x: x - 26, y: -16, w: 52, d: 38, r: 3 }, 0, P, 5), { tone: "lo" }) + screw(k.corners({ x: x - 30, y: -20, w: 60, d: 46 }, 3), 0, 0.9)
    + cyl(x + 24, 29, 2.8, -4, 5, "mid", 18) + L(k.knurl(x + 24, 29, 2.8, -4, 1, 14, P), { tone: "lo" });
  const cup = (x, y, r) => cyl(x, y, r + 2, 0, 1.4, "mid", 28);
  const o = k.iso([0, 0, 0], P), put = (g, x, y, z) => { const e = k.iso([x, y, z], P); return `<g transform="translate(${(e[0] - o[0]).toFixed(1)} ${(e[1] - o[1]).toFixed(1)})">${g}</g>`; };
  const big = b.ball(8), S1 = (x, c) => cup(x - 9, -7, 6) + cup(x + 9, -7, 6) + put(cls(c, big), x - 9, -7, 9) + S(G.disc(-3, 3, 1.6, G.frameAlong([x, -7, 9], [1, 0, 0]), P), { tone: "mid" }) + put(cls(c, big), x + 9, -7, 9);
  const body = b.bench(PL) + post(-82) + slot("left", tray(-82) + S1(-82, "gs")) + slot("plank") + slot("roll") + post(82) + slot("right", tray(82) + S1(82, "le"))
    + cyl(0, 34, 11, 0, 3) + b.dial(0, 34, 3, 19, 8) + slot("needle");
  return { P, body, meta: { dial: [0, 34, 11, 19], ball: cls("el", b.ball(3.4)) } };
}
export const FIGS = [fig1(), fig2(), fig3(), fig4()];
