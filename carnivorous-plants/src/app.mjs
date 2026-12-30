import * as M from "./model.mjs";
import * as F from "./figures.mjs";
import { STR, num } from "./strings.mjs";
import { iso } from "./vendor/anatomy/iso-kit.mjs";
const T = STR.en, U = T.ui, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)"), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const FIG = [F.fig1, F.fig2, F.fig3, F.fig4, F.fig5];
const ease = (o, k, to, dt, sec = 0.22) => { o[k] = calm.matches ? to : o[k] + (to - o[k]) * (1 - Math.exp(-dt / sec)); if (Math.abs(to - o[k]) < 1e-3 * Math.max(1, Math.abs(to))) o[k] = to; return o[k] !== to; };

const DEF = [
  { start: { gap: 10, touches: 2, hairs: "two" }, model: M.trap, outs: (r, t) => [["second", r.second, num(r.second, 2)], ["closeAt", r.closeAt ?? 99, r.closeAt ?? t.no], ["stage", { open: 0, loose: 1, sealed: 2 }[r.stage], t.stage[r.stage]], ["shutFor", r.shutFor, t.days[{ 0: 0, 1: 1, 7: 2 }[r.shutFor]]]] },
  { start: { out: 40, prey: 60 }, model: M.bladder, outs: (r, t) => [["suction", r.suctionKpa, num(r.suctionKpa, 1) + " kPa"], ["speed", r.speed, num(r.speed, 1) + " m/s"], ["gulp", r.gulp, num(r.gulp, 2) + " mm³"], ["energy", r.energyUj, num(r.energyUj, 2) + " µJ"], ["fate", { none: 0, stuck: 1, in: 2 }[r.fate], t.fate[r.fate]]] },
  { start: { lamps: 6, dist: 20, hours: 16 }, model: M.lamps, outs: (r, t) => [["pct", r.pct, num(r.pct, 1) + "%"], ["day", r.day, num(r.day, 1) + "%"], ["need", r.need, num(r.need) + " " + t.hrs], ["ok", +r.ok, r.ok ? t.yes : t.no]] },
  { start: { ppm: 50, treat: "none", loss: 0.2, days: 10, flush: 0 }, model: M.tray, outs: (r, t) => [["c0", r.c0, num(r.c0, r.c0 < 10 && r.c0 ? 1 : 0) + " ppm"], ["now", r.now, num(r.now) + " ppm"], ["limit", r.toLimit === Infinity ? 1e9 : r.toLimit, r.toLimit === Infinity ? t.never : num(r.toLimit)], ["salt", r.saltMg, num(r.saltMg) + " mg"], ["zone", { good: 0, edge: 1, bad: 2 }[r.zone], t.zone[r.zone]]] },
  { start: { shift: 0, swing: 100, fridge: 0 }, model: M.winter, outs: (r, t) => [["grow", r.grow, r.grow], ["cool", r.cool, r.cool], ["hot", r.hot, num(r.hot, 1) + " °C"], ["least", r.least, num(r.least, 1) + " °C"], ["rest", +r.rest, r.rest ? t.yes : t.no]] },
];
const state = DEF.map((d) => ({ ...d.start }));

