const T = STR.en, U = T.ui, still = matchMedia("(prefers-reduced-motion: reduce)");
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const dark = matchMedia("(prefers-color-scheme: dark)"), root = document.documentElement;
const theme = () => { const t = root.dataset.theme || (dark.matches ? "dark" : "light"); $$(".iso").forEach((e) => (e.dataset.theme = t)); };
theme(); dark.addEventListener("change", theme); new MutationObserver(theme).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

const paint = (svg, layers, memo) => layers.forEach((h, i) => {
  if (memo[i] === h) return; memo[i] = h;
  let g = svg.children[i]; if (!g) { g = document.createElementNS("http://www.w3.org/2000/svg", "g"); svg.append(g); }
  g.innerHTML = h;
});
const ease = (a, b, dt, sec = 0.16) => {
  let busy = false;
  for (const q in b) {
    const v = b[q];
    if (typeof v === "number") { const d = v - a[q]; if (Math.abs(d) > 0.002) { a[q] += d * (1 - Math.exp(-dt / sec)); busy = true; } else a[q] = v; }
    else if (v && typeof v === "object") busy = ease(a[q], v, dt, sec) || busy;
  }
  return busy;
};
const cloneT = (o) => JSON.parse(JSON.stringify(o));

const saved = {};
function mount(id) {
  const sec = $(`[data-problem="${id}"]`), D = DEF[id], words = T.p[id], svg = $(".bench svg", sec), stage = $(".stage", sec);
  let s = { ...D.start }, snap = { ...s }, last = null, stamp = 0, a = cloneT(D.target(s)), memo = [], frame = 0, before = 0, seen = false;
  if (id === "f3") a.turn = 0;
  if (id === "f9") { a.x = -100; a.wheel = 0; }
  const F = FIGS[id];
  const tick = (now) => {
    const dt = before ? Math.min((now - before) / 1000, 0.05) : 0.016; before = now;
    const goal = D.target(s); let busy;
    if (still.matches) { const turn = a.turn; a = cloneT(goal); if (id === "f3") a.turn = turn || 0; busy = false; }
    else { busy = ease(a, goal, dt); if (id === "f3") { a.turn = (a.turn + a.drive * dt * 0.9) % (2 * Math.PI); busy = busy || a.drive > 0.003; }
      if (id === "f9") { const dr = goal.drift || 0; if (dr) a.x = ((a.x + 210 + dr * dt * 160) % 210) - 100; a.wheel = (a.wheel + s.flow * dt * 1.6) % (2 * Math.PI); busy = true; } }
    paint(svg, F.draw(s, a), memo);
    frame = busy && seen ? requestAnimationFrame(tick) : 0;
  };
  const kick = () => { if (!frame && seen) { before = 0; frame = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen) kick(); }, { rootMargin: "80px" }).observe(stage);

  const words0 = D.rows(D.start);
  const say = (what, from, to, was) => {
    const now = D.rows(s), up = [], down = [], same = [];
    now.forEach((r, i) => { const o = was[i], n = r.short || r.name; if (r.raw === o.raw) same.push(n); else if (typeof r.raw === "string") up.push(null), down.push([n, o.text, r.text]); else (r.raw > o.raw ? up : down).push(n); });
    const turned = down.filter(Array.isArray), dn = down.filter((x) => !Array.isArray(x)), u = up.filter(Boolean);
    let line = u.length || dn.length || same.length ? T.change(what, from, to, u, dn, same) : `${what}, ${from} to ${to}.`;
    if (turned.length) line = line.replace(/\.$/, "; ") + turned.map((t) => `${t[0]} now “${t[2]}”`).join("; ") + ".";
    $(".change", sec).innerHTML = line;
  };
  const show = () => {
    const rows = D.rows(s), r = D.run(s);
    rows.forEach((row, i) => {
      const tr = $$("tbody tr", sec)[i], was = words0[i];
      $(".now", tr).textContent = row.text;
      const d = row.raw === was.raw ? "" : typeof row.raw === "string" ? "≠" : row.raw > was.raw ? "▲" : "▼";
      $(".dir", tr).textContent = d; $(".dir", tr).setAttribute("aria-label", { "": U.same, "≠": "changed", "▲": U.up, "▼": U.down }[d]); tr.classList.toggle("moved", !!d);
    });
    $(".why", sec).textContent = words.why(s, r);
    if (D.text) $(".list", sec).innerHTML = D.text(s);
    $(".steps", sec).innerHTML = words.steps(s, r).map(([l, m]) => `<li><span>${l}</span><b>${m}</b></li>`).join("");
    for (const c of D.controls) {
      const el = $(`#${id}-${c.id}`, sec);
      if (c.type === "range") { el.value = s[c.id]; $(`#${id}-${c.id}-v`).innerHTML = c.show(s[c.id]); el.setAttribute("aria-valuetext", c.show(s[c.id]).replace(/<[^>]+>/g, "")); el.style.setProperty("--f", ((s[c.id] - c.min) / (c.max - c.min)) * 100 + "%"); }
      else if (c.type === "switch") { el.checked = !!s[c.id]; $(`#${id}-${c.id}-v`).textContent = s[c.id] ? U.on : U.off; }
      else $$(`input[name="${id}-${c.id}"]`, sec).forEach((x) => (x.checked = x.value === s[c.id]));
    }
    if (D.plot) D.plot($(".plot svg", sec), s, r, words.plot, (k2, v) => set(k2, v));
    saved[id] = s; kick();
  };
  function set(key, v) {
    if (key === last && s[key] === v) return;
    const t = performance.now(); if (key !== last || t - stamp > 1500) snap = { ...s };
    last = key; stamp = t; const c = D.controls.find((x) => x.id === key);
    s = { ...s, [key]: v }; if (D.fix) s = D.fix(s, key);
    const f = (x) => (c.type === "range" ? c.show(x) : c.type === "switch" ? (x ? U.on : U.off) : c.names[x]);
    if (snap[key] !== s[key]) say(cap1(c.name), f(snap[key]), f(s[key]), D.rows(snap));
    show();
  }
  const cap1 = (t) => (t[0] === "κ" ? t : t[0].toUpperCase() + t.slice(1));
  for (const c of D.controls) {
    if (c.type === "range") $(`#${id}-${c.id}`).addEventListener("input", (e) => set(c.id, +e.target.value));
    else if (c.type === "switch") $(`#${id}-${c.id}`).addEventListener("change", (e) => set(c.id, e.target.checked));
    else $$(`input[name="${id}-${c.id}"]`, sec).forEach((x) => x.addEventListener("change", (e) => set(c.id, e.target.value)));
  }
  $(".reset", sec).addEventListener("click", () => { s = { ...D.start }; last = null; $(".change", sec).textContent = U.first; show(); });
  const again = $(".again", sec);
  if (again) again.addEventListener("click", () => { D.reroll(); if (!still.matches) a.up = 0; a.pick = { ...D.pick }; memo = []; kick(); });
  for (const kind of ["predict", "check"]) {
    const box = $(`[data-quiz="${kind}"]`, sec);
    $$("button", box).forEach((b, i) => b.addEventListener("click", () => {
      const o = words[kind].o[i]; $$("button", box).forEach((x) => { x.setAttribute("aria-pressed", x === b); x.removeAttribute("data-r"); }); b.dataset.r = o[1] ? "yes" : "no";
      $(".reply", box).innerHTML = `<b>${o[1] ? U.right : U.wrong}</b> ${o[2]}`; answers[id + kind] = i;
    }));
  }
  if (D.plot) new ResizeObserver(() => D.plot($(".plot svg", sec), s, D.run(s), words.plot, (k2, v) => set(k2, v))).observe($(".plot", sec));
  show();
  return { load(x) { s = { ...s, ...x }; a = { ...a, ...cloneT(D.target(s)) }; show(); } };
}
const answers = {};
const units = Object.fromEntries(Object.keys(DEF).map((id) => [id, mount(id)]));
const hot = window.claude?.hot;
hot?.snapshot(() => ({ saved, answers }));
const restore = (d) => { for (const id in d?.saved || {}) units[id]?.load(d.saved[id]); for (const q in d?.answers || {}) { const id = q.slice(0, 2), kind = q.slice(2); $$(`[data-problem="${id}"] [data-quiz="${kind}"] button`)[d.answers[q]]?.click(); } };
if (hot?.ready) hot.ready(restore); else restore(hot?.data);

{ // the opening picture: the ring closes, holds, opens
  const svg = $(".hero svg"), memo = [], s = { trigger: "antibody", c1inh: false, daf: false, cd59: false, c9: 14 }; let seen = false, frame = 0, t = 7, before = 0;
  const go = (now) => { const dt = before ? Math.min((now - before) / 1000, 0.05) : 0; before = now; t = (t + dt) % 15;
    const n = t < 7 ? t * 2 : t < 12 ? 14 : 14 - (t - 12) * 14 / 3;
    paint(svg, FIGS.f6.draw({ ...s, c9: Math.max(0, Math.ceil(n)) }, { staves: Math.max(0, n), col: 1, st: [1, 1, 1, 1, n > 0.05 ? 1 : 0] }), memo);
    frame = seen ? requestAnimationFrame(go) : 0; };
  if (!still.matches) new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; if (seen && !frame) { before = 0; frame = requestAnimationFrame(go); } }).observe(svg);
}
