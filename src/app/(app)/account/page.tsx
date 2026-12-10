"use client";
/**
 * Account: create one, sign in, recover with the code, and manage sync. Data is encrypted in this
 * browser before it leaves (see src/lib/account.ts).
 */
import { Suspense, useState, useSyncExternalStore, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { BackLink, Button, ButtonLink, Card, Eyebrow, Screen, Segmented, Sheet, TextInput } from "@/components/ui";
import {
  AccountError,
  MIN_PASSWORD,
  USERNAME_RE,
  accountsAvailable,
  changeAccountPassword,
  createAccount,
  deleteAccountEverywhere,
  normalizeUsername,
  recoverAccount,
  resolveConflict,
  signIn,
  signOut,
  sync,
  type LocalAccount,
} from "@/lib/account";
import { useAppData } from "@/components/shell";
import { useAccount } from "@/components/account-sync";

type Mode = "create" | "signin" | "recover";

const FLASH = "uh-account-flash";
const PENDING_CODE = "uh-account-new-code";
const PENDING_EVENT = "uh-account-new-code";

/**
 * The new recovery code, held in this tab's sessionStorage until the person confirms they've saved
 * it. Creating an account saves data, which can remount this page while createAccount is still
 * running; a store outside React lets whichever copy of the page is mounted show the code.
 */
function setCode(c: string | null) {
  if (c) sessionStorage.setItem(PENDING_CODE, c);
  else sessionStorage.removeItem(PENDING_CODE);
  window.dispatchEvent(new Event(PENDING_EVENT));
}
function usePendingCode(): string | null {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener(PENDING_EVENT, cb);
      return () => window.removeEventListener(PENDING_EVENT, cb);
    },
    () => sessionStorage.getItem(PENDING_CODE),
    () => null,
  );
}

const message = (e: unknown) => (e instanceof AccountError ? e.message : "Something went wrong. Try again.");

export default function AccountPage() {
  return (
    <Suspense>
      <AccountScreen />
    </Suspense>
  );
}

function AccountScreen() {
  const account = useAccount();
  const code = usePendingCode();
  const asked = useSearchParams().get("mode");
  const [flash, setFlash] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    const f = sessionStorage.getItem(FLASH);
    sessionStorage.removeItem(FLASH);
    return f;
  });
  const [mode, setMode] = useState<Mode>(asked === "signin" || asked === "recover" ? asked : "create");

  return (
    <Screen className="pt-4 pb-16">
      <BackLink href="/settings" />
      <h1 className="font-display mt-4 text-[2rem]">Account</h1>
      {!accountsAvailable() ? (
        <Card tint="mist" className="mt-4">
          <p className="font-semibold">Accounts aren&rsquo;t available in this preview.</p>
          <p className="mt-1">This preview has no server, so everything stays on this device. In the full app, an account backs up your progress, encrypted, and moves it to a new phone.</p>
        </Card>
      ) : code && account ? (
        <RecoveryCode code={code} onDone={() => setCode(null)} />
      ) : account ? (
        <>
          {flash && <Flash text={flash} />}
          <SignedIn account={account} />
        </>
      ) : (
        <SignedOut
          mode={mode}
          setMode={setMode}
          onCreated={setCode}
          onSignedIn={(msg) => {
            sessionStorage.setItem(FLASH, msg);
            setFlash(msg);
          }}
        />
      )}
    </Screen>
  );
}

function Flash({ text }: { text: string }) {
  return (
    <div role="status" className="mt-4">
      <Card tint="tide">
        <p className="font-semibold">{text}</p>
      </Card>
      <ButtonLink href="/course" full className="mt-4">
        Continue
      </ButtonLink>
    </div>
  );
}

function Why() {
  return (
    <ul className="mt-3 space-y-1 text-[0.9375rem] text-muted">
      <li>Your progress is backed up and follows you to a new phone.</li>
      <li>It&rsquo;s encrypted on this device with your password before it&rsquo;s sent. We can&rsquo;t read it.</li>
      <li>No email or real name needed. Pick any username.</li>
    </ul>
  );
}

