/* Builds the whole lesson: a contents page plus one page per Part. */
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import * as k from "./vendor/anatomy/iso-kit.mjs";
import { kitScript } from "./vendor/anatomy/inline-kit.mjs";
import { en as T, BOOK } from "./content.mjs";
import * as L from "./live.mjs";
import { ENGINE } from "./engine.mjs";
import { IDAA_TABLE } from "./models.mjs";
import * as F1 from "./fig1.mjs"; import * as F2 from "./fig2.mjs"; import * as F3 from "./fig3.mjs";
import * as F4 from "./fig4.mjs"; import * as F5 from "./fig5.mjs"; import * as F6 from "./fig6.mjs";
import * as F7 from "./fig7.mjs";
import * as F8 from "./fig8.mjs"; import * as F9 from "./fig9.mjs"; import * as F10 from "./fig10.mjs";
import * as F11 from "./fig11.mjs"; import * as F12 from "./fig12.mjs"; import * as F13 from "./fig13.mjs";
import * as F14 from "./fig14.mjs"; import * as F15 from "./fig15.mjs"; import * as F16 from "./fig16.mjs";
import * as F17 from "./fig17.mjs"; import * as F18 from "./fig18.mjs";
import * as F19 from "./fig19.mjs"; import * as F20 from "./fig20.mjs";
import * as F21 from "./fig21.mjs"; import * as F22 from "./fig22.mjs";
import { CSS } from "./style.mjs";
import { slider, choice, readoutRow, q, timeline } from "./ui.mjs";
import { PARTS } from "./parts.mjs";

const theme = process.argv.includes("--light") ? "light" : "dark";
const OUT = process.argv.includes("--light") ? "dist-light" : "..";
process.chdir(import.meta.dirname);
mkdirSync(OUT, { recursive: true });
const suffix = theme === "light" ? "-light" : "";
const page = (name) => name + suffix + ".html";

const MODELS = readFileSync(new URL("./models.mjs", import.meta.url), "utf8")
  .replace(/^export \{[\s\S]*?\};[ \t]*$/gm, "")
  .replace(/^export (function|const|let|class) /gm, "$1 ");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* controls and questions live in ui.mjs */

const symbolTable = (rows) => `<table class="sym"><thead><tr><th>Symbol</th><th>What it is</th><th>Units and values</th></tr></thead><tbody>${
  rows.map(([a, b, c]) => `<tr><td><code>${a}</code></td><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table>`;

const predict = (id, qq, a) => `
<div class="predict">
  <h4>${T.ui.predict}</h4><p>${qq}</p>
  <button type="button" class="reveal" data-reveal="${id}" data-label="${T.ui.reveal}">${T.ui.reveal}</button>
  <div class="predict-a" id="${id}" hidden><p>${a}</p></div>
</div>`;






/* ---------- a protocol timeline ---------- */


/* ---------- a chapter section ---------- */
export function section(s) {
  const t = s.t;
  return `
<section class="chapter" id="${s.id}">
  <header class="chapter-head">
    <p class="chapter-ref"><span class="chnum">Chapter ${s.chapter}</span> ${t.ref}</p>
    <h2>${t.heading}</h2>
  </header>
  <div class="prose"><p>${t.problem}</p></div>
  ${s.guideLine ? `<p class="carry" data-needs-guide hidden>${s.guideLine}</p>` : ""}
  ${predict(s.id + "-predict", t.predictQ, t.predictA)}
  <h3>${T.ui.interact}</h3>
  <div class="figwrap" data-fig="${s.id}">
    ${k.plateHtml({ fig: t.fig, title: t.title, hint: t.hint, readout: "—", keys: s.keys,
      caption: t.caption, body: `<div class="iso-stage">${s.svg}</div>` })}
  </div>
  <p class="dragnote">Drag across the figure, or focus it and use the arrow keys, to move ${s.dragLabel}. Shift steps faster.</p>
  ${s.timeline || ""}
  <div class="panel">
    <div class="controls">${s.controls}
      <button type="button" class="reset" id="${s.id}-reset">${T.ui.reset}</button></div>
    <div class="readouts" aria-live="polite">${s.readouts}
      <p class="moved" id="${s.id}-moved"></p></div>
  </div>
  <h3>${T.ui.theory}</h3>
  <div class="prose"><p>${t.theory}</p></div>
  ${symbolTable(t.symbols)}
  <h3>${T.ui.work}</h3>
  <div class="work">${s.work}</div>
  <h3>${T.ui.check}</h3>
  ${s.questions.join("\n")}
  <div class="recap">
    <p><strong>${T.ui.recap}</strong> ${t.recap}</p>
    <p class="next"><strong>${T.ui.next}</strong> ${t.next}</p>
  </div>
