import * as M from "./model.mjs";
import * as F from "./figs.js";
import { TEXT, LANGS } from "./text.mjs";
import { setLang, pc, n, raw, small, whole } from "./fmt.mjs";
import { clinic } from "./clinic.js";
export let T = TEXT.en; // the current language; the page is rebuilt when it changes
export const engrave = (svg) => svg.replace(/\{\{(\w+)\}\}/g, (_, k) => T.scales[k]);
const $ = (s, r = document) => r.querySelector(s);
export const h = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const still = matchMedia("(prefers-reduced-motion: reduce)");
const plain = (s) => s.replace(/<[^>]+>/g, "");
const range = (a, b, m = 60) => Array.from({ length: m + 1 }, (_, i) => a + ((b - a) * i) / m);

/* ---- plot ---- */
const narrow = matchMedia("(max-width:560px)");
const redraws = []; narrow.addEventListener("change", () => redraws.forEach((f) => f()));
function plot({ x, y, log, series, mark, xl, yl, rules = [], label, ticks }) {
  const W = narrow.matches ? 380 : 600, H = 230, L = log ? 82 : 54, R = narrow.matches ? 98 : 104, U = 14, B = 40;
  const px = (v) => L + ((v - x[0]) / (x[1] - x[0])) * (W - L - R);
  const lg = (v) => Math.log10(Math.max(v, y[0]));
  const py = (v) => { const f = log ? (lg(v) - lg(y[0])) / (lg(y[1]) - lg(y[0])) : (v - y[0]) / (y[1] - y[0]); return H - B - Math.min(1, Math.max(0, f)) * (H - U - B); };
  const yt = ticks || [0, 0.25, 0.5, 0.75, 1].map((f) => y[0] + f * (y[1] - y[0]));
  let o = yt.map((v) => `<line class="g" x1="${L}" x2="${W - R}" y1="${py(v)}" y2="${py(v)}"/><text x="${L - 8}" y="${py(v) + 4}" text-anchor="end">${raw(log ? v.toPrecision(1) : v.toFixed(1))}</text>`).join("");
  const step = [1, 2, 5, 7, 10, 14, 15, 20, 30].find((s) => (x[1] - x[0]) / s <= (narrow.matches ? 6 : 8));
  for (let v = x[0]; v <= x[1] + 1e-9; v += step) o += `<text x="${px(v)}" y="${H - B + 18}" text-anchor="middle">${v}</text>`;
  o += `<text x="${(L + W - R) / 2}" y="${H - 4}" text-anchor="middle">${xl}</text><text x="${-(U + H - B) / 2}" y="12" transform="rotate(-90)" text-anchor="middle">${yl}</text>`;
  o += rules.map((r) => `<line class="rule" x1="${L}" x2="${W - R}" y1="${py(r.y)}" y2="${py(r.y)}"/><text x="${W - R}" y="${py(r.y) + 15}" text-anchor="end">${r.t}</text>`).join("");
  const ends = [], d0 = (q) => JSON.stringify(q.p);
  if (series.length === 2 && d0(series[0]) === d0(series[1])) series = [series[1]];
  series.forEach((s) => { o += `<path class="s ${s.c}" d="${s.p.map(([a, b], i) => `${i ? "L" : "M"}${px(a).toFixed(1)} ${py(b).toFixed(1)}`).join("")}"/>`; if (s.l) ends.push({ y: py(s.p[s.p.length - 1][1]), s }); });
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
  const over = ends.length ? ends[ends.length - 1].y - (H - B) : 0; if (over > 0) ends.forEach((e) => (e.y -= over));
  o += ends.map((e) => `<text class="${e.s.c}" x="${W - R + 8}" y="${e.y + 4}">${e.s.l}</text>`).join("");
  if (mark) o += `<circle class="m" cx="${px(mark[0])}" cy="${py(mark[1])}" r="5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}">${o}</svg>`;
}

