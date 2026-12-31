import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const KIT = dirname(fileURLToPath(import.meta.url));

// Returns the Anatomy kit as source, with `export` stripped, so it can be
// inlined into a standalone page. Same helper as the skill's scripts/inline-kit.mjs.
export function kitScript() {
  return readFileSync(join(KIT, "iso-kit.mjs"), "utf8").replace(/^export /gm, "");
}
