// Prints every caption a watch card speaks, as JSON, for scripts/gen-voice.py.
import { createJiti } from "jiti";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@content": join(root, "content"), "@": join(root, "src") } });
const { programDay, sessionCount } = await jiti.import(join(root, "content/program/index.ts"));
const out = [];
for (let m = 1; m <= 6; m++)
  for (let n = 1; n <= sessionCount(m); n++)
    for (const c of programDay(m, n).cards)
      if (typeof c !== "string" && c.t === "watch") for (const s of c.steps) if ("say" in s) out.push(s.say);
process.stdout.write(JSON.stringify([...new Set(out)], null, 2));
