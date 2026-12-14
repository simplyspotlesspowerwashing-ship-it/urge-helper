"use client";
import { withBase } from "@/lib/base";
/** Settings: every setting (SPEC.md "Settings and toggles"), partner link, notifications, and data controls. Opened from the gear on Me. */
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ESCALATIONS, type EscalationId } from "@content/lists";
import { BackLink, Button, ButtonLink, Card, Screen, Segmented, Sheet, TextInput, TimeField, Toggle } from "@/components/ui";
import { PinPad } from "@/components/shell";
import { useAccount } from "@/components/account-sync";
import { useAppData } from "@/components/shell";
import { changePace, deleteEverything, restartProgram, setPaused, setTester } from "@/lib/actions";
import { exportAll, importAll, parseBackup } from "@/lib/backup";
import { patchSettings, setMeta } from "@/lib/db";
import type { EventName } from "@/lib/events";
import { setSounds } from "@/lib/feel";
import { encodeSummary, weekSummary } from "@/lib/partner";
import { hashPin, isValidPin } from "@/lib/pin";
import { TRACK_INFO } from "@/lib/plan";
import { TIME_CHOICES } from "@content/program";
import { clock } from "@/lib/appday";
import { skill } from "@/lib/skills";
import { disableNotifications, enableNotifications, pushConfigured, pushSupported } from "@/lib/push";
import type { Settings, Track } from "@/lib/types";

const EVENT_LIST: { name: EventName; what: string }[] = [
  { name: "landing_view", what: "The landing page was opened" },
  { name: "intake_start", what: "Onboarding started" },
  { name: "intake_done", what: "Onboarding finished, with pace and goal" },
  { name: "installed", what: "The app was added to the home screen" },
  { name: "active_day", what: "Still using it on day 1, 2, 3, 7, 14, 30, 60, or 90" },
  { name: "session_done", what: "A session finished, with its number and your rating" },
  { name: "module_done", what: "A module finished" },
  { name: "checkin_done", what: "A morning or evening check-in" },
  { name: "review_done", what: "An urge review, with the skill and how far the urge dropped, in ranges" },
  { name: "slip_protocol_done", what: "The slip protocol finished" },
  { name: "outcome", what: "Score improved, stayed, or rose, at graduation and month 3" },
];

/** A settings section, closed by default: a row with its title and current state; tap to open. */
function DeleteAccountNote() {
  const account = useAccount();
  if (!account) return null;
  return <p className="mt-2 text-[0.9375rem] text-muted">It also signs this device out. Your account&rsquo;s backup stays; sign in again to bring it back, or delete the account on the Account page.</p>;
}

function AccountGroup() {
  const account = useAccount();
  return (
    <Group title="Account" id="account" summary={account ? `Signed in as ${account.email}` : "Not signed in · optional"}>
      <p className="text-[0.9375rem] text-muted">Sign in with Google to back up your progress and move it to a new phone. Optional.</p>
      <ButtonLink href="/account" full tone={account ? "secondary" : "primary"}>
        {account ? "Manage account" : "Sign in with Google"}
      </ButtonLink>
    </Group>
  );
}

function Group({ title, id, summary, children }: { title: string; id?: string; summary?: string; children: ReactNode }) {
  return (
    <details id={id} className="group scroll-mt-4 border-b border-line last:border-b-0">
      <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[1.0625rem] font-bold">{title}</span>
          {summary && <span className="block text-[0.875rem] text-muted">{summary}</span>}
        </span>
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-90" aria-hidden>
          <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="space-y-2 px-5 pb-5">{children}</div>
    </details>
  );
}

