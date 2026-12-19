import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { TERMS } from "@content/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMeta({ path: "/terms/", title: "Terms of use · Urge Helper", description: "The terms for using Urge Helper." });

export default function TermsPage() {
  return <LegalPage {...TERMS} other={{ href: "/privacy", label: "Privacy policy" }} />;
}
