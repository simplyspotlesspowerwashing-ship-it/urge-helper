import type { Metadata } from "next";
import { QuietChrome } from "./chrome";

export const metadata: Metadata = { title: "Helper", robots: { index: false } };

/** Hard moments: always dark, quiet, no characters, no celebration effects. */
export default function QuietLayout({ children }: { children: React.ReactNode }) {
  return <QuietChrome>{children}</QuietChrome>;
}
