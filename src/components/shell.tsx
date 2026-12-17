"use client";
import { withBase } from "@/lib/base";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { IconBackspace, IconEyeOff } from "@tabler/icons-react";
import { useApp, type AppData } from "@/lib/hooks";
import { setSounds, feedback } from "@/lib/feel";
import { verifyPin } from "@/lib/pin";
import { maintainProgram, markInstalled } from "@/lib/actions";
import { syncPartner } from "@/lib/partner-client";
import type { Settings } from "@/lib/types";
import { TabIcon, type TabIconName } from "./art";
import { Moon, Sun } from "@phosphor-icons/react/dist/ssr";
import { patchSettings } from "@/lib/db";
import { ReminderSync } from "./reminder-sync";
import { AccountSync } from "./account-sync";
import { Loading } from "./ui";

/* ---------- Install prompt (Android/desktop Chrome) ---------- */

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}
let deferredPrompt: BIPEvent | null = null;
const installListeners = new Set<() => void>();
export function getInstallPrompt() {
  return deferredPrompt;
}
export function onInstallPromptChange(fn: () => void) {
  installListeners.add(fn);
  return () => installListeners.delete(fn);
}
export function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}

/* ---------- Display settings ---------- */

export function applyDisplay(s: Pick<Settings, "theme" | "textSize" | "reduceMotion" | "discreet">) {
  const d = document.documentElement;
  const dark = s.theme === "dark" || (s.theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  d.dataset.theme = dark ? "dark" : "light";
  d.dataset.text = s.textSize;
  if (s.reduceMotion === "on") d.dataset.motion = "reduce";
  else if (s.reduceMotion === "off") d.dataset.motion = "full";
  else delete d.dataset.motion;
  try {
    localStorage.setItem("uh-theme", s.theme);
    localStorage.setItem("uh-text", s.textSize);
    localStorage.setItem("uh-motion", s.reduceMotion);
    localStorage.setItem("uh-discreet", s.discreet ? "1" : "0");
  } catch {
    /* storage blocked */
  }
  const link = document.querySelector<HTMLLinkElement>("link[rel=manifest]");
  const want = withBase(s.discreet ? "/manifest-discreet.webmanifest" : "/manifest.webmanifest");
  if (link && !link.href.endsWith(want)) link.href = want;
  const apple = document.querySelector<HTMLMetaElement>("meta[name=apple-mobile-web-app-title]");
  if (apple) apple.content = s.discreet ? "Helper" : "Urge Helper";
}

/** Global effects that run on every page: service worker, display settings, install tracking. */
export function GlobalEffects({ settings }: { settings?: Settings }) {
  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(withBase("/sw.js"), { scope: withBase("/"), updateViaCache: "none" }).catch(() => undefined);
    }
    const onBip = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BIPEvent;
      installListeners.forEach((f) => f());
    };
    const onInstalled = () => {
      deferredPrompt = null;
      installListeners.forEach((f) => f());
      void markInstalled();
    };
    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    if (isStandalone()) void markInstalled();
    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!settings) return;
    applyDisplay(settings);
    setSounds(settings.sounds);
    if (settings.theme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const fn = () => applyDisplay(settings);
    mq.addEventListener("change", fn);
    return () => mq.removeEventListener("change", fn);
  }, [settings]);
  return null;
}

/** Keeps the tab title neutral: "Helper" in discreet mode. */
export function useTabTitle(discreet: boolean | undefined) {
  const pathname = usePathname();
  useEffect(() => {
    if (discreet === undefined) return;
    const name = discreet ? "Helper" : "Urge Helper";
    // Next sets the title from metadata after navigation; set ours after it.
    const t = setTimeout(() => (document.title = name), 0);
    document.title = name;
    return () => clearTimeout(t);
  }, [discreet, pathname]);
}

/* ---------- App lock ---------- */

const LOCK_AFTER_MS = 60_000;

export function LockGate({ settings, children, bypass }: { settings: Settings; children: ReactNode; bypass?: boolean }) {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return sessionStorage.getItem("uh-unlocked") === "1";
  });
  const hiddenAt = useRef<number | null>(null);
  // Turning the lock on from settings must not lock the person who just chose the PIN.
  const [hadPin, setHadPin] = useState(!!settings.pin);
  if (hadPin !== !!settings.pin) {
    setHadPin(!!settings.pin);
    if (!hadPin && !unlocked) setUnlocked(true);
  }

  useEffect(() => {
    const fn = () => {
      if (document.visibilityState === "hidden") hiddenAt.current = Date.now();
      else if (hiddenAt.current && Date.now() - hiddenAt.current > LOCK_AFTER_MS) {
        sessionStorage.removeItem("uh-unlocked");
        setUnlocked(false);
      }
    };
    document.addEventListener("visibilitychange", fn);
    return () => document.removeEventListener("visibilitychange", fn);
  }, []);

  if (!settings.pin || unlocked || bypass) return <>{children}</>;
  return (
    <PinPad
      title="Enter your PIN"
      onSubmit={async (pin) => {
        const ok = await verifyPin(pin, settings.pin!);
        if (ok) {
          sessionStorage.setItem("uh-unlocked", "1");
          setUnlocked(true);
        }
        return ok;
      }}
    />
  );
}

