const T = EN, $ = (sel, el = document) => el.querySelector(sel), esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const ORDER = ["mix", "ph", "cycle", "food", "dose", "eggs", "broods", "season"], VIEW = {};
// Each figure uses its own space: crop the drawing to what it contains.
const CROP = { eggs: "44 0 552 400" };

$("#toc .wrap").innerHTML = ORDER.map((id) => `<a href="#${id}">${T[id].nav}</a>`).join("") + `<a href="#species">Fish table</a>`;
$("#lesson").innerHTML = ORDER.map((id, i) => {
  const t = T[id], next = ORDER[i + 1];
  const opts = (list, kind) => `<div class="opts" data-kind="${kind}">${list.map((o, k) => `<button type="button" data-k="${k}">${o}</button>`).join("")}</div><div class="fb" aria-live="polite"></div>`;
  return `<section class="prob" id="${id}"><div class="wrap">
  <div class="intro"><div><h2>${t.title}</h2><p>${t.problem}</p><p class="page">${T.ui.page} ${t.page}</p></div><div class="q"><h3>${T.ui.predict}</h3><p>${t.predict.q}</p>${opts(t.predict.options, "predict")}</div></div>
  <div class="lab"><div><div class="stage iso"></div>${t.labels.length > 1 ? `<div class="names">${t.labels.map((l) => `<span>${l}</span>`).join("")}</div>` : ""}<p class="say" aria-live="polite"></p><p class="moved">${T.ui.start}</p>${t.plot ? `<div class="plot"><h4>${t.plot.title}</h4><svg role="img" aria-label="${t.plot.title}"></svg></div>` : ""}</div>
  <div><form class="ctl">${CONTROLS[id].map((c) => { const [name, sym, unit] = t.controls[c.key], key = `${id}-${c.key}`, label = `${name}${sym ? ` <i>${sym}</i>` : ""}`;
    return c.flag ? `<fieldset data-c="${c.key}"><legend>${name}</legend><div class="seg"><button type="button" data-v="1">${T.ui.on}</button><button type="button" data-v="0">${T.ui.off}</button></div></fieldset>`
      : c.options ? `<fieldset data-c="${c.key}"><legend>${name}</legend><div class="seg">${c.options.map((o) => `<button type="button" data-v="${o}">${t.options[o]}</button>`).join("")}</div></fieldset>`
      : `<div data-c="${c.key}"><label for="${key}"><span>${label}</span><output for="${key}"></output></label><input type="range" id="${key}" min="${c.min}" max="${c.max}" step="${c.step}"></div>`; }).join("")}
    <button type="button" class="reset">${T.ui.reset}</button></form>
    <table class="res"><thead><tr><th>${T.ui.output}</th><th>${T.ui.now}</th><th>${T.ui.book}</th></tr></thead><tbody></tbody></table></div></div>
  <p class="note">${t.note}</p>
  <div class="learn"><div><h3>${T.ui.why}</h3>${t.theory}</div><div><h3>${T.ui.work}</h3><ol class="steps"></ol></div></div>
  ${t.table ? `<div class="signs"><h3>${t.table.title}</h3><div class="scroll"><table><thead><tr>${t.table.head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${t.table.rows.map((r) => `<tr>${r.map((c, k) => (k ? `<td>${c}</td>` : `<th>${c}</th>`)).join("")}</tr>`).join("")}</tbody></table></div><p class="page" style="margin-top:8px">${T.ui.page} ${t.table.page}</p></div>` : ""}
  <div class="chk"><h3>${T.ui.check}</h3><p>${t.check.q}</p>${opts(t.check.options.map((o) => o[0]), "check")}</div>
  <p style="margin-top:28px">${next ? `${T.ui.next}: <a href="#${next}">${T[next].title}</a>` : `${T.ui.next}: <a href="#species">Breeding conditions, fish by fish</a>`}</p>
  </div></section>`;
}).join("");

const calc = (id, s) => MODELS[id](s);
function setup(id) {
  const el = $("#" + id), t = T[id], book = bookState(id), keep = tidy[id] || ((s) => s);
  let s = { ...book }, before = null, active = null;
  const bookOut = () => { const b = { ...book }; return t.outs(b, calc(id, b)); };
  const fmt = (c, v) => { let u = t.controls[c.key][2]; if (u === "days" && v === 1) u = "day"; return `${c.step < 1 ? n1(v) : v}${u ? (u === "%" ? "%" : " " + u) : ""}`; };
  const outsOf = (state) => t.outs(state, calc(id, state));
  function render() {
    s = keep(s);
    const r = calc(id, s), out = t.outs(s, r), base = bookOut();
    $(".stage", el).innerHTML = FIGS[id](s, r, esc(t.alt(s, r)));
    if (CROP[id]) $(".stage svg", el).setAttribute("viewBox", CROP[id]);
    const st = t.status(s, r), say = $(".say", el); say.textContent = st.t; say.className = "say" + (st.ok === true ? " ok" : st.ok === false ? " bad" : "");
    $(".res tbody", el).innerHTML = out.map(([name, , txt], i) => { const b = base.find((q) => q[0] === name); return `<tr class="${b && b[2] !== txt ? "chg" : ""}"><th>${name}</th><td>${txt}</td><td>${b ? b[2] : "–"}</td></tr>`; }).join("");
    $(".steps", el).innerHTML = t.steps(s, r).map((x) => `<li>${x}</li>`).join("");
    for (const c of CONTROLS[id]) { const box = $(`[data-c="${c.key}"]`, el); if (c.options || c.flag) box.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(c.flag ? (b.dataset.v === "1") === s[c.key] : b.dataset.v === s[c.key]))); else { const inp = $("input", box); if (Number(inp.value) !== s[c.key]) inp.value = s[c.key]; const txt = id === "season" && c.key === "day" ? dateOf(s.day) : fmt(c, s[c.key]); $("output", box).textContent = txt; inp.setAttribute("aria-valuetext", txt); } }
    if (t.plot) PLOTS[id]($(".plot svg", el), s, r, t.plot);
  }
  // One line that says what the last control changed, and what it left alone.
  function tell(c) {
    const was = outsOf(before), now = outsOf(s), up = T.ui.up, down = T.ui.down, name = t.controls[c.key][0], a = before[c.key], b = s[c.key];
    if (a === b) return;
    const moves = [], still = [];
    for (const [label, v, txt] of now) { const w = was.find((q) => q[0] === label); if (!w) continue; if (w[2] === txt) still.push(label.toLowerCase()); else moves.push(typeof v === "number" && typeof w[1] === "number" && /\d/.test(txt) && /\d/.test(w[2]) ? `${label.toLowerCase()} ${v > w[1] ? up : down}` : `${label.toLowerCase()} now ${txt}`); }
    const head = c.options ? `${t.options[b]}` : c.flag ? `${name} ${b ? T.ui.on.toLowerCase() : T.ui.off.toLowerCase()}` : `${name} ${b > a ? up : down}`;
    $(".moved", el).textContent = `${head}: ${moves.length ? moves.join(", ") : T.ui.none}.${still.length && moves.length ? ` ${T.ui.same}: ${still.join(", ")}.` : ""}`;
  }
  const change = (c, v) => { if (active !== c.key) { before = { ...s }; active = c.key; } s = { ...s, [c.key]: v }; render(); tell(c); };
  for (const c of CONTROLS[id]) {
    const box = $(`[data-c="${c.key}"]`, el);
    if (c.options || c.flag) box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { active = null; change(c, c.flag ? b.dataset.v === "1" : b.dataset.v); } });
    else { const inp = $("input", box); inp.addEventListener("input", () => change(c, Number(inp.value))); inp.addEventListener("change", () => { active = null; }); }
  }
  $(".reset", el).addEventListener("click", () => { s = { ...book }; active = null; $(".moved", el).textContent = T.ui.start; render(); });
  el.querySelectorAll(".opts").forEach((o) => o.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return; const k = Number(b.dataset.k), fb = o.nextElementSibling;
    const good = o.dataset.kind === "predict" ? k === t.predict.answer : t.check.options[k][1], why = o.dataset.kind === "predict" ? t.predict.why : t.check.options[k][2];
    o.querySelectorAll("button").forEach((x) => { delete x.dataset.r; }); b.dataset.r = good ? "y" : "n";
    fb.innerHTML = `<b class="${good ? "" : "no"}">${good ? T.ui.right : T.ui.wrong}</b> ${why}`;
  }));
  render(); VIEW[id] = { render, get: () => s, set: (n) => { s = { ...s, ...n }; render(); } };
}

