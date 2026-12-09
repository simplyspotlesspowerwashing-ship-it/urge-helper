// Builds the static site for a Claude artifact into artifact/ (run: npm run build:artifact).
// The artifact viewer serves a page's files under /_f/v1/, refuses names that start with "_",
// and runs no service worker or server routes. So this script:
//   1. moves src/app/api aside and runs a static export with basePath /_f/v1,
//   2. renames _next/ to nx/ and rewrites references to it,
//   3. drops what the viewer cannot use (sw.js, _not-found, __next.* prefetch files, build manifests).
import { cpSync, existsSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const api = join(root, "src/app/api"), parked = join(root, ".api-parked");
const dest = join(root, "artifact");
const BASE = "/_f/v1";

renameSync(api, parked);
try {
  execSync("npm run build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", PAGES_BASE_PATH: BASE } });
} finally {
  renameSync(parked, api);
}

rmSync(dest, { recursive: true, force: true });
cpSync(join(root, "out"), dest, { recursive: true });
renameSync(join(dest, "_next"), join(dest, "nx"));
rmSync(join(dest, "_not-found"), { recursive: true, force: true });
rmSync(join(dest, "sw.js"), { force: true });

const TEXT = /\.(html|js|css|txt|json|webmanifest)$/;
let files = 0;
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) {
      walk(p);
      continue;
    }
    if (name.startsWith("_")) {
      rmSync(p); // __next.* segment prefetches and _buildManifest-style files: optional, and refused by the viewer
      continue;
    }
    files++;
    if (!TEXT.test(name)) continue;
    const s = readFileSync(p, "utf8");
    const t = s.replaceAll(`${BASE}/_next/`, `${BASE}/nx/`).replaceAll(`"/_next/`, `"/nx/`);
    if (t !== s) writeFileSync(p, t);
  }
};
walk(dest);

// Search description the artifact host asks for, right after <title>.
const index = join(dest, "index.html");
const desc =
  "Urge Helper, a free private self-help course for adults who want to quit or cut back on porn. Take a short intake, get a plan, then use daily sessions, check-ins, an urge tool and progress charts. Calm teal and sand colours with an otter guide. Data stays in this browser.";
writeFileSync(index, readFileSync(index, "utf8").replace(/(<title>[^<]*<\/title>)/, `$1<meta name="claude:search" content="${desc}"/>`));
if (!existsSync(index)) throw new Error("no index.html");
console.log(`artifact/: ${files} files`);
