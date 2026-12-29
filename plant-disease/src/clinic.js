import * as F from "./figs.js";
import { h, T, engrave } from "./app.js";
import * as D from "./clinic-data.mjs";
import { species } from "./fmt.mjs";
const { TESTS, TOOLS, CLASSES } = D, $ = (s, r = document) => r.querySelector(s);
let X, DISEASES, CASES, DEFAULTS;
const byId = (id) => DISEASES.find((d) => d.id === id), chem = (q) => X.chem[q] || q, klass = (q) => X.classes[q] || q;
/* join the data with the words of the current language */
function load() {
  X = T.clinic;
  DISEASES = D.DISEASES.map((d) => { const [name, see, confirm, says, agent, extra] = X.diseases[d.id]; return { ...d, name, see, confirm, extra, agent: species(agent), t: Object.fromEntries(Object.entries(d.t).map(([k, v]) => [k, [v, says[k]]])) }; });
  CASES = D.CASES.map((c, i) => ({ d: c.d, say: X.cases[i][0], r: Object.fromEntries(Object.entries(c.r).map(([k, v]) => [k, [v[0], X.cases[i][1][k], v[1]]])) }));
  DEFAULTS = Object.fromEntries(Object.entries(D.DEFAULTS).map(([k, v]) => [k, [v[0], X.defaults[k], v[1]]]));
}
const fold = (q) => q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // search ignores accents
const list = (a) => `<ul>${a.map((q) => `<li>${q}</li>`).join("")}</ul>`;
const lines = (d, v) => TOOLS.filter((k) => d.t[k]?.[0] === v).map((k) => `<b>${X.tools[k]}.</b> ${d.t[k][1]}`);

export function clinic(main) {
  load(); const treat = {};
  identify(main, (id) => treat.open(id));
  treat.open = treatment(main);
  guide(main);
}

function identify(main, openTreat) {
  const t = X.id;
  let s = { c: 0, used: [], pick: "" };
  const sec = h(`<section id="identify" class="prob clin" aria-labelledby="identify-h">
    <div class="read"><h2 id="identify-h">${t.title}</h2><p class="where">${t.ref}</p>${t.intro.map((q) => `<p>${q}</p>`).join("")}</div>
    <div class="bench"><div class="stage"><div class="view">${F.clinicBench.html(t.label)}</div><p class="cap">${t.caption}</p></div>
      <div class="side"><div class="ctl one"><label for="case">${t.specimen}</label><select id="case">${CASES.map((c, i) => `<option value="${i}">${i + 1}. ${c.say}</option>`).join("")}</select></div>
        <h3>${t.tests}</h3><div class="btns tests">${TESTS.map((k) => `<button type="button" data-t="${k}" aria-pressed="false">${X.tests[k]}</button>`).join("")}</div>
        <h3>${t.log}</h3><div class="log" role="log"></div></div></div>
    <div class="after"><div class="verdict"><fieldset><legend><h3>${t.ask}</h3></legend><div class="picks">${Object.entries(X.groups).map(([k, n]) => `<label><input type="radio" name="culprit" value="${k}"><span><b>${n}</b> ${X.traits[k]}</span></label>`).join("")}</div></fieldset><div class="fb" role="status"></div></div>
      <div class="theory"><h3>${t.signs}</h3>${t.theory}<h3 class="gap">${t.sampleH}</h3>${list(t.sample)}</div></div></section>`);
  main.append(sec);
  const result = (k) => CASES[s.c].r[k] || DEFAULTS[k];
  function paint() {
    const c = CASES[s.c], d = byId(c.d), last = s.used[s.used.length - 1];
    $("#case", sec).value = s.c;
    sec.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", s.used.includes(b.dataset.t)));
    $(".log", sec).innerHTML = s.used.length ? `<dl>${s.used.map((k) => { const r = result(k); return `<div class="${r[2] ? "key" : ""}"><dt>${X.tests[k]}</dt><dd>${r[1]}</dd></div>`; }).join("")}</dl>` : `<p>${t.none}</p>`;
    sec.querySelectorAll("[name=culprit]").forEach((q) => (q.checked = q.value === s.pick));
    const fb = $(".fb", sec); fb.innerHTML = "";
    if (s.pick && !s.used.length) fb.innerHTML = `<p>${t.before}</p>`;
    else if (s.pick) {
      const ok = s.pick === d.g, keys = Object.keys(c.r).filter((k) => c.r[k][2]);
      fb.innerHTML = ok ? `<p>${t.right(d)} ${t.used(s.used.length)}</p><p>${t.hints[d.g]}</p><div class="btns"><button type="button" class="tr">${t.treat}</button><button type="button" class="nx">${t.next}</button></div>` : `<p>${t.wrong} ${t.hints[s.pick]} ${keys.some((k) => s.used.includes(k)) ? t.again : t.noKey}</p>`;
      if (ok) { $(".tr", fb).onclick = () => openTreat(d.id); $(".nx", fb).onclick = () => { set({ c: (s.c + 1) % CASES.length, used: [], pick: "" }); $(".bench", sec).scrollIntoView({ block: "start" }); $("#case", sec).focus({ preventScroll: true }); }; }
      fb.dataset.ok = ok;
    }
    $(".scene", sec).innerHTML = engrave(F.clinicBench.scene({ look: d.look, view: last ? result(last)[0] : "idle", test: last }));
  }
  const set = (n) => { s = n; paint(); };
  $("#case", sec).onchange = (e) => set({ c: +e.target.value, used: [], pick: "" });
  sec.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => set({ ...s, used: [...s.used.filter((k) => k !== b.dataset.t), b.dataset.t] })));
  sec.querySelectorAll("[name=culprit]").forEach((q) => (q.onchange = () => set({ ...s, pick: q.value })));
  sec.probe = { get: () => s, set, p: { base: { ...s } } };
  paint();
}

