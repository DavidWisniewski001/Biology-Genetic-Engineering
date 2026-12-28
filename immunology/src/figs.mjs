// Isometric figures. Each returns an array of layer strings; the page only rewrites the layers that changed.
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as M from "./model.mjs";

const W = 600;
const kitFor = (P) => {
  const S = (p, o) => k.solidSvg(p, o), L = (d, o) => k.lineSvg(d, o), at = (q) => k.iso(q, P);
  const D = (pts, o) => k.dotsSvg(pts.map(at), o);
  const box = (x, y, w, d, z, h, o = {}, r = 1, b = 0) => S(k.slabOf({ x, y, w, d, r }, z, h, P, r > 2 ? 5 : 3, b), o);
  const cyl = (x, y, r, z, h, o = {}, st = 28, b = 0) => S(k.cylinder(x, y, r, z, h, P, st, b), o);
  const txt = (x, y, z, t, size = 6, tone = "mid", anchor) => k.faceTextSvg(k.topMatrix([x, y], z, P, "x"), t, { size, tone, anchor });
  const front = (x, y, z, t, size = 6, tone = "mid", anchor) => k.faceTextSvg(k.sideMatrix([x, y], z, P, "left"), t, { size, tone, anchor });
  const dz = (z, html, attr = "") => `<g transform="${k.translateAlong(P, [0, 0, z])}" ${attr}>${html}</g>`;
  const mv = (v, html) => `<g transform="${k.translateAlong(P, v)}">${html}</g>`;
  const depth = (x, y, z = 0) => k.depthOf([x, y, z], P);
  const screw = (x, y, z, r = 2) => L(k.ring(x, y, r, z, P, 16), { tone: "lo" }) + D([[x, y, z]], { size: 0.5 });
  const base = (pl, H = 10) => {
    const o = [`<path class="iso-halo" d="${k.haloOf(pl, -H - 5, H, P)}"/>`];
    for (const [x, y] of k.corners(pl, 20).sort((a, b) => depth(...a) - depth(...b))) o.push(cyl(x, y, 7, -H - 5, 1.6, { tone: "lo" }), cyl(x, y, 5.4, -H - 3.4, 3.4, { tone: "mid" }));
    o.push(S(k.slabOf(pl, -H, H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(pl, -H + 3, P, 8), { tone: "faint" }) }));
    o.push(L(k.planOutline(k.insetPlan(pl, 4), 0, P), { tone: "lo" }));
    for (const [x, y] of k.corners(pl, 9)) o.push(screw(x, y, 0));
    return o.join("");
  };
  const knob = (x, y, z, r, h, o = {}) => cyl(x, y, r, z, h, o, 30, 0.6) + L(k.knurl(x, y, r, z + 0.6, z + h - 0.8, 34, P), { tone: "lo" }) + L(k.ring(x, y, r - 1.8, z + h, P, 24), { tone: "faint" });
  const plug = (x, y, z, r, h, lit) => cyl(x, y, r, z, h, { tone: lit ? "hi" : "mid", lit }, 26, 0.6) + L(k.ring(x, y, r * 0.55, z + h, P, 20), { tone: "faint" });
  return { S, L, at, D, box, cyl, txt, front, dz, mv, depth, screw, base, knob, plug, P };
};
const fit = (pl, top, height, az, el = 33, pad = 14) => k.fitProjection([...k.boxCorners(pl, -15, 0), ...top], W, height, { pad, azimuth: az, elevation: el });

