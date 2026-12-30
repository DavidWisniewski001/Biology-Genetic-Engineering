import { readFileSync, writeFileSync } from "node:fs";
import { ISO_CSS } from "./vendor/anatomy/iso-kit.mjs";
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const kit = read("./vendor/anatomy/iso-kit.mjs").replace(/^export /gm, "");
const code = [kit, ...["models.js", "config.js", "en.js", "figs.js", "app.js"].map((f) => read("./" + f))].join("\n\n").replace(/<\/(script)/gi, "<\\/$1");
writeFileSync(new URL("../index.html", import.meta.url), read("./shell.html").replace("/*KIT*/", () => ISO_CSS).replace("/*CODE*/", () => code));
console.log("Wrote index.html");