/** Four-digit keypad. `inline` renders inside a sheet (setting a PIN) instead of as the lock screen. */
export function PinPad({ title, onSubmit, sub, inline }: { title: string; sub?: string; inline?: boolean; onSubmit: (pin: string) => Promise<boolean | string> }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const press = async (k: string) => {
    feedback("tap");
    setError("");
    if (k === "del") return setPin((p) => p.slice(0, -1));
    const next = (pin + k).slice(0, 4);
    setPin(next);
    if (next.length === 4) {
      const ok = await onSubmit(next);
      if (ok !== true) {
        setError(typeof ok === "string" ? ok : "That PIN didn't match. Try again.");
        setPin("");
      }
    }
  };
  const Wrap = inline ? "div" : "main";
  return (
    <Wrap {...(inline ? {} : { id: "main" })} className={`mx-auto flex max-w-sm flex-col items-center justify-center ${inline ? "" : "min-h-dvh px-6"}`}>
      {inline ? <p className="font-display text-xl">{title}</p> : <h1 className="text-2xl">{title}</h1>}
      {sub && <p className="mt-1 text-center text-muted">{sub}</p>}
      <div className="my-6 flex gap-4" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-4 w-4 rounded-full border-2 border-tide ${i < pin.length ? "bg-tide" : ""}`} />
        ))}
      </div>
      <p role="alert" className="mb-4 min-h-6 text-ember">
        {error}
      </p>
      <div className="grid w-full grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].map((k) =>
          k === "" ? (
            <span key="blank" />
          ) : (
            <button
              key={k}
              type="button"
              onClick={() => press(k)}
              aria-label={k === "del" ? "Delete" : k}
              className="pressable font-display min-h-16 rounded-[var(--radius-card)] bg-surface text-2xl"
            >
              {k === "del" ? <IconBackspace size={26} className="mx-auto" aria-hidden /> : k}
            </button>
          ),
        )}
      </div>
      {!inline && (
      <p className="mt-6 text-center text-[0.875rem] text-muted">
        Forgot it? <Link className="font-semibold text-tide-ink underline" href="/app/urge">The urge tool</Link> still opens without a PIN. To remove the PIN you&apos;ll need to clear this site&apos;s data in your browser.
      </p>
      )}
    </Wrap>
  );
}

/* ---------- Quick hide ---------- */

export function useQuickHide(settings: Settings | undefined) {
  const router = useRouter();
  useEffect(() => {
    if (!settings?.quickHide || !settings.shakeToHide) return;
    let last = 0;
    const onMotion = (e: DeviceMotionEvent) => {
      const a = e.accelerationIncludingGravity;
      if (!a) return;
      const g = Math.sqrt((a.x ?? 0) ** 2 + (a.y ?? 0) ** 2 + (a.z ?? 0) ** 2);
      if (g > 28 && Date.now() - last > 1000) {
        last = Date.now();
        router.replace("/n");
      }
    };
    window.addEventListener("devicemotion", onMotion);
    return () => window.removeEventListener("devicemotion", onMotion);
  }, [settings?.quickHide, settings?.shakeToHide, router]);
}

export function QuickHideButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => router.replace("/n")}
      className="fixed top-[max(env(safe-area-inset-top),8px)] right-3 z-40 flex min-h-12 min-w-12 items-center justify-center rounded-full bg-surface text-muted"
      aria-label="Hide this screen"
    >
      <IconEyeOff size={22} aria-hidden />
    </button>
  );
}

/* ---------- Navigation ---------- */

const TABS: { href: string; label: string; icon: TabIconName }[] = [
  { href: "/app/course", label: "Learn", icon: "course" },
  { href: "/app/explore", label: "Explore", icon: "explore" },
  { href: "/app/me", label: "Me", icon: "me" },
];

const TAB_SECTIONS: Record<string, string> = {
  "/app/plan": "/app/me",
  "/app/settings": "/app/me",
  "/app/learn": "/app/course",
  "/app/session": "/app/course",
  "/app/booster": "/app/course",
  "/app/rescore": "/app/me",
  "/app/progress": "/app/me",
  "/app/tools": "/app/explore",
  "/app/checkin": "/app/me",
  "/app/catchup": "/app/course",
  "/app/today": "/app/course",
};

export function TabBar() {
  const pathname = usePathname();
  const [bounced, setBounced] = useState<string | null>(null);
  const section = Object.entries(TAB_SECTIONS).find(([p]) => pathname.startsWith(p))?.[1] ?? pathname;
  return (
    <nav aria-label="Main" className="no-print pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface">
      <ul className="mx-auto flex max-w-[36rem] justify-between px-2">
        {TABS.map((t) => {
          const active = section.startsWith(t.href);
          return (
            <li key={t.href} className="flex-1">
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  feedback("tap");
                  setBounced(t.href);
                }}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 text-[0.75rem] font-semibold ${active ? "text-tide-ink" : "text-muted"}`}
              >
                <span className={bounced === t.href ? "anim-tab" : ""} onAnimationEnd={() => setBounced(null)}>
                  <TabIcon name={t.icon} active={active} />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** The persistent urge button, bottom-right on every screen except the Urge session itself. */
export function UrgeButton({ aboveTabs = true }: { aboveTabs?: boolean }) {
  return (
    <Link
      href="/app/urge"
      prefetch
      onClick={() => feedback("tap")}
      aria-label="Having an urge? Help now"
      data-urge-button
      className={`no-print pressable fixed right-4 z-40 flex min-h-14 items-center gap-2.5 rounded-full bg-ember py-2 pr-5 pl-4 text-on-ember shadow-[0_8px_24px_rgba(0,0,0,.25)] [--edge:var(--c-ember-edge)] ${
        aboveTabs ? "bottom-[calc(5rem+env(safe-area-inset-bottom))]" : "bottom-[calc(1.25rem+env(safe-area-inset-bottom))]"
      }`}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <path d="M2 15c2.5-3.5 5-3.5 7.5 0s5 3.5 7.5 0 3.5-3 5-1" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M2 9c2.5-3.5 5-3.5 7.5 0s5 3.5 7.5 0 3.5-3 5-1" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
      </svg>
      <span className="flex flex-col leading-tight">
        <span className="text-[0.75rem] font-semibold opacity-85">Having an urge?</span>
        <span className="font-display text-[1.0625rem] font-extrabold">Help now</span>
      </span>
    </Link>
  );
}

/* ---------- App data context and gate ---------- */

const AppCtx = createContext<AppData | null>(null);

/** App data for any screen inside the app layout. */
export function useAppData(): AppData {
  const v = useContext(AppCtx);
  if (!v) throw new Error("useAppData outside AppProvider");
  return v;
}

const NO_INTAKE_OK = ["/app/onboarding", "/app/help", "/app/account", "/app/feedback"];

/**
 * Set by onboarding while it saves and navigates away, so the "already onboarded" redirect
 * below doesn't race it (and drop /today?welcome=1 or the /help hand-off).
 */
export const onboardingExit = { pending: false };

export function AppProvider({ children, quiet }: { children: ReactNode; quiet?: boolean }) {
  const app = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const intake = app?.raw.meta.intake;
  const needIntake = !NO_INTAKE_OK.some((p) => pathname.startsWith(p));
  const isUrge = pathname.startsWith("/app/urge");
  // The urge tool opens with no login and no data.
  // So does a coin tap (/app/t), which only forwards to the right screen.
  const free = isUrge || pathname.startsWith("/app/slip") || pathname.startsWith("/app/breathe") || pathname.startsWith("/app/help") || /^\/app\/t\/?$/.test(pathname);
  useTabTitle(app?.raw.settings.discreet);
  useQuickHide(app?.raw.settings);
  useEffect(() => {
    if (!app || free) return;
    if (needIntake && !intake) router.replace("/app/onboarding");
    else if (!needIntake && intake && pathname.startsWith("/app/onboarding") && !onboardingExit.pending) router.replace("/app/course");
  }, [app, intake, needIntake, router, pathname, free]);

  // Once per app open: refit an old calendar, and let streak shields cover missed days.
  const maintained = useRef(false);
  useEffect(() => {
    if (!intake || maintained.current) return;
    maintained.current = true;
    void maintainProgram();
    // Catch the partner up on anything a failed send missed, and pick up their answer to the invite.
    void syncPartner();
  }, [intake]);

  const ready = !!app && (free || !needIntake || !!intake);
  return (
    <>
      <GlobalEffects settings={app?.raw.settings} />
      {!ready ? (
        <Loading />
      ) : (
        <AppCtx.Provider value={app!}>
          {app!.raw.meta.intake && <ReminderSync app={app!} />}
          {app!.raw.meta.intake && <AccountSync />}
          <LockGate settings={app!.raw.settings} bypass={free}>
            {app!.raw.settings.quickHide && !quiet && <QuickHideButton />}
            {children}
          </LockGate>
        </AppCtx.Provider>
      )}
    </>
  );
}

/** One tap between light and dark. The full choice, including "match the device", is in Settings › Display. */
export function ThemeToggle() {
  const { raw } = useAppData();
  const dark = raw.settings.theme === "dark" || (raw.settings.theme === "system" && typeof document !== "undefined" && document.documentElement.dataset.theme === "dark");
  return (
    <button
      type="button"
      onClick={() => {
        feedback("tap");
        void patchSettings({ theme: dark ? "light" : "dark" });
      }}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="pressable flex h-11 w-11 items-center justify-center rounded-full border-2 border-line bg-surface"
    >
      {dark ? <Sun size={22} weight="fill" color="var(--c-dawn)" aria-hidden /> : <Moon size={22} weight="fill" color="var(--c-tide)" aria-hidden />}
    </button>
  );
}
