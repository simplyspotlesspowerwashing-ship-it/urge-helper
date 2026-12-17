"use client";
/**
 * Notifications, step by step, for the device in hand: save to the home screen (required on
 * iPhone and iPad: Apple only allows notifications for web apps opened from the home screen,
 * iOS 16.4 and later), allow notifications, send a real test through the server, then choose
 * the times. Each step shows whether it's done.
 */
import { useEffect, useState } from "react";
import { BackLink, Button, ButtonLink, Card, PageTitle, Screen } from "@/components/ui";
import { CalendarReminder } from "@/components/calendar-reminder";
import { getInstallPrompt, isStandalone, onInstallPromptChange, useAppData } from "@/components/shell";
import { useClientValue } from "@/lib/hooks";
import { withBase } from "@/lib/base";
import { clock } from "@/lib/appday";
import { setMeta } from "@/lib/db";
import { enableNotifications, pushConfigured, pushSupported } from "@/lib/push";

type Platform = "ios" | "android" | "desktop";

function platform(): Platform {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
  if (/android/i.test(ua)) return "android";
  return "desktop";
}

const permission = () => (typeof Notification === "undefined" ? "unsupported" : Notification.permission);

function StepCard({ n, title, done, children }: { n: number; title: string; done: boolean; children: React.ReactNode }) {
  return (
    <Card className="mt-4" tint={done ? "tide" : undefined}>
      <div data-notify-step={n} data-done={done || undefined}>
        <p className="text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">
          Step {n}
          {done ? " · Done" : ""}
        </p>
        <h2 className="font-display mt-1 text-[1.25rem]">{title}</h2>
        <div className="mt-2 text-[0.9375rem]">{children}</div>
      </div>
    </Card>
  );
}