function treatment(main) {
  const t = X.tr;
  let s = { d: "lateblight", plan: [], checked: false };
  const opts = Object.entries(X.groups).map(([g, n]) => { const q = DISEASES.filter((d) => d.g === g); return `<optgroup label="${n}">${q.map((d) => `<option value="${d.id}">${d.name}</option>`).join("")}</optgroup>`; }).join("");
  const sprays = Object.entries(CLASSES).map(([c, a]) => `<optgroup label="${klass(c)}">${a.map((q) => `<option value="${q}">${chem(q)}</option>`).join("")}</optgroup>`).join("");
  const sec = h(`<section id="treat" class="prob clin" aria-labelledby="treat-h">
    <div class="read"><h2 id="treat-h">${t.title}</h2><p class="where">${t.ref}</p>${t.intro.map((q) => `<p>${q}</p>`).join("")}</div>
    <div class="bench"><div class="stage"><div class="view">${F.treatBench.html(t.label)}</div><p class="cap">${t.caption}</p></div>
      <div class="side"><div class="ctl one"><label for="dis">${t.disease}</label><select id="dis">${opts}</select></div><p class="sees"></p>
        <fieldset class="plan"><legend><h3>${t.plan}</h3></legend>${TOOLS.map((k) => `<label><input type="checkbox" value="${k}"><span>${X.tools[k]}</span></label>`).join("")}</fieldset>
        <div class="btns"><button type="button" class="ck">${t.check}</button><button type="button" class="sh">${t.show}</button><button type="button" class="cl">${t.clear}</button></div></div>
      <div class="report" role="status"></div></div>
    <div class="after"><div class="theory"><h3>${t.leversH}</h3>${t.theory}<h3 class="gap">${t.safeH}</h3>${list(t.safe)}<p class="src">${t.safeRef}</p></div>
      <div class="rot"><h3>${t.rotH}</h3><p>${t.rot}</p><div class="ctl one"><label for="f1">${t.first}</label><select id="f1">${sprays}</select></div><div class="ctl one"><label for="f2">${t.second}</label><select id="f2">${sprays}</select></div><p class="fb" role="status"></p><p class="src">${t.rotRef}</p></div></div></section>`);
  main.append(sec);
  const boxes = [...sec.querySelectorAll(".plan input")];
  function paint() {
    const d = byId(s.d); $("#dis", sec).value = s.d; $(".sees", sec).textContent = d.see;
    boxes.forEach((b) => (b.checked = s.plan.includes(b.value)));
    const verdict = s.checked ? Object.fromEntries(Object.entries(d.t).map(([k, v]) => [k, v[0]])) : null, rep = $(".report", sec);
    $(".scene", sec).innerHTML = engrave(F.treatBench.scene({ look: d.look, plan: s.plan, verdict }));
    if (!s.checked) return void (rep.innerHTML = "");
    if (!s.plan.length) return void (rep.innerHTML = `<p>${t.empty}</p>`);
    const row = (k, cls, word, text) => `<li class="${cls}"><b>${X.tools[k]}</b><em>${word}</em><span>${text}</span></li>`;
    const W = [["bad", t.bad], ["part", t.part], ["good", t.good]], missed = TOOLS.filter((k) => d.t[k]?.[0] === 2 && !s.plan.includes(k)), hit = s.plan.filter((k) => d.t[k]?.[0] > 0).length;
    rep.innerHTML = `<p>${t.sum(hit, missed.length)}</p><ul class="rows">${TOOLS.filter((k) => s.plan.includes(k)).map((k) => (d.t[k] ? row(k, ...W[d.t[k][0]], d.t[k][1]) : row(k, "unk", t.unk, ""))).join("")}${missed.map((k) => row(k, "miss", t.miss, d.t[k][1])).join("")}</ul>${d.extra ? `<p>${d.extra}</p>` : ""}<p class="src">${X.gd.pages} ${d.pp}</p>`;
  }
  const set = (n) => { s = n; paint(); };
  $("#dis", sec).onchange = (e) => set({ d: e.target.value, plan: [], checked: false });
  boxes.forEach((b) => (b.onchange = () => set({ ...s, checked: false, plan: TOOLS.filter((k) => boxes.find((q) => q.value === k).checked) })));
  $(".ck", sec).onclick = () => set({ ...s, checked: true });
  $(".sh", sec).onclick = () => set({ ...s, plan: TOOLS.filter((k) => byId(s.d).t[k]?.[0] > 0), checked: true });
  $(".cl", sec).onclick = () => set({ ...s, plan: [], checked: false });
  const f1 = $("#f1", sec), f2 = $("#f2", sec), cls = (q) => Object.keys(CLASSES).find((c) => CLASSES[c].includes(q));
  f1.value = "Iprodione"; f2.value = "Vinclozolin";
  const rot = () => { const a = f1.value, b = f2.value, fb = $(".rot .fb", sec), same = cls(a) === cls(b); fb.dataset.ok = !same; fb.innerHTML = a === b ? t.sameOne : same ? t.same(chem(a), chem(b), klass(cls(a))) : t.diff(chem(a), chem(b), klass(cls(a)), klass(cls(b))); };
  f1.onchange = f2.onchange = rot; rot();
  sec.probe = { get: () => s, set, p: { base: { ...s } } };
  paint();
  return (id) => { set({ d: id, plan: [], checked: false }); sec.scrollIntoView({ block: "start" }); $("#dis", sec).focus({ preventScroll: true }); };
}

