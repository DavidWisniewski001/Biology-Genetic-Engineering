import { readFileSync, writeFileSync } from "node:fs";
// Writes ../index.html as one self-contained file.
import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs";
const here = new URL("./", import.meta.url);
const r = (f) => readFileSync(new URL(f, here), "utf8").replace(/^export /gm, "");
const js = [r("vendor/anatomy/iso-kit.mjs"), r("model.mjs"), r("strings.js"), r("figs.js"), r("app.js")].join("\n");
const TITLE = "Energy and populations, worked from ten problems";
const DESC = "An interactive biology lesson built from Morris, Hartl and Knoll's Biology: How Life Works, 2nd edition. Ten isometric machines on energetic coupling, free energy, activation energy, the 32-ATP ledger of cellular respiration, the Calvin cycle, rubisco's carboxylase-oxygenase trade-off, a leaf's energy budget, mark-and-recapture, exponential and logistic population growth, and a butterfly life table. The reader predicts, moves sliders, reads live numbers checked against the book's own answers, and answers check questions.";
writeFileSync(new URL("../index.html", here), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${TITLE}</title><meta name="description" content="${DESC}"><meta name="claude:search" content="${DESC}"><style>${ISO_CSS}\n${r("page.css")}</style></head>
<body class="iso" data-theme="light"><main id="app"></main><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
console.log("built", js.length, "bytes of script");
