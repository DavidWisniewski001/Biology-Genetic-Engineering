const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/* ---------- controls ---------- */
export const slider = ({ id, label, sym, unit, min, max, step, value, display }) => `
<label class="ctl" for="${id}">
  <span class="ctl-head"><span class="ctl-sym">${sym}</span><span class="ctl-label">${label}</span></span>
  <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" aria-describedby="${id}-v">
  <output class="ctl-val" id="${id}-v">${display}</output><span class="ctl-unit">${unit || ""}</span>
</label>`;

export const choice = ({ id, label, sym, options, value }) => `
<label class="ctl ctl-choice" for="${id}">
  <span class="ctl-head"><span class="ctl-sym">${sym}</span><span class="ctl-label">${label}</span></span>
  <select id="${id}">${options.map(([v, t]) =>
    `<option value="${v}"${String(v) === String(value) ? " selected" : ""}>${t}</option>`).join("")}</select>
</label>`;

export const readoutRow = (rows) => `<dl class="rd">${rows.map(([a, id, hint]) =>
  `<div class="rd-row"><dt>${a}${hint ? `<span class="rd-hint">${hint}</span>` : ""}</dt><dd id="${id}">—</dd></div>`).join("")}</dl>`;

const symbolTable = (rows) => `<table class="sym"><thead><tr><th>Symbol</th><th>What it is</th><th>Units and values</th></tr></thead><tbody>${
  rows.map(([a, b, c]) => `<tr><td><code>${a}</code></td><td>${b}</td><td>${c}</td></tr>`).join("")}</tbody></table>`;

/* ---------- questions ---------- */
const quizChoice = (qid, q, options) => `
<div class="quiz" data-quiz="${qid}">
  <p class="quiz-q">${q}</p>
  <div class="quiz-opts">${options.map(([text, ok, why], i) =>
    `<button type="button" data-ok="${ok}" data-why="${esc(why)}" id="${qid}-o${i}">${text}</button>`).join("")}</div>
  <p class="quiz-fb" data-feedback hidden></p>
</div>`;

const quizNumber = (qid, q, { answer, tol, unit, why, placeholder }) => `
<div class="quiz" data-quiz="${qid}">
  <p class="quiz-q">${q}</p>
  <div class="quiz-num">
    <input type="number" step="any" data-answer="${answer}" data-tol="${tol}" data-why="${esc(why)}"
           placeholder="${placeholder || ""}" aria-label="Your answer${unit ? " in " + unit : ""}">
    ${unit ? `<span class="num-unit">${unit}</span>` : ""}
    <button type="button" data-check>Check</button>
  </div>
  <p class="quiz-fb" data-feedback hidden></p>
</div>`;

const quizRank = (qid, q, { items, order, why }) => `
<div class="quiz" data-quiz="${qid}">
  <p class="quiz-q">${q}</p>
  <ol class="rank" data-rank="${order.join(",")}" data-why="${esc(why)}">
    ${items.map(([key, text]) => `<li data-key="${key}"><span class="rank-h">⠿</span>${text}</li>`).join("")}
  </ol>
  <div class="quiz-num"><button type="button" data-check>Check the order</button></div>
  <p class="quiz-fb" data-feedback hidden></p>
</div>`;

export const q = { choice: quizChoice, number: quizNumber, rank: quizRank };

export const timeline = (id, steps) => `
<div class="tl" id="${id}">
  <div class="tl-head"><span class="tl-day" data-day></span><strong data-step-title></strong></div>
  <input type="range" min="0" max="${steps.length - 1}" step="1" value="0" aria-label="Protocol day">
  <div class="tl-marks" data-marks></div>
  <div class="tl-body" data-step-body></div>
</div>`;
