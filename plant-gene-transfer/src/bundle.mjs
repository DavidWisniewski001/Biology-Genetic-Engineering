// Joins the modules into one plain script, in dependency order. Each module becomes a function that returns its exports.
import { readFileSync } from "node:fs"; import { dirname, join, basename } from "node:path";
export function bundle(entry) {
  const done = new Map(), out = [];
  const add = (file) => {
    if (done.has(file)) return done.get(file);
    const id = "m_" + basename(file, ".mjs").replace(/\W/g, "_"), names = []; done.set(file, id);
    let s = readFileSync(file, "utf8");
    s = s.replace(/^import\s+(\{[^}]*\}|\*\s+as\s+\w+)\s+from\s+"(\.[^"]+)";?/gm, (_, what, from) => {
      const dep = add(join(dirname(file), from));
      return what[0] === "*" ? `const ${what.replace(/\*\s+as\s+/, "")} = ${dep};` : `const ${what.replace(/\s+as\s+/g, ": ")} = ${dep};`;
    });
    s = s.replace(/^export\s+\{([^}]*)\};?/gm, (_, l) => { names.push(...l.split(",").map((x) => x.trim()).filter(Boolean)); return ""; });
    s = s.replace(/^export\s+((?:async\s+)?(?:function\*?|const|let|class)\s+)(\w+)/gm, (_, kw, n) => { names.push(n); return kw + n; });
    if (/^(import|export)\b/m.test(s)) throw new Error("Unhandled import or export in " + file);
    out.push(`const ${id} = (() => {\n${s}\nreturn { ${names.join(", ")} };\n})();`);
    return id;
  };
  add(entry); return `"use strict";\n(() => {\n${out.join("\n")}\n})();\n`;
}
