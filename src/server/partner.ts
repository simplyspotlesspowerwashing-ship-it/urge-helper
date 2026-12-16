/**
 * Accountability partner. The one feature where data leaves the device, and only after the user
 * opts in: the partner's name and email, the user's chosen name, the goal in the user's own
 * words, a time zone, and day-level facts (which days they showed up, how many urges they got
 * through, and rough nights only if they chose to share them). Never anything they wrote.
 *
 * Rules:
 * - Nothing is sent to a partner until they accept the invite.
 * - Silence counts: no check-in for a whole day sends one note the next day at noon (their
 *   time), at most once every 2 days, and at most twice in a row before going quiet itself.
 * - Weekly summary on Sunday evening.
 * - Loosening (turning a note off, or ending) takes effect 24 hours later, so it can't be done in
 *   the middle of an urge. Tightening is immediate. The partner is told when notes end.
 *
 * Storage: Upstash Redis over REST when configured, memory otherwise (development and tests).
 * Email: Resend's HTTP API when RESEND_API_KEY is set; otherwise an in-memory outbox.
 */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { ENDED, FOOTER, INVITE, REWARD, SILENCE, SLIP, WEEKLY, type Mail, type PartnerVars } from "@content/partner";

export interface Share {
  silence: boolean;
  slip: boolean;
  reward: boolean;
}

export type PartnerState = "invited" | "active" | "declined" | "stopped" | "ended";

export interface PartnerRecord {
  id: string;
  tokenHash: string;
  /** Secret in the partner's email links. */
  partnerKey: string;
  user: string;
  partner: string;
  email: string;
  goal: string;
  tz: string;
  share: Share;
  state: PartnerState;
  createdAt: number;
  createdDay: string;
  acceptedAt?: number;
  /** Days (YYYY-MM-DD, the app's day) the user showed up, last 21 days. */
  days: string[];
  /** Urges worked through per day, last 21 days. */
  urges: Record<string, number>;
  /** Rough nights, only if share.slip. */
  slips: string[];
  sent: { silenceFor?: string; silenceAt?: number; silenceRun?: number; weekly?: string; slipFor?: string; invites: number[] };
  pending?: { kind: "share"; share: Share; at: number } | { kind: "end"; at: number };
}

export const DELAY_MS = 24 * 3_600_000;
const KEEP_DAYS = 21;
const KEY = "uh:partner";

/* ---------------- store ---------------- */

export interface PartnerStore {
  get(id: string): Promise<PartnerRecord | null>;
  put(r: PartnerRecord): Promise<void>;
  all(): Promise<PartnerRecord[]>;
  /** A counter with a TTL, for rate limits. */
  hit(key: string, ttlSec: number): Promise<number>;
}

export function memoryPartnerStore(): PartnerStore {
  const g = globalThis as unknown as { __uhPartner?: Map<string, PartnerRecord>; __uhPartnerHits?: Map<string, { n: number; exp: number }> };
  const m = (g.__uhPartner ??= new Map());
  const hits = (g.__uhPartnerHits ??= new Map());
  return {
    async get(id) {
      return m.get(id) ?? null;
    },
    async put(r) {
      m.set(r.id, structuredClone(r));
    },
    async all() {
      return [...m.values()].map((r) => structuredClone(r));
    },
    async hit(k, ttl) {
      const e = hits.get(k);
      const live = e && e.exp > Date.now() ? e : { n: 0, exp: Date.now() + ttl * 1000 };
      live.n++;
      hits.set(k, live);
      return live.n;
    },
  };
}