/* 1. The type case: one key per gene segment ------------------------------------------------ */
const F1 = (() => {
  const pl = { x: -130, y: -80, w: 260, d: 160, r: 7 }, H = 400;
  const P = fit(pl, [[-118, -66, 30]], H, 62, 38), q = kitFor(P), pitch = 4.6;
  const racks = [
    { id: "V", x: -96, y: -66, n: 50, h: 15 }, { id: "D", x: -96, y: -37, n: 30, h: 12 }, { id: "J", x: 68, y: -37, n: 6, h: 12 },
    { id: "Vk", x: -96, y: -8, n: 40, h: 15 }, { id: "Jk", x: 104 - 5 * 4.6 + 8, y: -8, n: 5, h: 12 },
  ];
  const rail = (r) => {
    const w = r.n * pitch + 3, o = [];
    o.push(q.box(r.x - 24, r.y - 1, 21, 16, 0, 5, { tone: "mid" }, 1.4, 0.5), q.txt(r.x - 21.5, r.y + 9.6, 5, { Vk: "Vκ", Jk: "Jκ" }[r.id] || r.id, 8.5, "hi"));
    o.push(q.box(r.x - 2, r.y - 1, w, 16, 0, 3, { tone: "lo" }, 1.2, 0.4));
    let d = ""; for (let i = 0; i < r.n; i++) d += k.planOutline({ x: r.x + i * pitch, y: r.y + 1, w: 2.6, d: 12, r: 0.5 }, 3, P, 2);
    o.push(q.L(d, { tone: "faint" }));
    o.push(q.box(r.x + w - 2, r.y - 1, 3.4, 16, 0, 7, { tone: "mid" }, 1, 0.4));
    return o.join("");
  };
  const key = (r, i, up) => q.box(r.x + i * pitch, r.y + 1, 2.6, 12, 3 + up, r.h, { tone: up ? "hi" : "mid", lit: up > 0, crease: "none" }, 0.5) ;
  const still = [q.base(pl), ...racks.map(rail)];
  // composing sticks
  const stick = (x, w, name) => q.box(x, 30, w, 24, 0, 3, { tone: "mid" }, 2, 0.6) + q.box(x, 30, w, 3, 3, 9, { tone: "mid" }, 1, 0.4) + q.box(x, 33, 3, 21, 3, 9, { tone: "mid" }, 1, 0.4) + q.screw(x + w - 4, 50, 3, 1.6) + q.front(x + 5, 54, -8, name, 6.5, "mid");
  const label = { x: 80, y: 61, w: 40, d: 9, r: 1.2 };
  const sticks = q.L(k.planOutline({ x: -118, y: 26, w: 236, d: 32, r: 3 }, 0, P), { tone: "faint" }) + stick(-112, 122, "heavy chain") + stick(24, 88, "light chain") +
    q.S(k.slabOf(label, 0, 0.8, P, 3), { tone: "mid", crease: "none" }) + q.D([[82.5, 65.5, 0.8], [117.5, 65.5, 0.8]], { size: 0.4 }) + q.L([0, 1, 2].map((i) => k.lineOnTop([86, 63.2 + i * 2.3], [i === 1 ? 108 : 113, 63.2 + i * 2.3], 0.8, P)).join(""), { tone: "lo", free: true });
  const block = (x, w, t, lift) => q.dz(lift, q.box(x, 34, w, 17, 3, 8, { tone: "hi", lit: true }, 1.2, 0.6) + q.txt(x + w / 2, 45.6, 11, t, 8, "hi", "middle"));
  return {
    H, P, label: "A typesetter's case holds five racks of upright keys, one key for every gene segment: V, D and J for the heavy chain, V kappa and J kappa for the light chain. One key in each rack is raised. In front, two composing sticks hold the picked segments as the heavy chain and the light chain.",
    draw(s, a) {
      const pick = a.pick, up = 9 * a.up, out = [still.join("")];
      for (const r of racks) { let h = ""; const n = s[r.id], c = Math.min(n - 1, Math.floor(pick[r.id] * n)); for (let i = 0; i < n; i++) h += key(r, i, i === c ? Math.max(up, 0.01) : 0); out.push(h); }
      const g = (id) => Math.min(s[id] - 1, Math.floor(pick[id] * s[id])) + 1, l = 14 * (1 - a.up);
      out.push(sticks, block(-107, 42, "V" + g("V"), l) + block(-63, 34, "D" + g("D"), l) + block(-27, 32, "J" + g("J"), l) + block(29, 42, "V" + g("Vk"), l) + block(73, 34, "J" + g("Jk"), l));
      return out;
    },
  };
})();

