// Renders the app icons from SVG with the pre-installed Playwright Chromium.
// Run: node scripts/make-icons.mjs  (writes public/icons/*.png)
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const TIDE = "#1F8A7A";
const PAPER = "#F6F4EF";
const leaf = (fg) => `<path d="M6 26C6 14 14 6 27 5c0 13-8 21-20 21z" fill="${fg}"/><path d="M7 25L20 12" stroke="${PAPER}" stroke-width="2.2" stroke-linecap="round"/>`;
const wave = (fg) =>
  `<path d="M3 19c3-4 6-4 9 0s6 4 9 0 6-4 8-1v8H3z" fill="${fg}"/><path d="M3 13c3-4 6-4 9 0s6 4 9 0 6-4 8-1" fill="none" stroke="${fg}" stroke-width="3" stroke-linecap="round"/>`;

/** bg: full-bleed color. scale: share of the canvas the glyph uses (maskable keeps to the 80% safe zone). */
function svg(glyph, size, bg, scale, radius = 0) {
  const g = size * scale;
  const off = (size - g) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
${bg ? `<rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/>` : ""}
<g transform="translate(${off} ${off}) scale(${g / 32})">${glyph}</g></svg>`;
}

const ICONS = [
  ...[96, 180, 192, 512].map((s) => ({ name: `leaf-${s}.png`, svg: svg(leaf(TIDE), s, PAPER, 0.66) })),
  { name: "leaf-maskable-512.png", svg: svg(leaf(TIDE), 512, PAPER, 0.5) },
  ...[96, 180, 192, 512].map((s) => ({ name: `wave-${s}.png`, svg: svg(wave("#FFFFFF"), s, TIDE, 0.7) })),
  { name: "wave-maskable-512.png", svg: svg(wave("#FFFFFF"), 512, TIDE, 0.52) },
  // Android status-bar badge: white silhouette on transparent.
  { name: "badge-72.png", svg: svg(leaf("#FFFFFF").replace(PAPER, "transparent"), 72, null, 0.8) },
];

mkdirSync("public/icons", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const icon of ICONS) {
  const size = Number(icon.svg.match(/width="(\d+)"/)[1]);
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<html><body style="margin:0;background:transparent">${icon.svg}</body></html>`);
  await page.locator("svg").screenshot({ path: `public/icons/${icon.name}`, omitBackground: true });
}
await browser.close();
console.log(`Wrote ${ICONS.length} icons`);
