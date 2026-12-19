import { Counting } from "@/components/counting";
import { withBase } from "@/lib/base";
import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/seo";
import { Inter, Nunito } from "next/font/google";
import "./globals.css";

// Self-hosted at build time by next/font: no request ever goes to a font provider.
const nunito = Nunito({ subsets: ["latin"], weight: ["700", "800"], variable: "--font-nunito", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: "Urge Helper",
  description: "A private program to quit or cut back on porn, built on methods studied for cravings.",
  applicationName: "Helper",
  appleWebApp: { capable: true, title: "Helper", statusBarStyle: "default" },
  icons: {
    icon: [
      { url: withBase("/favicon.ico"), sizes: "48x48" },
      { url: withBase("/icons/leaf-32.png"), sizes: "32x32", type: "image/png" },
      { url: withBase("/icons/leaf-192.png"), sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: withBase("/icons/leaf-180.png"), sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
  referrer: "no-referrer",
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F6F4EF" },
    { media: "(prefers-color-scheme: dark)", color: "#0F1720" },
  ],
};

/**
 * Applies display settings before first paint so there is no flash of the wrong theme.
 * The values are a copy of the on-device settings (theme, text size, motion, discreet name).
 */
const bootScript = `(function(){try{var d=document.documentElement;var g=function(k,v){var x=localStorage.getItem(k);return x||v};
var t=g('uh-theme','system');var dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
d.dataset.theme=dark?'dark':'light';d.dataset.text=g('uh-text','default');var m=g('uh-motion','device');
if(m==='on')d.dataset.motion='reduce';if(m==='off')d.dataset.motion='full';
if(g('uh-discreet','1')==='0'){var l=document.querySelector('link[rel=manifest]');if(l)l.href='${withBase("/manifest.webmanifest")}';
var a=document.querySelector('meta[name=apple-mobile-web-app-title]');if(a)a.content='Urge Helper';}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${nunito.variable} ${inter.variable}`} data-theme="light" suppressHydrationWarning>
      <head>
        <link rel="manifest" href={withBase("/manifest-discreet.webmanifest")} />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-3">
          Skip to content
        </a>
        {children}
        <Counting />
      </body>
    </html>
  );
}
