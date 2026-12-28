// Controls, outputs and figure targets for each problem.
import * as M from "./model.mjs"; import { STR } from "./text.mjs"; import { num, pct } from "./fmt.mjs";
const T = STR.en.p, ctl = (p, id) => T[p].ctl[id];
const range = (p, id, min, max, step, show) => ({ type: "range", id, sym: ctl(p, id)[0], name: ctl(p, id)[1], min, max, step, show });
const sw = (p, id) => ({ type: "switch", id, sym: ctl(p, id)[0], name: ctl(p, id)[1] });
const row = (name, raw, text) => ({ name, raw, text });
const pick = { V: 0.32, D: 0.5, J: 0.4, Vk: 0.7, Jk: 0.5 };
const esc = (d) => d;
const axisText = (x, y, t, a = "middle", c = "") => `<text x="${x}" y="${y}" text-anchor="${a}" class="${c}">${t}</text>`;

export const DEF = {
  f1: { start: { V: 50, D: 30, J: 6, Vk: 40, Jk: 5, N: 0 }, run: M.repertoire, pick, reroll() { for (const q in pick) pick[q] = Math.random(); },
    controls: [range("f1", "V", 1, 50, 1, String), range("f1", "D", 1, 30, 1, String), range("f1", "J", 1, 6, 1, String), range("f1", "Vk", 1, 40, 1, String), range("f1", "Jk", 1, 5, 1, String), range("f1", "N", 0, 4, 1, (v) => num(10 ** v))],
    rows: (s) => { const r = M.repertoire(s), o = T.f1.out; return [row(o.heavy, r.heavy, num(r.heavy)), row(o.light, r.light, num(r.light)), row(o.pairs, r.pairs, num(r.pairs)), row(o.total, r.total, num(r.total))]; },
    target: () => ({ pick: { ...pick }, up: 1 }) },
  f2: { start: { lo: 4, hi: 6, shown: 95 }, run: M.selection,
    controls: [range("f2", "lo", 0, 10, 0.5, (v) => v.toFixed(1)), range("f2", "hi", 0, 10, 0.5, (v) => v.toFixed(1)), range("f2", "shown", 0, 100, 5, (v) => v + "%")],
    fix: (s, key) => (s.lo > s.hi ? { ...s, [key === "lo" ? "hi" : "lo"]: s[key] } : s),
    rows: (s) => { const r = M.selection(s), o = T.f2.out; return ["alive", "weak", "strong", "self", "escaped"].map((q) => row(o[q], r[q], String(r[q]))); },
    target: (s) => ({ lo: s.lo, hi: s.hi, up: M.selection(s).fate.map((f) => (f === "alive" || f === "escaped" ? 1 : 0)) }) },
  f3: { start: { s1: true, s2: true, h: 12, block: false }, run: M.twoSignals,
    controls: [sw("f3", "s1"), sw("f3", "s2"), range("f3", "h", 0, 72, 2, (v) => v + " h"), sw("f3", "block")],
    rows: (s) => { const r = M.twoSignals(s), o = T.f3.out; return [row(o.status, r.status, T.f3.states[r.status]), row(o.ctla, r.ctla, pct(r.ctla)), row(o.drive, r.drive, pct(r.drive))]; },
    target: (s) => { const r = M.twoSignals(s); return { s1: +s.s1, s2: +s.s2, ctla: r.ctla, drive: r.drive, pin: r.status === "anergic" ? 1 : 0, h: s.h }; } },
  f4: { start: { n: 0, logA: -1, h: 21, help: true }, run: M.maturation,
    controls: [range("f4", "n", 0, 4, 1, String), range("f4", "logA", -2, 1, 0.25, T.f4.supply), range("f4", "h", 0, 42, 7, (v) => v + " h"), sw("f4", "help")],
    rows: (s) => { const r = M.maturation(s), o = T.f4.out; return [row(o.K, r.K, num(r.K) + " × K₀"), row(o.held, r.held, pct(r.held)), row(o.fate, String(r.survives), T.f4.fates[+r.survives]), row(o.copies, r.copies, num(r.copies))]; },
    target: (s) => ({ n: s.n, held: M.maturation(s).held, help: +s.help }),
    plot(svg, s, r, w) {
      const W = svg.clientWidth || 520, H = 250, l = 44, b = 40, t = 14, R = 16, X = (v) => l + ((v + 4) / 5) * (W - l - R), Y = (f) => t + (1 - f) * (H - t - b);
      const curve = (n) => { let d = ""; for (let i = 0; i <= 80; i++) { const v = -4 + i / 16, A = 10 ** v; d += (i ? "L" : "M") + X(v).toFixed(1) + " " + Y(A / (A + 10 ** -n)).toFixed(1); } return d; };
      let h = [0, 0.5, 1].map((f) => `<path class="grid${f === 0.5 ? " line" : ""}" d="M${l} ${Y(f)}H${W - R}"/>` + axisText(l - 8, Y(f) + 4, f * 100 + "%", "end")).join("");
      h += [-4, -3, -2, -1, 0, 1].map((v) => axisText(X(v), H - b + 18, num(10 ** v) === "0.0001" ? "0.0001" : num(10 ** v))).join("") + axisText((l + W - R) / 2, H - 4, w.x);
      for (let n = 0; n <= 4; n++) if (n !== s.n) h += `<path class="mute" d="${curve(n)}"/>`;
      h += `<path class="main" d="${curve(s.n)}"/><path class="drop" d="M${X(s.logA)} ${Y(0)}V${Y(r.held)}"/><circle class="dot" cx="${X(s.logA)}" cy="${Y(r.held)}" r="6"/>`;
      const left = X(s.logA) < W * 0.62; h += axisText(X(s.logA) + (left && r.held >= 0.2 ? 12 : -12), Y(r.held) + (r.held > 0.9 ? 20 : r.held < 0.2 ? -10 : left ? 18 : -8), `${pct(r.held)}, ${s.n ? w.cur(s.n) : w.base}`, left && r.held >= 0.2 ? "start" : X(s.logA) < 220 ? "start" : "end", "tag");
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = h;
    } },
  f5: { start: { cls: "IgG", day: 23, line: 10 }, run: (s) => ({ ...M.decay(s), T: M.HALF[s.cls] }),
    controls: [{ type: "choice", id: "cls", name: ctl("f5", "cls")[1], names: { IgG: "IgG", IgA: "IgA", IgM: "IgM", IgD: "IgD", IgE: "IgE" } }, range("f5", "day", 0, 60, 1, (v) => v + (v === 1 ? " day" : " days")), range("f5", "line", 1, 50, 1, (v) => v + "%")],
    rows: (s) => { const r = M.decay(s), o = T.f5.out; return [...Object.keys(M.HALF).map((c) => row(o[c], r.left[c], pct(r.left[c]))), { ...row(o.until, r.until, num(r.until)), short: "days to the alert level" }]; },
    target: (s) => ({ left: Object.values(M.decay(s).left), line: s.line }),
    plot(svg, s, r, w, set) {
      const W = svg.clientWidth || 520, H = 280, l = 50, b = 40, t = 22, R = 46, X = (d) => l + (d / 60) * (W - l - R), Y = (p) => t + ((2 - Math.log10(p)) / 3) * (H - t - b);
      let h = [100, 10, 1, 0.1].map((p) => `<path class="grid" d="M${l} ${Y(p)}H${W - R}"/>` + axisText(l - 8, Y(p) + 4, p + "%", "end")).join("") + [0, 10, 20, 30, 40, 50, 60].map((d) => axisText(X(d), H - b + 18, d)).join("") + axisText((l + W - R) / 2, H - 4, w.x) + axisText(l, 12, w.y, "start");
      const ln = (c) => { const e = Math.min(60, M.HALF[c] * Math.log2(1000)), p = 100 * 0.5 ** (e / M.HALF[c]); return [`M${X(0)} ${Y(100)}L${X(e).toFixed(1)} ${Y(p).toFixed(1)}`, X(e), Y(p)]; };
      const off = { IgG: [8, 4, "start"], IgA: [8, -2, "start"], IgM: [6, -8, "start"], IgD: [6, -8, "start"], IgE: [-30, -12, "end"] };
      for (const c in M.HALF) { const [d, x, y] = ln(c), on = c === s.cls, o = off[c]; h += `<path class="${on ? "main" : "mute"}" d="${d}"/>` + axisText(x + o[0], y + o[1], c, o[2], on ? "tag" : ""); }
      h += `<path class="grid line" d="M${l} ${Y(s.line)}H${W - R}"/>` + axisText(W - R, Y(s.line) + 16, w.alert, "end") + `<path class="drop" d="M${X(s.day)} ${Y(100)}V${Y(0.1)}"/><circle class="dot" cx="${X(s.day)}" cy="${Y(Math.max(0.1, r.now * 100))}" r="6"/>`;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = h;
      const at = (e) => { const q = svg.getBoundingClientRect(); set("day", Math.round(M.clamp(((e.clientX - q.left) / q.width * W - l) / (W - l - R), 0, 1) * 60)); };
      svg.onpointerdown = at; svg.onpointermove = (e) => { if (e.buttons) at(e); };
    } },
  f6: { start: { trigger: "antibody", c1inh: false, daf: false, cd59: false, c9: 14 }, run: M.complement,
    controls: [{ type: "choice", id: "trigger", name: ctl("f6", "trigger")[1], names: T.f6.trig }, sw("f6", "c1inh"), sw("f6", "daf"), sw("f6", "cd59"), range("f6", "c9", 0, 14, 1, String)],
    rows: (s) => { const r = M.complement(s), o = T.f6.out, n = r.staves ? 5 : r.column ? 4 : r.c1 ? 1 : 0; const p = r.whole ? 2 : r.staves ? 1 : 0; return [{ ...row(o.route, "s" + n, T.f6.steps5[n]) }, row(o.staves, r.staves, r.staves + " of 14"), row(o.alarm, r.alarm, r.alarm === 100 ? "almost 100 (C5a)" : r.alarm ? "about 0.1 (C4a)" : "none"), row(o.pore, "p" + p, T.f6.pores[p])]; },
    target: (s) => { const r = M.complement(s); return { staves: r.staves, col: r.column ? 1 : 0, st: [r.c1, r.c3, r.c5, r.column, r.staves > 0].map(Number) }; } },
};