// ---- plots
function plot(el, { x, y, xl, yl, series, bands = [], marks = [], dots = [] }) {
  const w = Math.max(280, el.clientWidth), h = 208, m = { l: 44, r: 14, t: 26, b: 38 }, X = (v) => m.l + ((v - x[0]) / (x[1] - x[0])) * (w - m.l - m.r), Y = (v) => h - m.b - ((clamp(v, y[0], y[1]) - y[0]) / (y[1] - y[0])) * (h - m.t - m.b);
  const o = [`<text class="ax" x="${m.l - 38}" y="14">${yl}</text><text class="ax" x="${w - m.r}" y="${h - 5}" text-anchor="end">${xl}</text>`];
  for (const b of bands) o.push(`<rect class="${b.c}" x="${m.l}" width="${w - m.l - m.r}" y="${Y(b.to)}" height="${Y(b.from) - Y(b.to)}"/>`);
  for (const t of x[2]) o.push(`<text class="tk" x="${X(t)}" y="${h - m.b + 16}" text-anchor="middle">${t}</text>`);
  for (const t of y[2]) o.push(`<path class="gr" d="M${m.l} ${Y(t)}H${w - m.r}"/><text class="tk" x="${m.l - 7}" y="${Y(t) + 4}" text-anchor="end">${t}</text>`);
  for (const k of marks) o.push(`<path class="mk" d="M${m.l} ${Y(k.y)}H${w - m.r}"/><text class="mt" x="${k.left ? m.l + 6 : w - m.r}" y="${Y(k.y) - 5}" ${k.left ? "" : 'text-anchor="end"'}>${k.t}</text>`);
  for (const s of series) o.push(`<path class="ln ${s.c || ""}" d="M${s.p.map(([a, b]) => X(a).toFixed(1) + " " + Y(b).toFixed(1)).join("L")}"/>`);
  for (const d of dots) o.push(`<circle class="dt ${d.c || ""}" cx="${X(d.x)}" cy="${Y(d.y)}" r="5"/>` + (d.t ? `<text class="lb" x="${clamp(X(d.x) + (d.dx ?? 9), m.l, w - m.r)}" y="${Y(d.y) + (d.dy ?? -9)}" text-anchor="${d.a || "start"}">${d.t}</text>` : ""));
  el.setAttribute("viewBox", `0 0 ${w} ${h}`); el.setAttribute("height", h); el.innerHTML = o.join("");
}
const range = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => { const v = a + ((b - a) * i) / n; return [v, f(v)]; });
const PLOT = [
  (el, s) => { const end = Math.max(60, Math.ceil(((s.touches - 1) * s.gap + 30) / 60) * 60), step = end / 6, t = sim[0].t; plot(el, { x: [0, end, [0, 1, 2, 3, 4, 5, 6].map((i) => i * step)], y: [0, 5, [0, 1, 2, 3, 4, 5]], xl: "seconds", yl: "Calcium, steps", marks: [{ y: M.TRAP.threshold, t: "closes above this line" }], series: [{ p: range(0, end, 400, (v) => M.calcium(s, v)) }], dots: [{ x: Math.min(t, end), y: M.calcium(s, t) }] }); },
  (el, s) => { const f = (v) => M.bladder({ out: v, prey: 50 }).speed, r = f(s.out); plot(el, { x: [0, 40, [0, 10, 20, 30, 40]], y: [0, 6, [0, 2, 4, 6]], xl: "% of water pumped out", yl: "Water speed, m/s", series: [{ p: [...range(0, 2, 30, f), ...range(2, 40, 60, f)] }], dots: [{ x: 40, y: f(40), c: "st" }, { x: s.out, y: r, t: num(r, 1), dx: s.out > 34 ? -6 : 9, dy: 20, a: s.out > 34 ? "end" : "start" }] }); },
  (el, s) => plot(el, { x: [10, 50, [10, 20, 30, 40, 50]], y: [0, 12, [0, 4, 8, 12]], xl: "cm from lamps to plants", yl: "Light, % of full sun", marks: [{ y: M.FLOOR, t: "four lamps at 20 cm" }], series: [...(s.lamps === 6 ? [] : [{ c: "old", p: range(10, 50, 60, (v) => M.lightPct(6, v)) }]), { p: range(10, 50, 60, (v) => M.lightPct(s.lamps, v)) }], dots: [{ x: 20, y: 8, c: "st" }, { x: s.dist, y: M.lightPct(s.lamps, s.dist), t: num(M.lightPct(s.lamps, s.dist), 1) + "%", a: s.dist > 42 ? "end" : "start", dx: s.dist > 42 ? -9 : 9 }] }),
  (el, s) => { const at = (d) => M.tray({ ...s, days: d }), top = Math.max(200, Math.ceil(M.tray({ ...s, days: 60 }).peak / 200) * 200), p = []; for (let d = 0; d <= 60; d++) { if (s.flush && d && d % s.flush === 0) p.push([d, at(0).now + at(0).rate * s.flush]); p.push([d, at(d).now]); } plot(el, { x: [0, 60, [0, 10, 20, 30, 40, 50, 60]], y: [0, top, [0, top / 4, top / 2, (top * 3) / 4, top]], xl: "days since set-up", yl: "Tray, ppm", bands: [{ c: "bk", from: 0, to: 50 }, { c: "bw", from: 50, to: 100 }], marks: [{ y: 100, t: "book’s upper limit" , left: false }], series: [{ p }], dots: [{ x: s.days, y: at(s.days).now, t: num(at(s.days).now), a: s.days > 45 ? "end" : "start", dx: s.days > 45 ? -9 : 9 }] }); },
];

