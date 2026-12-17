// Builds the static site for a Claude artifact into artifact/ (run: npm run build:artifact).
//
// The artifact viewer serves a page's files under a path we don't control (and can't know at build
// time), refuses names that start with "_", and runs no service worker or server routes. So:
//   1. Static export with a placeholder basePath (src/app/api moved aside for the build).
//   2. Each HTML page gets a first script that works out the real base path from its own address
//      (it knows its route) and stores it in self.__UHB.
//   3. JS: the placeholder string becomes self.__UHB, so the router, chunk loader and withBase()
//      use the real path. HTML attributes become relative ("./", "../"). Inline scripts concatenate.
//   4. _next/ is renamed nx/; .txt navigation payloads are dropped, so moving between pages is a
//      plain page load of that page's own HTML, which carries everything it needs.
import { cpSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const api = join(root, "src/app/api"), parked = join(root, ".api-parked");
const dest = join(root, "artifact");
const PH = "/uhbase0"; // placeholder basePath; never a real address

renameSync(api, parked);
try {
  execSync("npm run build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", PAGES_BASE_PATH: PH } });
} finally {
  renameSync(parked, api);
}

rmSync(dest, { recursive: true, force: true });
cpSync(join(root, "out"), dest, { recursive: true });
renameSync(join(dest, "_next"), join(dest, "nx"));
rmSync(join(dest, "_not-found"), { recursive: true, force: true });
rmSync(join(dest, "404"), { recursive: true, force: true });
rmSync(join(dest, "sw.js"), { force: true });

const all = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.startsWith("_") || name.endsWith(".txt")) rmSync(p);
    else all.push(p);
  }
};
walk(dest);

const nx = (s) => s.replaceAll(`${PH}/_next/`, `${PH}/nx/`).replaceAll(`"/_next/`, `"/nx/`);

for (const p of all) {
  const rel = relative(dest, p).split(sep).join("/");
  if (p.endsWith(".js")) {
    let s = nx(readFileSync(p, "utf8"));
    s = s.replaceAll(`"${PH}`, `self.__UHB+"`).replaceAll(`'${PH}`, `self.__UHB+'`);
    // The chunk runtime matches <script src> / <link href> attributes against absolute paths;
    // the HTML now has relative attributes, so compare the resolved path instead.
    s = s.replace(/\b([A-Za-z_$][\w$]*)\.getAttribute\("(src|href)"\)/g, (m, el, attr) => `(${el}.${attr}?new URL(${el}.${attr}).pathname:null)`);
    if (s.includes(PH)) throw new Error(`placeholder left in ${rel}`);
    writeFileSync(p, s);
  } else if (p.endsWith(".html")) {
    // Route of this page, e.g. "/app/today/" for today/index.html, "/" for index.html.
    const route = rel === "index.html" ? "/" : rel.endsWith("/index.html") ? "/" + rel.slice(0, -"index.html".length) : "/";
    const depth = route.split("/").filter(Boolean).length;
    const up = depth ? "../".repeat(depth) : "./";
    let s = nx(readFileSync(p, "utf8"));
    // Attributes and text outside inline scripts: relative to this page.
    // Inline script bodies: string concatenation with the runtime base.
    s = s.replace(/(<script\b[^>]*>)([\s\S]*?)(<\/script>)/g, (m, open, body, close) => {
      const b = body.replaceAll(`'${PH}`, `self.__UHB+'`).replaceAll(PH, `"+self.__UHB+"`);
      return open.replaceAll(`${PH}/`, up) + b + close;
    });
    s = s.replace(/(^|<\/script>)([\s\S]*?)(?=<script\b|$)/g, (m, lead, chunk) => lead + chunk.replaceAll(`${PH}/`, up).replaceAll(`"${PH}"`, `"${up}"`));
    if (s.includes(PH)) throw new Error(`placeholder left in ${rel}`);
    const boot =
      `<script>(function(){var p=location.pathname.replace(/index\\.html$/,"");if(p.slice(-1)!=="/")p+="/";` +
      `var r=${JSON.stringify(route)};self.__UHB=p.slice(-r.length)===r?p.slice(0,p.length-r.length):p.replace(/\\/$/,"");` +
      `self.TURBOPACK_CHUNK_BASE_PATH=self.__UHB+"/nx/";})();</script>`;
    s = s.replace(/<head>/, "<head>" + boot);
    writeFileSync(p, s);
  } else if (/\.(css|json|webmanifest)$/.test(p)) {
    const s = readFileSync(p, "utf8");
    if (s.includes(PH)) writeFileSync(p, nx(s).replaceAll(`${PH}/`, "./"));
  }
}

// Search description the artifact host asks for, right after <title>.
const index = join(dest, "index.html");
const desc =
  "Urge Helper, a free private self-help course for adults who want to quit or cut back on porn. Take a short intake, get a plan, then use daily sessions, check-ins, an urge tool and progress charts. Calm teal and sand colours with an otter guide. Data stays in this browser.";
writeFileSync(index, readFileSync(index, "utf8").replace(/(<title>[^<]*<\/title>)/, `$1<meta name="claude:search" content="${desc}"/>`));
console.log(`artifact/: ${all.length} files`);
