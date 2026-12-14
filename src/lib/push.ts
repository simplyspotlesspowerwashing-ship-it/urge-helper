"use client";
import { withBase } from "@/lib/base";
/**
 * Reminders through the push service. SPEC.md fix: the service stores only the push address,
 * reminder times, and time zone. The device decides what each reminder says.
 */
import { NOTIFICATION_URL } from "@content/notifications";
import { getMeta, patchSettings, setMeta } from "./db";
import type { Reminder } from "./notify";

export const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

export function pushConfigured(): boolean {
  return !!VAPID_PUBLIC_KEY;
}

export function pushSupported(): boolean {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export async function enableNotifications(): Promise<"on" | "denied" | "unsupported" | "unconfigured" | "error"> {
  if (!pushSupported()) return "unsupported";
  if (!pushConfigured()) return "unconfigured";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return "denied";
  try {
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }));
    await patchSettings({ notifications: true });
    await setMeta("reminderSync", null);
    void sub;
    return "on";
  } catch {
    return "error";
  }
}

export async function disableNotifications(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const sub = await reg?.pushManager.getSubscription();
    if (sub) {
      await fetch(withBase("/api/push/subscribe"), { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => undefined);
      await sub.unsubscribe();
    }
  } catch {
    /* ignore */
  }
  await patchSettings({ notifications: false });
  await setMeta("reminderSync", null);
}

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

/**
 * Stores the schedule locally (for the service worker to write the text) and sends only the
 * times to the push service, when they changed.
 */
export async function syncReminders(list: Reminder[], local: { wording: "neutral" | "personal"; valueWord: string; discreet: boolean; sessionMinutes: number; buddy: string | null }): Promise<void> {
  await setMeta("reminders", {
    list,
    wording: local.wording,
    buddy: local.buddy,
    valueWord: local.valueWord,
    appName: local.discreet ? "Helper" : "Urge Helper",
    sessionMinutes: local.sessionMinutes,
    urls: NOTIFICATION_URL,
  });
  if (!pushSupported() || !pushConfigured()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  const times = [...new Set(list.map((r) => r.at))].sort((a, b) => a - b);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const h = hash(sub.endpoint + times.join(",") + tz);
  const prev = await getMeta("reminderSync");
  if (prev?.hash === h) return;
  const res = await fetch(withBase("/api/push/subscribe"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subscription: sub.toJSON(), times, tz }),
  }).catch(() => null);
  if (res?.ok) await setMeta("reminderSync", { hash: h, at: new Date().toISOString() });
}