export function upstashPartnerStore(url: string, token: string, fetchImpl: typeof fetch = fetch): PartnerStore {
  const call = async (cmd: (string | number)[]) => {
    const res = await fetchImpl(url, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
    if (!res.ok) throw new Error(`Store error ${res.status}`);
    return ((await res.json()) as { result: unknown }).result;
  };
  return {
    async get(id) {
      const v = (await call(["HGET", KEY, id])) as string | null;
      return v ? (JSON.parse(v) as PartnerRecord) : null;
    },
    async put(r) {
      await call(["HSET", KEY, r.id, JSON.stringify(r)]);
    },
    async all() {
      const flat = ((await call(["HGETALL", KEY])) as string[] | null) ?? [];
      const out: PartnerRecord[] = [];
      for (let i = 1; i < flat.length; i += 2) {
        try {
          out.push(JSON.parse(flat[i]) as PartnerRecord);
        } catch {
          /* skip a damaged entry */
        }
      }
      return out;
    },
    async hit(k, ttl) {
      const n = Number(await call(["INCR", `uh:rl:${k}`]));
      if (n === 1) await call(["EXPIRE", `uh:rl:${k}`, ttl]);
      return n;
    },
  };
}

export function partnerStoreFromEnv(): PartnerStore {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? upstashPartnerStore(url, token) : memoryPartnerStore();
}

/* ---------------- email ---------------- */

export interface OutMail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface Mailer {
  send(m: OutMail): Promise<boolean>;
}

/** Test and development outbox. */
export function memoryMailer(): Mailer & { sent: OutMail[] } {
  const g = globalThis as unknown as { __uhOutbox?: OutMail[] };
  const sent = (g.__uhOutbox ??= []);
  return {
    sent,
    async send(m) {
      sent.push(m);
      return true;
    },
  };
}

export function resendMailer(key: string, from: string, fetchImpl: typeof fetch = fetch): Mailer {
  return {
    async send(m) {
      const res = await fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [m.to], subject: m.subject, text: m.text, html: m.html }),
      }).catch(() => null);
      return !!res?.ok;
    },
  };
}

export function mailerFromEnv(): Mailer {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  return key && from ? resendMailer(key, from) : memoryMailer();
}

export function appUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3100").replace(/\/+$/, "");
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderMail(r: PartnerRecord, mail: Mail, opts: { invite?: boolean } = {}): OutMail {
  const v = vars(r);
  const link = (a: string) => `${appUrl()}/api/partner/respond?id=${encodeURIComponent(r.id)}&k=${encodeURIComponent(r.partnerKey)}&a=${a}`;
  const actions = opts.invite
    ? [
        ["Yes, I'll do it", link("accept")],
        ["No thanks", link("decline")],
      ]
    : [];
  const text = [...mail.body, ...actions.map(([l, u]) => `${l}: ${u}`), "", `${FOOTER(v)} ${link("stop")}`].join("\n\n");
  const html = `<div style="font-family:system-ui,-apple-system,Segoe UI,sans-serif;font-size:16px;line-height:1.5;color:#1d2a33;max-width:520px">${mail.body.map((p) => `<p>${esc(p)}</p>`).join("")}${
    actions.length ? `<p>${actions.map(([l, u], i) => `<a href="${esc(u)}" style="display:inline-block;margin:4px 8px 4px 0;padding:10px 16px;border-radius:10px;text-decoration:none;${i === 0 ? "background:#1f8a7a;color:#fff" : "border:1px solid #c9d3d8;color:#1d2a33"}">${esc(l)}</a>`).join("")}</p>` : ""
  }<p style="margin-top:28px;font-size:13px;color:#6a7a84">${esc(FOOTER(v))} <a href="${esc(link("stop"))}" style="color:#6a7a84">Stop these emails</a>.</p></div>`;
  return { to: r.email, subject: mail.subject, text, html };
}