// ---- per-figure motion
const sim = [
  { t: 0, shut: 0, bugAt: -14, run: true },
  { lost: 0.4, open: 0, along: 0, flow: 0, phase: "wait", clock: 0 },
  { dist: 20, pct: 8, day: 8, glow: 1, tint: 1 },
  { now: 100, tint: 0.8 },
  { months: [...M.WILM.c], tint: 1 },
];
const HAIR = [[0, -14], [1, 0], [2, 14]];
const STEP = [
  (s, v, dt) => {
    const end = (s.touches - 1) * s.gap + Math.min(30, 60), rate = Math.max(4, end / 7);
    if (v.run) v.t = calm.matches ? (s.touches - 1) * s.gap + 0.01 : Math.min(end, v.t + dt * rate);
    if (v.t >= end || calm.matches) v.run = false;
    const k = Math.min(s.touches - 1, Math.floor(v.t / s.gap)), since = v.t - k * s.gap, r = M.trap(s), idx = s.hairs === "one" ? 1 : k % 3;
    const target = r.closeAt === null || k + 1 < r.closeAt ? 0 : k + 1 >= M.SEAL_AT ? 2 : 1;
    const a = ease(v, "shut", target, dt, 0.09), b = ease(v, "bugAt", HAIR[idx][1], dt, 0.12), real = since / rate, touch = real < 0.45 && v.run;
    v.draw = { shut: v.shut, ca: M.calcium(s, v.t), since: Math.min(60, since), bent: touch ? HAIR[idx][0] + F.fig1.farHairs() : -1, shake: touch ? Math.sin(real * 60) * 1.2 : 0, bugAt: v.bugAt };
    return v.run || a || b;
  },
  (s, v, dt) => {
    const r = M.bladder(s), full = s.out / 100; let go = true;
    if (calm.matches && v.phase === "fire") { v.phase = "hold"; v.lost = 0; v.along = 1; v.clock = 0; }
    if (v.phase === "wait") { go = ease(v, "lost", full, dt, 0.25); v.along = 0; v.open = 0; v.flow = 0; }
    if (v.phase === "fire") { v.clock += dt; const u = clamp((v.clock - 0.2) / 1.1, 0, 1); v.open = clamp(v.clock / 0.2, 0, 1) * (1 - clamp((v.clock - 1.3) / 0.25, 0, 1)); v.lost = full * (1 - u) ** 2; v.along = r.fate === "none" ? 0 : 1 - (1 - u) ** 2; v.flow = full ? Math.sin(Math.PI * u) : 0; if (v.clock > 1.6) { v.phase = "hold"; v.clock = 0; } }
    if (v.phase === "hold") { v.flow = 0; v.open = r.fate === "stuck" ? 0.45 : 0; v.clock += dt; if (v.clock > 1.8) { v.phase = "pump"; v.clock = 0; } }
    if (v.phase === "pump") { v.clock += dt; v.lost = full * clamp(v.clock / 2, 0, 1); if (v.clock > 2) v.phase = "wait"; }
    v.draw = { lost: v.lost, open: v.open, along: v.along, flow: v.flow, prey: s.prey, fate: r.fate, speed: v.flow > 0.02 ? M.bladder({ out: v.lost * 100, prey: 50 }).speed : v.phase === "wait" ? 0 : 0 };
    return go;
  },
  (s, v, dt) => { const r = M.lamps(s), m = [ease(v, "dist", s.dist, dt), ease(v, "pct", r.pct, dt), ease(v, "day", r.day, dt), ease(v, "glow", s.hours > 0 ? 1 : 0, dt), ease(v, "tint", clamp(r.day / M.FLOOR, 0.05, 1), dt, 0.5)]; v.draw = { ...v, n: s.lamps }; return m.some(Boolean); },
  (s, v, dt) => { const r = M.tray(s), bad = s.treat === "soften" ? Math.max(r.now, 220) : r.now, m = [ease(v, "now", r.now, dt), ease(v, "tint", clamp(1.15 - (bad - 50) / 300, 0.05, 1), dt, 0.4)], used = (s.days * s.loss) % 1.5; v.draw = { now: v.now, tint: v.tint, level: 1 - used / 1.5 }; return m.some(Boolean); },
  (s, v, dt) => { const r = M.winter(s); let m = false; for (let i = 0; i < 12; i++) m = ease(v.months, i, r.months[i], dt) || m; m = ease(v, "tint", r.rest ? 1 : 0.45, dt, 0.4) || m; v.draw = { months: v.months, cold: r.cold, fridge: s.fridge, tint: v.tint, names: T.p[4].mon }; return m; },
];
const views = T.p.map((t, i) => { const sec = document.getElementById(t.id); return { sec, i, dyn: $("[data-dyn]", sec), pins: $("[data-pins]", sec), plot: $("[data-plot]", sec), seen: false, raf: 0, last: 0 }; });
function pinsOf(v, d) { const P = FIG[v.i].P; return FIG[v.i].pins(d).map(([at, dx, dy, show = true], n) => { if (!show) return ""; const [x, y] = iso(at, P), a = x + dx, b = y + dy, L = Math.hypot(dx, dy), r = 11; return `<g class="pin"><path d="M${x.toFixed(1)} ${y.toFixed(1)}L${(a - (dx / L) * r).toFixed(1)} ${(b - (dy / L) * r).toFixed(1)}"/><circle class="tip" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2"/><circle class="disc" cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${r}"/><text x="${a.toFixed(1)}" y="${(b + 4.6).toFixed(1)}">${n + 1}</text></g>`; }).join(""); }
function frame(v, now) {
  const dt = v.last ? Math.min((now - v.last) / 1000, 1 / 20) : 1 / 60; v.last = now;
  const more = STEP[v.i](state[v.i], sim[v.i], dt), d = sim[v.i].draw;
  v.dyn.innerHTML = FIG[v.i].draw(d); v.pins.innerHTML = pinsOf(v, d);
  if (v.i === 0 && v.plot) PLOT[0](v.plot, state[0]);
  v.raf = more && v.seen ? requestAnimationFrame((t) => frame(v, t)) : 0;
}
const wake = (v) => { if (!v.raf && v.seen) { v.last = 0; v.raf = requestAnimationFrame((t) => frame(v, t)); } };
const io = new IntersectionObserver((es) => es.forEach((e) => { const v = views.find((q) => q.sec === e.target.closest("section")); v.seen = e.isIntersecting; wake(v); }), { rootMargin: "150px" });

