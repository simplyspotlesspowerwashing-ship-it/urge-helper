"use client";
import { withBase } from "@/lib/base";
/** Me: every setting (SPEC.md "Settings and toggles"), partner link, notifications, and data controls. */
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ESCALATIONS, type EscalationId } from "@content/lists";
import { Button, ButtonLink, Card, Screen, Segmented, Sheet, TextInput, TimeField, Toggle } from "@/components/ui";
import { PinPad } from "@/components/shell";
import { Home } from "@/components/home";
import { useAppData } from "@/components/shell";
import { changePace, deleteEverything, setPaused } from "@/lib/actions";
import { exportAll, importAll, parseBackup } from "@/lib/backup";
import { patchSettings, setMeta } from "@/lib/db";
import type { EventName } from "@/lib/events";
import { setSounds } from "@/lib/feel";
import { encodeSummary, weekSummary } from "@/lib/partner";
import { hashPin, isValidPin } from "@/lib/pin";
import { TRACK_INFO } from "@/lib/plan";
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

function Group({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-8 scroll-mt-4">
      <h2 className="font-display mb-2 text-[1.25rem]">{title}</h2>
      <Card>
        <div className="space-y-2">{children}</div>
      </Card>
    </section>
  );
}

export default function Me() {
  const { raw, d } = useAppData();
  const s = raw.settings;
  const set = (p: Partial<Settings>) => patchSettings(p);
  const [sheet, setSheet] = useState<null | "pin" | "delete" | "partner" | "events" | "pace">(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [pendingTrack, setPendingTrack] = useState<Track | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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
      <Home part="checkins" />
      <h2 id="account" className="font-display mt-10 scroll-mt-4 text-[1.75rem]">Account</h2>
      <p className="text-muted">Everything stays on this device.</p>
      {msg && (
        <Card className="mt-4" tint="tide" as="div">
          <p role="status">{msg}</p>
        </Card>
      )}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <ButtonLink href="/plan" tone="secondary">
          My plan
        </ButtonLink>
        <ButtonLink href="/help" tone="secondary">
          Help
        </ButtonLink>
        <ButtonLink href="/learn" tone="secondary">
          Reread lessons
        </ButtonLink>
        <ButtonLink href="/science" tone="secondary">
          The science
        </ButtonLink>
      </div>

      <Group title="Program" id="program">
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
          label="Pace"
          options={(Object.keys(TRACK_INFO) as Track[]).map((t) => ({ value: t, label: `${TRACK_INFO[t].name} ${TRACK_INFO[t].weeks} wk` }))}
          value={s.track}
          onChange={(v) => {
            if (v === s.track) return;
            setPendingTrack(v);
            setSheet("pace");
          }}
        />
        <Segmented
          label="Daily time"
          options={[
            { value: 5 as const, label: "5 min" },
            { value: 10 as const, label: "10 min" },
          ]}
          value={s.dailyMinutes}
          onChange={(v) => set({ dailyMinutes: v })}
        />
        <Toggle label="Pause the course" hint="For travel or illness. Nothing counts as missed; you come back to a 2-minute catch-up." checked={d.paused} onChange={(v) => setPaused(v)} />
      </Group>

      <Group title="Content">
        <Segmented
          label="Tone"
          options={[
            { value: "gentle" as const, label: "Gentle" },
            { value: "direct" as const, label: "Direct" },
          ]}
          value={s.tone}
          onChange={(v) => set({ tone: v })}
        />
        <Toggle label="Faith-based reflections" hint="An optional question at the end of each module." checked={s.faith} onChange={(v) => set({ faith: v })} />
        <Toggle label="Show Milo" checked={s.milo} onChange={(v) => set({ milo: v })} />
      </Group>

      <Group title="Urge tool">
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
        <Segmented
          label="Move step"
          options={[
            { value: 20 as const, label: "20 sec" },
            { value: 60 as const, label: "60 sec" },
            { value: 0 as const, label: "Skip" },
          ]}
          value={s.moveLength}
          onChange={(v) => set({ moveLength: v })}
        />
      </Group>

      <Group title="Check-ins and reminders">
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

      <Group title="Privacy">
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

      <Group title="Support" id="partner">
        {s.partner ? (
          <>
            <p>
              Partner: <strong>{s.partner.name}</strong>. They see a weekly summary by link: practice days, check-ins, sessions. Never details.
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

      <Group title="Display">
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

      <Group title="Data" id="data">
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
      <p className="text-muted">They get a link you send them each week. Practice days, check-ins, and sessions. Never lapses unless you turn that on, never triggers or text.</p>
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
