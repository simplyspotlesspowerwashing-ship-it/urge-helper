import type { Metadata } from "next";

export const metadata: Metadata = { title: "Calculator", robots: { index: false } };

export default function Neutral({ children }: { children: React.ReactNode }) {
  return children;
}
