"use client";
/** Account state for React, the post–Day 1 prompt, and background backup while signed in. */
import { useEffect, useSyncExternalStore } from "react";
import { getAccount, sync, type LocalAccount } from "@/lib/account";
import { ButtonLink, Card } from "./ui";

let cache: { raw: string | null; value: LocalAccount | null } = { raw: null, value: null };
function snapshot(): LocalAccount | null {
  const raw = localStorage.getItem("uh-account");
  if (raw !== cache.raw) cache = { raw, value: getAccount() };
  return cache.value;
}
function subscribe(cb: () => void) {
  window.addEventListener("uh-account", cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener("uh-account", cb);
    window.removeEventListener("storage", cb);
  };
}

export function useAccount(): LocalAccount | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

const DISMISS = "uh-account-prompt";
function dismissed(): boolean {
  return localStorage.getItem(DISMISS) === "1";
}
const noop = () => () => {};

/** Shown at the end of Day 1: back up progress with an account. Optional; "Not now" hides it for good. */
export function AccountPrompt() {
  const account = useAccount();
  const hidden = useSyncExternalStore(noop, dismissed, () => true);
  if (account || hidden) return null;
  return (
    <div data-account-prompt className="mt-6">
      <Card tint="tide" className="text-left">
        <p className="text-[0.8125rem] font-extrabold tracking-wider text-tide-ink uppercase">Keep your progress</p>
        <p className="font-display mt-1 text-[1.25rem] leading-snug">Create a free account</p>
        <p className="mt-1 text-[0.9375rem]">Back up your progress and move it to a new phone. It&rsquo;s encrypted on this device before it&rsquo;s sent, so we can&rsquo;t read it. No email needed.</p>
        <ButtonLink href="/account" full className="mt-4">
          Create account
        </ButtonLink>
        <button
          type="button"
          className="mt-1 min-h-12 w-full font-semibold text-muted"
          onClick={(e) => {
            localStorage.setItem(DISMISS, "1");
            (e.currentTarget.closest("[data-account-prompt]") as HTMLElement | null)?.remove();
          }}
        >
          Not now
        </button>
      </Card>
    </div>
  );
}

/** While signed in: back up when the app is hidden or closed, and check for newer data on open. */
export function AccountSync() {
  const account = useAccount();
  const signedIn = !!account;
  useEffect(() => {
    if (!signedIn) return;
    let last = 0;
    const run = () => {
      if (Date.now() - last < 30_000) return;
      last = Date.now();
      void sync().catch(() => {});
    };
    run();
    const onHide = () => {
      if (document.visibilityState === "hidden") {
        last = 0;
        run();
      }
    };
    document.addEventListener("visibilitychange", onHide);
    const now = () => {
      last = 0;
      run();
    };
    window.addEventListener("uh-backup-now", now);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("uh-backup-now", now);
    };
  }, [signedIn]);
  return null;
}