export default function NotificationsSetup() {
  const { raw } = useAppData();
  const s = raw.settings;
  const plat = useClientValue<Platform>(platform, "desktop");
  const standalone = useClientValue(isStandalone, false);
  const supported = useClientValue(pushSupported, false);
  const [perm, setPerm] = useState<string>("default");
  const [, force] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);
  const [tested, setTested] = useState(false);
  const name = s.discreet ? "Helper" : "Urge Helper";
  const server = pushConfigured();

  useEffect(() => {
    const r = requestAnimationFrame(() => {
      setPerm(permission());
      if (new URLSearchParams(location.search).get("test") === "ok") setTested(true);
    });
    const off = onInstallPromptChange(() => force((x) => x + 1));
    return () => {
      cancelAnimationFrame(r);
      off();
    };
  }, []);

  const homeNeeded = plat === "ios";
  const homeDone = standalone;
  const allowed = perm === "granted";
  const prompt = getInstallPrompt();

  const allow = async () => {
    setMsg(null);
    if (server) {
      const r = await enableNotifications();
      if (r === "denied") setMsg("They're blocked. Follow the steps below to allow them, then come back.");
      else if (r === "error") setMsg("Something went wrong turning them on. Try again.");
    } else if (typeof Notification !== "undefined") await Notification.requestPermission();
    setPerm(permission());
  };

  const test = async () => {
    setMsg(null);
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!server) {
        await reg.showNotification(name, { body: "Test: notifications show on this device.", tag: "test" });
        setTested(true);
        return;
      }
      const sub = await reg.pushManager.getSubscription();
      if (!sub) return setMsg("Turn notifications on first (step 2).");
      await setMeta("pushTestAt", Date.now());
      const res = await fetch(withBase("/api/push/test"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) return setMsg(data.error ?? "The test didn't go through. Try again.");
      setMsg("Sent. It should arrive in a few seconds. If you lock your phone, it should still show up.");
      setTested(true);
    } catch {
      setMsg("The test didn't go through. Try again.");
    }
  };

  let n = 0;
  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/settings">Settings</BackLink>
      <PageTitle sub="A few minutes, once. Then the check-ins come to you at the times that matter, instead of waiting for you to remember.">Turn on notifications</PageTitle>

      {!server && (
        <Card className="mt-4" tint="dawn">
          <p className="text-[0.9375rem]">Scheduled reminders aren&rsquo;t switched on yet. Until they are, a calendar reminder does the job. You can still allow notifications and run a test on this device.</p>
        </Card>
      )}
      {!server && (
        <div className="mt-4">
          <CalendarReminder defaultTime={raw.settings.eveningTime} />
        </div>
      )}

      {homeNeeded || !homeDone ? (
        <StepCard n={++n} title={`Save ${name} to your home screen`} done={homeDone}>
          {homeDone ? (
            <p>You&rsquo;re using the home screen app.</p>
          ) : plat === "ios" ? (
            <>
              <p>On iPhone and iPad, Apple only allows notifications for web apps opened from the home screen (iOS 16.4 or later).</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>In Safari, tap the Share button (the square with an arrow).</li>
                <li>Scroll down and tap &ldquo;Add to Home Screen&rdquo;.</li>
                <li>Keep the name &ldquo;{name}&rdquo; and tap Add.</li>
                <li>Open {name} from your home screen and come back to this page: Me, the gear, Notifications.</li>
              </ol>
              <p className="mt-2 text-muted">If your progress doesn&rsquo;t show in the home screen app, move it with Backup in Settings.</p>
            </>
          ) : prompt ? (
            <>
              <p>Optional on {plat === "android" ? "Android" : "a computer"}, but reminders are more reliable from the installed app.</p>
              <Button small className="mt-3" onClick={async () => (await prompt.prompt(), await prompt.userChoice, force((x) => x + 1))}>
                Install {name}
              </Button>
            </>
          ) : (
            <p>Optional here. In your browser&rsquo;s menu, choose &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.</p>
          )}
        </StepCard>
      ) : null}

      <StepCard n={++n} title="Allow notifications" done={allowed}>
        {!supported && !(plat === "ios" && !homeDone) ? (
          <p>This browser can&rsquo;t show notifications. Use Chrome on Android, Safari on iPhone (from the home screen), or Chrome, Edge, Firefox or Safari on a computer.</p>
        ) : plat === "ios" && !homeDone ? (
          <p>Do step 1 first. The option appears once you open the app from your home screen.</p>
        ) : allowed ? (
          <p>Allowed.</p>
        ) : perm === "denied" ? (
          <>
            <p>They&rsquo;re blocked for this app. To allow them:</p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {plat === "ios" && <li>Settings app, Notifications, {name}, turn on Allow Notifications.</li>}
              {plat === "android" && <li>Press and hold the {name} icon, App info, Notifications, turn them on. In Chrome: the lock icon next to the address, Permissions, Notifications.</li>}
              {plat === "desktop" && <li>Click the icon left of the address bar, then set Notifications to Allow.</li>}
            </ul>
            <Button small tone="secondary" className="mt-3" onClick={() => setPerm(permission())}>
              I&rsquo;ve done it
            </Button>
          </>
        ) : (
          <>
            <p>Your phone will ask once. Tap Allow.</p>
            <Button small className="mt-3" onClick={allow}>
              Allow notifications
            </Button>
          </>
        )}
      </StepCard>

      <StepCard n={++n} title="Send yourself a test" done={tested}>
        <p>{server ? "This goes the same way a real reminder does: from the server to your phone." : "A notification from this device, to check it shows."}</p>
        <Button small className="mt-3" disabled={!allowed} onClick={test}>
          Send a test
        </Button>
        <p className="mt-2 text-muted">Nothing arrives? Check that Focus or Do Not Disturb is off, and that battery saver isn&rsquo;t limiting the app.</p>
      </StepCard>

      <StepCard n={++n} title="Pick your times" done={false}>
        <p>
          Morning {clock(s.morningTime)}, evening {clock(s.eveningTime)}
          {s.riskyReminder ? `, and a one-tap check-in at ${clock(s.riskyStart)}, your usual harder time` : ""}. At most three a day, and none overnight except that check-in.
        </p>
        <ButtonLink small tone="secondary" className="mt-3" href="/app/settings#reminders">
          Change the times
        </ButtonLink>
      </StepCard>

      {msg && (
        <p role="status" className="mt-4 font-semibold">
          {msg}
        </p>
      )}
    </Screen>
  );
}
