import * as M from "./model.mjs"; import { num, pct } from "./fmt.mjs"; import { P2 } from "./text2.mjs";
const ctl = (p, id) => P2[p].ctl[id];
const range = (p, id, min, max, step, show) => ({ type: "range", id, sym: ctl(p, id)[0], name: ctl(p, id)[1], min, max, step, show });
const sw = (p, id) => ({ type: "switch", id, sym: ctl(p, id)[0], name: ctl(p, id)[1] });
const row = (name, raw, text, short) => ({ name, raw, text, short });
const yn = (b, t) => row(t, b ? 1 : 0, b ? "yes" : "no");

export const DEF2 = {
  f7: { start: { allele: "HLA-A2", len: 9, tap: true, escape: false }, run: M.epitopes,
    controls: [{ type: "choice", id: "allele", name: ctl("f7", "allele")[1], names: P2.f7.alleles }, range("f7", "len", 8, 11, 1, (v) => v + " residues"), sw("f7", "tap"), sw("f7", "escape")],
    rows: (s) => { const r = M.epitopes(s), o = P2.f7.out; return [row(o.windows, r.windows, String(r.windows)), row(o.hits, r.hits.length, String(r.hits.length)), row(o.carried, r.carried, String(r.carried)), row(o.shown, r.shown, String(r.shown)), yn(r.seen, o.seen)]; },
    target: (s) => { const r = M.epitopes(s); return { fit: r.hits.length ? 1 : 0, shown: Math.min(1, r.shown / 12), peptide: r.hits[0] ? r.hits[0].seq : "" }; },
    text: (s) => { const r = M.epitopes(s); return r.hits.slice(0, 8).map((h) => `${h.at}&nbsp;${h.seq}`).join(" · ") || "none"; } },
  f8: { start: { danger: 0.8, cd40: true, hours: 4 }, run: M.dendritic,
    controls: [range("f8", "danger", 0, 1, 0.05, (v) => v.toFixed(2)), sw("f8", "cd40"), range("f8", "hours", 0, 24, 1, (v) => v + " h")],
    rows: (s) => { const r = M.dendritic(s), o = P2.f8.out; const h = r.hold >= 1 ? +r.hold.toFixed(1) + " h" : Math.round(r.hold * 60) + " min";
      return [row(o.hold, r.hold, h), row(o.left, r.left, Math.round(r.left * 24) + " of 24"), row(o.eat, r.eat, pct(r.eat)), row(o.co, r.co, pct(r.co)), row(o.il12, r.il12, pct(r.il12)), row(o.fate, r.fate, P2.f8.fates[r.fate], "what a T cell learns")]; },
    target: (s) => { const r = M.dendritic(s); return { left: r.left, eat: r.eat, il12: r.il12 }; } },
  f9: { start: { selectin: 0.7, chemokine: 0.6, integrin: 0.8, flow: 1 }, run: M.rolling,
    controls: [range("f9", "selectin", 0, 1, 0.05, (v) => v.toFixed(2)), range("f9", "chemokine", 0, 1, 0.05, (v) => v.toFixed(2)), range("f9", "integrin", 0, 1, 0.05, (v) => v.toFixed(2)), range("f9", "flow", 0.2, 2, 0.1, (v) => v.toFixed(1) + " ×")],
    rows: (s) => { const r = M.rolling(s), o = P2.f9.out; return [row(o.v, r.stick ? -1 : r.v, P2.f9.speed(r.v)), row(o.bonds, r.bonds, String(r.bonds)), yn(r.stick, o.stick), row(o.through, r.through, String(r.through), "cells entering the tissue")]; },
    target: (s) => { const r = M.rolling(s); return { x: 0, wheel: 0, squash: r.stick ? 1 : 0, through: r.through > 0 ? 1 : 0, drift: r.stick ? 0 : Math.max(0.08, Math.min(1, r.v / 400)) }; } },
  f10: { start: { row: 0, patients: 90, controls: 9 }, run: M.risk,
    controls: [range("f10", "row", 0, M.RISK.length - 1, 1, (v) => M.RISK[v][0] + " · " + M.RISK[v][1]), range("f10", "patients", 1, 100, 1, (v) => v + "%"), range("f10", "controls", 1, 99, 1, (v) => v + "%")],
    fix: (s, key) => (key === "row" ? { ...s, patients: M.RISK[s.row][2], controls: M.RISK[s.row][3] } : s),
    rows: (s) => { const r = M.risk(s), o = P2.f10.out;
      return [row(o.rr, r.defined ? r.rr : 1e9, r.defined ? num(+r.rr.toFixed(1)) : "not defined"),
        row(o.book, r.off ? -1 : r.book === null ? -2 : r.book, r.off ? "—" : r.book === null ? "N.D." : String(r.book)),
        row(o.gap, r.off || r.book === null || !r.defined ? -1 : Math.abs(r.rr - r.book) / r.book, r.off || r.book === null || !r.defined ? "—" : pct(Math.abs(r.rr - r.book) / r.book))]; },
    target: (s) => { const r = M.risk(s); return { p: r.p, c: r.c, rr: r.defined ? Math.max(0, Math.min(1, Math.log10(Math.max(r.rr, 1)) / 2)) : 1 }; } },
};
