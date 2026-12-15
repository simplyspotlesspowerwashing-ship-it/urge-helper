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
  /** The behavior that counts: still clear at the +90 minute check-in (null: they slipped). */
  clear90?: boolean;
}

/** The hours after a session: the plan for them and the three check-ins (+30, +90, bedtime). */
export type CheckKey = "c30" | "c90" | "bed";
export type CheckAnswer = "clear" | "back" | "slip" | "missed";
export interface Aftershock {
  sid: number;
  /** When the session ended: the check-ins count from here. */
  start: number;
  phone: string;
  next: string;
  back: string;
  /** Bedtime tonight, "HH:MM". */
  bed: string;
  answers: Partial<Record<CheckKey, CheckAnswer>>;
}

/** After this long, an unanswered aftershock is dropped. */
export const AFTERSHOCK_MAX = 14 * 3_600_000;
/** How long after bedtime the bedtime check-in can still show. */
export const BED_GRACE = 3 * 3_600_000;
export const CHECK_LABEL: Record<CheckKey, string> = { c30: "30 minutes", c90: "90 minutes", bed: "Bedtime" };

/** When each check-in is due. Bedtime is today's (or, past midnight, the next) bedtime after the session, and at least 2 hours after it. */
export function checkTimes(a: Aftershock): Record<CheckKey, number> {
  const [h, m] = a.bed.split(":").map(Number);
  const d = new Date(a.start);
  d.setHours(h || 0, m || 0, 0, 0);
  while (d.getTime() < a.start) d.setDate(d.getDate() + 1);
  const bed = Math.max(d.getTime(), a.start + 120 * 60_000);
  return { c30: a.start + 30 * 60_000, c90: a.start + 90 * 60_000, bed };
}

/** The check-in to show now: the latest one that's due and unanswered. Earlier unanswered ones count as missed. */
export function dueCheck(a: Aftershock | null, now: number): { key: CheckKey; missed: CheckKey[] } | null {
  if (!a || now - a.start > AFTERSHOCK_MAX) return null;
  if (a.answers.c90 === "slip" || a.answers.c30 === "slip" || a.answers.bed) return null;
  const t = checkTimes(a);
  // The night is over 3 hours after bedtime: a stale bedtime check-in never shows the next morning.
  if (now > t.bed + BED_GRACE) return null;
  const due = (["c30", "c90", "bed"] as CheckKey[]).filter((k) => now >= t[k] && !a.answers[k]);
  if (!due.length) return null;
  const key = due[due.length - 1];
  return { key, missed: due.slice(0, -1) };
}

/** The day after a slip, a short look back at what happened: due from 6 hours later, on a later calendar day, for 3 days. */
export function slipReviewDue(at: number | null, now: number): boolean {
  if (!at) return false;
  const later = new Date(now).toDateString() !== new Date(at).toDateString();
  return later && now - at >= 6 * 3_600_000 && now - at <= 3 * 24 * 3_600_000;
}

/** What still counts after a slip: none of it resets. */
/** checkinDays are day keys, "YYYY-MM-DD". */
export function keptStats(log: SessionLog[], checkinDays: string[]): { sessions: number; clear: number; days: number } {
  const real = log.filter((s) => !s.practice && s.end);
  const key = (t: number) => {
    const d = new Date(t);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const days = new Set([...real.map((s) => key(s.start)), ...checkinDays]);
  return { sessions: real.length, clear: real.filter((s) => s.clear90).length, days: days.size };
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
  bedtime: () => get<string>("bedtime", "23:00"),
  setBedtime: (v: string) => set("bedtime", v),
  aftershock: () => get<Aftershock | null>("aftershock", null),
  setAftershock: (a: Aftershock | null) => set("aftershock", a),
  answer(key: CheckKey, v: CheckAnswer, missed: CheckKey[] = []) {
    const a = get<Aftershock | null>("aftershock", null);
    if (!a) return;
    const answers = { ...a.answers, [key]: v };
    for (const k of missed) answers[k] ??= "missed";
    set("aftershock", { ...a, answers });
    // The +90 check is the outcome that counts; bedtime "clear" implies it too.
    if (key === "c90" || (key === "bed" && v === "clear") || v === "slip") {
      const log = get<SessionLog[]>("log", []);
      const i = log.findIndex((x) => x.start === a.sid);
      if (i >= 0 && (log[i].clear90 === undefined || v === "slip")) {
        log[i] = { ...log[i], clear90: v !== "slip", checked: true };
        set("log", log);
      }
    }
  },
  /** When the last slip was reported in the moment; the next day offers a look back. */
  slipAt: () => get<number | null>("slipAt", null),
  setSlipAt: (v: number | null) => set("slipAt", v),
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
