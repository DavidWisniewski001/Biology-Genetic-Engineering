const k = { iso, slabOf, cylinder, solidSvg, lineSvg, ring, planOutline, lineOnTop, onTop, segment, depthOf, pathOf, towardViewer };
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)");
const relang = [];
const MODELS = { p1, p2, p3, p4 };
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------- drawing the moving parts ---------- */
const column = (P, cx, cy, r, z, h) => h < 0.05 ? "" : k.solidSvg(k.cylinder(cx, cy, r - 1.2, z + 0.4, h, P, 48), { crease: "lo" });
const needle = (P, [x, y, top, r], turn) => { const a = turn * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); return `<path class="iso-line ndl" data-free="start" d="${k.lineOnTop([x - s * 3.4, y + c * 3.4], [x + s * (r - 4), y - c * (r - 4)], top + 0.2, P)}"/>`; };
const ghost = (P, cx, cy, r, z) => `<path class="ghost" d="${k.ring(cx, cy, r + 0.3, z, P, 48)}"/>`;
const placed = (P, ball, x, y, z) => { const o = k.iso([0, 0, 0], P), e = k.iso([x, y, z], P); return `<g transform="translate(${(e[0] - o[0]).toFixed(1)} ${(e[1] - o[1]).toFixed(1)})">${ball}</g>`; };
const drop = (P, r) => `<ellipse class="drop" rx="${2.6 * P.scale}" ry="${3.6 * P.scale}"/>`;