/* 2. The selection gauge: 100 pins on a bond-strength rule --------------------------------- */
const F2 = (() => {
  const pl = { x: -132, y: -72, w: 264, d: 144, r: 7 }, H = 380;
  const P = fit(pl, [[-110, -60, 14]], H, 62, 40), q = kitFor(P);
  const X = (v) => -110 + v * 22, cx = (b) => X((b + 0.5) / 2), cy = (r) => 24 - r * 9.4;
  const bed = { x: -116, y: -66, w: 232, d: 97, r: 3 };
  const still = q.base(pl) + q.S(k.slabOf(bed, 0, 3, P, 4, 0.8), { tone: "mid" }) +
    (() => { let d = ""; M.CELLS.forEach((c) => (d += k.ring(cx(c.bin), cy(c.row), 4.3, 3, P, 18))); return q.L(d, { tone: "faint" }); })() +
    q.box(-118, 36, 236, 5, 0, 5, { tone: "mid" }, 1, 0.4) +
    (() => {
      const st = { x: -116, y: 50, w: 232, d: 14, r: 1 }; const t = k.topTicks(X(0), X(10), 2.2, 10, 50.8, 0.8, [2.4, 5], P);
      let h = q.S(k.slabOf(st, 0, 0.8, P, 3), { tone: "mid", crease: "none" }) + q.L(t.minor, { tone: "lo" }) + q.L(t.major, { tone: "hi" });
      for (let v = 0; v <= 10; v += 2) h += q.txt(X(v), 62.4, 0.8, String(v), 6, "hi", "middle"); return h;
    })();
  const pin = (c, f, up) => {
    const h = 0.8 + 10 * up, live = f === "alive" || f === "escaped";
    let o = q.cyl(cx(c.bin), cy(c.row), 3.7, 3, h, { tone: live ? "hi" : "lo", lit: live, crease: up > 0.4 ? "lo" : "faint" }, 18);
    if (c.self) o += `<g class="self">${q.L(k.ring(cx(c.bin), cy(c.row), 1.7, 3 + h, P, 14), { tone: "blue" })}</g>`;
    return o;
  };
  const blade = (x) => q.box(x - 0.8, -64, 1.6, 101, 3, 5, { tone: "hi" }, 0.4) ;
  const gate = (x, t) => q.box(x - 7, 34, 14, 10, 5, 5, { tone: "hi" }, 1.4, 0.5) + q.knob(x, 39, 10, 4, 6, { tone: "hi" }) + q.L(k.lineOnTop([x, 44], [x, 44.001], 10, P), { tone: "faint", free: true }) + q.box(x - 1, 43.8, 2, 7.6, 1.2, 1.2, { tone: "hi", lit: true, crease: "none" }, 0.4);
  return {
    H, P, label: "One hundred pins stand on a bed above a rule marked 0 to 10 for bond strength. Two sliding gates mark the weakest and strongest bond allowed. Pins outside the gates have dropped flush with the bed, and so have most pins with a blue ring, which marks cells that recognise the body's own antigens. The pins still standing are the cells that leave the thymus.",
    draw(s, a) {
      const cols = [], fate = M.selection(s).fate;
      for (let b = 0; b < 20; b++) { let h = ""; M.CELLS.map((c, i) => [c, i]).filter(([c]) => c.bin === b).reverse().forEach(([c, i]) => (h += pin(c, fate[i], a.up[i]))); cols.push([X((b + 0.5) / 2), h]); }
      cols.push([X(a.lo) - 0.01, blade(X(a.lo))], [X(a.hi) + 0.01, blade(X(a.hi))]);
      cols.sort((m, n) => m[0] - n[0]);
      return [still, ...cols.map((c) => c[1]), gate(X(a.lo)) + (a.hi - a.lo < 0.02 ? "" : gate(X(a.hi)))];
    },
  };
})();

