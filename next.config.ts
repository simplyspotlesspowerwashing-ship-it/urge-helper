import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds the static preview (GitHub Pages): no server routes, served under PAGES_BASE_PATH.
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = staticExport ? process.env.PAGES_BASE_PATH ?? "" : "";

const nextConfig: NextConfig = {
  ...(staticExport ? { output: "export" as const, basePath, trailingSlash: true, images: { unoptimized: true } } : {}),
  // Accounts need the server routes, which the static previews don't have.
  env: { NEXT_PUBLIC_BASE_PATH: basePath, NEXT_PUBLIC_ACCOUNTS: staticExport ? "0" : "1", NEXT_PUBLIC_PREVIEW_TESTER: staticExport ? "1" : "0" },
  // Not supported with output: "export", so the static preview builds without them.
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
