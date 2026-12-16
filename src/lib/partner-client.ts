"use client";
/**
 * The device side of the accountability partner (src/server/partner.ts). The device sends the
 * last three weeks of day-level facts every time (so a missed send fixes itself): which days the
 * user showed up, how many urges they got through, and rough nights only if they chose to share
 * them. Nothing they wrote ever leaves the device.
 */
import { appDay } from "./appday";
import { withBase } from "./base";
import { db, getMeta, setMeta } from "./db";
import { store } from "./session-store";

export interface Share {
  silence: boolean;
  slip: boolean;
  reward: boolean;
}

export interface PartnerView {
  state: "invited" | "active" | "declined" | "stopped" | "ended";
  partner: string;
  email: string;
  goal: string;
  user: string;
  share: Share;
  pending: null | { kind: "share" | "end"; at: number; share?: Share };
}

export interface PartnerMeta extends PartnerView {
  id: string;
  token: string;
  syncedAt?: string;
}

/** Partner emails need the app's server; the static previews don't have one. */
export const partnerAvailable = () => process.env.NEXT_PUBLIC_ACCOUNTS === "1";

async function api<T>(op: string, body: unknown): Promise<T> {
  const res = await fetch(withBase(`/api/partner/${op}`), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(data.error ?? "Something went wrong. Try again.");
  return data;
}

const viewOf = (v: PartnerView): PartnerView => ({ state: v.state, partner: v.partner, email: v.email, goal: v.goal, user: v.user, share: v.share, pending: v.pending });

export async function startPartner(input: { user: string; partner: string; email: string; goal: string; share: Share }): Promise<PartnerMeta> {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const { id, token } = await api<{ id: string; token: string }>("setup", { ...input, tz });
  const m: PartnerMeta = { id, token, state: "invited", partner: input.partner, email: input.email.toLowerCase(), goal: input.goal, user: input.user, share: input.share, pending: null };
  await setMeta("partner", m);
  await syncPartner();
  return m;
}

/** Day-level facts for the last 21 days. */
export async function partnerFacts(shareSlips: boolean, now = new Date()): Promise<{ days: string[]; urges: Record<string, number>; slips: string[] }> {
  const from = Date.now() - 21 * 86400000;
  const d = db();
  const [checkins, units, skills, reviews, slipRows] = await Promise.all([d.checkins.toArray(), d.unitLogs.toArray(), d.skillUses.toArray(), d.reviews.toArray(), d.slips.toArray()]);
  const days = new Set<string>();
  for (const c of checkins) days.add(appDay(new Date(c.at)));
  for (const u of units) days.add(u.day);
  for (const s of skills) days.add(s.day);
  for (const r of reviews) days.add(r.day);
  for (const p of (await getMeta("pulses")) ?? []) days.add(p);
  const urges: Record<string, number> = {};
  for (const l of store.log()) {
    if (l.practice || !l.end || l.start < from) continue;
    const day = appDay(new Date(l.end));
    days.add(day);
    urges[day] = (urges[day] ?? 0) + 1;
  }
  const a = store.aftershock();
  if (a) for (const v of Object.values(a.answers ?? {})) if (v && v !== "missed") days.add(appDay(new Date(a.start)));
  const slips = new Set<string>();
  if (shareSlips) {
    for (const s of slipRows) slips.add(s.day);
    for (const s of store.slips()) slips.add(appDay(new Date(s.at)));
  }
  const keep = (x: string) => x >= appDay(new Date(from)) && x <= appDay(now);
  return { days: [...days].filter(keep), urges: Object.fromEntries(Object.entries(urges).filter(([k]) => keep(k))), slips: [...slips].filter(keep) };
}

/** Sends the facts, and an event when there is one. Silent on failure: the next send catches up. */
export async function syncPartner(event?: { kind: "slip" } | { kind: "reward"; what: string }): Promise<PartnerMeta | null> {
  if (!partnerAvailable()) return null;
  const m = await getMeta("partner");
  if (!m || m.state === "ended" || m.state === "declined" || m.state === "stopped") return m ?? null;
  try {
    const facts = await partnerFacts(m.share.slip);
    const v = await api<PartnerView>("ping", { id: m.id, token: m.token, ...facts, ...(event ?? {}) });
    const next = { ...m, ...viewOf(v), syncedAt: new Date().toISOString() };
    await setMeta("partner", next);
    return next;
  } catch {
    return m;
  }
}

export async function partnerOp(op: "status" | "share" | "end" | "cancel" | "resend", extra: Record<string, unknown> = {}): Promise<PartnerMeta | null> {
  const m = await getMeta("partner");
  if (!m) return null;
  const v = await api<PartnerView & { ok?: boolean }>(op, { id: m.id, token: m.token, ...extra });
  const next = { ...m, ...viewOf(v) };
  await setMeta("partner", next);
  if (op === "resend" && v.ok === false) throw new Error("The invite was already sent 3 times today. Try again tomorrow.");
  return next;
}

/** Removes the partner from this device once it has ended. */
export async function forgetPartner(): Promise<void> {
  await db().meta.delete("partner");
}
