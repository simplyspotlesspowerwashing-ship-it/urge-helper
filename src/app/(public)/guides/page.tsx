import { GuideIndex } from "../guide-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  path: "/guides/",
  title: "Guides: Porn Urges, Slips and Quitting | Urge Helper",
  description: "Practical, sourced guides on handling porn urges, getting back on track after a slip, and quitting or cutting back.",
});

export default function Page() {
  return <GuideIndex />;
}