function SignedOut({ mode, setMode, onCreated, onSignedIn }: { mode: Mode; setMode: (m: Mode) => void; onCreated: (code: string) => void; onSignedIn: (msg: string) => void }) {
  const { d } = useAppData();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [rcode, setRcode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const u = normalizeUsername(username);
  const userOk = USERNAME_RE.test(u);
  const pwOk = password.length >= MIN_PASSWORD;
  const started = !!d.course && Object.keys(d.course.completed).length > 0;

  const valid = mode === "create" ? userOk && pwOk && password === confirm : mode === "signin" ? userOk && password.length > 0 : userOk && rcode.trim().length >= 20 && pwOk && password === confirm;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid || busy) return;
    setBusy(true);
    setErr(null);
    try {
      if (mode === "create") onCreated(await createAccount(u, password));
      else {
        const r = mode === "signin" ? await signIn(u, password) : await recoverAccount(u, rcode, password);
        // Restoring reloads the app's data, which can remount this page: keep the message across it.
        const msg = r === "restored" ? "Signed in. Your saved progress is on this device now." : "Signed in. This device's progress is now saved to your account.";
        onSignedIn(msg);
      }
    } catch (e2) {
      setErr(message(e2));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4">
      <Segmented
        label="Account"
        value={mode}
        onChange={(m) => {
          setMode(m);
          setErr(null);
        }}
        options={[
          { value: "create" as const, label: "Create" },
          { value: "signin" as const, label: "Sign in" },
          { value: "recover" as const, label: "Forgot password" },
        ]}
      />
      {mode === "create" && <Why />}
      {mode !== "create" && started && (
        <Card tint="dawn" className="mt-4">
          <p className="text-[0.9375rem]">If the account already has saved progress, it replaces what&rsquo;s on this device. If it has none, this device&rsquo;s progress is saved to it.</p>
        </Card>
      )}
      <form className="mt-5" onSubmit={submit} noValidate>
        <TextInput label="Username" value={username} onChange={setUsername} autoComplete="username" maxLength={32} hint={mode === "create" ? "3 to 32 letters, numbers, dots, dashes or underscores. Not your real name." : undefined} />
        {mode === "recover" && <TextInput label="Recovery code" value={rcode} onChange={setRcode} autoComplete="off" maxLength={40} />}
        <TextInput
          label={mode === "recover" ? "New password" : "Password"}
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete={mode === "signin" ? "current-password" : "new-password"}
          hint={mode === "signin" ? undefined : `At least ${MIN_PASSWORD} characters. There's no reset by email, so pick one you'll remember.`}
        />
        {mode !== "signin" && <TextInput label="Type it again" type="password" value={confirm} onChange={setConfirm} autoComplete="new-password" />}
        {mode !== "signin" && confirm && password !== confirm && <p className="-mt-2 mb-3 text-[0.9375rem] text-ember">The passwords don&rsquo;t match.</p>}
        {err && (
          <p role="alert" className="mb-3 font-semibold text-ember">
            {err}
          </p>
        )}
        <Button full type="submit" disabled={!valid || busy}>
          {busy ? "Working…" : mode === "create" ? "Create account" : mode === "signin" ? "Sign in" : "Reset password and sign in"}
        </Button>
      </form>
    </div>
  );
}