const label = (t, id) => (typeof t.ctl[id][1] === "string" ? t.ctl[id][0] : t.ctl[id][0]);
function update(i, changed, before) {
  const v = views[i], t = T.p[i], d = DEF[i], s = state[i], r = d.model(s), o = d.outs(r, t), o0 = d.outs(d.model(d.start), t);
  $$("[data-out]", v.sec).forEach((tr, n) => { const now = o[n], st = o0[n], diff = Math.sign(+(now[1] - st[1]).toFixed(6)); tr.children[1].textContent = now[2]; tr.children[2].textContent = st[2]; tr.dataset.d = diff; tr.children[3].textContent = diff > 0 ? "▲" : diff < 0 ? "▼" : ""; });
  $("[data-work]", v.sec).innerHTML = t.work(s, r, M).map((x) => `<li>${x}</li>`).join("");
  if (changed && before) {
    const b = d.outs(d.model(before), t), num0 = typeof s[changed] === "number" && typeof d.start[changed] === "number" && t.ctl[changed].length === 3, ch = [], un = [], name = (n) => t.out[o[n][0]].split(",")[0].toLowerCase().replace("wilmington", "Wilmington");
    o.forEach((x, n) => { if (x[2] === b[n][2]) un.push(name(n)); else ch.push(/^[\d−-]/.test(String(x[2])) && /^[\d−-]/.test(String(b[n][2])) ? `${name(n)} ${x[1] > b[n][1] ? U.up : U.down}` : `${name(n)} ${U.changedTo} ${x[2]}`); });
    const lead = `${label(t, changed)} ${num0 ? (s[changed] > before[changed] ? U.up : U.down) : U.setTo + " “" + t.ctl[changed][1][s[changed]] + "”"}`;
    $("[data-cause]", v.sec).innerHTML = `<b>${lead}:</b> ${ch.length ? ch.join(", ") + "." : ""}${un.length ? ` <span>${U.same}: ${un.join(", ")}.</span>` : ""}`;
  }
  $$("[data-c]", v.sec).forEach((e) => { const k = e.dataset.c; if (e.type === "range") { e.value = s[k]; const tx = $(`output[for="${e.id}"]`, v.sec), u = t.ctl[k][2]; const show = (k === "shift" && s[k] > 0 ? "+" : "") + (k === "loss" ? s[k].toFixed(2) : s[k]) + (u ? (u === "%" ? "%" : " " + u) : ""); tx.textContent = show; e.setAttribute("aria-valuetext", show); e.style.setProperty("--f", ((s[k] - e.min) / (e.max - e.min)) * 100 + "%"); } else e.checked = String(s[k]) === e.value; });
  if (PLOT[i] && v.plot) PLOT[i](v.plot, s);
  if (i === 0) { sim[0].t = 0; sim[0].run = true; sim[0].bugAt = -14; if (!calm.matches && changed) sim[0].shut = 0; }
  if (i === 1 && sim[1].phase !== "fire") { sim[1].phase = "wait"; }
  wake(v);
}
const origin = {}; // the state before the current drag
views.forEach((v, i) => {
  io.observe($(".stage", v.sec));
  v.sec.addEventListener("pointerdown", () => (origin[i] = { ...state[i] })); v.sec.addEventListener("keydown", () => (origin[i] = { ...state[i] }));
  v.sec.addEventListener("input", (e) => { const k = e.target.dataset.c; if (!k) return; const before = origin[i] && origin[i][k] !== undefined ? { ...state[i], [k]: origin[i][k] } : { ...state[i] }; const x = e.target.value; state[i][k] = isNaN(+x) ? x : +x; update(i, k, String(before[k]) === String(state[i][k]) ? null : before); });
  v.sec.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.act === "reset") { state[i] = { ...DEF[i].start }; $("[data-cause]", v.sec).textContent = U.moved; update(i); }
    if (b.dataset.act === "play" && i === 0) { sim[0].t = 0; sim[0].run = true; sim[0].shut = 0; wake(v); }
    if (b.dataset.act === "play" && i === 1) { sim[1].phase = "fire"; sim[1].clock = 0; sim[1].lost = state[1].out / 100; wake(v); }
    if (b.dataset.place) { state[4] = { ...{ wil: { shift: 0, swing: 100, fridge: 0 }, trop: { shift: 10, swing: 10, fridge: 0 }, mild: { shift: -3, swing: 45, fridge: 0 } }[b.dataset.place] }; $("[data-cause]", v.sec).innerHTML = `<b>${b.textContent}</b>`; update(4); }
    if (b.dataset.a !== undefined) { const box = b.closest("[data-quiz]"), q = T.p[i][box.dataset.quiz], ok = +b.dataset.a === q.a; $$("button", box).forEach((x) => { x.setAttribute("aria-pressed", x === b); x.dataset.r = +x.dataset.a === q.a ? "y" : x === b ? "n" : ""; }); $("[data-say]", box).innerHTML = `<b>${ok ? U.right : U.wrong}</b> ${box.dataset.quiz === "pre" ? (ok ? q.y : q.x) : q.why}`; }
  });
  $("[data-still]", v.sec).innerHTML = FIG[i].still; update(i);
  STEP[i](state[i], sim[i], 0); v.dyn.innerHTML = FIG[i].draw(sim[i].draw); v.pins.innerHTML = pinsOf(v, sim[i].draw);
});
new ResizeObserver(() => views.forEach((v) => v.plot && PLOT[v.i](v.plot, state[v.i]))).observe(document.body);

// ---- header trap: the same two-touch rule in real time
{ const g = $("#hero [data-dyn]"), say = $("#say"), h = { shut: 0, c: 0, at: -1e9, raf: 0, to: 0, open: 0 };
  const draw = () => (g.innerHTML = F.hero.draw(h.shut)); draw();
  const go = () => { const m = ease(h, "shut", h.to, 1 / 60, 0.07); draw(); h.raf = m ? requestAnimationFrame(go) : 0; };
  $("#tap").addEventListener("click", () => { const now = performance.now() / 1000, gap = now - h.at; if (h.to) return; if (h.at < 0) say.textContent = T.tapped[0]; else if (gap <= M.TRAP.window) { say.textContent = T.tapped[1]; h.to = 1; clearTimeout(h.open); h.open = setTimeout(() => { h.to = 0; h.at = -1e9; say.textContent = ""; go(); }, 6000); } else say.textContent = T.tapped[2]; h.at = now; if (!h.raf) go(); }); }
window.lesson = { state, update, views, sim, frame }; // used by the checks
