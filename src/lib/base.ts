/**
 * The path the site is served under. Empty on a normal host; "/urge-helper" on the GitHub Pages preview.
 * next/link and the router add it by themselves; raw URLs (fetch, <img>, manifests, the service worker) use withBase.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => BASE + path;
