"use client";
/**
 * Account: sign in with Google to back up progress and move it to another device, and manage the
 * backup. Optional everywhere. Offered on the Day 1 done screen (?from=day1), and from
 * Settings, Me, and the first onboarding screen ("I already have an account").
 */
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BackLink,
  Button,
  ButtonLink,
  Card,
  Eyebrow,
  Screen,
  Sheet,
} from "@/components/ui";
import {
  AccountError,
  accountsAvailable,
  deleteAccountEverywhere,
  resolveConflict,
  signInWithGoogle,
  signOut,
  sync,
  type LocalAccount,
} from "@/lib/account";
import { useAccount } from "@/components/account-sync";
import { GoogleButton } from "@/components/google-button";

const FLASH = "uh-account-flash";
const message = (e: unknown) =>
  e instanceof AccountError ? e.message : "Something went wrong. Try again.";

export default function AccountPage() {
  return (
    <Suspense>
      <AccountScreen />
    </Suspense>
  );
}

function AccountScreen() {
  const account = useAccount();
  const router = useRouter();
  const fromOffer = useSearchParams().get("from") === "day1";
  const [flash, setFlash] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const f = sessionStorage.getItem(FLASH);
    sessionStorage.removeItem(FLASH);
    return f;
  });
  const next = "/course";

  return (
    <Screen className="pt-4 pb-16">
      {fromOffer ? (
        <div className="h-12" aria-hidden />
      ) : (
        <BackLink href="/settings" />
      )}
      {!accountsAvailable() ? (
        <>
          <h1 className="font-display mt-4 text-[2rem]">Account</h1>
          <Card tint="mist" className="mt-4">
            <p className="font-semibold">
              Accounts aren&rsquo;t available in this preview.
            </p>
            <p className="mt-1">
              This preview has no server, so everything stays on this device. In
              the full app, you can sign in with Google to back up your progress
              and move it to a new phone.
            </p>
          </Card>
          {fromOffer && (
            <ButtonLink href={next} full className="mt-6">
              Continue
            </ButtonLink>
          )}
        </>
      ) : account ? (
        <>
          <h1 className="font-display mt-4 text-[2rem]">Account</h1>
          {flash && <Flash text={flash} href={fromOffer ? next : "/course"} />}
          <SignedIn account={account} />
        </>
      ) : (
        <SignedOut
          fromOffer={fromOffer}
          onSkip={() => router.replace(next)}
          onSignedIn={(r) => {
            const msg = {
              uploaded: "Signed in. Your progress is saved to your account.",
              restored: "Signed in. Your saved progress is on this device now.",
              conflict:
                "Signed in. This device and your account have different progress. Choose which to keep below.",
            }[r];
            // Restoring reloads the app's data, which can remount this page: keep the message across it.
            sessionStorage.setItem(FLASH, msg);
            setFlash(msg);
          }}
        />
      )}
    </Screen>
  );
}

function Flash({ text, href }: { text: string; href: string }) {
  return (
    <div role="status" className="mt-4" data-account-flash>
      <Card tint="tide">
        <p className="font-semibold">{text}</p>
      </Card>
      <ButtonLink href={href} full className="mt-4">
        Continue
      </ButtonLink>
    </div>
  );
}

