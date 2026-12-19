import type { Metadata } from "next";

/** The public address. Canonical links, Open Graph and the sitemap use it. */
export const SITE = "https://urgehelper.com";
export const SITE_NAME = "Urge Helper";

/** Shared image for link previews. It says nothing about porn, so a shared link stays discreet. */
const OG_IMAGE = { url: "/og.png", width: 1200, height: 630, alt: "Urge Helper: tools for the moment the urge hits" };

/** Title, description, canonical address and link-preview tags for one public page. */
export function pageMeta({ path, title, description, type = "website" }: { path: string; title: string; description: string; type?: "website" | "article" }): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: { type, url: path, siteName: SITE_NAME, title, description, images: [OG_IMAGE], locale: "en_US" },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}

/** A JSON-LD block. Text is escaped so a "</script>" inside a string can't end the tag. */
export function jsonLd(data: object): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