</section>`;
}

/* ---------- page chrome ---------- */
const nav = (current) => `
<nav class="partnav" aria-label="Parts">
  <a href="${page("index")}" class="pn-home">Contents</a>
  ${PARTS.map((p, i) => `<a href="${page("part-" + (i + 1))}"${current === i + 1 ? ' aria-current="page"' : ""}>
     <b>Part ${p.roman}</b><span>${p.short}</span></a>`).join("")}
  <button type="button" class="themeb" data-theme-toggle aria-pressed="false">Light</button>
</nav>`;

const passport = `
<div class="passport" data-passport aria-live="polite"></div>`;

const progress = (ids, label) => `
<div class="prog" data-progress="${ids.join(",")}">
  <span class="prog-l">${label}</span>
  <span class="prog-bar" data-bar><i></i></span>
  <span class="prog-c" data-count></span>
</div>`;

const SOURCES = '<aside id="book-sources" aria-labelledby="book-sources-title"><style>#book-sources{position:relative;clear:both;grid-column:1/-1;flex-basis:100%;box-sizing:border-box;width:100%;margin:0;padding:20px max(20px,calc(50% - 480px));background:#f4f3ef;color:#2b2b2b;font:14px/1.55 system-ui,sans-serif;text-align:left}#book-sources div,#book-sources ul{margin:0 0 8px;max-width:none;font:inherit;color:inherit}#book-sources ul{padding-left:20px;list-style:disc}#book-sources li{margin:0 0 4px;font:inherit;color:inherit}#book-sources i{font-family:inherit;font-size:inherit}#book-sources a{color:#0b57a4;text-decoration:underline;overflow-wrap:anywhere}@media print{#book-sources{background:none}}</style><div><b id="book-sources-title"></b><span></span></div><ul><li>Y. Luo (ed.), <i>CRISPR Gene Editing: Methods and Protocols</i> (Humana Press / Springer, 2019): <a href="https://doi.org/10.1007/978-1-4939-9170-9" target="_blank" rel="noopener">Springer</a></li></ul></aside><script>(()=>{const T={"en":["Get the book."," This free lesson is an unofficial study aid. It isn’t affiliated with or endorsed by the authors or publishers, and it doesn’t replace the book. Please buy from the original publisher:"],"es":["Consigue el libro."," Esta lección gratuita es una ayuda de estudio no oficial. No está afiliada a los autores ni a las editoriales, ni cuenta con su respaldo, y no sustituye al libro. Cómpralo a la editorial original:"],"pt":["Compre o livro."," Esta lição gratuita é um material de estudo não oficial. Não tem vínculo com os autores nem com as editoras, nem o apoio deles, e não substitui o livro. Compre da editora original:"],"tl":["Bilhin ang libro."," Hindi opisyal na gabay sa pag-aaral ang libreng araling ito. Wala itong kaugnayan sa mga may-akda o tagapaglathala, hindi nila ito inendorso, at hindi nito pinapalitan ang libro. Bumili sa orihinal na tagapaglathala:"]},b=document.querySelector("#book-sources"),r=document.documentElement,f=()=>{const l=r.lang.slice(0,3).split("-")[0],t=T[l==="fil"?"tl":l]||T.en;b.querySelector("b").textContent=t[0];b.querySelector("div span").textContent=t[1];b.querySelectorAll("li span").forEach(e=>{e.textContent=t[2]})};f();new MutationObserver(f).observe(r,{attributes:true,attributeFilter:["lang"]})})()</script>';
function shell({ title, search, body, script, current }) {
  let html = k.pageHtml({ title, theme, body, script, width: 1200 });
  html = html.replace("</title>", `</title>\n<meta name="claude:search" content="${esc(search)}">`);
  html = html.replace("</style>", CSS + "\n</style>");
  html = html.replace(`class="iso" data-theme`, `class="iso lesson" data-theme`);
  void current;
  const end = html.lastIndexOf("</body>");
  html = html.slice(0, end) + SOURCES + html.slice(end);
  return html;
}

/* ---------- build each part ---------- */
const FIGS = { f1: F1, f2: F2, f3: F3, f4: F4, f5: F5, f6: F6, f7: F7, f8: F8, f9: F9, f10: F10, f11: F11, f12: F12, f13: F13, f14: F14, f15: F15, f16: F16, f17: F17, f18: F18, f19: F19, f20: F20, f21: F21, f22: F22 };
const LIVE = { f1: L.F1, f2: L.F2, f3: L.F3, f4: L.F4, f5: L.F5, f6: L.F6, f7: L.F7, f8: L.F8, f9: L.F9, f10: L.F10, f11: L.F11, f12: L.F12, f13: L.F13, f14: L.F14, f15: L.F15, f16: L.F16, f17: L.F17, f18: L.F18, f19: L.F19, f20: L.F20, f21: L.F21, f22: L.F22 };
const scope = (consts, live) => "{\n" + consts + "\nconst at = (p) => iso(p, P);\n" + live + "\n}\n";

for (let i = 0; i < PARTS.length; i++) {
  const part = PARTS[i];
  if (!part.sections || !part.sections.length) continue;
  const secs = part.sections.map((s) => section(s)).join("\n");
  const qids = part.sections.flatMap((s) => s.qids);
  const body = `
