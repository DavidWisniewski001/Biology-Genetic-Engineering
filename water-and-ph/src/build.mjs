import { readFileSync, writeFileSync } from "node:fs";
// Writes ../index.html as one self-contained file.
import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs";
const here = new URL("./", import.meta.url);
const r = (f) => readFileSync(new URL(f, here), "utf8").replace(/^export /gm, "");
const js = [r("vendor/anatomy/iso-kit.mjs"), r("model.mjs"), r("strings.js"), r("figs.js"), r("app.js")].join("\n");
writeFileSync(new URL("../index.html", here), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Water and pH, worked from six problems</title><meta name="claude:search" content="An interactive biochemistry lesson on water, pH, weak acids, buffers and net charge, built from worked examples and exam questions in Chapter 2 of Harper’s Illustrated Biochemistry. The reader predicts, moves sliders on six isometric machines, reads live numbers and answers check questions. Also a pH, Henderson-Hasselbalch and buffer simulator."><style>${ISO_CSS}\n${r("page.css")}</style></head>
<body class="iso" data-theme="light"><main id="app"></main><script type="module">${js.replace(/<\/script/g, "<\\/script")}</script></body></html>`);
console.log("built", js.length);