// Plots share one small frame: size to the box, a baseline, few ticks, names beside the lines.
function frame(svg, x0, x1, y1, pad = { l: 38, r: 14, t: 16, b: 34 }) {
  const w = Math.max(280, svg.clientWidth || 700), h = svg.clientHeight || 210; svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
  return { w, h, pad, X: (v) => pad.l + (v - x0) / (x1 - x0) * (w - pad.l - pad.r), Y: (v) => h - pad.b - v / y1 * (h - pad.t - pad.b) };
}
const txt = (x, y, s, a = "start", cls = "", fill = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}"${fill ? ` style="fill:${fill};font-weight:600"` : ""}>${s}</text>`;
const ln = (x1, y1, x2, y2, c = "var(--line)", w = 1, extra = "") => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${c}" stroke-width="${w}"${extra}/>`;
const PLOTS = {
  cycle(svg, s, r, t) {
    const top = Math.max(2, ...r.rows.map((q) => Math.max(q.a, q.n))) * 1.12, f = frame(svg, 0, 84, top), id = "cyc", C = { a: "var(--red)", n: "light-dark(#8a6500,#e3b93c)", o: "var(--link)" };
    const step = [1, 2, 5, 10, 20].find((k) => top / k <= 4.5) || 40; let g = `<clipPath id="${id}"><rect x="${f.pad.l}" y="${f.pad.t}" width="${f.w - f.pad.l - f.pad.r}" height="${f.h - f.pad.t - f.pad.b}"/></clipPath>`;
    for (let v = 0; v <= top; v += step) g += ln(f.X(0), f.Y(v), f.X(84), f.Y(v)) + txt(f.pad.l - 6, f.Y(v) + 5, v, "end");
    for (let d = 0; d <= 84; d += f.w < 480 ? 28 : 14) g += txt(f.X(d), f.h - 12, d === 84 ? "84 days" : d, d === 84 ? "end" : "middle");
    const path = (k) => r.rows.map((q, d) => `${d ? "L" : "M"}${f.X(d).toFixed(1)} ${f.Y(q[k]).toFixed(1)}`).join("");
    g += `<g clip-path="url(#${id})">${["o", "n", "a"].map((k) => `<path d="${path(k)}" fill="none" stroke="${C[k]}" stroke-width="2.4" stroke-linejoin="round"/>`).join("")}</g>`;
    g += ln(f.X(s.day), f.pad.t, f.X(s.day), f.Y(0), "var(--ink)", 1.5);
    g += txt(f.X(r.peakA), f.Y(r.rows[r.peakA].a) - 7, t.a, "end", "", C.a) + txt(f.X(Math.min(r.peakN, 74)), f.Y(r.rows[r.peakN].n) - 6, t.n, "middle", "", C.n);
    const over = r.rows.findIndex((q) => q.o > top * 0.5); if (over > 0) g += txt(Math.min(f.X(over) + 10, f.w - 60), f.Y(top * 0.5) + 14, t.o, "start", "", C.o);
    svg.innerHTML = g;
  },
  food(svg, s, r, t) {
    const f = frame(svg, 0, 21, 1, { l: 74, r: 14, t: 6, b: 34 }), rows = r.list.length + 1, H = (f.h - f.pad.t - f.pad.b) / 7, bar = (a, b, i, c, extra = "") => (b > 0 && a < 21 ? `<rect x="${f.X(Math.max(0, a)).toFixed(1)}" y="${(f.pad.t + i * H + 3).toFixed(1)}" width="${Math.max(0, f.X(Math.min(21, b)) - f.X(Math.max(0, a))).toFixed(1)}" height="${(H - 6).toFixed(1)}" fill="${c}"${extra}/>` : "");
    let g = "";
    for (let d = 0; d <= 21; d += 7) g += ln(f.X(d), f.pad.t, f.X(d), f.h - f.pad.b) + txt(f.X(d), f.h - 12, d ? (d === 21 ? "day 21" : `day ${d}`) : "spawning", d === 21 ? "end" : d ? "middle" : "start");
    g += txt(0, f.pad.t + H / 2 + 5, f.w < 480 ? "Need" : "Fry eat") + bar(r.from, r.to, 0, "var(--ink)"); r.gaps.forEach(([a, b]) => { g += bar(a, b, 0, "var(--red)"); });
    r.list.forEach((c, i) => { g += txt(0, f.pad.t + (i + 1) * H + H / 2 + 5, `${t.bottle} ${i + 1}`) + bar(c.set, c.from, i + 1, "var(--line)") + bar(c.from, c.to, i + 1, "var(--shrimp)"); });
    svg.innerHTML = g + ln(f.X(s.day), f.pad.t, f.X(s.day), f.h - f.pad.b, "var(--link)", 2);
  },
  broods(svg, s, r, t) {
    const top = Math.max(10, r.total), f = frame(svg, 0, 210, top, { l: 48, r: 14, t: 16, b: 34 }), step = [5, 10, 20, 50, 100, 200, 500].find((k) => top / k <= 4.5) || 500; let g = "";
    for (let v = 0; v <= top; v += step) g += ln(f.X(0), f.Y(v), f.X(210), f.Y(v)) + txt(f.pad.l - 6, f.Y(v) + 5, v, "end");
    for (let d = 0; d <= 210; d += 42) g += txt(f.X(d), f.h - 12, d === 210 ? (f.w < 480 ? "210" : "210 days") : d, d === 210 ? "end" : "middle");
    let p = `M${f.X(0)} ${f.Y(0)}`, last = 0; r.births.forEach((b) => { const x = f.X(Math.min(210, b.day)); p += `L${x} ${f.Y(last)}`; if (b.day <= 210) { p += `L${x} ${f.Y(b.total)}`; last = b.total; } }); p += `L${f.X(210)} ${f.Y(last)}`;
    svg.innerHTML = g + `<path d="${p}L${f.X(210)} ${f.Y(0)}Z" fill="var(--shrimp)" opacity=".25"/><path d="${p}" fill="none" stroke="var(--shrimp)" stroke-width="2.4"/>` + ln(f.X(s.day), f.pad.t, f.X(s.day), f.Y(0), "var(--ink)", 1.5);
  },
  season(svg, s, r, t) {
    const f = frame(svg, 0, 365, 28); let g = "", names = f.w < 480 ? ["Jan", "", "", "Apr", "", "", "Jul", "", "", "Oct"] : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let v = 0; v <= 25; v += 5) if (v % 10 === 0) g += ln(f.X(0), f.Y(v), f.X(365), f.Y(v)) + txt(f.pad.l - 6, f.Y(v) + 5, v, "end");
    names.forEach((m, i) => { if (m) g += txt(f.X(i * 30.4 + 4), f.h - 12, m); });
    if (r.spawns) g += `<rect x="${f.X(r.rise)}" y="${f.pad.t}" width="${f.X(235) - f.X(r.rise)}" height="${f.Y(0) - f.pad.t}" fill="var(--good)" opacity=".16"/>` + txt((f.X(r.rise) + f.X(235)) / 2, f.Y(0) - 8, "spawning", "middle", "", "var(--good)");
    g += ln(f.X(0), f.Y(15), f.X(365), f.Y(15), "var(--good)", 1.5) + txt(f.X(365), f.Y(15) - 6, t.line, "end", "", "var(--good)");
    if (r.winterMax !== null) g += ln(f.X(0), f.Y(10), f.X(365), f.Y(10), "var(--link)", 1.5) + txt(f.X(365), f.Y(10) + 17, t.cold, "end", "", "var(--link)");
    g += `<path d="${r.rows.map((v, d) => `${d ? "L" : "M"}${f.X(d).toFixed(1)} ${f.Y(v).toFixed(1)}`).join("")}" fill="none" stroke="var(--red)" stroke-width="2.4"/>` + ln(f.X(s.day), f.pad.t, f.X(s.day), f.Y(0), "var(--ink)", 1.5) + `<circle cx="${f.X(s.day)}" cy="${f.Y(r.temp)}" r="5" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`;
    svg.innerHTML = g;
  },
};

