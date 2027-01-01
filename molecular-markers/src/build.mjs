// Run: node build.mjs   Writes ../index.html, one self-contained page.
import fs from "node:fs";
process.chdir(import.meta.dirname);
import * as k from "./vendor/anatomy/iso-kit.mjs";
import * as f from "./figs.mjs";
import { S } from "./strings.mjs";

/* ---- a lab section: the machine on the left, the problem on the right ---- */
const LAB = [
  ["pool", S.pool, f.poolBench],
  ["platform", S.platform, f.platformRack],
  ["sort", S.sort, f.sortTower],
  ["map", S.map, f.plotterClock],
];

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

const section = ([id, t, fig]) => `<section class="work" id="${id}" aria-labelledby="${id}-h">
<div class="rig on"><div class="hold">
<h2 id="${id}-h">${esc(t.heading)}</h2><p>${esc(t.intro)}</p>
<div class="iso" id="${id}-rig">${fig()}</div>
<div class="read" id="${id}-read" aria-live="off"></div>
<p class="take">${esc(S.takeaway)}: ${esc(t.take)}</p>
</div></div>
<div class="panel">
<div class="tabs" id="${id}-tabs" role="group" aria-label="${esc(t.pick)}"></div>
<h3 id="${id}-pt"></h3>
<p id="${id}-pq"></p>
<p class="src" id="${id}-ref"></p>
<p class="q" id="${id}-plead"></p>
<div class="btns stack" id="${id}-pa"></div>
<div class="fb" id="${id}-fb" role="status"></div>
<p class="later" id="${id}-later">${esc(S.answerFirst)}</p>
<div class="ctl" id="${id}-ctl" hidden></div>
<div class="btns" id="${id}-knobs" hidden>
  <button type="button" id="${id}-reset">${esc(S.reset)}</button>
  <button type="button" id="${id}-cmp" aria-pressed="false">${esc(S.compare)}</button>
</div>
<div class="th" id="${id}-th"></div>
<div id="${id}-work" hidden><h4>${esc(S.workedLead)}</h4><p class="wk" id="${id}-wk"></p></div>
<div id="${id}-ck" hidden><h4>${esc(S.checkLead)}</h4><p class="q" id="${id}-cq"></p>
<div class="btns stack" id="${id}-ca"></div><div class="fb" id="${id}-cfb" role="status"></div></div>
</div></section>`;

const sum = (id, t, extra) => `<div>
<h3>${esc(t.title)}</h3><p>${esc(t.story)}</p><p class="src">${esc(t.ref)}</p>
<div class="ctl" id="${id}-ctl"></div>${extra || ""}
</div><div>
<div class="plot" id="${id}-plot"></div>
<p class="wk" id="${id}-wk"></p>
</div>`;

const sums = `<section class="sec" id="sums"><div class="wrap">
<h2>${esc(S.sums.heading)}</h2><p>${esc(S.sums.intro)}</p>
<div class="two" id="sum1">${sum("sum1", S.sums.h1, `<p class="src">${esc(S.sums.h1.distNote)}</p><p class="src">${esc(S.sums.h1.note)}</p>`)}</div>
<div class="two" id="sum2" style="margin-top:34px">${sum("sum2", S.sums.h2)}</div>
</div></section>`;

const chapters = `<section class="sec" id="chapters"><div class="wrap">
<h2>${esc(S.chapters.heading)}</h2><p>${esc(S.chapters.lead)}</p>
<ol id="chapter-list"></ol></div></section>`;

