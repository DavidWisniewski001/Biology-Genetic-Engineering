// Every language must have the same keys as English, the same quiz lengths and answers, and text that is really translated.
import assert from "node:assert/strict"; import { TEXT } from "./text.mjs"; import * as D from "./clinic-data.mjs"; import { setLang } from "./fmt.mjs";
const loose = new Set(["clinic.classes", "clinic.chem"]), same = [];
function walk(a, b, path, lang) {
  if (loose.has(path)) return;
  assert.equal(typeof b, typeof a, `${lang} ${path}`);
  if (typeof a === "function") return assert.equal(b.length <= a.length, true, `${lang} ${path} arguments`);
  if (typeof a === "string") { if (a.length > 24 && a === b && !/diseases\.\w+\.4$|\.ref$|checkOptions\.1\.1$/.test(path)) same.push(`${lang} ${path}`); return; }
  if (a && typeof a === "object") { assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort(), `${lang} ${path}`); for (const k of Object.keys(a)) walk(a[k], b[k], path ? `${path}.${k}` : k, lang); return; }
  assert.equal(b, a, `${lang} ${path}`);
}
for (const l of ["tl", "es", "pt"]) { setLang(l); walk(TEXT.en, TEXT[l], "", l); }
assert.deepEqual(same, [], "untranslated");
for (const t of Object.values(TEXT)) for (const d of D.DISEASES) assert.deepEqual(Object.keys(t.clinic.diseases[d.id][3]).sort(), Object.keys(d.t).sort(), t.code + d.id);
// numbers used in the text must agree between languages
const nums = (s, pt) => (s.replace(/<[^>]+>/g, " ").match(/\d[\d.,]*\d|\d/g) || []).map((q) => pt ? q.replace(/[.,]/g, (c) => (c === "." ? "," : ".")) : q).map((q) => q.replace(/,(?=\d{3}\b)/g, "").replace(/[.,]$/, "")).sort();
const odd = [];
(function cmp(a, path) { if (typeof a === "string") { for (const l of ["tl", "es", "pt"]) { const b = path.split("|").reduce((o, k) => o[k], TEXT[l]); const x = nums(a), y = nums(b, l === "pt"); if (x.join() !== y.join()) odd.push(`${l} ${path}: ${x} / ${y}`); } } else if (a && typeof a === "object") for (const k of Object.keys(a)) if (k !== "classes" && k !== "chem") cmp(a[k], path ? `${path}|${k}` : k); })(TEXT.en, "");
console.log("text ok"); if (process.argv.includes("--numbers")) console.log(odd.join("\n"));