// Straight from the book's breeding tables.
const SPECIES = [
  ["Cichlids", "64 to 65"], ["Angelfish", "26–28", "under 7.0", "under 10", "up to 1000, usually several hundred", "48–72 h", "Both parents guard"], ["Discus", "28–32", "5.5–6.5", "under 5", "up to 400, usually about 150", "48–60 h", "Both parents, fry feed on their skin"], ["Firemouth", "25", "–", "–", "several hundred", "48–72 h", "Both parents guard"], ["Egyptian mouthbrooder", "22–25", "–", "–", "about 100", "fry leave after 10 days", "In the female's mouth"], ["Ram", "22–25", "–", "–", "100–200", "48–72 h", "Both parents guard"], ["Krib", "25–28", "–", "–", "100 or more", "72–96 h", "Cave roof, both parents"],
  ["Gouramis and relatives", "78 to 79"], ["Dwarf gourami", "28–30", "about 7.0", "under 7–8", "several hundred", "24 h", "Male tends a bubble nest"], ["Chocolate gourami", "25–30", "6.0–6.5", "under 5", "up to 80", "fry leave after 21 days", "In the female's mouth"], ["Siamese fighting fish", "27", "–", "–", "several hundred", "36–48 h", "Male guards a bubble nest"], ["Paradisefish", "22", "–", "–", "several hundred", "24–30 h", "Male guards a bubble nest"],
  ["Tetras", "82 to 83"], ["Neon tetra", "23–24", "5.5–6.0", "1–2", "several dozen", "24 h", "None, remove parents"], ["Cardinal tetra", "23–24", "6.0–6.5", "3–4", "several dozen", "24 h", "None, remove parents"], ["Congo tetra", "25", "6–7", "under 3–4", "up to 300", "6 days", "None, remove parents"],
  ["Barbs, danios and rasboras", "90 to 91"], ["Tiger barb", "26–27", "6.5", "5–8", "several hundred", "36 h", "None, remove parents"], ["Danios", "28–29", "–", "–", "several hundred", "24 h", "None, remove parents"], ["White cloud minnow", "18–20", "–", "–", "50–100", "24 h", "None"], ["Harlequin", "28", "5.5", "1–3", "up to 250", "24–30 h", "None, remove parents"],
  ["Catfish", "94 to 95"], ["Corydoras", "23–24", "not alkaline", "not hard", "up to 200", "3–5 days", "None, remove parents"],
  ["Livebearers", "102 to 103"], ["Guppy", "20–25", "–", "not very soft", "20–200 young", "born after 21–35 days", "None"], ["Platy", "23–26", "–", "not very soft", "10–80 or more young", "born after 28–42 days", "None"], ["Swordtail", "23–26", "–", "not very soft", "20–100 young", "born after 28–42 days", "None"], ["Black molly", "23–26", "–", "add 0.5–1 g salt per litre", "20–60 young", "born after 40–70 days", "None"], ["Halfbeak", "26", "–", "–", "usually 10–20 young", "born after 40–45 days", "None"],
  ["Coldwater fish", "112 to 113"], ["Goldfish", "spring rise to 15", "–", "–", "many thousands", "3–4 days", "None, remove parents or eggs"], ["Bitterling", "spring rise", "–", "–", "about 50", "2–3 weeks", "Inside a live mussel"], ["Pumpkinseed", "spring rise", "–", "–", "several thousand", "3–5 days", "Male guards a nest"], ["Three-spined stickleback", "room, unheated", "–", "–", "about 100", "about a week", "Male guards a nest"],
];
$("#spec").innerHTML = `<thead><tr>${["Fish", "Water °C", "pH", "Hardness °dH", "Eggs or young", "Hatching", "Care"].map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${SPECIES.map((r) => (r.length === 2 ? `<tr class="grp"><td colspan="7">${r[0]} <span class="page">p. ${r[1]}</span></td></tr>` : `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th>${c}</th>`)).join("")}</tr>`)).join("")}</tbody>`;

ORDER.forEach(setup);
{ const s = bookState("eggs"); $("#hero").innerHTML = FIGS.eggs(s, eggModel(s), ""); $("#hero svg").setAttribute("viewBox", "50 10 540 386"); }
const redraw = new ResizeObserver(() => ORDER.filter((id) => T[id].plot).forEach((id) => VIEW[id].render())); redraw.observe($("#lesson"));
const links = [...document.querySelectorAll("#toc a")], seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) links.forEach((a) => { const on = a.hash === "#" + e.target.id; on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); if (on) a.parentElement.scrollTo({ left: a.offsetLeft - 80 }); }); }, { rootMargin: "-20% 0px -70% 0px" }); document.querySelectorAll(".prob,.cards").forEach((e) => seen.observe(e));
const hot = window.claude?.hot, restore = (d) => { for (const id in d || {}) if (VIEW[id]) VIEW[id].set(d[id]); }; hot?.snapshot(() => Object.fromEntries(ORDER.map((id) => [id, VIEW[id].get()]))); if (hot?.ready) hot.ready(restore); else restore(hot?.data);
window.lesson = VIEW;