function RecoveryCode({ code, onDone }: { code: string; onDone: () => void }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-4" data-recovery>
      <Eyebrow>Account created</Eyebrow>
      <h2 className="font-display text-[1.5rem] leading-snug">Save your recovery code</h2>
      <p className="mt-2">It&rsquo;s the only way back in if you forget your password. We can&rsquo;t reset it for you, because we never see your password. It won&rsquo;t be shown again.</p>
      <Card className="mt-4 text-center">
        <p className="font-display text-[1.5rem] tracking-wider" data-code>
          {code}
        </p>
      </Card>
      <Button
        tone="secondary"
        full
        className="mt-3"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
          } catch {
            setCopied(false);
          }
        }}
      >
        {copied ? "Copied" : "Copy the code"}
      </Button>
      <label className="mt-5 flex min-h-12 items-center gap-3">
        <input type="checkbox" className="h-6 w-6 accent-[var(--color-tide)]" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
        <span>I&rsquo;ve saved it somewhere safe</span>
      </label>
      <Button full className="mt-4" disabled={!saved} onClick={onDone}>
        Done
      </Button>
    </div>
  );
}

function SignedIn({ account }: { account: LocalAccount }) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [sheet, setSheet] = useState<null | "password" | "delete">(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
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
  const synced = account.syncedAt ? new Date(account.syncedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "not yet";
  return (
    <div className="mt-4 space-y-4">
      <Card>
        <p className="text-sm text-muted">Signed in as</p>
        <p className="font-display text-[1.375rem]" data-username>
          {account.username}
        </p>
        <p className="mt-2 text-[0.9375rem] text-muted">Last backed up: {synced}. Encrypted on this device before it&rsquo;s sent.</p>
      </Card>

      {account.conflict && (
        <Card tint="dawn">
          <p className="font-semibold">This device and your account both changed since they last matched.</p>
          <p className="mt-1 text-[0.9375rem]">Pick which copy to keep. The other is replaced.</p>
          <Button full className="mt-4" disabled={busy} onClick={() => run(async () => (await resolveConflict("account"), "Your account's copy is on this device now."))}>
            Use the account&rsquo;s copy
          </Button>
          <Button tone="secondary" full className="mt-3" disabled={busy} onClick={() => run(async () => (await resolveConflict("device"), "This device's copy is saved to your account."))}>
            Keep this device&rsquo;s copy
          </Button>
        </Card>
      )}

      <Button
        full
        disabled={busy || account.conflict}
        onClick={() =>
          run(async () => {
            const r = await sync();
            return { none: "Already up to date.", uploaded: "Backed up.", downloaded: "Updated from your account.", conflict: "Both copies changed. Choose one above.", signedOut: "You were signed out. Sign in again.", offline: "No connection. Try again when you're online." }[r];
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
      <Button tone="secondary" full onClick={() => setSheet("password")}>
        Change password
      </Button>
      <Button tone="secondary" full onClick={() => run(async () => void (await signOut()))}>
        Sign out on this device
      </Button>
      <p className="text-[0.875rem] text-muted">Signing out keeps your progress on this device. To remove it from the device too, use Delete everything in Settings.</p>
      <Button tone="quiet" full onClick={() => setSheet("delete")}>
        Delete my account
      </Button>

      <Sheet open={sheet === "password"} onClose={() => setSheet(null)} title="Change password">
        <TextInput label="New password" type="password" value={pw} onChange={setPw} autoComplete="new-password" hint={`At least ${MIN_PASSWORD} characters.`} />
        <TextInput label="Type it again" type="password" value={pw2} onChange={setPw2} autoComplete="new-password" />
        <Button
          full
          disabled={busy || pw.length < MIN_PASSWORD || pw !== pw2}
          onClick={() =>
            run(async () => {
              await changeAccountPassword(pw);
              setSheet(null);
              setPw("");
              setPw2("");
              return "Password changed. Your recovery code still works.";
            })
          }
        >
          Save new password
        </Button>
      </Sheet>

      <Sheet open={sheet === "delete"} onClose={() => setSheet(null)} title="Delete your account?">
        <p>This removes your account and its encrypted backup from the server. Your progress stays on this device.</p>
        <Button
          full
          className="mt-6"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await deleteAccountEverywhere();
              setSheet(null);
              return "Account deleted.";
            })
          }
        >
          Delete account
        </Button>
        <Button tone="secondary" full className="mt-3" onClick={() => setSheet(null)}>
          Keep it
        </Button>
      </Sheet>
    </div>
  );
}
