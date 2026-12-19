import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PRIVACY } from "@content/legal";
import { LegalPage } from "../legal-page";

export const metadata: Metadata = pageMeta({ path: "/privacy/", title: "Privacy policy · Urge Helper", description: "What stays on your device, what leaves it, and how to remove it." });

export default function PrivacyPage() {
  return <LegalPage {...PRIVACY} other={{ href: "/terms", label: "Terms of use" }} />;
}