function SignedOut({
  fromOffer,
  onSkip,
  onSignedIn,
}: {
  fromOffer: boolean;
  onSkip: () => void;
  onSignedIn: (r: "uploaded" | "restored" | "conflict") => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const go = async (credential: string) => {
    if (busy) return;
    setBusy(true);
    setErr(null);
    try {
      onSignedIn(await signInWithGoogle(credential));
    } catch (e) {
      setErr(message(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mt-4" data-account-signin>
      {fromOffer && <Eyebrow>Optional</Eyebrow>}
      <h1 className="font-display text-[2rem] leading-tight">
        {fromOffer ? "Save your progress?" : "Account"}
      </h1>
      <p className="mt-2">
        {fromOffer
          ? "Sign in with Google to back up your progress and keep it if you change phones. It's optional; the app works the same without an account."
          : "Sign in with Google to back up your progress and move it to a new phone."}
      </p>
      <ul className="mt-4 space-y-2 text-[0.9375rem]">
        <li className="flex gap-2">
          <Dot />
          Your progress follows you to a new phone or browser.
        </li>
        <li className="flex gap-2">
          <Dot />
          Backed up on its own while you use the app.
        </li>
        <li className="flex gap-2">
          <Dot />
          Stored encrypted. Used only to restore your progress, never shared or
          sold. Delete it any time.
        </li>
      </ul>
      <div className="mt-6">
        <GoogleButton onCredential={go} disabled={busy} />
      </div>
      {busy && (
        <p role="status" className="mt-3 text-center font-semibold">
          Signing in…
        </p>
      )}
      {err && (
        <p role="alert" className="mt-3 text-center font-semibold text-ember">
          {err}
        </p>
      )}
      <p className="mt-4 text-center text-[0.875rem] text-muted">
        We keep your Google email to show which account you&rsquo;re using.
        Nothing is posted to your Google account.{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          Privacy policy
        </Link>
      </p>
      {fromOffer && (
        <Button tone="quiet" full className="mt-4" onClick={onSkip}>
          Not now
        </Button>
      )}
    </div>
  );
}

function Dot() {
  return (
    <span
      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-tide"
      aria-hidden
    />
  );
}

function SignedIn({ account }: { account: LocalAccount }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const run = async (f: () => Promise<string | void>) => {
    setBusy(true);
    setNote(null);
    try {
      const r = await f();
      if (r) setNote(r);
    } catch (e) {
      setNote(message(e));
    } finally {
      setBusy(false);
    }
  };
  const synced = account.syncedAt
    ? new Date(account.syncedAt).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "not yet";
  return (
    <div className="mt-4 space-y-4">
      <Card>
        <p className="text-sm text-muted">Signed in with Google as</p>
        <p className="font-display text-[1.25rem] break-all" data-account-email>
          {account.email}
        </p>
        <p className="mt-2 text-[0.9375rem] text-muted">
          Last backed up: {synced}.
        </p>
      </Card>

      {account.conflict && (
        <div data-account-conflict>
          <Card tint="dawn">
            <p className="font-semibold">
              This device and your account have different progress.
            </p>
            <p className="mt-1 text-[0.9375rem]">
              Pick which copy to keep. The other is replaced.
            </p>
            <Button
              full
              className="mt-4"
              disabled={busy}
              onClick={() =>
                run(
                  async () => (
                    await resolveConflict("account"),
                    "Your account's copy is on this device now."
                  ),
                )
              }
            >
              Use the account&rsquo;s copy
            </Button>
            <Button
              tone="secondary"
              full
              className="mt-3"
              disabled={busy}
              onClick={() =>
                run(
                  async () => (
                    await resolveConflict("device"),
                    "This device's copy is saved to your account."
                  ),
                )
              }
            >
              Keep this device&rsquo;s copy
            </Button>
          </Card>
        </div>
      )}

      <Button
        full
        disabled={busy || account.conflict}
        onClick={() =>
          run(async () => {
            const r = await sync();
            return {
              none: "Already up to date.",
              uploaded: "Backed up.",
              downloaded: "Updated from your account.",
              conflict: "Both copies changed. Choose one above.",
              signedOut: "You were signed out. Sign in again.",
              offline: "No connection. Try again when you're online.",
            }[r];
          })
        }
      >
        {busy ? "Working…" : "Back up now"}
      </Button>
      {note && (
        <p role="status" className="text-center font-semibold">
          {note}
        </p>
      )}
      <Button
        tone="secondary"
        full
        onClick={() => run(async () => void (await signOut()))}
      >
        Sign out on this device
      </Button>
      <p className="text-[0.875rem] text-muted">
        Signing out keeps your progress on this device. To remove it from the
        device too, use Delete everything in Settings.
      </p>
      <Button tone="quiet" full onClick={() => setSheet(true)}>
        Delete my account
      </Button>

      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Delete your account?"
      >
        <p>
          This removes your account, your email and your backup from our server.
          Your progress stays on this device.
        </p>
        <Button
          full
          className="mt-6"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await deleteAccountEverywhere();
              setSheet(false);
              return "Account deleted.";
            })
          }
        >
          Delete account
        </Button>
        <Button
          tone="secondary"
          full
          className="mt-3"
          onClick={() => setSheet(false)}
        >
          Keep it
        </Button>
      </Sheet>
    </div>
  );
}
