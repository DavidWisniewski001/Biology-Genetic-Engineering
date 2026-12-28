import { readFileSync, writeFileSync } from "node:fs";
import * as k from "./vendor/anatomy/iso-kit.mjs"; import { FIGS } from "./figs.mjs"; import { DEF as DEF1 } from "./def.mjs";
import { DEF2 } from "./def2.mjs";
const DEF = { ...DEF1, ...DEF2 }; import { STR } from "./text.mjs";
const T = STR.en, U = T.ui, ids = Object.keys(DEF);
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const wrap = (name, src) => { const names = [...src.matchAll(/^export (?:const|function|let|class) (\w+)/gm)].map((m) => m[1]); return `const ${name} = (() => {\n${src.replace(/^import .*$/gm, "").replace(/^export \{[^}]*\};?$/gm, "").replace(/^export /gm, "")}\nreturn { ${names.join(", ")} };\n})();`; };
const js = [wrap("k", read("./vendor/anatomy/iso-kit.mjs")), wrap("M", read("./model.mjs")),
  wrap("FMT", read("./fmt.mjs")), "const { num, pct } = FMT;",
  wrap("TX2", read("./text2.mjs")), "const { P2, END2 } = TX2;",
  wrap("TX", read("./text.mjs")), "const { STR } = TX;",
  wrap("FG2", read("./figs2.mjs")), "const { build } = FG2;",
  wrap("FG", read("./figs.mjs")), "const { FIGS } = FG;",
  wrap("DF", read("./def.mjs")), wrap("DF2", read("./def2.mjs")), "const DEF = { ...DF.DEF, ...DF2.DEF2 };",
  read("./live.js")].join("\n\n").replace(/<\/script/g, "<\\/script");