/* 3. The two-key start: a turntable, two plungers, a brake and a clock ----------------------- */
const F3 = (() => {
  const pl = { x: -130, y: -74, w: 260, d: 148, r: 7 }, H = 390;
  const P = fit(pl, [[-88, -40, 40]], H, 58, 35), q = kitFor(P), T = [-4, -16], R = 40;
  const station = (x, y, t) => q.box(x - 17, y - 15, 34, 30, 0, 9, { tone: "mid" }, 2.4, 0.8) + q.L(k.planOutline({ x: x - 14.5, y: y - 12.5, w: 29, d: 25, r: 1.6 }, 9, P), { tone: "faint" }) + q.cyl(x, y - 1, 9.4, 9, 2.4, { tone: "mid" }) + q.front(x, y + 15, 2.4, t, 6.6, "hi", "middle") + q.D([[x - 12, y - 10, 9], [x + 12, y - 10, 9], [x - 12, y + 10, 9], [x + 12, y + 10, 9]], { size: 0.45 });
  const plunger = (x, y, down, lit) => q.dz(-7 * down, q.cyl(x, y - 1, 3.4, 15, 10, { tone: "hi", crease: "none" }, 18) + q.cyl(x, y - 1, 7.6, 25, 5, { tone: "hi", lit }, 30, 0.8) + q.L(k.ring(x, y - 1, 5, 30, P, 24), { tone: "lo" }));
  const st1 = [-102, -44], st2 = [-102, 2], clock = [92, 38];
  const still = q.base(pl) + q.L(k.ring(T[0], T[1], R + 6, 0, P, 72), { tone: "faint" }) + q.cyl(T[0], T[1], 20, 0, 5, { tone: "mid" }, 48) + station(...st1, "MHC") + station(...st2, "B7") +
    q.L(k.planOutline({ x: -118, y: 34, w: 72, d: 30, r: 2 }, 0, P), { tone: "faint" }) + q.S(k.slabOf({ x: -114, y: 38, w: 64, d: 22, r: 1.4 }, 0, 1, P, 3, 0.3), { tone: "mid", crease: "none" }) + q.D([[-111, 49, 1], [-53, 49, 1]], { size: 0.45 }) + q.txt(-82, 47, 1, "T CELL", 6.4, "hi", "middle") + q.txt(-82, 56, 1, "2 signals", 5.4, "mid", "middle");
  const link = (y, on) => q.box(-85, y - 3, 62, 6, 0, 2.4, { tone: on ? "hi" : "mid", lit: on }, 1, 0.4) + q.box(-60, y - 5, 5, 10, 0, 4, { tone: "mid" }, 1, 0.4) + q.D([[-57.5, y - 3, 4], [-57.5, y + 3, 4]], { size: 0.45 });
  const clockStill = q.cyl(clock[0], clock[1], 27, 0, 8, { tone: "mid" }, 60, 0.8) + q.L(k.knurl(clock[0], clock[1], 27, 1, 4.4, 80, P, 0.3), { tone: "lo" }) + q.L(k.sideArc(clock[0], clock[1], 27, 4.4, P, 40), { tone: "faint" }) + q.L(k.ring(clock[0], clock[1], 24.6, 8, P, 60), { tone: "lo" }) +
    (() => { const t = k.radialTicks(clock[0], clock[1], 24, 24, 8, 8, [1.8, 3.2], P); let h = q.L(t.minor, { tone: "lo" }) + q.L(t.major, { tone: "hi" }); [["0", 0], ["24", 1], ["48", 2]].forEach(([w, i]) => { const g = (i / 3) * 2 * Math.PI; h += q.txt(clock[0] + Math.sin(g) * 14.5, clock[1] - Math.cos(g) * 14.5 + 2, 8, w, 6, "hi", "middle"); }); return h; })();
  const rails = [-26, -8].map((y) => q.box(50, y - 2, 62, 4, 0, 4, { tone: "mid" }, 1, 0.4)).join("") + q.box(112, -31, 5, 32, 0, 24, { tone: "mid" }, 1.4, 0.5) + q.D([[114.5, -28, 24], [114.5, -2, 24]], { size: 0.5 });
  const latchBase = q.box(-26, 42, 30, 14, 0, 4, { tone: "mid" }, 2, 0.6) + q.screw(-22, 49, 4, 1.6) + q.screw(0, 49, 4, 1.6);
  return {
    H, P, label: "A turntable stands for a dividing T cell. Two plungers at the left, marked MHC and B7, must both be down for it to turn. A brake shoe marked CTLA-4 rides on rails at the right and closes on the rim as the clock passes 24 to 48 hours. A locking pin at the front slides into the rim when only the first plunger is down.",
    draw(s, a) {
      const on = !!(s.s1 && s.s2), o = [still, link(-34, !!s.s1) + link(0, !!s.s2)];
      o.push(plunger(...st1, a.s1, !!s.s1));
      o.push(plunger(...st2, a.s2, !!s.s2));
      let d = "", dm = ""; const n = 36;
      for (let i = 0; i < n; i++) { const g = a.turn + (i / n) * 2 * Math.PI, c = Math.cos(g), z = Math.sin(g), r0 = i % 6 ? R - 5 : 9; (i % 6 ? (d += k.lineOnTop([T[0] + c * r0, T[1] + z * r0], [T[0] + c * (R - 2.4), T[1] + z * (R - 2.4)], 17, P)) : (dm += k.lineOnTop([T[0] + c * r0, T[1] + z * r0], [T[0] + c * (R - 2.4), T[1] + z * (R - 2.4)], 17, P))); }
      let rim = ""; for (let i = 0; i < 36; i++) { const g = a.turn + (i / 36) * 2 * Math.PI, x = T[0] + Math.cos(g) * R, y = T[1] + Math.sin(g) * R; if (Math.cos(g) * k.towardViewer(P)[0] + Math.sin(g) * k.towardViewer(P)[1] > 0.06) rim += k.rise([x, y], 5, 17, P); }
      o.push(q.S(k.cylinder(T[0], T[1], R, 5, 12, P, 80, 1), { tone: "hi", lit: on, inner: q.L(rim, { tone: "lo" }) }) + q.L(d, { tone: "lo", free: true }) + q.L(dm, { tone: "mid" }) + q.L(k.ring(T[0], T[1], R - 2.4, 17, P, 72), { tone: "lo" }) + q.cyl(T[0], T[1], 9, 17, 4, { tone: "hi" }, 32, 0.6) + q.L(k.ring(T[0], T[1], 3, 21, P, 18), { tone: "lo" }));
      // brake
      const gap = 14 * (1 - a.ctla), stop = s.block ? Math.max(gap, 5) : gap, bx = T[0] + R + 0.4 + stop;
      let sp = "", y0 = -17, z0 = 11, x0 = bx + 24, x1 = 112; const c = k.coil(x0, x1, [y0, z0], 5, 6, "x", P);
      o.push(rails + (s.block ? q.box(T[0] + R + 0.4, -29, 4.6, 24, 4, 14, { tone: "hi", lit: true }, 0.6, 0.4) : "") + q.L(c.back, { tone: "lo", free: true }) + q.box(bx + 18, y0 - 1.6, 112 - bx - 18, 3.2, z0 - 1.6, 3.2, { tone: "mid", crease: "none" }, 1) + q.L(c.front, { tone: "mid", free: true }) +
        q.box(bx, -31, 5, 28, 4, 14, { tone: "hi" }, 1, 0.5) + q.box(bx + 5, -31, 19, 28, 4, 11, { tone: "mid" }, 1.6, 0.6) + q.txt(bx + 6.4, -15, 15, "CTLA-4", 5, "hi"));
      // latch
      const slide = -9 * a.pin;
      o.push(latchBase + q.mv([0, slide, 0], q.box(-14, 34, 6, 20, 5, 6, { tone: "hi", lit: s.s1 && !s.s2 }, 1, 0.4) + q.knob(-11, 50, 11, 3.6, 5, { tone: "hi" })));
      const g = (a.h / 72) * 2 * Math.PI, dir = [Math.sin(g), -Math.cos(g)];
      o.push(clockStill + `<g class="needle">${q.L(k.lineOnTop([clock[0] - dir[0] * 6, clock[1] - dir[1] * 6], [clock[0] + dir[0] * 21, clock[1] + dir[1] * 21], 8.2, P), { tone: "lit", free: true })}</g>` + q.cyl(clock[0], clock[1], 2.4, 8, 1.6, { tone: "hi" }, 18));
      return o;
    },
  };
})();

