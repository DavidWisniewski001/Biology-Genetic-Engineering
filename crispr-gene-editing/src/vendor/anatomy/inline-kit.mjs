import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
/* The kit's own source, with its exports stripped, to inline into a page. */
export function kitScript() {
  return readFileSync(join(HERE, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
}