const fig = (id, s, a) => { const F = FIGS[id]; return `<svg class="iso-svg iso-figure-svg" viewBox="0 0 600 ${F.H}" role="img" aria-label="${F.label.replace(/"/g, "&quot;")}">${F.draw(s, a).map((h) => `<g>${h}</g>`).join("")}</svg>`; };
const plain = (t) => t.replace(/<[^>]+>/g, "");
const control = (id, c) => {
  const sym = c.sym ? `<i>${c.sym}</i> ` : "", v = DEF[id].start[c.id];
  if (c.type === "range") return `<div class="ctl"><label for="${id}-${c.id}">${sym}${c.name}</label><output id="${id}-${c.id}-v" for="${id}-${c.id}">${c.show(v)}</output><input type="range" id="${id}-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${v}"></div>`;
  if (c.type === "switch") return `<label class="ctl sw" for="${id}-${c.id}"><span>${sym}${c.name}</span><output id="${id}-${c.id}-v">${v ? U.on : U.off}</output><input type="checkbox" role="switch" id="${id}-${c.id}"${v ? " checked" : ""}></label>`;
  return `<fieldset class="ctl pick"><legend>${c.name[0].toUpperCase() + c.name.slice(1)}</legend><div>${Object.entries(c.names).map(([q, n]) => `<label><input type="radio" id="${id}-${c.id}-${q}" name="${id}-${c.id}" value="${q}"${q === v ? " checked" : ""}><span>${n}</span></label>`).join("")}</div></fieldset>`;
};
const quiz = (kind, w, head) => `<div class="quiz ${kind}" data-quiz="${kind}"><h3>${head}</h3><p>${w.q}</p><div class="opts">${w.o.map((o) => `<button type="button" aria-pressed="false">${o[0]}</button>`).join("")}</div><p class="reply" aria-live="polite"></p></div>`;
const mark = { lit: `<svg viewBox="0 0 16 10"><path d="M1 3h14v6H1z"/></svg>`, raised: `<svg viewBox="0 0 16 10"><path d="M1 3h14v6H1z"/></svg>`, flat: `<svg viewBox="0 0 16 10"><path d="M1 7h14v2H1z"/></svg>`, blue: `<svg viewBox="0 0 16 10"><circle cx="8" cy="5" r="4"/></svg>` };
const section = (id, i) => {
  const w = T.p[id], D = DEF[id], next = ids[i + 1], rows = D.rows(D.start), a = D.target(D.start); if (id === "f3") a.turn = 0;
  return `<section class="problem" id="${w.id}" data-problem="${id}">
<header class="band"><div class="wrap ask"><div><h2>${w.title}</h2>${w.problem.map((p) => `<p>${p}</p>`).join("")}<p class="ref">${U.pages} ${w.ref}. Question ${i + 1} of ${ids.length}, written for this lesson.</p></div>${quiz("predict", w.predict, U.predict)}</div></header>
<div class="wrap">
<div class="bench"><div class="col"><div class="stage iso" data-theme="light">${fig(id, D.start, a)}</div>
<div class="said"><p class="change" aria-live="polite">${U.first}</p><p class="why"></p>${D.text ? '<p class="list"></p>' : ""}</div>
<ul class="keys">${w.keys.map(([m, t]) => `<li data-m="${m}">${mark[m]}${t}</li>`).join("")}</ul></div><div class="col">
<div class="panel"><h3>${U.tryIt}</h3>${D.controls.map((c) => control(id, c)).join("")}<div class="acts"><button type="button" class="reset">${U.reset}</button>${w.again ? `<button type="button" class="again">${w.again}</button>` : ""}</div></div>
<div class="read"><table><thead><tr><th></th><th>${U.now}</th><th></th><th>${U.start}</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${r.name}</th><td class="now">${r.text}</td><td class="dir" role="img"></td><td class="was">${r.text}</td></tr>`).join("")}</tbody></table></div></div></div>
<div class="two"><div class="theory"><h3>${w.theoryH}</h3>${w.theory.map((p, n) => `<p${n ? "" : ' class="law"'}>${p}</p>`).join("")}</div>
<div class="work"><h3>${U.work}</h3><ol class="steps"></ol><p>${w.answer}</p>${w.sources ? `<p class="small">${w.sources}.</p>` : ""}</div></div>
${w.plot ? `<figure class="plot"><figcaption>${w.plot.t}</figcaption><svg role="img" aria-label="${w.plot.t}. ${plain(w.plot.x)}. The same numbers are in the table above."></svg></figure>` : ""}
<div class="two last">${quiz("check", w.check, U.check)}<div class="note"><h3>${U.assume}</h3><p>${w.assume}</p>${w.fix ? `<p>${w.fix}</p>` : ""}</div></div>
${next ? `<p class="onward">${w.recap} <a href="#${T.p[next].id}">${U.next}: ${T.p[next].nav.toLowerCase().replace("t cells", "T cells")}</a></p>` : ""}
</div></section>`;
};
const css = read("./page.css");
const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${T.title}</title><meta name="claude:search" content="${T.search}"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,600;0,800;1,500&display=swap"><style>${k.ISO_CSS}\n${css}</style></head><body>
<header class="hero"><div class="wrap"><div class="intro"><h1>${T.title}</h1><p>${T.lead}</p><nav aria-label="Questions"><ol>${ids.map((id) => `<li><a href="#${T.p[id].id}">${T.p[id].nav}</a></li>`).join("")}</ol></nav></div>
<figure class="iso" data-theme="light">${fig("f6", DEF.f6.start, DEF.f6.target(DEF.f6.start))}<figcaption>${T.heroCap}</figcaption></figure></div></header>
<main><div class="wrap about"><p>${T.how}</p><p><b>${T.safety}</b></p></div>
${ids.map(section).join("\n")}
<section class="band end"><div class="wrap"><h2>${T.end.h}</h2>${T.end.p.map((p) => `<p>${p}</p>`).join("")}<p class="small">${T.end.src}</p></div></section></main>
<script type="module">
${js}
</script></body></html>`;
writeFileSync(new URL("./../index.html", import.meta.url), html); console.log(html.length);