/* 4. The affinity bench: forty posts, a decade rule and a stack of doublings ------------------ */
const F4 = (() => {
  const pl = { x: -130, y: -74, w: 260, d: 148, r: 7 }, H = 390;
  const P = fit(pl, [[-96, -56, 30], [100, -40, 48]], H, 58, 37), q = kitFor(P);
  const bed = { x: -114, y: -60, w: 146, d: 78, r: 3 }, pos = [];
  for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) pos.push([-101 + x * 17.2, -49 + y * 14, (x * 5 + y * 3 + ((x * y) % 7) * 11) % 40]);
  const rank = pos.map((p, i) => [p[2] + i / 100, i]).sort((a, b) => a[0] - b[0]).map((p) => p[1]), order = []; rank.forEach((i, r) => (order[i] = r));
  const D0 = [90, -30], X = (n) => -104 + n * 40;
  const rule = { x: -116, y: 44, w: 184, d: 17, r: 1 };
  const still = q.base(pl) + q.S(k.slabOf(bed, 0, 5, P, 4, 0.8), { tone: "mid" }) + q.L(k.planOutline(k.insetPlan(bed, 3), 5, P), { tone: "faint" }) + pos.map(([x, y]) => q.L(k.ring(x, y, 4.6, 5, P, 18), { tone: "faint" })).join("") +
    q.cyl(D0[0], D0[1], 26, 0, 4, { tone: "mid" }, 56, 0.8) + q.L(k.ring(D0[0], D0[1], 23, 4, P, 52), { tone: "faint" });
  const front = q.S(k.slabOf(rule, 0, 0.8, P, 3), { tone: "mid", crease: "none" }) + (() => { let d = "", m = ""; for (let n = 0; n <= 4; n++) { m += k.lineOnTop([X(n), 44.6], [X(n), 48.8], 0.8, P); if (n < 4) for (let j = 2; j < 10; j++) d += k.lineOnTop([X(n) + 40 * (1 - Math.log10(11 - j)), 44.6], [X(n) + 40 * (1 - Math.log10(11 - j)), 47.4], 0.8, P); } return q.L(d, { tone: "lo" }) + q.L(m, { tone: "hi" }) + ["1", "1/10", "1/100", "1/1000", "1/10⁴"].map((t, n) => q.txt(X(n), 58.6, 0.8, t, 6, "hi", "middle")).join(""); })() + q.box(-116, 32, 184, 5, 0, 4, { tone: "mid" }, 1, 0.4);
  return {
    H, P, label: "Forty receptor posts stand on a bed that represents a follicular dendritic cell. A bead on a post means that receptor is holding antigen. A carriage on a logarithmic rule in front shows the dissociation constant, one decade lower for each good mutation. At the right, a stack of discs grows by one disc for every doubling of the clone, and a plunger shows T cell help.",
    draw(s, a) {
      const o = [still], held = a.held * 40; let h = "";
      const list = pos.map((p, i) => [p, order[i]]).sort((m, n) => q.depth(m[0][0], m[0][1]) - q.depth(n[0][0], n[0][1]));
      for (const [[x, y], r] of list) { h += q.cyl(x, y, 1.7, 5, 9, { tone: "mid", crease: "none" }, 14) + q.cyl(x, y, 3, 14, 1.8, { tone: "mid" }, 18); const f = M.clamp(held - r, 0, 1); if (f > 0.5) h += q.cyl(x, y, 4.6, 15.8, 6.4, { tone: "hi", lit: true }, 22, 1) + q.L(k.sideArc(x, y, 4.6, 18.8, P, 16), { tone: "faint" }); }
      o.push(h);
      let c = q.cyl(D0[0], D0[1], 3, 4, 44, { tone: "mid", crease: "none" }, 18); const nD = Math.floor(s.h / 7 + 1e-9);
      for (let i = 0; i <= nD; i++) c += q.cyl(D0[0], D0[1], 19, 4 + i * 5.6, 4.6, { tone: "hi", lit: i === nD }, 48, 0.6) + (i === nD ? q.L(k.ring(D0[0], D0[1], 15.4, 8.6 + i * 5.6, P, 40), { tone: "faint" }) : "");
      const topz = 8.6 + nD * 5.6; c += q.cyl(D0[0], D0[1], 3, topz, Math.max(2, 48 - topz), { tone: "mid" }, 18);
      o.push(c);
      // T cell help station
      o.push(q.box(76, 22, 40, 34, 0, 8, { tone: "mid" }, 2.4, 0.8) + q.cyl(96, 37, 9.4, 8, 2.4, { tone: "mid" }) + q.dz(-6 * a.help, q.cyl(96, 37, 3.4, 15, 8, { tone: "hi", crease: "none" }, 18) + q.cyl(96, 37, 7.6, 23, 5, { tone: "hi", lit: !!s.help }, 30, 0.8) + q.L(k.ring(96, 37, 5, 28, P, 24), { tone: "lo" })) + q.front(96, 56, 2, "CD40", 6.4, "hi", "middle"));
      const x = X(a.n);
      o.push(front + q.box(x - 7, 30, 14, 9, 4, 5, { tone: "hi" }, 1.4, 0.5) + q.knob(x, 34.5, 9, 3.8, 5, { tone: "hi" }) + q.box(x - 1, 38.8, 2, 6.4, 1.2, 1.2, { tone: "hi", lit: true, crease: "none" }, 0.4));
      return o;
    },
  };
})();

