import { readFileSync, writeFileSync } from "node:fs";
import { fmt } from "./fmt.mjs";
import { make as en } from "./text.en.mjs";
import { make as tl } from "./text.tl.mjs";
import { make as es } from "./text.es.mjs";
import { make as pt } from "./text.pt.mjs";
import { START } from "./model.mjs";
import { FIGS, W, H } from "./figs.mjs";
import * as k from "./vendor/anatomy/iso-kit.mjs";
const strip = (f) => readFileSync(new URL(f, import.meta.url), "utf8").replace(/^export /gm, "");
// language: [text, decimal mark, name in the menu]
const LANGUAGES = { en: [en, ".", "English"], tl: [tl, ".", "Tagalog"], es: [es, ".", "Español"], pt: [pt, ",", "Português"] };
const STR = en(fmt("."));
const get = (path) => path.split(".").reduce((o, k) => o[k], STR);
const t = (tag, path, extra = "") => `<${tag}${extra} data-t="${path}">${get(path)}</${tag}>`;
const ids = ["p1", "p2", "p3", "p4"];
const RANGE = {
  p1: { m: [0, 200, 5], w: [70, 95, 0.1], c: [0, 2.5, 0.01] }, p2: { S: [0, 200, 1], Km: [5, 200, 1], g: [0, 5, 1] },
  p3: { u: [0, 25, 0.1], h: [5, 45, 1], t: [0, 360, 1], s: [0, 360, 5] }, p4: { Eg: [-0.3, 0, 0.01], El: [-0.2, 0.1, 0.01], q: [-2, 8, 0.1] },
};
const kit = strip("./vendor/anatomy/iso-kit.mjs").replace(/const (ISO|PAGE)_CSS = `[\s\S]*?`;/g, "").replace(/<\/(script)/gi, "<\\/$1");
const css = readFileSync(new URL("./page.css", import.meta.url), "utf8");
const isoCss = k.ISO_CSS.slice(k.ISO_CSS.indexOf(".iso-svg{"), k.ISO_CSS.indexOf(".iso-figure{"));
const quiz = (id, kind, q, o, right) => `<div class="quiz" data-quiz="${right}" data-kind="${kind}">${t("h3", kind === "ask" ? "ui.predict" : "ui.check")}${t("p", `p.${id}.${q}`)}<div class="opts">${get(`p.${id}.${o}`).map((_, i) => t("button", `p.${id}.${o}.${i}`, ' type="button" aria-pressed="false"')).join("")}</div><p class="note" data-note role="status" hidden></p></div>`;
const TAGS = { p1: ["m", "water", "dry", "mg"], p2: ["out", "in", "gate", "v"], p3: ["inn", "A", "loss", "t"], p4: ["g", "l", "dG"] };
const section = (id, i) => {
  const T = STR.p[id], F = FIGS[i], q = `p.${id}.`;
  const ctl = Object.entries(RANGE[id]).map(([c, [a, b, st]]) => `<div class="ctl"><label for="${id}-${c}"><span>${t("span", `${q}c.${c}.0`)} <i>${T.c[c][1]}</i></span><output id="${id}-${c}-o" for="${id}-${c}"></output></label><input type="range" id="${id}-${c}" min="${a}" max="${b}" step="${st}" value="${START[id][c]}"></div>`).join("");
  const rows = Object.keys(T.o).map((n) => `<tr data-o="${n}">${t("th", `${q}o.${n}.0`, ' scope="row"')}<td><span data-dir aria-hidden="true"></span> <span data-now></span></td><td data-start="${n}"></td></tr>`).join("");
  const svg = k.figureSvg({ width: W, height: H, label: T.label, body: F.body }).replace("<svg ", `<svg data-ta="${q}label" `);
  return `<section id="${id}"><div class="wrap lead"><div>${t("h2", q + "h")}${t("p", q + "problem")}</div>${quiz(id, "ask", "ask", "opts", T.right)}</div>
<div class="stage"><div class="wrap grid"><div><div class="fig iso">${svg}${TAGS[id].map((n) => `<span class="tag" data-tag="${n}"></span>`).join("")}</div>${t("p", q + "legend", ' class="legend"')}<p class="effect" data-effect role="status"></p></div>
<div><div class="panel">${T.presets ? `<div class="ctl"><label for="${id}-pre">${t("span", q + "preset")}</label><select id="${id}-pre">${T.presets.map((_, j) => t("option", `${q}presets.${j}.0`, ` value="${j}"`)).join("")}${t("option", q + "custom", ' value="-1"')}</select></div>` : ""}${ctl}
<div class="btns">${id === "p3" ? `<button type="button" data-play>${STR.ui.play}</button>` : ""}${t("button", "ui.reset", ' type="button" data-reset')}</div></div>
<table><thead><tr>${["out", "now", "start"].map((c) => t("th", "ui." + c, ' scope="col"')).join("")}</tr></thead><tbody>${rows}</tbody></table></div></div></div>
<div class="wrap after"><div>${t("h3", "ui.theory")}${t("div", q + "theory")}</div><div>${t("h3", "ui.work")}<ol data-work></ol>${T.plot ? `<svg class="plot" role="img" data-ta="${q}plot.y ${q}plot.x"></svg>` : ""}${t("p", q + "extra")}</div></div>
<div class="wrap after">${quiz(id, "check", "q", "qo", T.qr)}<div>${t("h3", "ui.limits")}${t("p", q + "limits")}</div></div></section>`;
};
const FIG = Object.fromEntries(ids.map((id, i) => [id, { P: FIGS[i].P, meta: FIGS[i].meta }]));
const hot = readFileSync(new URL("./hot.html", import.meta.url), "utf8").trim();
const html = `<!DOCTYPE html>
<html lang="${STR.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${STR.title}</title>
<meta name="claude:search" content="${STR.search}">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@600;700&family=Source+Sans+3:ital,wght@0,400;0,600;1,400&display=swap">
<style>${isoCss}${css}</style></head><body>
<header><div class="wrap"><div class="top">${t("h1", "h1")}<div class="lang">${t("label", "language", ' for="lang"')}<select id="lang">${Object.entries(LANGUAGES).map(([c, [, , name]]) => `<option value="${c}" lang="${c}">${name}</option>`).join("")}</select></div></div><p>${t("span", "intro")} ${t("span", "key")}</p><nav>${ids.map((id, i) => t("a", `nav.${i}`, ` href="#${id}"`)).join("")}</nav></div></header>
<main>${ids.map(section).join("\n")}
<section id="recap"><div class="wrap after"><div>${t("h2", "recap.h")}<ol>${STR.recap.items.map((_, i) => t("li", `recap.items.${i}`)).join("")}</ol><p>${t("b", "recap.next")}</p></div><div>${t("p", "recap.evidence")}${t("p", "safety")}${t("p", "source")}</div></div></section></main>
<script type="module">${kit}
${strip("./model.mjs")}
${strip("./fmt.mjs")}
const LANGS = {
${Object.entries(LANGUAGES).map(([c, [make, mark]]) => `${c}: { ...(${make})(fmt("${mark}")), f: fmt("${mark}").f }`).join(",\n")}
};
let STR = LANGS.en;
const zOf = (E) => 24 + (0.24 - E) * 210;
const FIG = ${JSON.stringify(FIG)};
${readFileSync(new URL("./live.js", import.meta.url), "utf8")}</script>
${hot}
</body></html>`;
writeFileSync(new URL("../index.html", import.meta.url), html);
console.log("bytes", html.length);