const DRAW = {
  // d: displayed (eased) outputs, s: controls, ph: running phase
  p1: { ease: (s, r) => ({ m: s.m, water: r.water, dry: r.dry, mg: r.mg }),
    draw(f, d, s, st) {
      const { P, meta: m } = f, [wx, wy, wr] = m.water, [dx, dy, dr] = m.dry, [lx, ly, lr] = m.le;
      const wh = (x) => x / 200 * 100, dh = (x) => x / 60 * 80, lh = (x) => x / 150 * 90;
      f.set("water", column(P, wx, wy, wr, 10, wh(d.water)));
      f.set("dry", column(P, dx, dy, dr, 10, dh(d.dry)) + ghost(P, dx, dy, dr, 10 + dh(st.dry)));
      f.set("le", column(P, lx, ly, lr, 10, lh(d.mg)) + ghost(P, lx, ly, lr, 10 + lh(st.mg)));
      f.set("needle", needle(P, m.dial, d.m / 200 * 0.9));
      const n = Math.ceil(d.m / 20 - 0.01); $$("[data-m]", f.svg).forEach((g) => { g.style.display = +g.dataset.m < n ? "" : "none"; });
      f.part("pan").setAttribute("transform", translateAlong(P, [0, 0, -d.m / 200 * 4]));
      f.tag("m", [m.pan[0], m.pan[1], 66]); f.tag("water", [wx, wy, 130]); f.tag("dry", [dx - 8, dy + 26, -4]); f.tag("mg", [lx, ly + 40, -4]);
    } },
  p2: { ease: (s, r) => ({ v: r.v, sat: r.sat, S: s.S }), runs: (d) => d.v > 0.2,
    draw(f, d, s, st, ph) {
      const { P, meta: m } = f, n = Math.round(d.S / 200 * 48); $$("[data-b]", f.svg).forEach((g) => { g.style.display = +g.dataset.b < Math.max(n, d.S > 0.5 ? 1 : 0) ? "" : "none"; });
      let a = "", b = "";
      const shut = [4, 0, 3, 1, 2];
      m.gx.forEach((x, i) => {
        const on = shut.indexOf(i) < s.g; $(`[data-bar="${i}"]`, f.svg).style.display = on ? "none" : "";
        const turn = on ? ph * 0.5 + i * 0.13 : i * 0.13; let vanes = "";
        for (let j = 0; j < 4; j++) { const q = (turn + j / 4) * Math.PI * 2; vanes += k.lineOnTop([x + Math.cos(q) * 2.2, Math.sin(q) * 2.2], [x + Math.cos(q) * 13, Math.sin(q) * 13], 23.4, P); }
        f.set("rotor" + i, k.lineSvg(vanes, { tone: on ? "hi" : "lo" }) + k.lineSvg(k.ring(x, 0, 2.2, 23.4, P, 14), { tone: "mid" }));
        if (!on || d.S < 0.5) return;
        for (let j = 0; j < 2; j++) { const u = (((ph * 0.5 + i * 0.37 + j / 2) % 1) + 1) % 1, y = -30 + u * 83; if (Math.abs(y) < 13) continue; const z = Math.abs(y) < 20 ? 9.6 : 7.2, g = placed(P, m.ball, x, y, z); if (y < 0) a += g; else b += g; }
      });
      f.set("before", a); f.set("after", b); f.set("needle", needle(P, m.dial, d.v / 100 * 0.9));
      f.tag("out", [20, -92, 12]); f.tag("in", [-108, 92, -8]); f.tag("gate", [-176, -20, 24]); f.tag("v", [142, 50, 0]);
    }, rate: (d) => d.v / 100 * 0.9 },
  p3: { ease: (s, r) => ({ A: r.A, plateau: r.plateau, loss: r.loss, t: s.t, inn: r.inflow }), runs: (d) => d.inn > 0.05 || d.loss > 0.05,
    draw(f, d, s, st, ph, ph2) {
      const { P, meta: m } = f, [x, y, r, z, h] = m.tank, H = (a) => a / 1700 * h, top = z + H(d.A);
      f.set("tank", column(P, x, y, r, z, H(d.A)));
      f.set("mark", ghost(P, x, y, r, z + H(d.plateau)).replace("ghost", "ghost goal"));
      const [cx, cy, cr] = m.cup; f.set("cup", column(P, cx, cy, cr, 2, d.loss > 0.05 ? 7 : 2));
      f.set("dripin", d.inn > 0.05 ? [0, 0.5].map((o) => (ph + o) % 1).map((u) => { const zz = 158 - (158 - top) * u * u; return `<g transform="translate(${k.iso([0, 0, zz], P).join(" ")})">${drop(P)}</g>`; }).join("") : "");
      f.set("dripout", d.loss > 0.05 ? `<g transform="translate(${k.iso([0, 0, 32 - 22 * (ph2 % 1) ** 2], P).join(" ")})">${drop(P)}</g>` : "");
      f.set("needle", needle(P, m.dial, d.t / 360));
      f.tag("inn", [16, 0, 180]); f.tag("A", [x + 8, y - 36, top]); f.tag("loss", [19, 0, 12]); f.tag("t", [106, 42, 0]);
    }, rate: (d) => d.inn / 25 * 1.6 + 0.12, rate2: (d) => d.loss / 25 * 1.6 + 0.05 },
  p4: { ease: (s, r) => ({ E: r.E, El: s.El, dG: r.dG }), runs: (d) => Math.abs(d.El - d.E) > 0.002,
    draw(f, d, s, st, ph) {
      const { P, meta: m } = f, zl = zOf(d.E), zr = zOf(d.El);
      f.part("left").setAttribute("transform", translateAlong(P, [0, 0, zl])); f.part("right").setAttribute("transform", translateAlong(P, [0, 0, zr]));
      const A = [-52, zl], B = [52, zr], y0 = 2, y1 = 18, q = (x, y, z) => k.iso([x, y, z], P), poly = (p, c) => `<path class="${c}" d="${k.pathOf(p, true)}"/>`;
      let g = poly([q(A[0], y1, A[1]), q(B[0], y1, B[1]), q(B[0], y1, B[1] - 3), q(A[0], y1, A[1] - 3)], "ramp side") + poly([q(A[0], y0, A[1]), q(B[0], y0, B[1]), q(B[0], y1, B[1]), q(A[0], y1, A[1])], "ramp");
      g += k.lineSvg(k.segment([A[0], y0 + 3, A[1]], [B[0], y0 + 3, B[1]], P) + k.segment([A[0], y1 - 3, A[1]], [B[0], y1 - 3, B[1]], P), { tone: "lo" });
      f.set("plank", g);
      const fwd = d.El > d.E, live = Math.abs(d.El - d.E) > 0.002, out = [];
      if (live) for (let i = 0; i < 2; i++) for (let e = 0; e < 2; e++) { const u = (ph + i / 2) % 1; let x = -50 + 100 * u + (e ? 8 : 0); if (x > 51) continue; const t = fwd ? (x + 52) / 104 : 1 - (x + 52) / 104; out.push([-52 + 104 * t, zl + (zr - zl) * t]); }
      f.set("roll", out.sort((p, q2) => p[0] - q2[0]).map(([x, z]) => placed(P, m.ball, x, 10, z + 3.6)).join(""));
      f.set("needle", needle(P, m.dial, clampN(-d.dG / 100, -0.48, 0.48)));
      f.tag("g", [-112, 26, zl]); f.tag("l", [112, -20, zr]); f.tag("dG", [0, 54, 0]);
    }, rate: (d) => 0.18 + Math.abs(d.El - d.E) * 1.4 },
};