export default function SettingsPage() {
  const { raw, d } = useAppData();
  const s = raw.settings;
  const set = (p: Partial<Settings>) => patchSettings(p);
  const [sheet, setSheet] = useState<null | "pin" | "delete" | "partner" | "events" | "pace" | "restart">(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [pendingTrack, setPendingTrack] = useState<Track | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // /settings?tester=1 (or /me?tester=1) turns tester mode on (the one-a-day lock is lifted); ?tester=0 turns it off.
  useEffect(() => {
    const v = new URLSearchParams(location.search).get("tester");
    if (v === "1" || v === "0") void setTester(v === "1");
  }, []);

  // Links like /settings#data open that section and scroll to it.
  useEffect(() => {
    const open = () => {
      const el = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView({ block: "start" });
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const doExport = async () => {
    const data = await exportAll();
    const blob = new Blob([JSON.stringify(data)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `helper-backup-${d.today}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    await setMeta("lastBackupPrompt", d.today);
    setMsg("Backup saved to your downloads.");
  };
  const doImport = async (f: File) => {
    const parsed = parseBackup(await f.text());
    if (typeof parsed === "string") return setMsg(parsed);
    if (!confirm("Replace everything on this device with this backup?")) return;
    await importAll(parsed);
    setMsg("Backup restored.");
  };

  const partnerLink = () => {
    const summary = weekSummary(
      {
        activeDays: d.activeDays,
        checkinDays: raw.checkins.filter((c) => c.kind !== "weekly").map((c) => c.day),
        unitDays: raw.unitLogs.map((u) => u.day),
        slipDays: raw.slips.map((x) => x.day),
        shareLapses: !!s.partner?.shareLapses,
      },
      d.today,
    );
    return `${location.origin}/p#${encodeSummary(summary)}`;
  };
  const sharePartner = async () => {
    const url = partnerLink();
    if (navigator.share) await navigator.share({ url, text: "My week" }).catch(() => undefined);
    else {
      await navigator.clipboard?.writeText(url);
      setMsg("Link copied.");
    }
  };

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/me">Me</BackLink>
      <h1 id="account" className="font-display mt-4 text-[2rem]">Settings</h1>
      <p className="text-muted">Everything stays on this device.</p>
      <Link href="/" className="pressable mt-4 flex min-h-14 items-center justify-between rounded-2xl border-2 border-line bg-surface px-5 font-bold" data-home-link>
        Go to the home page
        <span aria-hidden className="text-muted">›</span>
      </Link>
      {msg && (
        <Card className="mt-4" tint="tide" as="div">
          <p role="status">{msg}</p>
        </Card>
      )}
      <Card className="mt-3 overflow-hidden p-0!">
      <Group title="Program" id="program" summary={`${s.goal === "quit" ? "Quit" : "Cut back"} · ${TRACK_INFO[s.track].name}, ${TRACK_INFO[s.track].weeks} weeks · ${s.dailyMinutes ?? 10} min a day${d.paused ? " · paused" : ""}`}>
        <Segmented
          label="Goal"
          options={[
            { value: "quit" as const, label: "Quit entirely" },
            { value: "cutback" as const, label: "Cut back to a limit" },
          ]}
          value={s.goal}
          onChange={(v) => set({ goal: v })}
        />
        {s.goal === "cutback" && <TextInput label="Your limit" value={s.limit} onChange={(v) => set({ limit: v })} />}
        <Segmented
          label="Time most days"
          options={TIME_CHOICES.map((c) => ({ value: c.value, label: c.label }))}
          value={s.dailyMinutes ?? 10}
          onChange={(v) => set({ dailyMinutes: v })}
        />
        <p className="text-[0.9375rem] text-muted">{TIME_CHOICES.find((c) => c.value === (s.dailyMinutes ?? 10))?.detail} Takes effect from your next session.</p>
        <Segmented
          label="Pace"
          options={(Object.keys(TRACK_INFO) as Track[]).map((t) => ({ value: t, label: `${TRACK_INFO[t].name} ${TRACK_INFO[t].weeks} wk` }))}
          value={s.track}
          onChange={(v) => {
            if (v === s.track) return;
            setPendingTrack(v);
            setSheet("pace");
          }}
        />
        <Toggle label="Pause the course" hint="For travel or illness. Nothing counts as missed; you come back to a 2-minute catch-up." checked={d.paused} onChange={(v) => setPaused(v)} />
        <Toggle label="Tester mode" hint="Opens every level at once so you can try any of them. Levels other than your next one are previews and aren't saved. Turn it off for real use." checked={d.tester} onChange={(v) => setTester(v)} />
        <Button tone="secondary" full onClick={() => setSheet("restart")}>
          Start the program over from Day 1
        </Button>
      </Group>

      <Group title="Content" summary={`${s.tone === "gentle" ? "Gentle" : "Direct"} tone${s.faith ? " · faith reflections" : ""}`}>
        <Segmented
          label="Tone"
          options={[
            { value: "gentle" as const, label: "Gentle" },
            { value: "direct" as const, label: "Direct" },
          ]}
          value={s.tone}
          onChange={(v) => set({ tone: v })}
        />
        <Toggle label="Faith-based reflections" hint="An optional question at the end of each unit." checked={s.faith} onChange={(v) => set({ faith: v })} />
      </Group>

      <Group title="Urge tool" summary={`If it stays strong: ${ESCALATIONS[s.escalation].toLowerCase()}`}>
        <Segmented
          label="When an urge stays strong"
          options={(Object.keys(ESCALATIONS) as EscalationId[]).map((k) => ({ value: k, label: ESCALATIONS[k] }))}
          value={s.escalation}
          onChange={(v) => set({ escalation: v })}
        />
        <Segmented
          label="Skill order"
          options={[
            { value: "auto" as const, label: "Automatic" },
            { value: "manual" as const, label: "Manual" },
          ]}
          value={s.skillOrder}
          onChange={(v) => set({ skillOrder: v, manualOrder: v === "manual" && !s.manualOrder.length ? d.ranked : s.manualOrder })}
        />
        {s.skillOrder === "manual" && <p className="text-sm text-muted">Current order: {d.ranked.map((id) => skill(id).name).join(", ")}.</p>}
      </Group>

      <Group title="Check-ins and reminders" id="reminders" summary={`Morning ${clock(s.morningTime)} · Evening ${clock(s.eveningTime)}${s.buddy ? ` · Buddy: ${s.buddyName.trim() || "Tide"}` : ""}`}>
        <Toggle
          label="Check-in buddy"
          hint="An automated character on your Me tab that nudges you to check in. Its messages are pre-written and chosen on this device. Reminders use its voice too."
          checked={s.buddy}
          onChange={(v) => set({ buddy: v })}
        />
        {s.buddy && <TextInput label="Buddy's name" value={s.buddyName} maxLength={20} placeholder="Tide" onChange={(v) => set({ buddyName: v })} />}
        <div>
          <TimeField label="Morning" value={s.morningTime} onChange={(v) => set({ morningTime: v })} />
          <TimeField label="Evening" value={s.eveningTime} onChange={(v) => set({ eveningTime: v })} />
        </div>
        <Segmented
          label="After the course"
          options={[
            { value: "default" as const, label: "Daily 30 days, then weekly" },
            { value: "daily" as const, label: "Daily" },
            { value: "3x" as const, label: "3x a week" },
            { value: "weekly" as const, label: "Weekly" },
          ]}
          value={s.maintenanceFrequency}
          onChange={(v) => set({ maintenanceFrequency: v })}
        />
        <Toggle label="Risky-window reminder" checked={s.riskyReminder} onChange={(v) => set({ riskyReminder: v })} />
        {s.riskyReminder && (
          <div>
            <TimeField label="From" value={s.riskyStart} onChange={(v) => set({ riskyStart: v, riskyManual: true })} />
            <TimeField label="To" value={s.riskyEnd} onChange={(v) => set({ riskyEnd: v, riskyManual: true })} />
          </div>
        )}
        <Segmented
          label="Notification wording"
          options={[
            { value: "neutral" as const, label: "Neutral" },
            { value: "personal" as const, label: "Personal" },
          ]}
          value={s.wording}
          onChange={(v) => set({ wording: v })}
        />
        {pushSupported() && pushConfigured() ? (
          <Toggle
            label="Notifications"
            checked={s.notifications}
            onChange={async (v) => {
              if (v) {
                const r = await enableNotifications();
                if (r !== "on") setMsg(r === "denied" ? "Notifications are blocked. Allow them in your device settings." : "Notifications couldn't be turned on.");
              } else await disableNotifications();
            }}
          />
        ) : (
          <p className="text-sm text-muted">Reminders need the app saved to your home screen{pushSupported() ? " and a configured reminder service" : ""}.</p>
        )}
        <Toggle label="Milestone notifications" checked={s.milestoneNotifications} onChange={(v) => set({ milestoneNotifications: v })} />
      </Group>

      <Group title="Privacy" summary={[s.discreet && "Discreet", s.pin && "PIN", s.quickHide && "Quick hide"].filter(Boolean).join(" · ") || "Discreet mode, PIN, quick hide"}>
        <Toggle label="Discreet mode" hint="A neutral name and icon on your home screen and in the browser tab." checked={s.discreet} onChange={(v) => set({ discreet: v })} />
        <Toggle
          label="App lock"
          hint="A 4-digit PIN. The urge button still opens without it."
          checked={!!s.pin}
          onChange={(v) => (v ? setSheet("pin") : set({ pin: null }))}
        />
        <Toggle label="Quick hide" hint="A button that jumps to a calculator. Double-tap its display to come back." checked={s.quickHide} onChange={(v) => set({ quickHide: v })} />
        {s.quickHide && <Toggle label="Shake to hide" checked={s.shakeToHide} onChange={(v) => set({ shakeToHide: v })} />}
      </Group>

      <Group title="Support" id="partner" summary={s.partner ? `Partner: ${s.partner.name}` : "Share a weekly summary"}>
        {s.partner ? (
          <>
            <p>
              Partner: <strong>{s.partner.name}</strong>. They see a weekly summary by link: practice days, check-ins, and sessions done. Never details.
            </p>
            <Toggle label="Include slips" hint="Off by default." checked={s.partner.shareLapses} onChange={(v) => set({ partner: { ...s.partner!, shareLapses: v } })} />
            {(
              <div className="grid grid-cols-2 gap-3">
                <Button small tone="secondary" onClick={sharePartner}>
                  Share this week
                </Button>
                <Button small tone="quiet" onClick={() => set({ partner: null })}>
                  Remove partner
                </Button>
              </div>
            )}
          </>
        ) : (
          <>
            <p className="text-muted">Share a weekly summary with someone you trust, by link. Counts only.</p>
            <Button small tone="secondary" onClick={() => setSheet("partner")}>
              Add a partner
            </Button>
          </>
        )}
      </Group>

      <Group title="Display" summary={`${s.theme === "system" ? "System" : s.theme === "dark" ? "Dark" : "Light"} theme`}>
        <Segmented
          label="Theme"
          options={[
            { value: "system" as const, label: "System" },
            { value: "dark" as const, label: "Dark" },
            { value: "light" as const, label: "Light" },
          ]}
          value={s.theme}
          onChange={(v) => set({ theme: v })}
        />
        <Segmented
          label="Text size"
          options={[
            { value: "default" as const, label: "Default" },
            { value: "large" as const, label: "Large" },
            { value: "xl" as const, label: "Extra large" },
          ]}
          value={s.textSize}
          onChange={(v) => set({ textSize: v })}
        />
        <Segmented
          label="Reduce motion"
          options={[
            { value: "device" as const, label: "Follow device" },
            { value: "on" as const, label: "On" },
            { value: "off" as const, label: "Off" },
          ]}
          value={s.reduceMotion}
          onChange={(v) => set({ reduceMotion: v })}
        />
        <Toggle
          label="Sounds"
          checked={s.sounds}
          onChange={(v) => {
            setSounds(v);
            set({ sounds: v });
          }}
        />
      </Group>

      <AccountGroup />

      <Group title="Data" id="data" summary="Backup, import, delete">
        <p className="text-[0.9375rem] text-muted">Your data lives only in this browser. Clearing browser data erases it, so keep a backup.</p>
        <div className="grid grid-cols-2 gap-3">
          <Button small tone="secondary" onClick={doExport}>
            Export
          </Button>
          <Button small tone="secondary" onClick={() => fileRef.current?.click()}>
            Import
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) doImport(f);
            e.target.value = "";
          }}
        />
        <Segmented
          label="Backup reminder"
          options={[
            { value: "monthly" as const, label: "Monthly" },
            { value: "off" as const, label: "Off" },
          ]}
          value={s.backupReminder}
          onChange={(v) => set({ backupReminder: v })}
        />
        <Toggle label="Share anonymous usage counts" hint="No ID, no text, grouped values." checked={s.analytics === true} onChange={(v) => set({ analytics: v })} />
        <Button small tone="quiet" onClick={() => setSheet("events")}>
          See exactly what is counted
        </Button>
        <Button small tone="secondary" className="mt-2" onClick={() => setSheet("delete")}>
          Delete everything
        </Button>
      </Group>
      </Card>

      <p className="mt-8 text-center text-sm text-muted">
        A self-help program, not therapy or a medical device. <Link href="/science" className="underline">Sources</Link>
      </p>

      <Sheet open={sheet === "pace"} onClose={() => setSheet(null)} title="Change pace?">
        <p>
          Switching to {pendingTrack ? TRACK_INFO[pendingTrack].name : ""} keeps everything you&rsquo;ve done and rebuilds the rest of the calendar.
        </p>
        <Button
          full
          className="mt-6"
          onClick={async () => {
            if (pendingTrack) await changePace(pendingTrack);
            setSheet(null);
          }}
        >
          Change pace
        </Button>
      </Sheet>

      <Sheet open={sheet === "restart"} onClose={() => setSheet(null)} title="Start over from Day 1?">
        <p>The program goes back to Day 1. Your check-ins, notes, plans, light, and streak stay as they are.</p>
        <Button
          full
          className="mt-6"
          onClick={async () => {
            await restartProgram();
            setSheet(null);
            setMsg("The program is back at Day 1.");
          }}
        >
          Start over
        </Button>
      </Sheet>

      <Sheet open={sheet === "pin"} onClose={() => setSheet(null)} title="Set a PIN">
        <PinSetter
          onDone={async (pin) => {
            await set({ pin: await hashPin(pin) });
            sessionStorage.setItem("uh-unlocked", "1");
            setSheet(null);
          }}
        />
      </Sheet>

      <PartnerSheet open={sheet === "partner"} onClose={() => setSheet(null)} defaultName={raw.meta.contact?.name ?? ""} />

      <Sheet open={sheet === "events"} onClose={() => setSheet(null)} title="What is counted">
        <p className="text-muted">Only after you say yes. Each count has no ID and no text.</p>
        <ul className="mt-3 space-y-2">
          {EVENT_LIST.map((e) => (
            <li key={e.name}>
              <code className="text-sm">{e.name}</code>
              <p>{e.what}</p>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet open={sheet === "delete"} onClose={() => setSheet(null)} title="Delete everything?">
        <p>This permanently removes every check-in, plan, note, and setting from this device. It can&rsquo;t be undone.</p>
        <DeleteAccountNote />
        <div className="mt-4">
          <TextInput label='Type "delete" to confirm' value={confirmText} onChange={setConfirmText} />
        </div>
        <Button
          full
          tone="ember"
          className="mt-6"
          disabled={confirmText.trim().toLowerCase() !== "delete"}
          onClick={async () => {
            await disableNotifications().catch(() => undefined);
            await deleteEverything();
            // A full load, so nothing from the old session stays in memory.
            window.location.replace(withBase("/"));
          }}
        >
          Delete everything
        </Button>
      </Sheet>
    </Screen>
  );
}

/** Choose a PIN, then type it again. */
function PinSetter({ onDone }: { onDone: (pin: string) => Promise<void> }) {
  const [first, setFirst] = useState<string | null>(null);
  return first === null ? (
    <PinPad
      key="choose"
      inline
      title="Choose 4 digits"
      sub="Write it down somewhere safe. There's no way to recover it without deleting your data."
      onSubmit={async (pin) => {
        if (!isValidPin(pin)) return "Use 4 digits.";
        setFirst(pin);
        return true;
      }}
    />
  ) : (
    <PinPad
      key="confirm"
      inline
      title="Type it again"
      onSubmit={async (pin) => {
        if (pin !== first) {
          setFirst(null);
          return "Those didn't match. Choose again.";
        }
        await onDone(pin);
        return true;
      }}
    />
  );
}

function PartnerSheet({ open, onClose, defaultName }: { open: boolean; onClose: () => void; defaultName: string }) {
  const [name, setName] = useState(defaultName);
  return (
    <Sheet open={open} onClose={onClose} title="Add a partner">
      <p className="text-muted">They get a link you send them each week. Practice days, check-ins, and sessions done. Never lapses unless you turn that on, and never triggers or anything you write.</p>
      <div className="mt-4">
        <TextInput label="Their name (stays on this device)" value={name} onChange={setName} maxLength={60} />
      </div>
      <Button
        full
        className="mt-6"
        disabled={!name.trim()}
        onClick={async () => {
          await patchSettings({ partner: { name: name.trim(), shareLapses: false } });
          onClose();
        }}
      >
        Add
      </Button>
    </Sheet>
  );
}
