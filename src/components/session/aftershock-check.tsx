"use client";
import { useLightToast } from "@/components/light-toast";
import { syncPartner } from "@/lib/partner-client";
/**
 * The check-ins after a session (or after a slip): +30 minutes, +90 minutes and bedtime. One tap
 * each, worded so nothing on screen says what the app is for. "It's pulling again" opens the
 * re-entry; "I slipped" opens the guided reset. The day after a slip, the same place offers the
 * look back at what happened (/app/slip). Shown in the app and on the site, never inside the Urge
 * session. While the app is open in the background, a plain "Quick check-in" notification is
 * shown at the time, if notifications are allowed.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { withBase } from "@/lib/base";
import { checkTimes, dueCheck, slipReviewDue, store, type CheckKey } from "@/lib/session-store";
import { DarkSheet, Pill } from "./kit";

const TITLE: Record<CheckKey, string> = {
  c30: "Quick check-in. How’s it going?",
  c90: "Checking in again. Still with it?",
  bed: "Bedtime check-in.",
};

export function AftershockCheck() {
  const [lightToast, earn] = useLightToast();
  const router = useRouter();
  const [due, setDue] = useState<ReturnType<typeof dueCheck>>(null);
  const [review, setReview] = useState(false);
  const [ok, setOk] = useState<CheckKey | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const r = requestAnimationFrame(() => {
      const now = Date.now();
      const d = dueCheck(store.aftershock(), now);
      setDue(d);
      setReview(!d && slipReviewDue(store.slipAt(), now));
    });
    // Look again every 30 seconds, and the moment the page comes back to the front.
    const i = setInterval(() => setTick((t) => t + 1), 30_000);
    const vis = () => document.visibilityState === "visible" && setTick((t) => t + 1);
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(r);
      clearInterval(i);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [tick]);

  // A plain notification at the next check-in time, while this page stays open.
  useEffect(() => {
    const a = store.aftershock();
    if (!a || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const t = checkTimes(a);
    const next = (["c30", "c90", "bed"] as CheckKey[]).map((k) => (a.answers[k] ? Infinity : t[k])).filter((x) => x > Date.now());
    if (!next.length) return;
    const wait = Math.min(...next) - Date.now();
    if (wait > 12 * 3_600_000) return;
    const h = setTimeout(() => {
      if (document.visibilityState === "visible") return setTick((x) => x + 1);
      void navigator.serviceWorker?.ready.then((reg) => reg.showNotification("Helper", { body: "Quick check-in.", tag: "uh-check", data: { url: withBase("/app/course") } })).catch(() => {});
    }, wait);
    return () => clearTimeout(h);
  }, [tick]);

  if (ok)
    return (
      <DarkSheet>
        {lightToast}
        <div data-aftershock="ok">
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">{ok === "bed" ? "Good night." : "Good. Keep the plan going."}</h2>
          <p className="mt-3 text-white/60">{ok === "bed" ? "Phone out of the room, and that’s the day done." : "If it pulls, tap Help now. Don’t wait to see where it goes."}</p>
          <div className="mt-5">
            <Pill onClick={() => setOk(null)}>Okay</Pill>
          </div>
        </div>
      </DarkSheet>
    );

  if (due) {
    const a = store.aftershock();
    const answer = (v: "clear" | "back" | "slip") => {
      store.answer(due.key, v, due.missed);
      // Answering is what earns, whatever the answer: "I slipped" earns the same as "All good".
      if (!due.missed) earn("pulse");
      void syncPartner(v === "slip" ? { kind: "slip" } : undefined);
      setDue(null);
      if (v === "clear") setOk(due.key);
      if (v === "back") router.push("/app/urge?back=1");
      if (v === "slip") router.push("/app/slipped");
    };
    return (
      <DarkSheet>
        <div className="flex flex-col gap-3" data-aftershock={due.key}>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">{TITLE[due.key]}</h2>
          {a?.phone && (
            <p className="text-white/60">
              The plan: phone <b className="text-white">{a.phone.toLowerCase()}</b>
              {a.next && (
                <>
                  , then <b className="text-white">{a.next.toLowerCase()}</b>
                </>
              )}
              .
            </p>
          )}
          <Pill onClick={() => answer("clear")}>{due.key === "bed" ? "All good, heading to bed" : "All good"}</Pill>
          <Pill glass onClick={() => answer("back")}>
            It&rsquo;s pulling again
          </Pill>
          <button type="button" className="min-h-11 text-[0.9375rem] text-white/60 hover:text-white" onClick={() => answer("slip")}>
            I slipped
          </button>
        </div>
      </DarkSheet>
    );
  }

  if (review)
    return (
      <DarkSheet>
        <div className="flex flex-col gap-3" data-slip-review>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Yesterday was a hard one.</h2>
          <p className="text-white/60">Now that it&rsquo;s quiet, a short look at what happened makes the same evening go differently next time.</p>
          <Link
            href="/app/slip?from=slipped"
            onClick={() => {
              store.setSlipAt(null);
              setReview(false);
            }}
            className="grid min-h-[54px] place-items-center rounded-full bg-white px-7 text-[1.0625rem] font-semibold text-[#0b1118]"
          >
            Look at what happened
          </Link>
          <button
            type="button"
            className="min-h-11 text-[0.9375rem] text-white/60 hover:text-white"
            onClick={() => {
              store.setSlipAt(null);
              setReview(false);
            }}
          >
            Not today
          </button>
        </div>
      </DarkSheet>
    );
  return null;
}
