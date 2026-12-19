import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { GUIDES } from "@content/guides";
import { jsonLd, pageMeta } from "@/lib/seo";

const ROOT = join(__dirname, "..", "..", "..");
const sitemap = readFileSync(join(ROOT, "public", "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>https:\/\/urgehelper\.com([^<]*)<\/loc>/g)].map((m) => m[1]);
const PAGES = ["/", "/guides/", "/science/", "/privacy/", "/terms/"];

describe("guides", () => {
  it("each has a page file at its path", () => {
    for (const g of GUIDES) {
      const file = join(ROOT, "src", "app", "(public)", ...g.path.split("/").filter(Boolean), "page.tsx");
      expect(readFileSync(file, "utf8"), g.path).toContain(`"${g.path}"`);
    }
  });
  it("are all in the sitemap, with no duplicate entries", () => {
    for (const p of [...PAGES, ...GUIDES.map((g) => g.path)]) expect(locs, p).toContain(p);
    expect(new Set(locs).size).toBe(locs.length);
  });
  it("have search titles and descriptions that fit a result", () => {
    for (const g of GUIDES) {
      expect(`${g.metaTitle} | Urge Helper`.length, g.path).toBeLessThanOrEqual(72);
      expect(g.description.length, g.path).toBeGreaterThanOrEqual(90);
      expect(g.description.length, g.path).toBeLessThanOrEqual(165);
    }
    expect(new Set(GUIDES.map((g) => g.metaTitle)).size).toBe(GUIDES.length);
  });
  it("link only to real pages, and cite https sources", () => {
    const known = new Set([...PAGES, ...GUIDES.map((g) => g.path)]);
    for (const g of GUIDES) {
      const text = [g.intro, ...g.sections.flatMap((s) => [...(s.p ?? []), ...(s.list ?? [])])].join(" ");
      for (const [, href] of text.matchAll(/\]\(([^)]+)\)/g)) expect(known.has(href) ? href : `${g.path} -> ${href}`).toBe(href);
      for (const r of g.related) expect(known.has(r), `${g.path} related ${r}`).toBe(true);
      expect(g.related).not.toContain(g.path);
      expect(g.sources.length).toBeGreaterThan(0);
      for (const s of g.sources) expect(s.href).toMatch(/^https:\/\//);
    }
  });
  it("follow the copy rules", () => {
    const all = JSON.stringify(GUIDES).toLowerCase();
    for (const bad of ["smoking", "free", "hands-off", "suicide", "minutes it will pass", "guaranteed"]) expect(all, bad).not.toContain(bad);
  });
});

describe("page meta", () => {
  it("sets a canonical path, absolute title and preview image", () => {
    const m = pageMeta({ path: "/guides/", title: "T", description: "D" });
    expect(m.alternates?.canonical).toBe("/guides/");
    expect(m.title).toEqual({ absolute: "T" });
    expect(JSON.stringify(m.openGraph)).toContain("/og.png");
  });
  it("escapes JSON-LD so it can't close the script tag", () => {
    expect(jsonLd({ a: "</script>" }).__html).not.toContain("</script>");
  });
});
