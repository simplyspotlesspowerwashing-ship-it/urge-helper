"use client";
/** Account state for React, and background backup while signed in. */
import { useEffect, useSyncExternalStore } from "react";
import { getAccount, sync, type LocalAccount } from "@/lib/account";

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