/* ---------------- validation ---------------- */

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max) : "");
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,253}\.[A-Za-z]{2,24}$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const isTz = (tz: unknown): tz is string => {
  if (typeof tz !== "string" || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};
const parseShare = (s: unknown): Share | null => {
  const o = s as Partial<Share> | null;
  if (!o || typeof o !== "object") return null;
  return { silence: o.silence !== false, slip: o.slip === true, reward: o.reward !== false };
};

export interface SetupInput {
  user: string;
  partner: string;
  email: string;
  goal: string;
  tz: string;
  share: Share;
}

export function parseSetup(b: unknown): SetupInput | string {
  const o = (b ?? {}) as Record<string, unknown>;
  const user = clean(o.user, 40);
  const partner = clean(o.partner, 40);
  const email = clean(o.email, 254).toLowerCase();
  const goal = clean(o.goal, 60);
  if (!user || !partner || !goal) return "missing name or goal";
  if (!EMAIL.test(email)) return "bad email";
  if (!isTz(o.tz)) return "bad time zone";
  const share = parseShare(o.share);
  if (!share) return "bad share";
  return { user, partner, email, goal, tz: o.tz, share };
}

/* ---------------- time ---------------- */

/** Local date, hour and weekday (0 = Sunday) in a time zone. */
export function local(now: number, tz: string): { day: string; hour: number; weekday: number } {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" })
      .formatToParts(new Date(now))
      .map((x) => [x.type, x.value]),
  );
  return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour), weekday: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday) };
}

export function addDay(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
}

function weekday(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
}

/* ---------------- tokens ---------------- */

const sha = (s: string) => createHash("sha256").update(s).digest("hex");
const rand = (n: number) => randomBytes(n).toString("base64url");

