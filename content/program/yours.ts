/**
 * Brings a person's own earlier answers back into later lessons ("yours" cards). Pure: takes the
 * saved answers and returns the lines to show, or an empty list when that exercise was skipped.
 */
import type { YoursKey } from "./types";

/** The saved answers a "yours" card can read: a loose view of the app's meta store. */
export interface YoursSource {
  /** For the companions picker: the intake's risky times and moods, and the companion chosen. */
  intake?: { risk?: { times?: string[]; moods?: string[] } };
  companion?: string;
  reasons?: string[];
  values?: { ranked?: string[] };
  gap?: string;
  jobs?: { top?: string[] };
  roomRules?: string[];
  triggers?: string[];
  topChains?: { name?: string; steps?: { trigger?: string } }[];
  curfew?: string;
  replacements?: Record<string, string>;
  distractions?: string[];
  warningSigns?: string[];
  /** Written answers to "think it through" cards, by card id. */
  thinkNotes?: Record<string, { text: string }>;
}

const clean = (xs: (string | undefined | null)[], n: number) =>
  xs
    .map((x) => (x ?? "").trim())
    .filter(Boolean)
    .slice(0, n);

/** "22:30" as "10:30 PM". */
function clock(t: string): string {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m) return t;
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "AM" : "PM"}`;
}

export function yoursFor(
  src: YoursSource | undefined,
  key: YoursKey,
): string[] {
  const s = src ?? {};
  if (key.startsWith("think:")) return clean([s.thinkNotes?.[key.slice(6)]?.text], 1);
  switch (key) {
    case "reason":
      return clean(s.reasons ?? [], 3);
    case "value":
      return clean(s.values?.ranked ?? [], 3);
    case "gap":
      return clean([s.gap], 1);
    case "jobs":
      return clean(s.jobs?.top ?? [], 3);
    case "roomRules":
      return clean(s.roomRules ?? [], 3);
    case "triggers":
      return clean(s.triggers ?? [], 3);
    case "chain":
      return clean(
        (s.topChains ?? []).map((c) => {
          const name = c.name?.trim();
          const start = c.steps?.trigger?.trim();
          return name && start
            ? `${name}: starts with ${start.charAt(0).toLowerCase()}${start.slice(1)}`
            : name || start;
        }),
        3,
      );
    case "curfew":
      return s.curfew ? [`Devices away at ${clock(s.curfew)}`] : [];
    case "replacements":
      return clean(
        Object.entries(s.replacements ?? {}).map(([job, r]) =>
          r?.trim() ? `${job}: ${r.trim()}` : "",
        ),
        3,
      );
    case "distractions":
      return clean(s.distractions ?? [], 3);
    case "warningSigns":
      return clean(s.warningSigns ?? [], 3);
    default:
      return [];
  }
}