/* ---- the six problems ---- */
const P = {
  rating: {
    fig: F.lightTable, base: { A: 1, B: 5 }, demo: { A: 40, B: 45 },
    ctl: { A: [0, 100, 1, (v) => pc(v, 0)], B: [0, 100, 1, (v) => pc(v, 0)] },
    calc(s) { const t = T.p.rating, w = ([a, b]) => b - a; const ha = M.hbGrade(s.A), hb = M.hbGrade(s.B), fa = M.fifthGrade(s.A), fb = M.fifthGrade(s.B); const g = (a, r) => `${t.grade(a)} ${t.band(r)}`, z = (a, r) => `${a} ${t.band(r)}`; return { ha, hb, fa, fb, gA: g(ha, M.hbRange(ha)), gB: g(hb, M.hbRange(hb)), zA: z(ha, M.hbRange(ha)), zB: z(hb, M.hbRange(hb)), yA: z(fa, M.fifthRange(fa)), yB: z(fb, M.fifthRange(fb)), fA: g(fa, M.fifthRange(fa)), fB: g(fb, M.fifthRange(fb)), wA: w(M.hbRange(ha)), wB: w(M.hbRange(hb)) }; },
    rows: (o) => ({ ha: o.zA, hb: o.zB, fa: o.yA, fb: o.yB }), draw: (s) => s,
  },
  lesion: {
    fig: F.fieldLesion, base: { R: 20, p: 5, day: 20 }, demo: { R: 10 },
    ctl: { R: [2, 40, 1, (v) => v], p: [3, 21, 1, (v) => T.days(v)], day: [0, 90, 1, (v) => v] },
    calc: (s) => M.growth(s),
    rows: (o) => ({ nn: o.n, pct: o.over ? T.p.lesion.cap : small(o.pct), d1: o.d1 > 90 ? T.p.lesion.never : T.p.lesion.day(o.d1), d100: o.d100 > 90 ? T.p.lesion.never : T.p.lesion.day(o.d100) }),
    draw: (s) => { const g = M.growth({ ...s, R: Math.max(2, s.R) }); return { ...s, share: g.pct, n: g.n }; },
    plot(s, b) {
      const st = (q) => { const end = 90, a = []; for (let i = 0; i * q.p <= end; i++) { const v = Math.min(100, M.LESION * q.R ** i); if (i) a.push([i * q.p, a[a.length - 1][1]]); a.push([i * q.p, v]); } a.push([end, a[a.length - 1][1]]); return a; };
      return { x: [0, 90], y: [0.000001, 100], log: true, ticks: [0.000001, 0.0001, 0.01, 1, 100], series: [{ p: st(b), c: "b", l: T.start }, { p: st(s), c: "n", l: T.nowL }], mark: [s.day, M.growth(s).pct], rules: [{ y: 1, t: T.onset }], xl: T.axis.cyc, yl: T.axis.dis };
    },
  },
  logistic: {
    fig: F.fieldLogistic, base: { y0: 0.01, r: 0.48, t: 10 }, demo: { r: 0.24 },
    ctl: { y0: [0.0005, 0.05, 0.0005, (v) => pc(v * 100, 2)], r: [0.1, 1, 0.01, (v) => n(v)], t: [0, 20, 1, (v) => v] },
    presets: [{ y0: 0.01, r: 0.48, t: 10 }, { y0: 0.01, r: 0.24, t: 10 }, { y0: 0.005, r: 0.48, t: 10 }, { y0: 0.0025, r: 0.73, t: 9 }],
    calc: (s) => ({ yy: M.logistic(s.y0, s.r, s.t), l0: M.logit(s.y0), half: M.logisticTime(0.5, s.y0, s.r), end: M.logistic(s.y0, s.r, 20) }),
    rows: (o) => ({ y: pc(o.yy * 100), half: n(o.half, 1), end: pc(o.end * 100) }), draw: (s) => ({ ...s, y: M.logistic(s.y0, s.r, s.t) }),
    plot: (s, b) => ({ x: [0, 20], y: [0, 100], series: [{ p: range(0, 20).map((t) => [t, 100 * M.logistic(b.y0, b.r, t)]), c: "b", l: T.start }, { p: range(0, 20).map((t) => [t, 100 * M.logistic(s.y0, s.r, t)]), c: "n", l: T.nowL }], mark: [s.t, 100 * M.logistic(s.y0, s.r, s.t)], xl: T.axis.t, yl: T.axis.dis }),
  },
  soil: {
    fig: F.soilBox, base: { Q: 1, y0: 0.01, t: 2, spread: false }, demo: { spread: true },
    ctl: { Q: [0.1, 1.5, 0.05, (v) => `${n(v)}×`], y0: [0.002, 0.1, 0.002, (v) => pc(v * 100)], t: [0, 12, 0.5, (v) => v], spread: "switch" },
    presets: [{ Q: 1, y0: 0.01, t: 2, spread: false }, { Q: 0.25, y0: 0.01, t: 2, spread: false }],
    calc: (s) => { const o = M.soil(s); return { ...o, yy: o.y, alt: s.spread ? o.mono : o.poly }; },
    rows: (o) => ({ y: pc(o.yy * 100), r: n(o.r), half: n(o.half, 1), alt: pc(o.alt * 100) }), draw: (s) => ({ ...s, y: M.soil(s).y }),
    plot: (s) => ({ x: [0, 12], y: [0, 100], series: [{ p: range(0, 12).map((t) => [t, 100 * M.soil({ ...s, t }).mono]), c: s.spread ? "b" : "n", l: T.monoL }, { p: range(0, 12).map((t) => [t, 100 * M.soil({ ...s, t }).poly]), c: s.spread ? "n" : "b", l: T.polyL }], mark: [s.t, 100 * M.soil(s).y], xl: T.axis.t, yl: T.axis.dis }),
  },
  gradient: {
    fig: F.windBench, base: { a: 0.4, b: 0.35, x: 2 }, demo: { a: 0.8 },
    ctl: { a: [0.05, 0.9, 0.05, (v) => pc(v * 100, 0)], b: [0.1, 1.5, 0.05, (v) => n(v)], x: [0, 7, 0.1, (v) => n(v, 1)] },
    presets: [{ a: 0.4, b: 0.35, x: 2 }, { a: 0.4, b: 1.15, x: 2 }],
    calc: (s) => ({ yy: M.gradient(s.a, s.b, s.x), hh: Math.log(2) / s.b, last: M.gradient(s.a, s.b, 7) }),
    rows: (o) => ({ y: pc(o.yy * 100), half: T.p.gradient.steps(o.hh), last: pc(o.last * 100, 2) }), draw: (s) => s,
    plot: (s, b) => ({ x: [0, 7], y: [0, 100], series: [{ p: range(0, 7).map((x) => [x, 100 * M.gradient(b.a, b.b, x)]), c: "b", l: T.start }, { p: range(0, 7).map((x) => [x, 100 * M.gradient(s.a, s.b, x)]), c: "n", l: T.nowL }], mark: [s.x, 100 * M.gradient(s.a, s.b, s.x)], xl: T.axis.x, yl: T.axis.dis }),
  },
  audpc: {
    fig: F.scaleBlocks, base: { week: 4, level: 40, every: 1, levels: M.READINGS }, demo: { level: 60 },
    ctl: { week: [0, 10, 1, (v) => T.p.audpc.dates[v]], level: [0, 100, 1, (v) => pc(v, 0)], every: "every" },
    calc(s) { const q = M.audpc(s.levels, s.every); return { totV: q.total, rectV: q.rect, triV: q.tri, k: q.parts.length, w: s.every * 7, lows: q.parts.map((p) => Math.min(p.y0, p.y1)).join(" + "), diffs: q.parts.map((p) => Math.abs(p.y1 - p.y0)).join(" + "), skipped: s.week % s.every !== 0 }; },
    rows: (o) => { const u = T.p.audpc.unit, f = (v) => `${whole(v)} ${u}`; return { total: f(o.totV), rect: f(o.rectV), tri: f(o.triV), avg: pc(o.totV / 70) }; },
    draw: (s) => ({ ...s, total: M.audpc(s.levels, s.every).total }),
  },
};

