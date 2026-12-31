import { readFileSync, writeFileSync } from "node:fs";
// Writes ../index.html as one self-contained file.
import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs";
const here = new URL("./", import.meta.url);
const r = (f) => readFileSync(new URL(f, here), "utf8").replace(/^export /gm, "");
const js = [r("vendor/anatomy/iso-kit.mjs"), r("model.mjs"), r("strings.js"), r("figs.js"), r("app.js")].join("\n");
const title = "Lehninger biochemistry, worked from ten problems";
const search = "An interactive biochemistry lesson built from problems and worked examples in Nelson and Cox, Lehninger Principles of Biochemistry, 7th edition: enzyme purification tables and specific activity, minimum molecular weight from amino acid composition, Michaelis-Menten kinetics, kcat and kcat/Km, competitive, uncompetitive, mixed and noncompetitive inhibition, Lineweaver-Burk plots, turnover number, the phosphorylation potential of ATP, the free energy of membrane transport and the proton-motive force, Na+-glucose symport, and the c ring of ATP synthase with the P/O ratio and ATP yield per glucose. The reader predicts, moves sliders on ten isometric machines, reads live numbers and answers check questions.";
writeFileSync(new URL("../index.html", here), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="claude:search" content="${search}"><style>${ISO_CSS}\n${r("page.css")}</style></head>
<body class="iso" data-theme="light"><main id="app"></main><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
console.log("built", js.length);
