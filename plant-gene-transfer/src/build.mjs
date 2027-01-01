import { writeFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "./bundle.mjs";
import { STR } from "./strings.mjs";
import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs";
import * as F from "./figures.mjs";
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const T = STR.en, U = T.ui;

// slider ranges, as [min, max, step, decimals]
const R = [
  { disks: [20, 200, 5], shootPct: [5, 100, 1], rootPct: [0, 100, 1], silentPct: [0, 100, 1] },
  { goldMgPerMl: [10, 80, 1], aliquotUl: [10, 100, 5], ethanolUl: [20, 200, 5], perShotUl: [1, 20, 1], shots: [1, 20, 1] },
  { cells: [500000, 10000000, 500000], volts: [0, 200, 5], plating: [1, 100, 1], absEff5: [0.5, 20, 0.5, 1] },
  { extractUl: [1, 50, 1], proteinUgPerUl: [0.1, 10, 0.1, 1], activity: [0, 200, 1], minutes: [0, 180, 1] },
  { acetylPct: [0, 100, 1], proteinUg: [1, 40, 1], spotUl: [1, 20, 1], hours: [0.25, 6, 0.25, 2], countPct: [10, 100, 5] },
  { loadUg: [0.5, 20, 0.5, 1], oneCpg: [0.1, 30, 0.1, 1], plasmidBp: [500, 20000, 100], bandPg: [0, 40, 0.05, 2] },
  { seeds: [20, 400, 10], loci: [1, 4, 1] },
  { stockUgPerMl: [0.2, 5, 0.1, 1], aUl: [1, 20, 0.1, 1], aMl: [1, 20, 0.1, 1], uCi: [0, 60, 1], perSampleUl: [1, 60, 1] },
];

const ctl = (p, i) => Object.entries(p.ctl).map(([key, c]) => {
  const id = `${p.id}-${key}`;
  if (R[i][key]) {
    const [a, b, step, dec = 0] = R[i][key];
    return `<div class="ctl"><label for="${id}">${c[0]}${c[1] ? ` <var>${c[1]}</var>` : ""}</label><output for="${id}"></output>` +
      `<input type="range" id="${id}" data-c="${key}" data-unit="${c[2] || ""}" data-dec="${dec}" min="${a}" max="${b}" step="${step}"></div>`;
  }
  return `<fieldset><legend>${c[0]}</legend>${Object.entries(c[1]).map(([v, t]) =>
    `<label class="opt"><input type="radio" name="${id}" id="${id}-${v}" data-c="${key}" value="${v}"><span>${t}</span></label>`).join("")}</fieldset>`;
}).join("");

const quiz = (q, kind, head) => `<div class="quiz" data-quiz="${kind}"><h3>${head}</h3><p>${q.q}</p>` +
  `<div class="ans">${q.o.map((o, j) => `<button type="button" data-a="${j}">${o}</button>`).join("")}</div>` +
  `<p class="say" data-say aria-live="polite"></p></div>`;

const sec = (p, i) => {
  const f = F.FIGS[i];
  return `<section id="${p.id}"><div class="wrap">
<header><h2>${p.t}</h2><p class="ref">${U.problem} ${i + 1}. ${p.ref}</p></header>
<div class="two top"><p class="q">${p.q}</p>${quiz(p.pre, "pre", U.predict)}</div>
<div class="bench"><figure class="stage iso" data-theme="light"><svg class="iso-svg" viewBox="0 0 640 ${f.H}" role="img" aria-label="${p.t}. ${p.pins.join("; ")}."><g data-still>${f.still}</g><g data-dyn></g><g data-pins></g></svg>
<ol class="parts">${p.pins.map((x) => `<li>${x}</li>`).join("")}</ol><figcaption>${p.fignote}</figcaption></figure>
<div class="panel">${ctl(p, i)}
<div class="acts">${p.play ? `<button type="button" class="go" data-act="play">${p.play}</button>` : ""}<button type="button" data-act="reset">${U.reset}</button></div>
<p class="cause" data-cause aria-live="polite">${U.moved}</p>
<table><thead><tr><th scope="col"><span class="vh">Reading</span></th><th scope="col">${U.now}</th><th scope="col">${U.start}</th><th scope="col"><span class="vh">Change</span></th></tr></thead>
<tbody>${Object.entries(p.out).map(([k, label]) => `<tr data-out data-key="${k}"><th scope="row">${label}</th><td></td><td></td><td aria-hidden="true"></td></tr>`).join("")}</tbody></table>
<svg class="plot" data-plot role="img" aria-label="Plot for ${p.t}"></svg></div></div>
<div class="two"><div class="why"><h3>${U.theory}</h3>${p.th}<p class="lim"><b>${U.limits}.</b> ${p.lim}</p></div>
<div><h3>${U.work}</h3><ol class="work" data-work></ol>${quiz(p.chk, "chk", U.check)}</div></div>
</div></section>`;
};

const css = readFileSync(here("page.css"), "utf8");
const code = bundle(here("app.mjs")).replace(/<\/script/g, "<\\/script");
const html = `<!DOCTYPE html>
<html lang="${T.lang}"><head><meta charset="utf-8"><title>${T.title}</title>
<meta name="description" content="${T.search}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Alegreya:wght@700&display=swap">
<style>${ISO_CSS.split("\n").filter((l) => !/iso-(plate|legend|key|swatch|figure|flow|pulse)|data-(flow|pulse)/.test(l)).join("\n")}
${css}</style></head><body>
<header class="hero" id="hero"><div class="wrap"><div class="words"><h1>${T.h1}</h1><p>${T.lede}</p>
<button type="button" id="tap" class="go">${T.tap}</button><p id="say" aria-live="polite"></p></div>
<svg class="iso-svg" viewBox="0 0 640 ${F.FIGS[0].H}" role="img" aria-label="A tobacco leaf on a wax block with eight disks punched out, a cork borer above it, a turntable of Petri dishes and a rooting box of plantlets"><g>${F.FIGS[0].still}</g><g data-dyn></g></svg></div></header>
<nav aria-label="Benches"><div class="wrap scroll">${T.p.map((p, i) => `<a href="#${p.id}">${T.nav[i]}</a>`).join("")}<a href="#safety">Safety</a><a href="#recap">Recap</a></div></nav>
<main><div class="wrap note"><p>${T.src}</p><p class="warn"><b>A 1990s book.</b> ${T.dated}</p><p class="warn"><b>${T.learning}</b></p></div>
${T.p.map(sec).join("\n")}
<section id="safety"><div class="wrap"><h2>${T.safety.t}</h2><p>${T.safety.lead}</p>
<ul class="safe">${T.safety.li.map((x) => `<li>${x}</li>`).join("")}</ul>
<p class="warn"><b>${T.learning}</b></p></div></section>
<section id="recap" class="end"><div class="wrap two"><div><h2>${T.end.t}</h2><ul>${T.end.li.map((x) => `<li>${x}</li>`).join("")}</ul></div>
<div><h3>${T.end.left}</h3><p>${T.end.leftp}</p></div></div></section></main>
<footer><div class="wrap"><p>${T.foot}</p></div></footer>
<script>
${code}</script></body></html>`;
writeFileSync(here("../index.html"), html);
console.log("built", (html.length / 1024).toFixed(0) + " KB");