/* ---- page ---- */
const main = $("main"), nav = $("nav");
let watchers = [];
function assemble() {
  watchers.forEach((w) => w.disconnect()); watchers = []; redraws.length = 0;
  document.documentElement.lang = T.code; document.title = T.title; $(".skip").textContent = T.skip;
  nav.setAttribute("aria-label", T.nav);
  nav.innerHTML = [...Object.keys(P).map((id) => [id, T.p[id].nav]), ...Object.entries(T.clinic.nav)].map(([id, q]) => `<a href="#${id}">${q}</a>`).join("");
  main.replaceChildren(h(`<header class="top"><div><h1>${T.title}</h1><div class="lang"><label for="lang">${T.lang}</label><select id="lang">${LANGS.map(([c, q]) => `<option value="${c}" lang="${c}">${q}</option>`).join("")}</select></div></div><p class="lead">${T.intro}</p><p class="src">${T.source}</p></header>`));
  Object.keys(P).forEach((id, i) => build(id, i + 1));
  clinic(main);
  main.append(h(`<section class="end"><h2>${T.recap.h}</h2><ul>${T.recap.items.map((q) => `<li>${q}</li>`).join("")}</ul><p>${T.recap.next}</p><h2>${T.notes.h}</h2><p>${T.notes.lead}</p><ul>${[...T.notes.items, ...T.clinic.notes].map((q) => `<li>${q}</li>`).join("")}</ul><p class="src">${T.foot}</p></section>`));
  const sel = $("#lang"); sel.value = T.code; sel.onchange = () => { speak(sel.value, true); $("#lang").focus(); };
  const spy = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) nav.querySelectorAll("a").forEach((a) => { const on = a.hash === `#${e.target.id}`; if (on) { a.setAttribute("aria-current", "true"); if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: a.offsetLeft - 16 }); } else a.removeAttribute("aria-current"); }); }), { rootMargin: "-30% 0px -65% 0px" });
  document.querySelectorAll(".prob").forEach((q) => spy.observe(q)); watchers.push(spy);
}
const probes = () => [...document.querySelectorAll(".prob")].filter((q) => q.probe);
const saved = () => Object.fromEntries(probes().map((q) => [q.id, q.probe.get()]));
const restore = (d) => probes().forEach((q) => { const v = d?.[q.id], b = q.probe.p.base; if (v && Object.keys(b).every((k) => typeof v[k] === typeof b[k])) q.probe.set(v); });
function speak(code, chosen) {
  const keep = main.childElementCount ? saved() : null;
  T = TEXT[code] || TEXT.en; setLang(T.code); assemble(); restore(keep);
  if (chosen) try { localStorage.setItem("plant-disease-lang", T.code); } catch {}
}
function firstLang() {
  try { const q = localStorage.getItem("plant-disease-lang"); if (TEXT[q]) return q; } catch {}
  const q = (navigator.language || "en").toLowerCase().split("-")[0]; return q === "fil" ? "tl" : TEXT[q] ? q : "en";
}

