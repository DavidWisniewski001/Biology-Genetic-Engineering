import { writeFileSync, readFileSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { bundle } from "./bundle.mjs";
import { STR } from "./strings.mjs"; import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs"; import * as F from "./figures.mjs";
const here = (f) => fileURLToPath(new URL(f, import.meta.url));
const T = STR.en, U = T.ui, FIG = [F.fig1, F.fig2, F.fig3, F.fig4, F.fig5];
const R = [{ gap: [2, 60, 1], touches: [1, 6, 1] }, { out: [0, 40, 1], prey: [20, 160, 5] }, { lamps: [1, 6, 1], dist: [10, 50, 1], hours: [0, 24, 1] }, { ppm: [0, 400, 5], loss: [0.05, 0.5, 0.05], days: [0, 60, 1] }, { shift: [-8, 10, 1], swing: [0, 120, 5], fridge: [0, 4, 1] }];
const ctl = (p, i) => Object.entries(p.ctl).map(([k, c]) => { const id = `${p.id}-${k}`; if (R[i][k]) { const [a, b, s] = R[i][k]; return `<div class="ctl"><label for="${id}">${c[0]} <var>${c[1]}</var></label><output for="${id}"></output><input type="range" id="${id}" data-c="${k}" min="${a}" max="${b}" step="${s}"></div>`; } return `<fieldset><legend>${c[0]}</legend>${Object.entries(c[1]).map(([v, t]) => `<label class="opt"><input type="radio" name="${id}" id="${id}-${v}" data-c="${k}" value="${v}"><span>${t}</span></label>`).join("")}</fieldset>`; }).join("");
const quiz = (q, k, h) => `<div class="quiz" data-quiz="${k}"><h3>${h}</h3><p>${q.q}</p><div class="ans">${q.o.map((o, n) => `<button type="button" data-a="${n}">${o}</button>`).join("")}</div><p class="say" data-say aria-live="polite"></p></div>`;
const sec = (p, i) => { const f = FIG[i]; return `<section id="${p.id}"><div class="wrap">
<header><h2>${p.t}</h2><p class="ref">${U.problem} ${i + 1}. Rice, ${p.ref}</p></header>
<div class="two top"><p class="q">${p.q}</p>${quiz(p.pre, "pre", U.predict)}</div>
<div class="bench"><figure class="stage iso" data-theme="light"><svg class="iso-svg" viewBox="0 0 640 ${f.H}" role="img" aria-label="${p.t}. ${p.pins.join("; ")}."><g data-still></g><g data-dyn></g><g data-pins></g></svg>
<ol class="parts">${p.pins.map((x) => `<li>${x}</li>`).join("")}</ol><figcaption>${p.fignote}</figcaption></figure>
<div class="panel">${i === 4 ? `<div class="places">${Object.entries(p.places).map(([k, t]) => `<button type="button" data-place="${k}">${t}</button>`).join("")}</div>` : ""}${ctl(p, i)}
<div class="acts">${p.play ? `<button type="button" class="go" data-act="play">${p.play}</button>` : ""}<button type="button" data-act="reset">${U.reset}</button></div>
<p class="cause" data-cause aria-live="polite">${U.moved}</p>
<table><thead><tr><th scope="col"><span class="vh">Result</span></th><th scope="col">${U.now}</th><th scope="col">${U.start}</th><th scope="col"><span class="vh">Change</span></th></tr></thead><tbody>${Object.values(p.out).map((o) => `<tr data-out><th scope="row">${o}</th><td></td><td></td><td aria-hidden="true"></td></tr>`).join("")}</tbody></table>
${i < 4 ? `<svg class="plot" data-plot role="img" aria-label="Plot for ${p.t}"></svg>` : ""}</div></div>
<div class="two"><div class="why"><h3>${U.theory}</h3>${p.th}<p class="lim"><b>${U.limits}.</b> ${p.lim}</p></div><div><h3>${U.work}</h3><ol class="work" data-work></ol>${quiz(p.chk, "chk", U.check)}</div></div>
</div></section>`; };
const css = readFileSync(here("page.css"), "utf8");
const code = bundle(here("app.mjs")).replace(/<\/script/g, "<\\/script");
const html = `<!DOCTYPE html>
<html lang="${T.lang}"><head><meta charset="utf-8"><title>${T.title}</title><meta name="claude:search" content="${T.search}"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Alegreya:wght@700&display=swap">
<style>${ISO_CSS.split("\n").filter((l) => !/iso-(plate|legend|key|swatch|figure|flow|pulse)|data-(flow|pulse)/.test(l)).join("\n")}
${css}</style></head><body>
<header class="hero" id="hero"><div class="wrap"><div class="words"><h1>${T.h1}</h1><p>${T.lede}</p><button type="button" id="tap" class="go">${T.tap}</button><p id="say" aria-live="polite"></p></div><svg class="iso-svg" viewBox="60 30 520 440" role="img" aria-label="A Venus flytrap leaf, open"><g data-dyn></g></svg></div></header>
<nav aria-label="Problems"><div class="wrap scroll">${T.p.map((p, i) => `<a href="#${p.id}">${T.nav[i]}</a>`).join("")}</div></nav>
<main><div class="wrap note"><p>${T.src}</p></div>${T.p.map(sec).join("\n")}
<section id="recap" class="end"><div class="wrap two"><div><h2>${T.end.t}</h2><ul>${T.end.li.map((x) => `<li>${x}</li>`).join("")}</ul></div><div><h3>${T.end.care}</h3><ul>${T.end.careli.map((x) => `<li>${x}</li>`).join("")}</ul><h3>${T.end.left}</h3><p>${T.end.leftp}</p></div></div></section></main>
<footer><div class="wrap"><p>${T.foot}</p></div></footer>
<script>
${code}</script></body></html>`;
writeFileSync(here("../index.html"), html); console.log("built", (html.length / 1024).toFixed(0) + " KB");