/* 5. The decay rack: five sight tubes and an alert bar ----------------------------------------- */
const F5 = (() => {
  const pl = { x: -124, y: -42, w: 248, d: 84, r: 7 }, H = 420, TH = 100;
  const P = fit(pl, [[-112, -29, 128], [112, -29, 128], [-112, -25, 128]], H, 60, 24), q = kitFor(P), cls = ["IgG", "IgA", "IgM", "IgD", "IgE"], X = (i) => -84 + i * 42, R = 12, Z = 12, y0 = -6;
  const still = q.base(pl) + q.box(-110, -24, 220, 38, 0, 6, { tone: "mid" }, 3, 0.8) + q.box(-112, -30, 6, 6, 0, 122, { tone: "mid" }, 1.4, 0.5) + q.box(106, -30, 6, 6, 0, 122, { tone: "mid" }, 1.4, 0.5) + q.box(-112, -29, 224, 4, 122, 5, { tone: "mid" }, 1, 0.5) + q.D([[-109, -27, 127], [109, -27, 127]], { size: 0.5 });
  const tube = (i, f, on) => {
    const x = X(i); let o = q.cyl(x, y0, R + 3, 6, 6, { tone: "mid" }, 40, 0.6) + q.L(k.ring(x, y0, R, Z, P, 40), { tone: "mid" });
    const zt = Z + TH;
    if (f > 0.002) o += q.cyl(x, y0, R - 1.2, Z, Math.max(0.4, f * TH), { tone: on ? "hi" : "mid", lit: on }, 40);
    // glass: rim, sides
    const v = k.towardViewer(P), sx = [-v[1] * R, v[0] * R];
    o += q.L(k.rise([x + sx[0], y0 + sx[1]], Z, zt, P) + k.rise([x - sx[0], y0 - sx[1]], Z, zt, P), { tone: on ? "hi" : "mid" }) + q.L(k.ring(x, y0, R, zt, P, 40), { tone: on ? "hi" : "mid" }) + q.L(k.ring(x, y0, R - 1.2, zt, P, 40), { tone: "faint" });
    let t = "", m = ""; for (let j = 1; j < 20; j++) { const w = j % 5 ? 0.5 : 1.05, z = Z + (j / 20) * TH, a0 = Math.atan2(sx[1], sx[0]), pts = []; for (let u = 0; u <= 6; u++) { const g = a0 - (u / 6) * w; pts.push([x + Math.cos(g) * R, y0 + Math.sin(g) * R, z]); } const d = k.pathOf(pts.map(q.at)); j % 5 ? (t += d) : (m += d); }
    return o + q.L(t, { tone: "lo", free: "end" }) + q.L(m, { tone: "mid", free: "end" });
  };
  const foot = (i, on) => { const x = X(i); return q.box(x - 3, 9, 6, 9, 7, 4, { tone: "mid" }, 1) + q.cyl(x, 20, 3.4, 5, 8, { tone: "hi" }, 20, 0.5) + q.box(x - 6, 18.8, 12, 2.4, 13, 1.6, { tone: "hi", crease: "none" }, 0.6) + q.cyl(x, 20, 1.8, 0, 5, { tone: "mid", crease: "none" }, 14) + q.L(k.ring(x, 20, 4.4, 0, P, 20), { tone: "faint" }) + q.S(k.slabOf({ x: x - 16, y: 27.5, w: 32, d: 11, r: 1.4 }, 0, 1.4, P, 3, 0.3), { tone: on ? "hi" : "mid", lit: on, crease: "none" }) + q.txt(x, 36, 1.4, cls[i], 8.4, "hi", "middle"); };
  return {
    H, P, label: "Five glass sight tubes stand in a rack, one for each antibody class: IgG, IgA, IgM, IgD and IgE. Each started full. The level in each tube is the share of that antibody still left after the chosen number of days. A bar crosses all five tubes at the alert level.",
    draw(s, a) {
      const o = [still]; cls.forEach((c, i) => o.push(tube(i, a.left[i], c === s.cls)));
      const z = Z + (a.line / 100) * TH - 0.6;
      o.push(q.box(-112, 8.4, 224, 1.6, z, 1.2, { tone: "hi", crease: "none" }, 0.4) + [-112, 106].map((x) => q.box(x, -25, 6, 38, z - 2, 5, { tone: "hi" }, 1.2, 0.4)).join(""));
      o.push(cls.map((c, i) => foot(i, c === s.cls)).join(""));
      return o;
    },
  };
})();

