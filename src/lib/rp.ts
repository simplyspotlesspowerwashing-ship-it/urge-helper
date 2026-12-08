/** Relapse prevention plan, assembled from what the user saved. */
import type { Raw } from "./derive";
import { SKILLS, skillStats } from "./skills";

/** The relapse prevention plan, built from everything the user saved. Shared with /plan. */
export function rpSections(raw: Raw): { id: string; title: string; items: string[] }[] {
  const m = raw.meta;
  const plans = raw.plans.filter((p) => !p.archived);
  const stats = skillStats(raw.skillUses);
  const working = SKILLS.filter((s) => stats[s.id].successes > 0).sort((a, b) => stats[b.id].score - stats[a.id].score);
  const practiced = SKILLS.filter((s) => stats[s.id].practices > 0);
  return [
    { id: "why", title: "Why I'm doing this", items: [...(m.values?.ranked ?? (m.valueCard ? [m.valueCard] : [])), ...(m.reasons ?? []), ...(m.gap ? [m.gap] : [])] },
    { id: "triggers", title: "My triggers and chains", items: [...(m.triggers ?? []).slice(0, 5), ...(m.topChains ?? []).map((c) => `${c.name}: step off at ${c.weakLink || "the start"}`)] },
    { id: "signs", title: "My warning signs", items: m.warningSigns ?? [] },
    { id: "environment", title: "My environment", items: [...(m.roomRules ?? []), ...(m.curfew ? [`Phone curfew ${m.curfew}`] : []), ...(m.appActions ?? []).map((a) => `${a.app}: ${a.action.toLowerCase()}`)] },
    { id: "plans", title: "My if-then plans", items: plans.map((p) => `If ${p.ifText}, then ${p.thenText}`) },
    { id: "skills", title: "Skills that work for me", items: (working.length ? working : practiced).map((s) => s.name) },
    { id: "thoughts", title: "Answers to my thoughts", items: [...(m.permission ?? []).map((p) => `"${p.thought}" ${p.answer}`), ...(m.blewIt ? [`"I already blew it." ${m.blewIt}`] : [])] },
    { id: "people", title: "My people", items: m.contact?.name ? [`${m.contact.name}: "${m.contact.template}"`] : [] },
    { id: "balance", title: "Balance", items: [...Object.entries(m.replacements ?? {}).map(([j, r]) => `${j}: ${r}`), ...(m.dailyReward ? [`Daily reward: ${m.dailyReward}`] : []), ...(m.balance?.at(-1) ? [`Weekly: ${m.balance.at(-1)!.action}`] : [])] },
    { id: "slip", title: "If I slip", items: ["Open the app and run the slip protocol. One slip is information, not a verdict.", ...(m.compassion ?? [])] },
  ];
}

export function rpText(sections: ReturnType<typeof rpSections>, notes: Record<string, string>): string {
  const lines = ["My relapse prevention plan", ""];
  for (const s of sections) {
    lines.push(s.title.toUpperCase());
    for (const i of s.items) lines.push(`- ${i}`);
    if (notes[s.id]?.trim()) lines.push(`- ${notes[s.id].trim()}`);
    if (!s.items.length && !notes[s.id]?.trim()) lines.push("- (nothing yet)");
    lines.push("");
  }
  return lines.join("\n");
}