const li = (a) => a.map((x) => `<li>${esc(x)}</li>`).join("");
const sources = `<section class="sec" id="sources"><div class="wrap">
<h2>${esc(S.sources.heading)}</h2><p>${esc(S.sources.lead)}</p>
<div class="cols">
<div><h4>${esc(S.sources.fromBook)}</h4><ul>${li(S.sources.fromBookList)}</ul></div>
<div><h4>${esc(S.sources.added)}</h4><ul>${li(S.sources.addedList)}</ul></div>
</div>
<div class="diffs"><h4>${esc(S.sources.diffs)}</h4><ul>${li(S.sources.diffsList)}</ul></div>
<div class="cols"><div><h4>${esc(S.sources.notCovered)}</h4><p class="src">${esc(S.sources.notCoveredText)}</p></div>
<div><h4>${esc(S.sources.buy)}</h4><p class="src">${esc(S.sources.buyText)}</p></div></div>
</div></section>`;

const nav = Object.entries(S.nav).map(([id, t]) => `<a href="#${id}">${esc(t)}</a>`).join("");

const masthead = `<header class="masthead"><div class="wrap">
<h1>${esc(S.title)}</h1><p>${esc(S.blurb)}</p>
<p class="only">${esc(S.learningOnly)}</p></div></header>`;

const sections = masthead + LAB.map(section).join("\n") + sums + chapters + sources +
  `<footer><div class="wrap"><p>${esc(S.sources.buyText)} ${esc(S.learningOnly)}</p></div></footer>`;

/* ---- inline a module as an IIFE that returns its exports ---- */
const wrap = (name, file) => {
  const src = fs.readFileSync(file, "utf8");
  const names = [...src.matchAll(/^export (?:const|function|let) (\w+)/gm)].map((m) => m[1]);
  return `const ${name}=(()=>{${src.replace(/^export /gm, "").replace(/^import[^\n]*\n/gm, "")}\nreturn{${names.join(",")}};})();`;
};

/* The kit's stylesheet, less the rules for chrome this page never renders:
   its plate, legend and swatches, and the pulsing dot. Whole lines only --
   the first rule spans many lines and holds the variables the rest read. */
const DEAD = /^(\.iso-(plate|figure|legend|keys|key|caption|swatch)|\.tb-|@keyframes iso-pulse|\.iso-dots circle\[data-pulse\]|@media \(max-width:560px\)\{\.iso-plate)/;
const css = k.ISO_CSS.split("\n").filter((line) => !DEAD.test(line)).join("\n");

/* figure geometry the live code needs, as plain data */
const geom = {};
for (const key of ["Q1", "Q2", "Q3", "Q4", "RACK", "VIAL", "TURRET", "CUV", "DRUM", "RAIL",
  "STACK", "CDIAL", "BIN", "CAB", "DRAWERS", "DZ", "SLIDE", "GAUGE", "COMB", "TOWER",
  "DECK_Z", "SIEVE", "HOP", "CHUTE", "REJECT", "TRAY", "WELLS", "MONO", "CHART", "PEN",
  "ROLL", "CLOCK", "GEARS", "MAG", "SOCKETS", "POT", "LANE_W"]) {
  if (f[key] === undefined) throw new Error(`figs.mjs has no export ${key}`);
  geom[key] = f[key];
}

const put = {
  ISO: css,
  NAV: nav,
  SECTIONS: sections,
  KIT: wrap("K", "vendor/anatomy/iso-kit.mjs"),
  MODEL: wrap("M", "model.mjs"),
  CONST: `const C=${JSON.stringify(geom)};`,
  TEXT: wrap("ST", "strings.mjs") + "const S=ST.S;",
  LIVE: fs.readFileSync("live.js", "utf8"),
};

let h = fs.readFileSync("page.html", "utf8");
for (const key of ["KIT", "MODEL", "CONST", "TEXT", "LIVE"])
  put[key] = put[key].replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
for (const [a, b] of Object.entries(put)) h = h.replace(`/*${a}*/`, () => b);

h = h.replace("</body>", () =>
  "<!-- Drawing kit: Anatomy by Ryan, https://github.com/wheresryan22/anatomy\n" +
  fs.readFileSync("vendor/anatomy/LICENSE", "utf8").trim() + "\n-->\n</body>");

fs.writeFileSync("../index.html", h);
console.log("index.html", h.length, "bytes");
