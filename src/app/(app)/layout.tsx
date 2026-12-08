import type { Metadata } from "next";
import { AppChrome } from "./chrome";

export const metadata: Metadata = { title: "Helper", robots: { index: false } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppChrome>{children}</AppChrome>;
}