function quiz(name, q, options, pick) {
  const el = h(`<fieldset><legend>${q}</legend>${options.map((o, i) => `<label><input type="radio" name="${name}" value="${i}"><span>${o}</span></label>`).join("")}<p class="fb" role="status"></p></fieldset>`);
  el.addEventListener("change", (e) => { const v = +e.target.value, [ok, why] = pick(v); el.dataset.ok = ok; $(".fb", el).innerHTML = `<b>${ok ? T.right : T.wrong}</b> ${why}`; });
  return el;
}

function build(id, num) {
  const p = P[id], t = T.p[id], keys = Object.keys(p.ctl);
  let s = structuredClone(p.base), disp = structuredClone(p.base), frame = 0, last = 0, seen = false, mystery = null;
  const sec = h(`<section id="${id}" class="prob" aria-labelledby="${id}-h">
    <div class="open"><div class="read"><h2 id="${id}-h">${t.title}</h2><p class="where">${T.problem(num)}, ${t.ref}</p><p>${t.statement}</p></div>
    <div class="read predict"><h3>${T.h.predict}</h3></div></div>
    <div class="bench"><div class="stage"><div class="view">${p.fig.html(t.label)}</div><p class="cap">${t.caption}</p>${p.plot ? '<div class="plot"></div>' : ""}</div>
      <div class="side"><h3>${T.h.controls}</h3><div class="ctls"></div><p class="effect" role="status"></p>
      <table><thead><tr><th scope="col">${T.measure}</th><th scope="col">${T.now}</th><th scope="col">${T.book}</th></tr></thead><tbody></tbody></table></div></div>
    <div class="after"><div class="theory"><h3>${T.h.theory}</h3>${t.theory}</div><div class="work"><h3>${T.h.work}</h3><ol></ol><h4>${T.limitsH}</h4><p class="lim">${t.limits}</p></div></div>
    <div class="after"><div class="check"><h3>${T.h.check}</h3></div></div></section>`);
  main.append(sec);
  const scene = $(".scene", sec), ctls = $(".ctls", sec), inputs = {};
  $(".predict", sec).append(quiz(`${id}-p`, t.predict, t.options, (v) => { set({ ...structuredClone(p.base), ...p.demo }); return [v === t.answer, t.explain]; }));
  $(".check", sec).append(quiz(`${id}-c`, t.check, t.checkOptions.map((o) => o[0]), (v) => [v === t.checkAnswer, t.checkOptions[v][1]]));

  for (const key of keys) {
    const c = p.ctl[key], [sym, name, unit] = t.ctl[key];
    if (c === "switch") { const el = h(`<label class="sw"><input type="checkbox" role="switch"><span>${name}</span></label>`); inputs[key] = $("input", el); inputs[key].onchange = (e) => set({ ...s, [key]: e.target.checked }); ctls.append(el); continue; }
    if (c === "every") { const el = h(`<fieldset class="seg"><legend>${name}</legend>${[1, 2, 5].map((v) => `<label><input type="radio" name="${id}-${key}" value="${v}"><span>${t.everyOpt[v]}</span></label>`).join("")}</fieldset>`); inputs[key] = { set value(v) { el.querySelectorAll("input").forEach((q) => (q.checked = +q.value === v)); } }; el.onchange = (e) => set({ ...s, [key]: +e.target.value }); ctls.append(el); continue; }
    const el = h(`<div class="ctl"><label for="${id}-${key}"><i>${sym}</i> ${name}${unit ? `, ${unit}` : ""}</label><output for="${id}-${key}"></output><input id="${id}-${key}" type="range" min="${c[0]}" max="${c[1]}" step="${c[2]}"></div>`);
    inputs[key] = $("input", el); inputs[key].out = $("output", el);
    inputs[key].oninput = (e) => {
      const v = +e.target.value, next = { ...s, [key]: v };
      if (id === "audpc") { next.levels = [...s.levels]; if (key === "week") next.level = s.levels[v]; if (key === "level") next.levels[s.week] = v; }
      set(next);
    };
    ctls.append(el);
  }
  const btns = h(`<div class="btns"></div>`);
  (p.presets || []).forEach((q, j) => { const b = h(`<button type="button">${t.presets[j]}</button>`); b.onclick = () => set({ ...q }); btns.append(b); });
  const rs = h(`<button type="button" class="reset">${T.reset}</button>`); rs.onclick = () => set(structuredClone(p.base)); btns.append(rs); ctls.append(btns);

  function effect(o) {
    if (t.effect) return t.effect(o);
    if (o.skipped) return t.skipped;
    const E = T.fx, b = p.base, rowsN = p.rows(o), rowsB = p.rows(p.calc(b)), up = [], down = [], what = [];
    const low = (q) => (/^[A-Z][a-z]/.test(q) ? q[0].toLowerCase() + q.slice(1) : q), nm = (k) => low(plain(t.ctl[k][1]));
    if (id === "audpc") { const d = s.levels.filter((v, i) => v !== b.levels[i]).length; if (d) what.push(E.readings(d)); if (s.every > 1) what.push(E.every(t.everyOpt[s.every])); }
    else for (const k of keys) { if (s[k] === b[k]) continue; if (p.ctl[k] === "switch") what.push(E.spread); else (s[k] > b[k] ? up : down).push(E.the(nm(k))); }
    if (up.length) what.unshift(`${E.raise} ${up.join(T.and)}`); if (down.length) what.push(`${E.lower} ${down.join(T.and)}`);
    if (!what.length) return T.same;
    const chg = [], same = []; for (const k in rowsN) { const q = low(t.out[k]); rowsN[k] === rowsB[k] ? same.push(q) : chg.push(E.from(q, rowsB[k], rowsN[k])); }
    const cap = (q) => q[0].toUpperCase() + q.slice(1);
    return cap(what.join(T.and)) + (chg.length ? E.takes(what.length > 1) + chg.slice(0, 2).join(T.and) + "." : E.none) + (same.length && chg.length ? ` ${cap(same.join(T.and))}${E.same}` : "");
  }
  function paint() {
    const o = p.calc(s), now = p.rows(o), was = p.rows(p.calc(p.base));
    for (const k of keys) { const c = p.ctl[k]; if (c === "switch") inputs[k].checked = s[k]; else inputs[k].value = s[k]; if (Array.isArray(c)) { const v = mystery !== null && k === "A" ? t.eye.hidden : c[3](s[k]); inputs[k].out.textContent = v; inputs[k].setAttribute("aria-valuetext", v); inputs[k].disabled = mystery !== null && k === "A"; } }
    const hide = mystery !== null, q = (k, v) => (hide && k.endsWith("a") ? t.eye.hidden : v);
    $("tbody", sec).innerHTML = Object.keys(now).map((k) => `<tr class="${now[k] === was[k] || hide ? "" : "chg"}"><th scope="row">${t.out[k]}</th><td>${q(k, now[k])}</td><td>${was[k]}</td></tr>`).join("");
    $(".effect", sec).textContent = hide ? "" : effect(o);
    $(".work ol", sec).innerHTML = hide ? "" : t.work(s, o).map((q) => `<li>${q}</li>`).join("");
    if (p.plot) { const pl = p.plot(s, p.base); $(".plot", sec).innerHTML = plot({ ...pl, label: T.vs(plain(pl.yl), pl.xl) }); }
  }
  const draw = () => (scene.innerHTML = engrave(p.fig.scene({ ...p.draw(disp), hide: mystery !== null })));
  function tick(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; let busy = false;
    const go = (a, b, span) => { const v = still.matches ? b : a + (b - a) * (1 - Math.exp(-dt / 0.13)); if (Math.abs(v - b) < span * 0.004) return b; busy = true; return v; };
    for (const k of keys) { const c = p.ctl[k]; disp[k] = Array.isArray(c) && k !== "week" ? go(disp[k], s[k], c[1] - c[0]) : s[k]; }
    if (s.levels) disp.levels = disp.levels.map((v, i) => go(v, s.levels[i], 100));
    draw(); frame = busy && seen ? requestAnimationFrame(tick) : 0;
  }
  const run = () => { if (!frame && seen) { last = 0; frame = requestAnimationFrame(tick); } };
  function set(next) { s = next; paint(); run(); }
  if (t.eye) {
    const e = t.eye, box = h(`<div class="read eye"><h3>${e.h}</h3><button type="button" class="go">${e.go}</button><div class="try" hidden><label for="eye-in">${e.ask}</label><output for="eye-in">${pc(50, 0)}</output><input id="eye-in" type="range" min="0" max="100" value="50"><button type="button" class="ok">${e.check}</button></div><p class="fb" role="status"></p></div>`);
    $(".bench", sec).after(box); const inp = $("input", box);
    inp.oninput = () => { $("output", box).textContent = pc(inp.value, 0); };
    $(".go", box).onclick = () => { mystery = 1 + Math.floor(Math.random() * 98); $(".try", box).hidden = false; $(".fb", box).textContent = ""; set({ ...s, A: mystery }); disp.A = mystery; run(); $(".view", sec).scrollIntoView({ block: "nearest", behavior: still.matches ? "auto" : "smooth" }); };
    $(".ok", box).onclick = () => { const v = mystery, g = +inp.value; mystery = null; $(".try", box).hidden = true; $(".fb", box).textContent = e.res(v, g, M.hbGrade(v), M.hbGrade(g)); paint(); run(); draw(); };
    const clear = () => { if (mystery !== null) { mystery = null; $(".try", box).hidden = true; } };
    rs.addEventListener("click", () => { clear(); paint(); draw(); }, true); $(".predict", sec).addEventListener("change", clear, true);
  }
  paint(); draw();
  const io = new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen) run(); }, { rootMargin: "300px 0px" }); io.observe($(".stage", sec)); watchers.push(io);
  redraws.push(paint);
  sec.probe = { set, get: () => s, p };
}

/* ---- theme and nav ---- */
const sys = matchMedia("(prefers-color-scheme: dark)"), root = document.documentElement;
const theme = () => { document.body.dataset.theme = root.dataset.theme || (sys.matches ? "dark" : "light"); };
theme(); sys.addEventListener("change", theme); new MutationObserver(theme).observe(root, { attributeFilter: ["data-theme"] });
speak(firstLang());
/* keep slider positions and language when a new version of the page loads */
const hot = self.claude?.hot;
hot?.snapshot?.(() => ({ lang: T.code, at: saved() }));
hot?.ready?.((d) => { if (TEXT[d?.lang] && d.lang !== T.code) speak(d.lang); restore(d?.at); });
