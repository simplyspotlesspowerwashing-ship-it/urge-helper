/**
 * Small, device-only records the Urge session keeps between visits (localStorage, cleared by
 * "Delete everything"): whether a blocker is on, how long "the minutes after" run, and a short
 * log of sessions for the slip check. Reviews, journal entries and plans go to the main database.
 */
const KEY = "uh.session.";

function get<T>(k: string, d: T): T {
  try {
    const v = localStorage.getItem(KEY + k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
}
function set(k: string, v: unknown) {
  try {
    localStorage.setItem(KEY + k, JSON.stringify(v));
  } catch {
    /* storage full or blocked */
  }
}

export interface SessionLog {
  start: number;
  end?: number;
  ratingStart: number | null;
  ratingEnd: number | null;
  trigger: string | null;
  tags: string[];
  steps: number;
  practice: boolean;
  after?: { start: number; mins: number; backs: number; done?: boolean; endedEarly?: boolean };
  /** Times "I'm about to give in" pushed the decision back. */
  decides?: number;
  checked?: boolean;
}

export const AFTER_DEFAULT = 20;
export const AFTER_MAX = 40;

export const store = {
  blocked: () => get<number>("blocked", 0) > 0,
  setBlocked: () => set("blocked", Date.now()),
  afterMins: () => get<number>("afterMins", AFTER_DEFAULT),
  setAfterMins: (n: number) => set("afterMins", n),
  log: () => get<SessionLog[]>("log", []),
  save(s: SessionLog) {
    const log = get<SessionLog[]>("log", []);
    const i = log.findIndex((x) => x.start === s.start);
    if (i >= 0) log[i] = s;
    else log.push(s);
    set("log", log.slice(-300));
  },
  /** The session in progress, so leaving (to turn on a blocker, say) and coming back resumes it. */
  live: () => get<unknown>("live", null),
  setLive: (v: unknown) => set("live", v),
  clearLive() {
    try {
      localStorage.removeItem(KEY + "live");
    } catch {
      /* blocked */
    }
  },
  slips: () => get<{ at: number; sid: number; when: string; what: string[] }[]>("slips", []),
  addSlip(x: { at: number; sid: number; when: string; what: string[] }) {
    set("slips", [...get<unknown[]>("slips", []), x].slice(-200));
  },
};

/** The last finished, unchecked session, if it ended 45 minutes to 36 hours ago. */
export function dueSlipCheck(log: SessionLog[], now: number): SessionLog | null {
  const last = log[log.length - 1];
  if (!last || !last.end || last.checked || last.practice) return null;
  const ago = now - last.end;
  return ago >= 45 * 60_000 && ago <= 36 * 3_600_000 ? last : null;
}

/** A session in progress is picked up again for 2 hours after its last change. */
export const LIVE_MAX = 2 * 3_600_000;
export function restorable(x: unknown, practice: boolean, now: number): boolean {
  if (!x || typeof x !== "object") return false;
  const l = x as { v?: unknown; at?: unknown; practice?: unknown; steps?: unknown; idx?: unknown };
  return l.v === 1 && typeof l.at === "number" && now - l.at >= 0 && now - l.at < LIVE_MAX && l.practice === practice && Array.isArray(l.steps) && l.steps.length > 0 && typeof l.idx === "number" && l.idx >= 0 && l.idx < l.steps.length;
}

/** A slip soon after a session makes the next session's "minutes after" 10 longer, up to 40. */
export function nextAfterMins(current: number, when: string): number {
  return when !== "Later that day" && current < AFTER_MAX ? current + 10 : current;
}

/** The two journal tags that come up most, once there are 3 or more sessions with tags. */
export function topTags(log: SessionLog[]): string[] {
  const tagged = log.filter((s) => s.tags.length);
  if (tagged.length < 3) return [];
  const c: Record<string, number> = {};
  tagged.forEach((s) => s.tags.forEach((t) => (c[t] = (c[t] ?? 0) + 1)));
  return Object.entries(c)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([t]) => t);
}