<div class="wrap">
  ${nav(i + 1)}
  <header class="parthead">
    <p class="kicker">Part ${part.roman} of five · ${part.sections.length} chapter${part.sections.length === 1 ? "" : "s"}</p>
    <h1>${part.title}</h1>
    <p class="standfirst">${part.standfirst}</p>
    ${passport}
    ${progress(qids, "This part")}
  </header>
  ${secs}
  <footer class="colophon">
    <h2>Sources for this part</h2>
    <ul>${part.sources.map((x) => `<li>${x}</li>`).join("")}</ul>
    <p>${T.safety}</p>
    <p class="nextpart">${i + 1 < PARTS.length
      ? `<a href="${page("part-" + (i + 2))}">Next: Part ${PARTS[i + 1].roman} — ${PARTS[i + 1].title}</a>`
      : `<a href="${page("index")}">Back to contents</a>`}</p>
  </footer>
</div>`;
  const live = part.sections.map((s) => scope(FIGS[s.id].liveSource(), LIVE[s.id])).join("\n");
  const drags = part.sections.map((s) =>
    `makeDraggable(${JSON.stringify(s.id)}, ${JSON.stringify(s.drag)});`).join("\n");
  const extras = part.sections.map((s) => s.extraLive || "").join("\n") +
    (part.sections.some((s) => s.id === "f1") ? L.GUIDE_WRITER : "");
  const script = [kitScript(), MODELS, ENGINE, L.PRELUDE,
    part.preLive || "", live, extras,
    "theme.init(); guide.paint(); score.paint(); wireQuestions();", drags].join("\n");
  writeFileSync(`${OUT}/${page("part-" + (i + 1))}`,
    shell({ title: `${part.title} — CRISPR gene editing`, search: part.search, body, script, current: i + 1 }));
  console.log("wrote", `${OUT}/${page("part-" + (i + 1))}`);
}

/* ---------- the contents page ---------- */
const allQids = PARTS.flatMap((p) => (p.sections || []).flatMap((s) => s.qids));
const contents = `
<div class="wrap">
  <header class="masthead">
    <p class="kicker">${T.kicker}</p>
    <h1>${T.title}</h1>
    <p class="standfirst">${T.standfirst}</p>
    <p class="meta">Built from ${T.sourceLine} <a href="${BOOK.doi}">${BOOK.doi}</a></p>
    <p class="safety">${T.safety}</p>
    ${passport}
    ${progress(allQids, "All five parts")}
    <p class="meta"><button type="button" class="reveal" data-reset-score>Clear my answers</button></p>
  </header>
  <p class="meta"><button type="button" class="themeb" data-theme-toggle aria-pressed="false">Light</button></p>
  <ol class="toc-parts">
    ${PARTS.map((p, i) => `<li>
      <a href="${page("part-" + (i + 1))}" class="tp">
        <span class="tp-roman">${p.roman}</span>
        <span class="tp-body"><b>${p.title}</b><span class="tp-sub">${p.standfirst}</span>
        <span class="tp-ch">${p.chapterList}</span></span>
      </a>
      ${p.sections && p.sections.length ? progress(p.sections.flatMap((s) => s.qids), "Part " + p.roman) : '<p class="tp-soon">In preparation</p>'}
    </li>`).join("")}
  </ol>
  <footer class="colophon">
    <h2>About this lesson</h2>
    <p>${T.scopeNote}</p>
    <p>${T.safety}</p>
  </footer>
</div>`;
writeFileSync(`${OUT}/${page("index")}`, shell({
  title: T.pageTitle,
  search: "Contents page for an interactive lesson on CRISPR gene editing in five parts, built from the " +
    "Methods in Molecular Biology protocols book. Each part holds several chapters, each driven by an " +
    "isometric instrument you operate by dragging or with sliders. Tracks your progress across all parts.",
  body: contents,
  script: [ENGINE, "theme.init(); guide.paint(); score.paint(); wireQuestions();"].join("\n")
}));
console.log("wrote", `${OUT}/${page("index")}`);