function guide(main) {
  const t = X.gd;
  const sec = h(`<section id="guide" class="prob clin" aria-labelledby="guide-h"><div class="read"><h2 id="guide-h">${t.title}</h2><p class="where">${t.ref}</p></div>
    <div class="find"><div class="ctl one"><label for="q">${t.find}</label><input id="q" type="search" autocomplete="off"></div><div class="ctl one"><label for="g">${t.group}</label><select id="g"><option value="">${t.all}</option>${Object.entries(X.groups).map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></div><p class="n" role="status"></p></div>
    <div class="entries"></div></section>`);
  main.append(sec);
  const box = $(".entries", sec), rows = DISEASES.map((d) => {
    const part = (n, v) => { const a = lines(d, v); return a.length ? `<dt>${n}</dt><dd>${list(a)}</dd>` : ""; };
    const el = h(`<details><summary><b>${d.name}</b><span>${X.groups[d.g]}</span><i>${d.see}</i></summary><dl><dt>${X.groups[d.g]}</dt><dd>${d.agent}</dd><dt>${t.see}</dt><dd>${d.see}</dd><dt>${t.confirm}</dt><dd>${d.confirm}</dd>${part(t.works, 2)}${part(t.part, 1)}${part(t.bad, 0)}${d.extra ? `<dt>${t.also}</dt><dd>${d.extra}</dd>` : ""}<dt>${t.pages}</dt><dd>${d.pp}</dd></dl></details>`);
    box.append(el); return { d, el, text: fold(el.textContent) };
  });
  const none = h(`<p hidden>${t.none}</p>`); box.append(none);
  const q = $("#q", sec), g = $("#g", sec);
  const run = () => { const w = fold(q.value).split(/\s+/).filter(Boolean); let c = 0; rows.forEach((r) => { const ok = (!g.value || r.d.g === g.value) && w.every((x) => r.text.includes(x)); r.el.hidden = !ok; c += ok; }); none.hidden = c > 0; $(".n", sec).textContent = t.count(c); };
  q.oninput = g.onchange = run; run();
}
