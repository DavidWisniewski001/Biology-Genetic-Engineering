// Number and percentage wording, shared by every question.
const sup = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "-": "⁻" };
export const num = (v) => {
  if (v === 0) return "0";
  if (v >= 1e6) { const e = Math.floor(Math.log10(v) + 1e-12), m = v / 10 ** e; return (Math.abs(m - 1) < 5e-3 ? "" : (+m.toFixed(2)) + "\u00a0×\u00a0") + "10" + String(e).split("").map((c) => sup[c]).join(""); }
  return v >= 100 ? Math.round(v).toLocaleString("en-US") : String(+v.toPrecision(3));
};
export const pct = (f) => { const p = f * 100; return p === 0 ? "0%" : p >= 99.95 ? "100%" : p >= 10 ? p.toFixed(0) + "%" : p >= 0.1 ? p.toFixed(1) + "%" : p >= 0.001 ? p.toFixed(3) + "%" : "under 0.001%"; };
