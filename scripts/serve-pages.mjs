// Serves out/ under /urge-helper/ the way GitHub Pages does: folder URLs get index.html, a missing
// trailing slash redirects, unknown paths get 404.html. Only for testing the static preview.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const BASE = "/urge-helper";
const ROOT = join(process.cwd(), "out");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2", ".svg": "image/svg+xml" };

// Reads first, so a missing file throws before any header is written.
const send = async (res, file, status = 200) => {
  const body = await readFile(file);
  res.writeHead(status, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(body);
};

createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (!path.startsWith(BASE + "/") && path !== BASE) return send(res, join(ROOT, "404.html"), 404);
  const rel = normalize(path.slice(BASE.length)).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, rel);
  try {
    const s = await stat(file);
    if (s.isDirectory()) {
      if (!path.endsWith("/")) {
        res.writeHead(301, { Location: path + "/" });
        return res.end();
      }
      return await send(res, join(file, "index.html"));
    }
    return await send(res, file);
  } catch {
    try {
      return await send(res, file + ".html");
    } catch {
      return send(res, join(ROOT, "404.html"), 404);
    }
  }
}).listen(Number(process.argv[2] ?? 3200), () => console.log("serving out/ under " + BASE));
