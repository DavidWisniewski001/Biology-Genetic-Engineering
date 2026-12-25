/* The shared interaction engine, as source inlined into every page.
   Four things the lesson needs everywhere: direct manipulation of the
   figures, a guide carried from chapter to chapter, scrubable protocol
   timelines, and scored progress. */

export const ENGINE = `
/* ---------- storage, kept deliberately forgiving ---------- */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem("crispr." + key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem("crispr." + key, JSON.stringify(value)); } catch (e) { /* private mode */ }
  }
};

/* ---------- light and dark, switched at runtime ---------- */
const theme = {
  apply(t) {
    document.body.dataset.theme = t;
    store.set("theme", t);
    document.querySelectorAll("[data-theme-toggle]").forEach((b) => {
      b.setAttribute("aria-pressed", String(t === "light"));
      b.textContent = t === "light" ? "Dark" : "Light";
      b.setAttribute("aria-label", "Switch to " + (t === "light" ? "dark" : "light") + " theme");
    });
  },
  init() {
    const saved = store.get("theme", null);
    theme.apply(saved || document.body.dataset.theme || "dark");
    document.querySelectorAll("[data-theme-toggle]").forEach((b) =>
      b.addEventListener("click", () => theme.apply(document.body.dataset.theme === "light" ? "dark" : "light")));
  }
};

/* ---------- the guide carried from Chapter 1 ---------- */
const guide = {
  read() { return store.get("guide", null); },
  write(g) { store.set("guide", g); guide.paint(); },
  paint() {
    const g = guide.read();
    document.querySelectorAll("[data-passport]").forEach((el) => {
      if (!g) {
        el.innerHTML = '<span class="pp-empty">No guide carried yet — design one in Chapter 1.</span>';
        return;
      }
      el.innerHTML = '<span class="pp-k">Your guide</span>' +
        '<span class="pp-v">' + g.nuclease + '</span>' +
        '<span class="pp-v">PAM ' + g.pam + ' at base ' + g.pamBase + '</span>' +
        '<span class="pp-v">' + g.spacer + ' nt spacer</span>' +
        '<span class="pp-v">' + g.ends + '</span>';
    });
    document.querySelectorAll("[data-guide-ends]").forEach((el) => { el.textContent = g ? g.ends : "—"; });
    document.querySelectorAll("[data-guide-nuc]").forEach((el) => { el.textContent = g ? g.nuclease : "—"; });
    document.querySelectorAll("[data-guide-cut]").forEach((el) => { el.textContent = g ? g.cutText : "—"; });
    document.querySelectorAll("[data-needs-guide]").forEach((el) => { el.hidden = !g; });
  }
};

/* ---------- direct manipulation on a figure ----------
   Drag across the stage to move the figure's primary variable, and
   up/down for a second one. Arrow keys step, Home and End jump.
   Everything routes through the page's own controls, so the readouts,
   the model and the drawing can never disagree. */
function makeDraggable(figId, map) {
  const stage = document.querySelector('[data-fig="' + figId + '"] .iso-stage');
  if (!stage) return;
  const ctl = (id) => document.getElementById(id);
  const fire = (el) => { el.dispatchEvent(new Event("input", { bubbles: true })); };
  const stepBy = (el, n) => {
    if (!el || el.disabled) return false;
    if (el.tagName === "SELECT") {
      const next = Math.min(el.options.length - 1, Math.max(0, el.selectedIndex + n));
      if (next === el.selectedIndex) return false;
      el.selectedIndex = next; el.dispatchEvent(new Event("change", { bubbles: true })); return true;
    }
    const step = parseFloat(el.step) || 1, min = parseFloat(el.min), max = parseFloat(el.max);
    const v = Math.min(max, Math.max(min, (parseFloat(el.value) || 0) + n * step));
    if (v === parseFloat(el.value)) return false;
    el.value = v; fire(el); return true;
  };
  const spanOf = (el) => el.tagName === "SELECT"
    ? { min: 0, max: el.options.length - 1, step: 1, get: () => el.selectedIndex }
    : { min: parseFloat(el.min), max: parseFloat(el.max), step: parseFloat(el.step) || 1,
        get: () => parseFloat(el.value) };
  const setFrac = (el, frac) => {
    if (!el || el.disabled) return;
    const s = spanOf(el);
    const raw = s.min + frac * (s.max - s.min);
    const v = Math.min(s.max, Math.max(s.min, Math.round(raw / s.step) * s.step));
    if (el.tagName === "SELECT") {
      if (el.selectedIndex === v) return;
      el.selectedIndex = v; el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      if (parseFloat(el.value) === v) return;
      el.value = v; fire(el);
    }
  };

  stage.tabIndex = 0;
  stage.setAttribute("role", "application");
  const names = [map.x && ctl(map.x), map.y && ctl(map.y)].filter(Boolean);
  stage.setAttribute("aria-label",
    "Figure for " + figId + ". Drag across it, or use the arrow keys, to change " +
    (map.label || "its controls") + ". The same values are in the controls below.");

  let dragging = false, start = null, base = null;
  const begin = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const bx = ctl(map.x), by = ctl(map.y);
    if ((!bx || bx.disabled) && (!by || by.disabled)) return;
    dragging = true; start = [e.clientX, e.clientY];
    base = [bx ? spanOf(bx).get() : 0, by ? spanOf(by).get() : 0];
    try { if (e.pointerId !== undefined) stage.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
    stage.dataset.dragging = "true";
    window.addEventListener("pointermove", move, true);
    window.addEventListener("mousemove", move, true);
    window.addEventListener("pointerup", end, true);
    window.addEventListener("mouseup", end, true);
    e.preventDefault();
  };
  const move = (e) => {
    if (!dragging) return;
    const box = stage.getBoundingClientRect();
    const bx = ctl(map.x), by = ctl(map.y);
    if (bx && !bx.disabled) {
      const s = spanOf(bx);
      const frac = (base[0] - s.min) / ((s.max - s.min) || 1) + (e.clientX - start[0]) / (box.width * 0.75);
      setFrac(bx, Math.min(1, Math.max(0, frac)));
    }
    if (by && !by.disabled) {
      const s = spanOf(by);
      const frac = (base[1] - s.min) / ((s.max - s.min) || 1) - (e.clientY - start[1]) / (box.height * 0.75);
      setFrac(by, Math.min(1, Math.max(0, frac)));
    }
  };
  const end = (e) => {
    if (!dragging) return;
    dragging = false; delete stage.dataset.dragging;
    try { if (e && e.pointerId !== undefined) stage.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("mousemove", move, true);
    window.removeEventListener("pointerup", end, true);
    window.removeEventListener("mouseup", end, true);
  };
  stage.addEventListener("pointerdown", begin);
  stage.addEventListener("mousedown", (e) => { if (!dragging) begin(e); });
  stage.addEventListener("pointercancel", end);
  stage.addEventListener("keydown", (e) => {
    const bx = ctl(map.x), by = ctl(map.y);
    const big = e.shiftKey ? 5 : 1;
    let used = false;
    if (e.key === "ArrowRight") used = stepBy(bx, big);
    else if (e.key === "ArrowLeft") used = stepBy(bx, -big);
    else if (e.key === "ArrowUp") used = stepBy(by || bx, big);
    else if (e.key === "ArrowDown") used = stepBy(by || bx, -big);
    else if (e.key === "Home" && bx) { setFrac(bx, 0); used = true; }
    else if (e.key === "End" && bx) { setFrac(bx, 1); used = true; }
    if (used) e.preventDefault();
  });
}

/* ---------- a scrubable protocol timeline ---------- */
function makeTimeline(id, steps, onStep) {
  const root = document.getElementById(id);
  if (!root) return;
  const input = root.querySelector("input[type=range]");
  const label = root.querySelector("[data-day]");
  const title = root.querySelector("[data-step-title]");
  const body = root.querySelector("[data-step-body]");
  const marks = root.querySelector("[data-marks]");
  input.max = String(steps.length - 1);
  marks.innerHTML = steps.map((s, i) =>
    '<button type="button" class="tl-mark" data-i="' + i + '" title="' + s.day + '">' +
    '<span>' + s.day + '</span></button>').join("");
  const paint = () => {
    const i = Math.min(steps.length - 1, Math.max(0, +input.value));
    const s = steps[i];
    label.textContent = s.day;
    title.textContent = s.title;
    body.innerHTML = s.body;
    marks.querySelectorAll(".tl-mark").forEach((b, j) => {
      b.setAttribute("aria-current", j === i ? "step" : "false");
      b.dataset.done = j <= i ? "true" : "false";
    });
    root.style.setProperty("--tl-frac", (steps.length < 2 ? 0 : i / (steps.length - 1)));
    if (onStep) onStep(i, s);
  };
  input.addEventListener("input", paint);
  marks.addEventListener("click", (e) => {
    const b = e.target.closest(".tl-mark");
    if (!b) return;
    input.value = b.dataset.i; paint();
  });
  paint();
}

/* ---------- scored progress ---------- */
const score = {
  all() { return store.get("score", {}); },
  mark(qid, ok) { const s = score.all(); s[qid] = ok; store.set("score", s); score.paint(); },
  paint() {
    const s = score.all();
    document.querySelectorAll("[data-progress]").forEach((el) => {
      const ids = (el.dataset.progress || "").split(",").filter(Boolean);
      const done = ids.filter((i) => i in s).length;
      const right = ids.filter((i) => s[i] === true).length;
      const bar = el.querySelector("[data-bar]");
      if (bar) bar.style.setProperty("--done", ids.length ? done / ids.length : 0);
      const txt = el.querySelector("[data-count]");
      if (txt) txt.textContent = done === 0
        ? ids.length + " to try"
        : right + " of " + ids.length + " right" + (done < ids.length ? ", " + (ids.length - done) + " left" : "");
    });
    document.querySelectorAll("[data-qstate]").forEach((el) => {
      const v = s[el.dataset.qstate];
      el.dataset.state = v === true ? "right" : v === false ? "wrong" : "new";
    });
  },
  reset() { store.set("score", {}); location.reload(); }
};

/* ---------- questions: choice, number and ranking ---------- */
function wireQuestions() {
  document.querySelectorAll("[data-quiz]").forEach((box) => {
    const qid = box.dataset.quiz;
    const fb = box.querySelector("[data-feedback]");
    const settle = (ok, why) => {
      fb.dataset.ok = String(ok);
      fb.innerHTML = "<strong>" + (ok ? "That's right." : "Not quite.") + "</strong> " + why;
      fb.hidden = false;
      score.mark(qid, ok);
    };
    box.querySelectorAll("button[data-ok]").forEach((btn) => {
      btn.addEventListener("click", () => {
        box.querySelectorAll("button[data-ok]").forEach((b) => b.removeAttribute("data-picked"));
        btn.setAttribute("data-picked", "true");
        settle(btn.dataset.ok === "true", btn.dataset.why);
      });
    });
    const num = box.querySelector("[data-answer]");
    if (num) {
      const form = num.closest("form") || num.parentElement;
      const check = (e) => {
        if (e) e.preventDefault();
        const want = parseFloat(num.dataset.answer), tol = parseFloat(num.dataset.tol || "0.05");
        const got = parseFloat(num.value);
        if (isNaN(got)) return;
        settle(Math.abs(got - want) <= tol, num.dataset.why);
      };
      form.addEventListener("submit", check);
      box.querySelector("[data-check]")?.addEventListener("click", check);
      num.addEventListener("keydown", (e) => { if (e.key === "Enter") check(e); });
    }
    const rank = box.querySelector("[data-rank]");
    if (rank) {
      let held = null;
      rank.querySelectorAll("li").forEach((li) => {
        li.draggable = true;
        li.tabIndex = 0;
        li.addEventListener("dragstart", () => { held = li; li.dataset.held = "true"; });
        li.addEventListener("dragend", () => { held = null; delete li.dataset.held; });
        li.addEventListener("dragover", (e) => {
          e.preventDefault();
          if (!held || held === li) return;
          const r = li.getBoundingClientRect();
          rank.insertBefore(held, (e.clientY - r.top) / r.height > 0.5 ? li.nextSibling : li);
        });
        li.addEventListener("keydown", (e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          if (e.key === "ArrowUp" && li.previousElementSibling) rank.insertBefore(li, li.previousElementSibling);
          if (e.key === "ArrowDown" && li.nextElementSibling) rank.insertBefore(li.nextElementSibling, li);
          li.focus();
        });
      });
      box.querySelector("[data-check]")?.addEventListener("click", () => {
        const got = [...rank.querySelectorAll("li")].map((li) => li.dataset.key).join(",");
        settle(got === rank.dataset.rank, rank.dataset.why);
      });
    }
  });
  document.querySelectorAll("[data-reveal]").forEach((btn) => {
    const target = document.getElementById(btn.dataset.reveal);
    btn.addEventListener("click", () => {
      const open = target.hidden;
      target.hidden = !open;
      btn.textContent = open ? "Hide" : btn.dataset.label;
    });
  });
  document.querySelector("[data-reset-score]")?.addEventListener("click", () => {
    if (confirm("Clear your answers across all five parts?")) score.reset();
  });
}
`;
