// Builds index.html: one self-contained page, no network at runtime.
//
//   node build.mjs            -> ../index.html (dark)
//   node build.mjs --light    -> ../index-light.html
//
// The anatomy kit (kit/iso-kit.mjs) is MIT licensed; see kit/LICENSE-anatomy.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { BENCHES, BOOK_STATE } from "./benches.mjs";
import { STRINGS, PROBLEMS, SAFETY, CLOSING } from "./lesson.mjs";

import { build as fig1 } from "./fig1-dicing.mjs";
import { build as fig2 } from "./fig2-insert.mjs";
import { build as fig3 } from "./fig3-hairpin.mjs";
import { build as fig4 } from "./fig4-sieve.mjs";
import { build as fig5 } from "./fig5-dose.mjs";
import { build as fig6 } from "./fig6-syringe.mjs";
import { build as fig7 } from "./fig7-gel.mjs";
import { build as fig8 } from "./fig8-rwc.mjs";
import { build as fig9 } from "./fig9-library.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const light = process.argv.includes("--light");
const S = STRINGS.en;

const FIGURES = { dicing: fig1, insert: fig2, hairpin: fig3, sieve: fig4, dose: fig5, syringe: fig6, gel: fig7, rwc: fig8, library: fig9 };

const esc = (text) =>
  String(text).replace(/&(?!(amp|lt|gt|quot|#\d+|[a-z]+);)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Prose in lesson.mjs carries a little inline markup on purpose.
const rich = (text) => String(text);

/* --- the kit and the models, inlined as plain declarations ------------- */

const strip = (file) =>
  readFileSync(join(HERE, file), "utf8")
    .replace(/^export\s+/gm, "")
    .replace(/^import[^\n]*\n/gm, "");

const kitSource = strip("kit/iso-kit.mjs");
const modelSource = strip("model.mjs").replace(/\bM\./g, "");
const benchSource = readFileSync(join(HERE, "benches.mjs"), "utf8")
  .replace(/^import[^\n]*\n/gm, "")
  .replace(/^export\s+/gm, "")
  .replace(/\bM\./g, "");

/* --- controls ---------------------------------------------------------- */

const plain = (markup) => String(markup).replace(/<[^>]+>/g, "");

function controlHtml(id, control) {
  const name = `${id}-${control.key}`;
  const value = control.value;
  const label =
    `<span class="ctl-symbol" aria-hidden="true">${rich(control.symbol)}</span>` +
    `<span class="ctl-name">${esc(control.label)}</span>`;
  if (control.kind === "switch") {
    return (
      `<div class="ctl ctl-switch">` +
      `<label for="${name}">${label}</label>` +
      `<button type="button" id="${name}" class="switch" role="switch" aria-checked="${value ? "true" : "false"}" data-control="${control.key}" data-kind="switch">` +
      `<span class="switch-track" aria-hidden="true"><span class="switch-thumb"></span></span>` +
      `<span class="switch-state" data-state>${value ? "on" : "off"}</span>` +
      `</button></div>`
    );
  }
  if (control.kind === "select") {
    return (
      `<div class="ctl ctl-select">` +
      `<label for="${name}">${label}</label>` +
      `<select id="${name}" data-control="${control.key}" data-kind="select">` +
      control.options.map((option) => `<option value="${esc(option)}"${option === value ? " selected" : ""}>${esc(option)}</option>`).join("") +
      `</select></div>`
    );
  }
  const places = String(control.step).includes(".") ? String(control.step).split(".")[1].length : 0;
  return (
    `<div class="ctl ctl-range">` +
    `<label for="${name}">${label}` +
    `<output for="${name}" data-out>${Number(value).toFixed(places)}<span class="ctl-unit"> ${esc(control.unit || "")}</span></output>` +
    `</label>` +
    `<input type="range" id="${name}" data-control="${control.key}" data-kind="range" data-places="${places}" ` +
    `min="${control.min}" max="${control.max}" step="${control.step}" value="${value}" ` +
    `aria-label="${esc(plain(control.symbol) + (control.symbol ? ", " : "") + control.label + (control.unit ? ", in " + control.unit : ""))}">` +
    `</div>`
  );
}

/* --- one problem ------------------------------------------------------- */

function problemHtml(problem) {
  const bench = BENCHES[problem.id];
  const figure = FIGURES[problem.id]();
  const state = BOOK_STATE[problem.id];
  const out = bench.run({ ...state });

  const plate = k.plateHtml({
    fig: problem.fig,
    title: problem.machine,
    hint: problem.hint,
    readout: bench.readout(state, out),
    keys: [
      { mark: "lit", label: problem.parts.lit },
      { mark: "raised", label: problem.parts.held },
    ],
    caption: `${problem.idea} The machine was built for this lesson; its quantities are from ${problem.cite}.`,
    body: `<div class="iso-stage" tabindex="0" role="group" aria-label="${esc(problem.machine + ": " + problem.idea)}">${figure.svg}</div>`,
  });

  const addedBadge = (note) =>
    note ? `<p class="added"><span class="added-tag" title="${esc(S.addedTitle)}">${S.added}</span> ${rich(note.replace(/^ADDED:\s*/, ""))}</p>` : "";

  return `
<section class="problem" id="p${problem.number}" data-bench="${problem.id}">
  <header class="problem-head">
    <span class="problem-no">${problem.number}</span>
    <h2>${esc(problem.title)}</h2>
    <p class="problem-cite">${S.citation}: ${esc(problem.cite)}</p>
  </header>

  <div class="block">
    <h3>${S.problem}</h3>
    ${problem.problem.map((para) => `<p>${rich(para)}</p>`).join("")}
  </div>

  <div class="block predict" data-predict>
    <h3>${S.predict}</h3>
    <p class="ask">${rich(problem.predict.ask)}</p>
    <div class="options" role="radiogroup" aria-label="${esc(problem.predict.ask)}">
      ${problem.predict.options
        .map((option, index) => `<button type="button" class="option" data-index="${index}" data-correct="${index === problem.predict.correct}">${esc(option)}</button>`)
        .join("")}
    </div>
    <p class="feedback" data-feedback hidden>${rich(problem.predict.why)}</p>
  </div>

  <div class="block bench">
    <h3>${S.interact}</h3>
    ${plate}
    <div class="panel">
      <div class="panel-head">
        <h4>${S.controls}</h4>
        <div class="panel-actions">
          <button type="button" class="act" data-reset>${S.reset}</button>
          <button type="button" class="act" data-compare aria-pressed="false">${S.compare}</button>
        </div>
      </div>
      <p class="hint">${S.keyboardHint}</p>
      <div class="controls">${bench.controls.map((control) => controlHtml(problem.id, control)).join("")}</div>
      <p class="effect" data-effect aria-live="polite">Set to the book\u2019s own values. Move a control and this line says what moved with it.</p>
      <div class="compare" data-compare-panel hidden>
        <table>
          <thead><tr><th scope="col">${S.bookValues}</th><th scope="col">${S.now}</th></tr></thead>
          <tbody data-compare-body></tbody>
        </table>
      </div>
    </div>
  </div>

  <div class="block">
    <h3>${S.theory}</h3>
    ${problem.theory.map((para) => `<p>${rich(para)}</p>`).join("")}
    <dl class="symbols">
      ${problem.symbols.map(([symbol, meaning, unit]) => `<div><dt>${rich(symbol)}</dt><dd>${esc(meaning)}<span class="unit">${esc(unit)}</span></dd></div>`).join("")}
    </dl>
  </div>

  <div class="block">
    <h3>${S.working}</h3>
    <table class="working" data-working>
      <tbody>
        ${bench.rows(state, out).map(([label, value]) => `<tr><th scope="row">${esc(label)}</th><td>${rich(value)}</td></tr>`).join("")}
      </tbody>
    </table>
  </div>

  <div class="block check" data-check>
    <h3>${S.check}</h3>
    <p class="ask">${rich(problem.check.ask)}</p>
    <div class="options" role="radiogroup" aria-label="${esc(problem.check.ask)}">
      ${problem.check.options
        .map((option, index) => `<button type="button" class="option" data-index="${index}" data-correct="${index === problem.check.correct}">${esc(option)}</button>`)
        .join("")}
    </div>
    <p class="feedback" data-feedback hidden>${rich(problem.check.why)}</p>
    ${addedBadge(problem.check.note)}
  </div>

  <p class="recap">${rich(problem.recap)}</p>
</section>`;
}

/* --- the page ---------------------------------------------------------- */

const contents = `
<nav class="contents" aria-label="${S.contents}">
  <h2>${S.contents}</h2>
  <ol>
    ${PROBLEMS.map((problem) => `<li><a href="#p${problem.number}"><span class="c-no">${problem.number}</span><span class="c-title">${esc(problem.title)}</span><span class="c-machine">${esc(problem.machine)}</span></a></li>`).join("")}
    <li><a href="#safety"><span class="c-no">·</span><span class="c-title">${esc(SAFETY.heading)}</span><span class="c-machine">from the chapters</span></a></li>
  </ol>
  <p class="progress"><span data-progress>0</span> / ${PROBLEMS.length} ${S.progress}</p>
</nav>`;

const safetyHtml = `
<section class="safety" id="safety">
  <h2>${esc(SAFETY.heading)}</h2>
  <p>${esc(SAFETY.intro)}</p>
  <ul>
    ${SAFETY.items.map((item) => `<li><p class="s-text">${esc(item.text)}</p><p class="s-cite">${esc(item.cite)}</p></li>`).join("")}
  </ul>
</section>`;

const closingHtml = `
<section class="closing" id="about">
  <h2>${esc(CLOSING.heading)}</h2>
  ${CLOSING.paragraphs.map((para) => `<p>${rich(para)}</p>`).join("")}
</section>`;

const body = `
<header class="lede">
  <h1>${esc(S.title)}</h1>
  <p class="sub">${esc(S.lede)}</p>
  <p class="src">${rich(S.source)}</p>
  <p class="warn">${esc(S.learningOnly)}</p>
</header>
${contents}
${PROBLEMS.map(problemHtml).join("")}
${safetyHtml}
${closingHtml}`;

/* --- the runtime ------------------------------------------------------- */

const figureLive = Object.fromEntries(Object.entries(FIGURES).map(([id, make]) => [id, make().live]));

const runtime = `
${kitSource}
${modelSource}
${benchSource}

const needlePath = ([x, y], radius, z, turn, P) => {
  const angle = turn * Math.PI * 2;
  return lineOnTop(
    [x - Math.sin(angle) * 3.3, y + Math.cos(angle) * 3.3],
    [x + Math.sin(angle) * (radius - 4.2), y - Math.cos(angle) * (radius - 4.2)],
    z + 0.2,
    P,
  );
};

const DRIVERS = {
${Object.entries(figureLive)
  .map(([id, live]) => `  ${id}: (() => {${live}\n  })(),`)
  .join("\n")}
};

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const done = new Set();
const progress = document.querySelector("[data-progress]");

function readControl(element) {
  if (element.dataset.kind === "switch") return element.getAttribute("aria-checked") === "true";
  if (element.dataset.kind === "select") return element.value;
  return Number(element.value);
}

function writeControl(element, value) {
  if (element.dataset.kind === "switch") {
    element.setAttribute("aria-checked", value ? "true" : "false");
    const state = element.querySelector("[data-state]");
    if (state) state.textContent = value ? "on" : "off";
    return;
  }
  element.value = value;
  if (element.dataset.kind === "range") {
    const out = element.closest(".ctl").querySelector("[data-out]");
    if (out) out.firstChild.textContent = Number(value).toFixed(Number(element.dataset.places || 0));
  }
}

function setUp(section) {
  const id = section.dataset.bench;
  const bench = BENCHES[id];
  const driver = DRIVERS[id];
  const book = { ...BOOK_STATE[id] };
  const svg = section.querySelector(".iso-stage svg");
  const stage = section.querySelector(".iso-stage");
  const readout = section.querySelector("[data-readout]");
  const working = section.querySelector("[data-working] tbody");
  const effect = section.querySelector("[data-effect]");
  const comparePanel = section.querySelector("[data-compare-panel]");
  const compareBody = section.querySelector("[data-compare-body]");
  const elements = [...section.querySelectorAll("[data-control]")];
  let state = { ...book };
  let previous = null;
  let previousOut = null;

  function render(announce) {
    const out = bench.run({ ...state });
    driver.draw(svg, state, out);
    const text = bench.readout(state, out);
    if (readout.textContent !== text) readout.textContent = text;
    working.innerHTML = bench
      .rows(state, out)
      .map(([label, value]) => "<tr><th scope=\\"row\\">" + label + "</th><td>" + value + "</td></tr>")
      .join("");
    if (announce && previous) {
      const line = bench.effect(state, out, previous, previousOut);
      effect.textContent = line || "";
    }
    if (!comparePanel.hidden) {
      const bookOut = bench.run({ ...book });
      compareBody.innerHTML = bench.controls
        .map((control) => {
          const now = state[control.key];
          const was = book[control.key];
          const same = String(now) === String(was);
          return (
            "<tr" + (same ? "" : ' class="moved"') + "><th scope=\\"row\\">" + control.symbol + " " + control.label +
            "</th><td><span class=\\"was\\">" + was + "</span> <span class=\\"arrow\\" aria-hidden=\\"true\\">\\u2192</span> <span class=\\"is\\">" + now + "</span></td></tr>"
          );
        })
        .join("") +
        "<tr class=\\"sum\\"><th scope=\\"row\\">Readout</th><td><span class=\\"was\\">" + bench.readout(book, bookOut) +
        "</span> <span class=\\"arrow\\" aria-hidden=\\"true\\">\\u2192</span> <span class=\\"is\\">" + text + "</span></td></tr>";
    }
    previous = { ...state };
    previousOut = out;
    return out;
  }

  for (const element of elements) {
    const handler = () => {
      const key = element.dataset.control;
      if (element.dataset.kind === "switch") {
        state[key] = !state[key];
        writeControl(element, state[key]);
      } else {
        state[key] = readControl(element);
        if (element.dataset.kind === "range") writeControl(element, element.value);
      }
      render(true);
      mark(section);
    };
    element.addEventListener(element.dataset.kind === "switch" ? "click" : "input", handler);
  }

  section.querySelector("[data-reset]").addEventListener("click", () => {
    state = { ...book };
    for (const element of elements) writeControl(element, state[element.dataset.control]);
    render(false);
    effect.textContent = "Back to the book's own values.";
  });

  const compareButton = section.querySelector("[data-compare]");
  compareButton.addEventListener("click", () => {
    const open = comparePanel.hidden;
    comparePanel.hidden = !open;
    compareButton.setAttribute("aria-pressed", open ? "true" : "false");
    compareButton.textContent = open ? "${S.comparing}" : "${S.compare}";
    render(false);
  });

  // keyboard on the figure itself: left and right move the first range control
  stage.addEventListener("keydown", (event) => {
    const first = elements.find((element) => element.dataset.kind === "range");
    if (!first) return;
    const step = Number(first.step) * (event.shiftKey ? 10 : 1);
    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowUp") next = Number(first.value) + step;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") next = Number(first.value) - step;
    if (event.key === "Home") next = Number(first.min);
    if (event.key === "End") next = Number(first.max);
    if (next === null) return;
    event.preventDefault();
    first.value = String(Math.min(Number(first.max), Math.max(Number(first.min), next)));
    first.dispatchEvent(new Event("input", { bubbles: true }));
  });

  render(false);
}

function mark(section) {
  if (done.has(section.id)) return;
  done.add(section.id);
  if (progress) progress.textContent = String(done.size);
}

for (const group of document.querySelectorAll("[data-predict], [data-check]")) {
  const feedback = group.querySelector("[data-feedback]");
  for (const option of group.querySelectorAll(".option")) {
    option.addEventListener("click", () => {
      const right = option.dataset.correct === "true";
      for (const other of group.querySelectorAll(".option")) {
        other.classList.remove("picked");
        other.removeAttribute("aria-current");
        if (other.dataset.correct === "true") other.classList.add("right");
      }
      option.classList.add("picked", right ? "right" : "wrong");
      option.setAttribute("aria-current", "true");
      feedback.hidden = false;
      mark(option.closest(".problem"));
    });
  }
}

for (const section of document.querySelectorAll(".problem")) setUp(section);
if (calm.matches) document.documentElement.dataset.calm = "true";
`;

/* --- styles ------------------------------------------------------------ */

const PAGE_CSS = `
*{box-sizing:border-box}
html{color-scheme:dark;scroll-behavior:smooth}
body[data-theme="light"]{color-scheme:light}
html[data-calm="true"]{scroll-behavior:auto}
body{margin:0;background:var(--anatomy-page);color:var(--anatomy-text);
  font:15px/1.65 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
.wrap{width:min(760px,100% - 32px);margin:0 auto;padding:56px 0 120px}
h1,h2,h3,h4{color:var(--anatomy-strong);font-weight:600;line-height:1.25;margin:0 0 .5em}
h1{font-size:clamp(26px,5vw,38px);letter-spacing:-.015em}
h2{font-size:clamp(19px,3.4vw,24px);letter-spacing:-.01em}
h3{font-size:13px;color:var(--anatomy-muted);font-weight:600}
h4{font-size:13px;color:var(--anatomy-muted);font-weight:600;margin:0}
p{margin:0 0 1em}
a{color:var(--anatomy-strong)}
i,em{font-style:italic}
sup,sub{font-size:.75em}

.lede{border-bottom:1px solid var(--anatomy-faint);padding-bottom:28px;margin-bottom:36px}
.sub{font-size:17px;color:var(--anatomy-text);max-width:62ch}
.src{font-size:13px;color:var(--anatomy-muted);max-width:66ch}
.warn{font-size:13px;color:var(--anatomy-strong);border-left:2px solid var(--anatomy-lo);padding-left:14px;max-width:66ch;margin-bottom:0}

.contents{margin:0 0 56px}
.contents h2{font-size:13px;color:var(--anatomy-muted);font-weight:600}
.contents ol{list-style:none;margin:0;padding:0;border-top:1px solid var(--anatomy-faint)}
.contents li{border-bottom:1px solid var(--anatomy-faint)}
.contents a{display:grid;grid-template-columns:28px 1fr auto;gap:12px;align-items:baseline;
  padding:11px 2px;text-decoration:none;color:var(--anatomy-text)}
.contents a:hover{color:var(--anatomy-strong);background:var(--anatomy-card)}
.c-no{font-variant-numeric:tabular-nums;color:var(--anatomy-muted);font-size:13px}
.c-title{color:var(--anatomy-strong)}
.c-machine{font-size:12px;color:var(--anatomy-muted)}
.progress{font-size:12px;color:var(--anatomy-muted);margin:12px 0 0;font-variant-numeric:tabular-nums}

.problem{padding:0 0 12px;margin:0 0 64px;border-bottom:1px solid var(--anatomy-faint)}
.problem-head{margin:0 0 26px}
.problem-no{display:inline-block;font-variant-numeric:tabular-nums;font-size:12px;color:var(--anatomy-muted);
  border:1px solid var(--anatomy-lo);border-radius:999px;padding:1px 9px;margin-bottom:10px}
.problem-cite{font-size:12.5px;color:var(--anatomy-muted);margin:0}
.block{margin:0 0 30px}
.block>p{max-width:68ch}

.predict,.check{background:var(--anatomy-card);border:1px solid var(--anatomy-faint);border-radius:10px;padding:18px 18px 6px}
.ask{color:var(--anatomy-strong);max-width:66ch}
.options{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
.option{font:inherit;font-size:13.5px;color:var(--anatomy-text);background:transparent;
  border:1px solid var(--anatomy-lo);border-radius:8px;padding:7px 12px;cursor:pointer;text-align:left}
.option:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.option:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:2px}
.option.right{border-color:var(--anatomy-green);color:var(--anatomy-strong)}
.option.wrong.picked{border-color:var(--anatomy-red)}
.feedback{font-size:14px;border-left:2px solid var(--anatomy-lo);padding-left:14px;max-width:66ch;color:var(--anatomy-text)}
.added{font-size:12.5px;color:var(--anatomy-muted);max-width:66ch}
.added-tag{display:inline-block;font-size:11px;border:1px solid var(--anatomy-lo);
  border-radius:4px;padding:0 5px;margin-right:6px;color:var(--anatomy-strong);cursor:help}

.panel{border:1px solid var(--anatomy-faint);border-radius:10px;padding:16px;margin-top:14px;background:var(--anatomy-card)}
.panel-head{display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;margin-bottom:4px}
.panel-actions{display:flex;gap:8px}
.act{font:inherit;font-size:12.5px;color:var(--anatomy-text);background:transparent;border:1px solid var(--anatomy-lo);
  border-radius:7px;padding:5px 10px;cursor:pointer}
.act:hover{border-color:var(--anatomy-mid);color:var(--anatomy-strong)}
.act[aria-pressed="true"]{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.act:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:2px}
.hint{font-size:12px;color:var(--anatomy-muted);margin:0 0 14px}
.controls{display:grid;gap:14px}
.ctl label{display:grid;grid-template-columns:4.2em 1fr auto;gap:4px 10px;align-items:baseline;font-size:13px;margin-bottom:5px}
.ctl-symbol{font-variant-numeric:tabular-nums;color:var(--anatomy-strong)}
.ctl-name{color:var(--anatomy-text)}
[data-out]{color:var(--anatomy-strong);font-variant-numeric:tabular-nums;font-size:13px;text-align:right}
.ctl-unit{color:var(--anatomy-muted)}
input[type="range"]{width:100%;height:22px;background:transparent;-webkit-appearance:none;appearance:none;cursor:pointer}
input[type="range"]::-webkit-slider-runnable-track{height:2px;background:var(--anatomy-lo);border-radius:2px}
input[type="range"]::-moz-range-track{height:2px;background:var(--anatomy-lo);border-radius:2px}
input[type="range"]::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;
  background:var(--anatomy-strong);margin-top:-6px;border:none}
input[type="range"]::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--anatomy-strong);border:none}
input[type="range"]:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:4px}
.ctl-switch label,.ctl-select label{margin-bottom:6px}
.switch{display:inline-flex;align-items:center;gap:9px;font:inherit;font-size:12.5px;color:var(--anatomy-text);
  background:transparent;border:0;padding:0;cursor:pointer}
.switch-track{width:34px;height:18px;border-radius:999px;border:1px solid var(--anatomy-lo);position:relative;display:block}
.switch-thumb{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;
  background:var(--anatomy-mid);transition:transform .16s ease,background .16s ease}
.switch[aria-checked="true"] .switch-track{border-color:var(--anatomy-hi)}
.switch[aria-checked="true"] .switch-thumb{transform:translateX(16px);background:var(--anatomy-strong)}
html[data-calm="true"] .switch-thumb{transition:none}
.switch:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:3px;border-radius:6px}
select{font:inherit;font-size:13px;color:var(--anatomy-strong);background:var(--anatomy-page);
  border:1px solid var(--anatomy-lo);border-radius:7px;padding:6px 9px;min-width:9em}
select:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:2px}
.effect{font-size:13px;color:var(--anatomy-strong);margin:16px 0 0;min-height:1.6em;max-width:66ch}

.compare{margin-top:14px;border-top:1px solid var(--anatomy-faint);padding-top:12px}
.compare table{width:100%;border-collapse:collapse;font-size:12.5px}
.compare th,.compare td{text-align:left;padding:5px 8px 5px 0;vertical-align:top;font-weight:400;color:var(--anatomy-text)}
.compare thead th{font-size:11px;color:var(--anatomy-muted);
  border-bottom:1px solid var(--anatomy-faint)}
.compare .was{color:var(--anatomy-muted)}
.compare .is{color:var(--anatomy-strong)}
.compare .arrow{color:var(--anatomy-lo);padding:0 2px}
.compare tr.moved .is{color:var(--anatomy-strong);font-weight:600}
.compare tr.sum th,.compare tr.sum td{border-top:1px solid var(--anatomy-faint);padding-top:8px}

.symbols{display:grid;gap:6px;margin:16px 0 0;font-size:13px}
.symbols div{display:grid;grid-template-columns:minmax(6.5em,auto) 1fr;gap:12px;align-items:baseline}
.symbols dt{color:var(--anatomy-strong);font-variant-numeric:tabular-nums}
.symbols dd{margin:0;color:var(--anatomy-text)}
.symbols .unit{color:var(--anatomy-muted);margin-left:8px;font-size:12px}

table.working{width:100%;border-collapse:collapse;font-size:13.5px}
table.working th,table.working td{text-align:left;padding:8px 10px 8px 0;vertical-align:top;
  border-top:1px solid var(--anatomy-faint)}
table.working th{font-weight:400;color:var(--anatomy-muted);width:38%}
table.working td{color:var(--anatomy-strong);font-variant-numeric:tabular-nums}

.recap{font-size:14px;color:var(--anatomy-text);border-left:2px solid var(--anatomy-lo);padding-left:14px;max-width:66ch}

.safety,.closing{margin:0 0 56px}
.safety ul{list-style:none;margin:0;padding:0}
.safety li{border-top:1px solid var(--anatomy-faint);padding:14px 0}
.s-text{font-size:13.5px;margin:0 0 6px;max-width:72ch;color:var(--anatomy-text)}
.s-cite{font-size:12px;color:var(--anatomy-muted);margin:0}
.closing p{max-width:70ch;font-size:14px}

.iso-figure{margin:0}
.iso-stage{touch-action:pan-y}
.iso-stage:focus-visible{outline:2px solid var(--anatomy-hi);outline-offset:3px;border-radius:8px}

@media (pointer:coarse){
  input[type="range"]{height:40px}
  input[type="range"]::-webkit-slider-thumb{width:20px;height:20px;margin-top:-9px}
  input[type="range"]::-moz-range-thumb{width:20px;height:20px}
  .act{padding:11px 14px}
  .option{padding:12px 14px}
  .switch-track{width:44px;height:24px}
  .switch-thumb{width:16px;height:16px}
  .switch[aria-checked="true"] .switch-thumb{transform:translateX(20px)}
  select{padding:11px 10px}
  .contents a{padding:14px 2px}
}
@media (max-width:560px){
  .wrap{padding:36px 0 80px}
  .contents a{grid-template-columns:24px 1fr;row-gap:2px}
  .c-machine{grid-column:2;font-size:11.5px}
  .symbols div{grid-template-columns:1fr;gap:1px}
  table.working th{width:auto;display:block;border-top:1px solid var(--anatomy-faint);padding-bottom:2px}
  table.working td{display:block;border-top:0;padding-top:0;padding-bottom:10px}
  .options{flex-direction:column}
  .option{width:100%}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .switch-thumb{transition:none}
}
`;

const html =
  `<!doctype html><html lang="en"><head><meta charset="utf-8">` +
  `<meta name="viewport" content="width=device-width, initial-scale=1">` +
  `<title>${esc(S.title)}</title>` +
  `<meta name="description" content="An interactive lesson built from Plant Gene Silencing: Methods and Protocols (MiMB 1287). Nine benches on VIGS insert design, dicing, agroinoculation dose, knockdown measurement, relative water content and library coverage.">` +
  `<style>${k.ISO_CSS}${PAGE_CSS}</style></head>` +
  `<body class="iso" data-theme="${light ? "light" : "dark"}">` +
  (light
    ? ""
    : `<script>(()=>{const q=matchMedia("(prefers-color-scheme: light)");` +
      `const set=()=>{document.body.dataset.theme=q.matches?"light":"dark"};set();q.addEventListener("change",set)})();<\/script>`) +
  `<main class="wrap">${body}</main>` +
  `<script type="module">${runtime.replace(/<\/(script)/gi, "<\\/$1")}</script>` +
  `</body></html>`;

const target = join(HERE, "..", light ? "index-light.html" : "index.html");
writeFileSync(target, html);
console.log("wrote", target, (html.length / 1024).toFixed(0) + " KB");