export function checkToken(r: PartnerRecord, token: unknown): boolean {
  if (typeof token !== "string" || token.length > 100) return false;
  const a = Buffer.from(sha(token));
  const b = Buffer.from(r.tokenHash);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function checkKey(r: PartnerRecord, key: unknown): boolean {
  if (typeof key !== "string" || key.length > 100) return false;
  const a = Buffer.from(key);
  const b = Buffer.from(r.partnerKey);
  return a.length === b.length && timingSafeEqual(a, b);
}

const vars = (r: PartnerRecord): PartnerVars => ({ user: r.user, partner: r.partner, goal: r.goal });

/* ---------------- operations ---------------- */

export interface Deps {
  store: PartnerStore;
  mailer: Mailer;
  now?: number;
}

/** Creates a partner link and sends the invite. The token is returned once, to the device. */
export async function setup(d: Deps, input: SetupInput, ip: string): Promise<{ id: string; token: string } | { error: string; status: number }> {
  if ((await d.store.hit(`setup:${ip}`, 86400)) > 5) return { error: "Too many tries today. Try again tomorrow.", status: 429 };
  const now = d.now ?? Date.now();
  const token = rand(24);
  const r: PartnerRecord = {
    id: rand(12),
    tokenHash: sha(token),
    partnerKey: rand(18),
    ...input,
    state: "invited",
    createdAt: now,
    createdDay: local(now, input.tz).day,
    days: [],
    urges: {},
    slips: [],
    sent: { invites: [now] },
  };
  const ok = await d.mailer.send(renderMail(r, INVITE(vars(r)), { invite: true }));
  if (!ok) return { error: "The invite couldn't be sent. Check the email address and try again.", status: 502 };
  await d.store.put(r);
  return { id: r.id, token };
}

/** Sends the invite again: at most 3 in a day. */
export async function resend(d: Deps, r: PartnerRecord): Promise<boolean> {
  const now = d.now ?? Date.now();
  if (r.state !== "invited") return false;
  const recent = r.sent.invites.filter((t) => now - t < 86400000);
  if (recent.length >= 3) return false;
  const ok = await d.mailer.send(renderMail(r, INVITE(vars(r)), { invite: true }));
  if (ok) await d.store.put({ ...r, sent: { ...r.sent, invites: [...recent, now] } });
  return ok;
}

/** The partner's answer from an email link. */
export async function respond(d: Deps, r: PartnerRecord, a: "accept" | "decline" | "stop"): Promise<PartnerRecord> {
  const now = d.now ?? Date.now();
  let next = r;
  if (a === "accept" && r.state === "invited") next = { ...r, state: "active", acceptedAt: now };
  if (a === "decline" && r.state === "invited") next = { ...r, state: "declined" };
  if (a === "stop" && (r.state === "active" || r.state === "invited")) next = { ...r, state: "stopped", pending: undefined };
  if (next !== r) await d.store.put(next);
  return next;
}

export interface Facts {
  days: string[];
  urges: Record<string, number>;
  slips: string[];
}

export function parseFacts(b: unknown): Facts {
  const o = (b ?? {}) as Record<string, unknown>;
  const days = Array.isArray(o.days) ? (o.days as unknown[]).filter((x): x is string => typeof x === "string" && DAY.test(x)) : [];
  const urges: Record<string, number> = {};
  if (o.urges && typeof o.urges === "object")
    for (const [k, v] of Object.entries(o.urges as Record<string, unknown>)) if (DAY.test(k) && typeof v === "number" && Number.isInteger(v) && v > 0 && v < 50) urges[k] = v;
  const slips = Array.isArray(o.slips) ? (o.slips as unknown[]).filter((x): x is string => typeof x === "string" && DAY.test(x)) : [];
  return { days, urges, slips };
}

function trim(r: PartnerRecord, facts: Facts, today: string): Pick<PartnerRecord, "days" | "urges" | "slips"> {
  const from = addDay(today, -KEEP_DAYS);
  const keep = (d: string) => d > from && d <= addDay(today, 1);
  const days = [...new Set([...r.days, ...facts.days])].filter(keep).sort();
  const urges = Object.fromEntries(Object.entries({ ...r.urges, ...facts.urges }).filter(([k]) => keep(k)));
  const slips = r.share.slip ? [...new Set([...r.slips, ...facts.slips])].filter(keep).sort() : [];
  return { days, urges, slips };
}

/**
 * The device reports its recent facts (idempotent: it sends the last few weeks every time, so a
 * missed ping heals itself). "slip" or "reward" may send a note right away.
 */
export async function ping(d: Deps, r: PartnerRecord, facts: Facts, event: { kind?: "slip" | "reward"; what?: string } = {}): Promise<PartnerRecord> {
  const now = d.now ?? Date.now();
  const today = local(now, r.tz).day;
  let next: PartnerRecord = { ...r, ...trim(r, facts, today) };
  // Showing up ends a run of silence notes.
  if (next.days.includes(today) || next.days.includes(addDay(today, -1))) next = { ...next, sent: { ...next.sent, silenceRun: 0 } };
  if (next.state === "active" && event.kind === "slip" && r.share.slip && next.sent.slipFor !== today) {
    if (await d.mailer.send(renderMail(next, SLIP(vars(next))))) next = { ...next, sent: { ...next.sent, slipFor: today } };
  }
  if (next.state === "active" && event.kind === "reward" && r.share.reward && event.what) {
    await d.mailer.send(renderMail(next, REWARD(vars(next), { what: clean(event.what, 80) })));
  }
  await d.store.put(next);
  return next;
}

/** Changes what's shared. Turning something on is immediate; turning it off waits 24 hours. */
export async function change(d: Deps, r: PartnerRecord, share: Share): Promise<PartnerRecord> {
  const now = d.now ?? Date.now();
  const tighter = { silence: r.share.silence || share.silence, slip: r.share.slip || share.slip, reward: r.share.reward || share.reward };
  const loosens = (Object.keys(share) as (keyof Share)[]).some((k) => r.share[k] && !share[k]);
  const next: PartnerRecord = { ...r, share: tighter, pending: loosens ? { kind: "share", share, at: now + DELAY_MS } : r.pending?.kind === "end" ? r.pending : undefined };
  await d.store.put(next);
  return next;
}

/** Ending the partner notes waits 24 hours; the partner is told when it happens. */
export async function end(d: Deps, r: PartnerRecord): Promise<PartnerRecord> {
  const now = d.now ?? Date.now();
  if (r.state === "invited" || r.state === "declined" || r.state === "stopped") {
    const next = { ...r, state: "ended" as const, pending: undefined };
    await d.store.put(next);
    return next;
  }
  const next: PartnerRecord = { ...r, pending: { kind: "end", at: now + DELAY_MS } };
  await d.store.put(next);
  return next;
}

/** Cancels a pending change (it hasn't happened yet). */
export async function cancelPending(d: Deps, r: PartnerRecord): Promise<PartnerRecord> {
  const next = { ...r, pending: undefined };
  await d.store.put(next);
  return next;
}

/** Monday of the week a day is in. */
function weekStart(day: string): string {
  const wd = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDay(day, -((wd + 6) % 7));
}

/** What the scheduler should send for one record now, and the record afterwards. Pure. */
export function due(r: PartnerRecord, now: number): { mails: Mail[]; next: PartnerRecord } {
  const mails: Mail[] = [];
  let next = r;
  // Pending changes whose time has come.
  if (next.pending && next.pending.at <= now) {
    if (next.pending.kind === "end") {
      if (next.state === "active") mails.push(ENDED(vars(next)));
      return { mails, next: { ...next, state: "ended", pending: undefined } };
    }
    next = { ...next, share: next.pending.share, slips: next.pending.share.slip ? next.slips : [], pending: undefined };
  }
  if (next.state !== "active") return { mails, next };
  const { day: today, hour, weekday: wd } = local(now, next.tz);
  const yesterday = addDay(today, -1);

  // Silence: nothing at all yesterday, checked at noon the next day.
  const run = next.sent.silenceRun ?? 0;
  if (
    next.share.silence &&
    hour >= 12 &&
    yesterday > next.createdDay &&
    !next.days.includes(yesterday) &&
    !next.days.includes(today) &&
    next.sent.silenceFor !== yesterday &&
    (!next.sent.silenceAt || now - next.sent.silenceAt >= 47 * 3_600_000) &&
    run < 2
  ) {
    const last = [...next.days].filter((d) => d < today).sort().at(-1);
    mails.push(SILENCE(vars(next), { since: last ? (last === addDay(today, -2) ? `${weekday(last)}` : `${weekday(last)}, ${last.slice(5).replace("-", "/")}`) : "they set this up" }));
    next = { ...next, sent: { ...next.sent, silenceFor: yesterday, silenceAt: now, silenceRun: run + 1 } };
  }

  // Weekly summary: Sunday from 6 PM, once per week, after at least one full day together.
  const wk = weekStart(today);
  if (wd === 0 && hour >= 18 && next.sent.weekly !== wk && today > next.createdDay) {
    const inWeek = (d: string) => d >= wk && d <= today;
    const days = next.days.filter(inWeek).length;
    const urges = Object.entries(next.urges)
      .filter(([k]) => inWeek(k))
      .reduce((a, [, v]) => a + v, 0);
    const slips = next.share.slip ? new Set(next.slips.filter(inWeek)).size : null;
    mails.push(WEEKLY(vars(next), { days, urges, slips }));
    next = { ...next, sent: { ...next.sent, weekly: wk } };
  }
  return { mails, next };
}

/** Called by the scheduler (hourly is enough). */
export async function tick(d: Deps): Promise<{ records: number; sent: number }> {
  const now = d.now ?? Date.now();
  let sent = 0;
  const all = await d.store.all();
  for (const r of all) {
    const { mails, next } = due(r, now);
    let ok = true;
    for (const m of mails) {
      const delivered = await d.mailer.send(renderMail(next, m));
      if (delivered) sent++;
      else ok = false;
    }
    // A failed send is retried next tick (the record isn't advanced), except for an ending.
    if (ok || next.state === "ended") await d.store.put(next);
  }
  return { records: all.length, sent };
}

/** What the device may know about its own record. */
export function publicView(r: PartnerRecord) {
  return { state: r.state, partner: r.partner, email: r.email, goal: r.goal, user: r.user, share: r.share, pending: r.pending ? { kind: r.pending.kind, at: r.pending.at, ...(r.pending.kind === "share" ? { share: r.pending.share } : {}) } : null };
}
