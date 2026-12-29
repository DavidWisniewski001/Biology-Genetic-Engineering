// Number formats per language: Portuguese uses a decimal comma, Spanish a space before %.
let L = "en";
export const setLang = (l) => { L = l; };
const loc = (s) => (L === "pt" ? s.replace(".", ",") : s);
const pct = () => (L === "es" ? "\u00a0%" : "%");
export const raw = (v) => loc(String(+(+v).toFixed(6))).replace(/^-/, "−");
export const n = (v, d = 2) => loc((+v).toFixed(d)).replace(/^-/, "−");
export const pc = (v, d = 1) => n(v, d) + pct();
export const small = (v) => (v >= 0.01 ? pc(v, v >= 10 ? 0 : 2) : loc((+v.toPrecision(2)).toFixed(6).replace(/0+$/, "")) + pct());
export const whole = (v) => v.toLocaleString(L === "pt" ? "pt-BR" : "en-US");
export const big = (v) => (v >= 10000 ? null : pc(v, 0));
export const species = (a) => a.replace(/_([^_]+)_/g, "<i>$1</i>");