/* ---------- small plots ---------- */
function plot(el, pts, { xmax, ymax, xt, yt, xl, yl, now, start, extra = "" , goal }) {
  const w = Math.max(280, el.clientWidth), h = 230, L = 48, B = 42, T = 28, X = (x) => L + (w - L - 14) * x / xmax, Y = (y) => h - B - (h - B - T) * y / ymax;
  const line = (p) => p.map(([x, y], i) => `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join("");
  el.setAttribute("viewBox", `0 0 ${w} ${h}`);
  el.innerHTML = yt.map((y) => `<path class="grid" d="M${L} ${Y(y)}H${w - 14}"/><text x="${L - 8}" y="${Y(y) + 4}" text-anchor="end">${y}</text>`).join("")
    + xt.map((x) => `<text x="${X(x)}" y="${h - B + 18}" text-anchor="middle">${x}</text>`).join("") + `<text x="${w - 14}" y="${h - 4}" text-anchor="end">${xl}</text><text x="${L - 40}" y="14">${yl}</text>`
    + extra.replace(/\{X:([\d.]+)\}/g, (_, v) => X(+v)).replace(/\{Y:([\d.]+)\}/g, (_, v) => Y(+v))
    + `<path class="base" d="${line(start)}"/><path class="curve" d="${line(pts)}"/><circle class="pt" r="6" cx="${X(now[0])}" cy="${Y(now[1])}"/>`;
}
const PLOTS = {
  p2(el, s, r, st) { const c = (o) => Array.from({ length: 81 }, (_, i) => [i * 2.5, p2({ ...o, S: i * 2.5 }).v]); const q = p2({ ...s, S: s.Km }).v, t = STR.p.p2.plot;
    plot(el, c(s), { xmax: 200, ymax: 100, xt: [0, 50, 100, 150, 200], yt: [0, 50, 100], xl: t.x, yl: t.y, now: [s.S, r.v], start: c(START.p2), extra: `<path class="mark" d="M{X:${s.Km}} {Y:0}V{Y:${q}}"/><text x="{X:${s.Km}}" y="{Y:4}" dx="${s.Km > 170 ? -6 : 6}" text-anchor="${s.Km > 170 ? "end" : "start"}">${t.km}</text>` }); },
  p3(el, s, r) { const c = (o) => { const a = p3(o).at; return Array.from({ length: 121 }, (_, i) => [i * 3, a(i * 3)]); }, t = STR.p.p3.plot, pk = Math.max(r.plateau, 554), ymax = pk > 1200 ? 1800 : pk > 600 ? 1200 : 600;
    plot(el, c(s), { xmax: 360, ymax, xt: [0, 90, 180, 270, 360], yt: [0, ymax / 2, ymax], xl: t.x, yl: t.y, now: [s.t, r.A], start: c(START.p3) }); },
};

/* ---------- one controller per problem ---------- */
for (const id of Object.keys(MODELS)) {
  const root = $("#" + id), def = DRAW[id], model = MODELS[id], fig = FIG[id];
  let T = STR.p[id];
  const f = { ...fig, svg: $(".iso-svg", root), cache: {}, parts: {}, tags: {} };
  f.part = (n) => f.parts[n] ||= $(`[data-p="${n}"]`, f.svg);
  f.set = (n, h) => { if (f.cache[n] !== h) { f.cache[n] = h; f.part(n).innerHTML = h; } };
  f.tag = (n, p) => { const e = f.tags[n] ||= $(`[data-tag="${n}"]`, root), [x, y] = k.iso(p, f.P); e.style.left = (x / 640 * 100).toFixed(2) + "%"; e.style.top = (y / 430 * 100).toFixed(2) + "%"; };
  const inputs = Object.fromEntries(Object.keys(START[id]).map((c) => [c, $(`#${id}-${c}`)]));
  const read = () => Object.fromEntries(Object.entries(inputs).map(([c, e]) => [c, +e.value]));
  const outs = (s, r) => id === "p3" ? { ...r, share: r.plateau ? r.A / r.plateau * 100 : 0 } : r;
  const r0 = model(START[id]), o0 = outs(START[id], r0), d0 = def.ease(START[id], r0);
  let s = read(), r = model(s), target = def.ease(s, r), shown = { ...target }, sd = T.presets ? T.presets[0][3] : 0;
  let active = null, anchor = s, frame = 0, last = 0, visible = false, ph = 0.3, ph2 = 0.1, playing = 0;

  const text = (c, v) => { if (id === "p3" && c === "s" && v >= 360) return T.never; const st = +inputs[c].step, dec = st >= 1 ? 0 : st >= 0.1 ? 1 : 2; const un = T.c[c][2]; return STR.f(v, dec) + (un === "%" ? "%" : un ? " " + un : ""); };
  function effect() {
    const el = $("[data-effect]", root);
    if (!active || s[active] === anchor[active]) { el.textContent = STR.effect.idle; return; }
    const a = outs(anchor, model(anchor)), b = outs(s, r), up = [], down = [], flat = [];
    for (const [o, [name, unit, fmt, short]] of Object.entries(T.o)) { if (id === "p1" && o === "umol") continue; const x = fmt(a[o]), y = fmt(b[o]); (x === y ? flat : b[o] > a[o] ? up : down).push(short || name); }
    const E = STR.effect, join = (l) => l.length > 1 ? l.slice(0, -1).join(", ") + E.and + l.at(-1) : l[0], bits = [];
    if (up.length) bits.push(E.go(join(up), up.length, E.up)); if (down.length) bits.push(E.go(join(down), down.length, E.down));
    const n = T.c[active][0]; let msg = E.so(n, s[active] > anchor[active] ? E.up : E.down, bits.length ? bits.join(E.and) : E.none);
    if (flat.length && bits.length) { const x = E.flat(join(flat), flat.length); msg += " " + x.charAt(0).toUpperCase() + x.slice(1); }
    if (id === "p4") msg += " " + (Math.abs(r.dE) < 0.0005 ? T.flow.eq : r.dE > 0 ? T.flow.fwd : T.flow.rev);
    el.textContent = msg;
  }
  function say() {
    const o = outs(s, r);
    for (const c in inputs) { const v = text(c, s[c]); $(`#${id}-${c}-o`).textContent = v; inputs[c].setAttribute("aria-valuetext", v); const e = inputs[c]; e.style.setProperty("--fill", ((e.value - e.min) / (e.max - e.min) * 100) + "%"); }
    for (const [n, [, unit, fmt]] of Object.entries(T.o)) { const row = $(`[data-o="${n}"]`, root), v = fmt(o[n]), b = fmt(o0[n]); $("[data-now]", row).innerHTML = v + (unit === "%" ? "%" : unit ? " " + unit : ""); $("[data-dir]", row).textContent = v === b ? "" : o[n] > o0[n] ? "▲" : "▼"; row.toggleAttribute("data-moved", v !== b); }
    const P = T.parts;
    const mine = LABELS(id, P, T); for (const n in mine) $(`[data-tag="${n}"]`, root).textContent = mine[n];
    $("[data-work]", root).innerHTML = T.work(s, r, sd).map((x) => `<li>${x}</li>`).join("");
    const pl = $("svg.plot", root); if (pl) PLOTS[id](pl, s, r);
    effect();
  }
  function LABELS(id, P, T) {
    const u = (o, v) => T.o[o][2](v);
    if (id === "p1") return { m: `${P.m} ${s.m} g`, water: `${P.water} ${u("water", r.water)} g`, dry: `${P.dry} ${u("dry", r.dry)} g`, mg: `${P.mg} ${u("mg", r.mg)} mg` };
    if (id === "p2") return { out: `${P.out} ${s.S} µM`, in: P.in, gate: P.gate, v: `${P.v} ${u("v", r.v)}%` };
    if (id === "p3") return { inn: `${P.inn} ${u("loss", r.inflow)} ${STR.perDay}`, A: `${P.A} ${u("A", r.A)} mg`, loss: `${P.loss} ${u("loss", r.loss)} ${STR.perDay}`, t: `${P.t} ${s.t}` };
    return { g: `${P.g}\n${u("E", r.E)} V`, l: `${P.l}\n${u("E", s.El)} V`, dG: `${P.dG} ${u("dG", r.dG)} kJ/mol` };
  }
  const paint = () => def.draw(f, shown, s, d0, ph, ph2);
  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016; last = now;
    if (playing) { playing = Math.min(360, playing + dt * 45); inputs.t.value = Math.round(playing); s = read(); r = model(s); target = def.ease(s, r); say(); if (playing >= 360) stop(); }
    let moving = false;
    for (const n in target) { const gap = target[n] - shown[n]; if (still.matches || Math.abs(gap) < 1e-4 * (1 + Math.abs(target[n]))) shown[n] = target[n]; else { shown[n] += gap * (1 - Math.exp(-dt / 0.16)); moving = true; } }
    const run = def.runs?.(shown) && !still.matches; if (run) { ph += dt * def.rate(shown); if (def.rate2) ph2 += dt * def.rate2(shown); }
    paint(); frame = visible && (moving || run || playing) ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick); } };
  function change(c) { if (c !== active) { anchor = s; active = c; } s = read(); r = model(s); target = def.ease(s, r); say(); kick(); }
  const btn = $("[data-play]", root), stop = () => { playing = 0; if (btn) btn.textContent = STR.ui.play; };
  const pre = $("select", root);
  for (const c in inputs) {
    inputs[c].addEventListener("pointerdown", () => { active = c; anchor = s; });
    inputs[c].addEventListener("input", () => { if (c === "t") stop(); if (pre && c !== "m") { const i = T.presets.findIndex((p) => p[1] === +inputs.w.value && p[2] === +inputs.c.value); pre.value = i; sd = i < 0 ? 0 : T.presets[i][3]; } change(c); });
  }
  pre?.addEventListener("change", () => { const p = T.presets[pre.value]; if (!p) return; inputs.w.value = p[1]; inputs.c.value = p[2]; sd = p[3]; active = null; change(null); });
  $("[data-reset]", root).addEventListener("click", () => { stop(); for (const c in inputs) inputs[c].value = START[id][c]; if (pre) { pre.value = 0; sd = T.presets[0][3]; } active = null; change(null); });
  btn?.addEventListener("click", () => { if (playing) return stop(); const from = s.t >= 360 ? 0.001 : Math.max(0.001, s.t); btn.textContent = STR.ui.pause; active = "t"; anchor = { ...s, t: Math.floor(from) }; playing = from; if (still.matches) { inputs.t.value = 360; stop(); change("t"); } else kick(); });
  new IntersectionObserver((e) => { visible = e.at(-1).isIntersecting; if (visible) kick(); }, { rootMargin: "80px" }).observe(f.svg);
  const pl = $("svg.plot", root); if (pl) { const sizeWatch = new ResizeObserver(() => PLOTS[id](pl, s, r)); sizeWatch.observe(pl.parentElement); }
  const replies = [];
  for (const q of $$("[data-quiz]", root)) {
    const right = +q.dataset.quiz, note = $("[data-note]", q), bs = $$("button", q);
    bs.forEach((b, i) => b.addEventListener("click", () => { q.picked = i; bs.forEach((x, j) => { x.setAttribute("aria-pressed", String(j === i)); x.dataset.state = j === right ? "right" : j === i ? "wrong" : ""; }); reply(); }));
    const reply = () => { if (q.picked == null) return; note.innerHTML = `<b>${q.picked === right ? STR.ui.right : STR.ui.wrong}</b> ${q.dataset.kind === "ask" ? T.why : T.qw}`; note.hidden = false; };
    replies.push(reply);
  }
  relang.push(() => {
    T = STR.p[id]; if (btn) btn.textContent = playing ? STR.ui.pause : STR.ui.play;
    for (const [n, [, unit, fmt]] of Object.entries(T.o)) $(`[data-start="${n}"]`, root).textContent = fmt(o0[n]) + (unit === "%" ? "%" : unit ? " " + unit : "");
    replies.forEach((r) => r()); say();
  });
  say(); paint();
}

/* ---------- language ---------- */
function speak(l) {
  STR = LANGS[l] || LANGS.en; document.documentElement.lang = STR.lang; document.title = STR.title; $("#lang").value = STR.lang;
  const get = (path) => path.split(".").reduce((o, k) => o[k], STR);
  $$("[data-t]").forEach((e) => { e.innerHTML = get(e.dataset.t); });
  $$("[data-ta]").forEach((e) => e.setAttribute("aria-label", e.dataset.ta.split(" ").map(get).join(", ")));
  relang.forEach((r) => r());
}
$("#lang").addEventListener("change", (e) => { speak(e.target.value); try { localStorage.setItem("ergo-lang", e.target.value); } catch {} });
{ let l; try { l = localStorage.getItem("ergo-lang"); } catch {} l ||= (navigator.language || "en").slice(0, 3).replace(/-.*/, ""); speak(l === "fil" ? "tl" : l); }