/* 6. The pore press: five stations feed a ring of fourteen staves -------------------------------- */
const F6 = (() => {
  const pl = { x: -132, y: -84, w: 264, d: 168, r: 7 }, H = 420;
  const P = fit(pl, [[-60, -60, 66]], H, 56, 36), q = kitFor(P), mem = { x: -84, y: -74, w: 158, d: 88, r: 5 }, C = [6, -30], R = 25, mz = 22, col = [C[0] - R - 9, C[1]];
  const heads = (z) => { let pts = []; for (let x = -80; x <= 70; x += 5) pts.push([x, 14.0, z]); for (let y = -70; y <= 10; y += 5) pts.push([74, y, z]); return pts.map(([x, y, zz]) => { const [a, b] = q.at([x, y, zz]); return `<circle class="head" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(P.scale * 1.9).toFixed(1)}"/>`; }).join(""); };
  const tails = () => { let d = ""; for (let x = -80; x <= 70; x += 5) d += k.rise([x, 14], 4, mz - 4, P); for (let y = -70; y <= 10; y += 5) d += k.rise([74, y], 4, mz - 4, P); return d; };
  const still = q.base(pl) + q.S(k.slabOf(mem, 0, mz, P, 5, 0), { tone: "mid", inner: q.L(tails(), { tone: "faint" }) }) + heads(2.6) + heads(mz - 2.6) + (() => { const pts = []; for (let x = -76; x <= 68; x += 7) for (let y = -67; y <= 9; y += 7) { if (Math.hypot(x - C[0], y - C[1]) > R + 7 && Math.hypot(x - col[0], y - col[1]) > 12) pts.push([x, y, mz]); } return q.D(pts, { size: 0.7, tone: "lo" }); })() + q.L(k.ring(C[0], C[1], R + 5, mz, P, 64), { tone: "lo" }) + q.L(k.ring(C[0], C[1], R - 4, mz, P, 56), { tone: "lo" });
  const stave = (i, up) => { const g0 = Math.PI + ((i + 0.06) / 14) * 2 * Math.PI, g1 = Math.PI + ((i + 0.94) / 14) * 2 * Math.PI, r0 = R - 3.6, r1 = R + 4.4, pt = (g, r) => [C[0] + Math.cos(g) * r, C[1] + Math.sin(g) * r], gm = (g0 + g1) / 2;
    return { d: q.depth(...pt(gm, R)), h: () => q.dz(up, q.S(k.extrude([pt(g0, r0), pt(g0, r1), pt(gm, r1 * 1.01), pt(g1, r1), pt(g1, r0)], mz, 17, P, { convex: true, bevel: 0.5 }), { tone: "hi", lit: true }) + q.D([[...pt(gm, R + 0.5), mz + 17]], { size: 0.6 })) }; };
  const ST = [["C1", -104], ["C3", -56], ["C5", -8], ["C5b–8", 40], ["C9", 92]], ys = 50;
  const rail = q.box(-122, ys - 15, 244, 30, 0, 6, { tone: "mid" }, 3, 0.8) + ST.map(([t, x]) => q.L(k.ring(x, ys - 2, 11, 6, P, 32), { tone: "faint" }) + q.cyl(x, ys - 2, 9, 6, 2.4, { tone: "mid" }, 30) + q.front(x, ys + 15, -7.6, t, 7, "hi", "middle")).join("") + [-80, -32, 16, 66].map((x) => q.L(k.lineOnTop([x - 8, ys - 2], [x + 8, ys - 2], 6, P) + k.onTop([[x + 4, ys - 5], [x + 8, ys - 2], [x + 4, ys + 1]], 6, P), { tone: "mid", free: true })).join("");
  const clampS = (x) => q.box(x - 12, ys - 14, 24, 4, 6, 20, { tone: "hi" }, 1, 0.4) + q.box(x - 12, ys - 14, 24, 25, 24, 4, { tone: "hi" }, 1.6, 0.6) + q.D([[x - 8, ys + 6, 28], [x + 8, ys + 6, 28], [x - 8, ys - 10, 28], [x + 8, ys - 10, 28]], { size: 0.5 });
  return {
    H, P, label: "A block of cell membrane carries a circular track for fourteen staves of complement protein C9 beside a column, the C5b to C8 complex. In front, five plungers mark the steps C1, C3, C5, C5b to C8 and C9. Lit plungers are steps that have run. A clamp over a plunger is a regulator holding that step.",
    draw(s, a) {
      const r = M.complement(s), o = [still];
      const back = [], whole = a.staves >= 13.99;
      if (whole) o.push(`<path class="pore" d="${k.ring(C[0], C[1], R - 4, mz, P, 56)}"/>`);
      const items = [];
      for (let i = 0; i < 14; i++) { const f = M.clamp(a.staves - i, 0, 1); if (f > 0.02) { const v = stave(i, 26 * (1 - f)); items.push(v); } }
      if (a.col > 0.02) items.push({ d: q.depth(col[0], col[1]), h: () => q.dz(30 * (1 - a.col), q.cyl(col[0], col[1], 7.4, mz, 21, { tone: "hi" }, 30, 0.8) + q.L([5, 10, 15].map((z) => k.sideArc(col[0], col[1], 7.4, mz + z, P, 22)).join(""), { tone: "lo" })) });
      if (s.cd59) items.push({ d: q.depth(col[0] + 4, col[1] + 14), h: () => q.cyl(col[0] + 5, col[1] + 15, 2.6, mz, 8, { tone: "mid" }, 16) + q.cyl(col[0] + 5, col[1] + 15, 5, mz + 8, 6, { tone: "hi" }, 22, 0.8) });
      items.sort((m, n) => m.d - n.d); o.push(items.map((v) => v.h()).join(""));
      const lit = [r.c1, r.c3, r.c5, r.column, r.staves > 0]; o.push(rail);
      ST.forEach(([, x], i) => o.push(q.dz(-5 * a.st[i], q.cyl(x, ys - 2, 3, 13, 5, { tone: "hi", crease: "none" }, 16) + q.cyl(x, ys - 2, 7, 18, 4.4, { tone: lit[i] ? "hi" : "mid", lit: lit[i] }, 28, 0.7)) + ((i === 0 && s.c1inh) || (i === 1 && s.daf) || (i === 4 && s.cd59) ? clampS(x) : "")));
      return o;
    },
  };
})();

import { build } from "./figs2.mjs";
export const FIGS = { f1: F1, f2: F2, f3: F3, f4: F4, f5: F5, f6: F6, ...build(kitFor, fit, W) };
