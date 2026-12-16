"use client";
/**
 * Accountability partner. Someone the user trusts gets facts only, about a goal the user names
 * their own way, so the partner never needs to know the topic. Silence counts: a day without a
 * check-in sends one heads-up the next day. Loosening anything takes 24 hours.
 * On the static preview there's no server, so the user sends a weekly update themselves.
 */
import { useState } from "react";
import { GOAL_NAMES, SILENCE, SLIP, WEEKLY, type Mail } from "@content/partner";
import { BackLink, Button, Card, Eyebrow, PageTitle, Screen, TextInput, Toggle } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { forgetPartner, partnerAvailable, partnerOp, startPartner, type PartnerMeta, type Share } from "@/lib/partner-client";
import { encodeSummary, weekSummary } from "@/lib/partner";
import { patchSettings } from "@/lib/db";

const STATE_TEXT: Record<PartnerMeta["state"], string> = {
  invited: "Invite sent. Waiting for them to say yes. Nothing is sent to them until they do.",
  active: "Active. They get your weekly note, and a heads-up if you go quiet.",
  declined: "They said no thanks. That's fine. You can ask someone else.",
  stopped: "They stopped the emails. You can ask someone else.",
  ended: "Ended.",
};

const when = (at: number) => new Date(at).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" });

function MailPreview({ mail }: { mail: Mail }) {
  return (
    <div className="rounded-2xl border border-line bg-bg p-4 text-[0.9375rem]">
      <p className="font-semibold">{mail.subject}</p>
      {mail.body.slice(1).map((p) => (
        <p key={p} className="mt-2 text-muted">
          {p}
        </p>
      ))}
    </div>
  );
}

export default function PartnerPage() {
  const { raw } = useAppData();
  const m = raw.meta.partner;
  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/plan">My plan</BackLink>
      <PageTitle sub="Someone in your corner who notices when you go quiet. They only ever see whether you showed up.">Accountability partner</PageTitle>
      {!partnerAvailable() ? <ByHand /> : m && m.state !== "ended" ? <Status m={m} /> : <Setup defaultUser="" defaultPartner={raw.meta.contact?.name ?? ""} prior={m} />}
      <Card className="mt-6">
        <h2 className="font-semibold">Why this works</h2>
        <p className="mt-2 text-[0.9375rem]">
          Accountability you have to start yourself fails at the moment it matters, because the part of you that would start it isn&rsquo;t in charge then. Here, silence is what speaks: if you don&rsquo;t show up, someone notices. Programs where a real person checks in keep people going longer than apps on their own.
        </p>
        <p className="mt-2 text-[0.9375rem]">Your partner never sees what you write, why you&rsquo;re here, or this app&rsquo;s name. Being honest about a rough night is never held against you: it earns the same light as a good one.</p>
      </Card>
    </Screen>
  );
}

function Setup({ defaultUser, defaultPartner, prior }: { defaultUser: string; defaultPartner: string; prior: PartnerMeta | undefined }) {
  const [user, setUser] = useState(defaultUser);
  const [partner, setPartner] = useState(prior?.state === "ended" ? "" : defaultPartner);
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState<string>(GOAL_NAMES[0]);
  const [own, setOwn] = useState("");
  const [share, setShare] = useState<Share>({ silence: true, slip: false, reward: true });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const goalText = (goal === "own" ? own : goal).trim();
  const v = { user: user.trim() || "You", partner: partner.trim() || "Alex", goal: goalText || "your goal" };
  const ok = user.trim() && partner.trim() && /^\S+@\S+\.\S{2,}$/.test(email.trim()) && goalText;
  return (
    <div data-partner-setup>
      <Card className="mt-4">
        <Eyebrow>1 · Who</Eyebrow>
        <p className="mt-1 mb-3 text-[0.9375rem] text-muted">Someone who&rsquo;d be glad to help: a friend, a brother or sister, your partner. They don&rsquo;t need to know any details.</p>
        <TextInput label="Their first name" value={partner} onChange={setPartner} maxLength={40} />
        <TextInput label="Their email" value={email} onChange={setEmail} type="email" maxLength={254} autoComplete="off" />
        <TextInput label="Your name, as they know you" value={user} onChange={setUser} maxLength={40} />
      </Card>

      <Card className="mt-4">
        <Eyebrow>2 · Name the goal your way</Eyebrow>
        <p className="mt-1 mb-3 text-[0.9375rem] text-muted">This is the only thing they&rsquo;ll know about what you&rsquo;re working on. Keep it as general as you like.</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Goal">
          {[...GOAL_NAMES, "own"].map((g) => (
            <button
              key={g}
              type="button"
              role="radio"
              aria-checked={goal === g}
              onClick={() => setGoal(g)}
              className={`pressable min-h-11 rounded-full border-2 px-4 py-2 text-[0.9375rem] font-semibold ${goal === g ? "border-tide bg-tide text-on-tide" : "border-line bg-surface"}`}
            >
              {g === "own" ? "My own words" : g}
            </button>
          ))}
        </div>
        {goal === "own" && (
          <div className="mt-3">
            <TextInput label="Your words" value={own} onChange={setOwn} maxLength={60} placeholder="e.g. my evenings-back goal" />
          </div>
        )}
      </Card>

      <Card className="mt-4">
        <Eyebrow>3 · What they get</Eyebrow>
        <p className="mt-1 mb-2 text-[0.9375rem]">
          <strong>Every week:</strong> how many days you checked in, and how many hard moments you got through.
        </p>
        <Toggle label="A heads-up if you go quiet" hint="If a whole day passes with no check-in, they get one note the next day at noon. It's the part that makes this work." checked={share.silence} onChange={(x) => setShare({ ...share, silence: x })} />
        <Toggle label="A note when you report a rough night" hint="Off by default. Only that it happened, never details." checked={share.slip} onChange={(x) => setShare({ ...share, slip: x })} />
        <Toggle label="A note when you reach your reward" checked={share.reward} onChange={(x) => setShare({ ...share, reward: x })} />
        <details className="mt-2">
          <summary className="min-h-11 cursor-pointer py-2 font-semibold text-tide-ink">See exactly what they&rsquo;ll read</summary>
          <div className="mt-2 space-y-3">
            <MailPreview mail={WEEKLY(v, { days: 5, urges: 2, slips: share.slip ? 1 : null })} />
            {share.silence && <MailPreview mail={SILENCE(v, { since: "Tuesday" })} />}
            {share.slip && <MailPreview mail={SLIP(v)} />}
          </div>
        </details>
      </Card>

      <Card className="mt-4" tint="tide">
        <h2 className="font-semibold">Your side: check in once a day</h2>
        <p className="mt-1 text-[0.9375rem]">The evening check-in counts, and so does a lesson, the Urge tool, or answering a check-in notification. About 30 seconds. Turning anything off, or ending this, takes 24 hours, so it can&rsquo;t be switched off in the middle of an urge.</p>
      </Card>

      {err && (
        <p role="alert" className="mt-4 font-semibold text-ember-ink">
          {err}
        </p>
      )}
      <Button
        full
        className="mt-6"
        disabled={!ok || busy}
        onClick={async () => {
          setBusy(true);
          setErr(null);
          try {
            if (prior) await forgetPartner();
            await startPartner({ user: user.trim(), partner: partner.trim(), email: email.trim(), goal: goalText, share });
          } catch (e) {
            setErr((e as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Sending…" : `Send ${partner.trim() || "them"} the invite`}
      </Button>
    </div>
  );
}

function Status({ m }: { m: PartnerMeta }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const run = async (f: () => Promise<unknown>, done?: string) => {
    setBusy(true);
    setMsg(null);
    try {
      await f();
      if (done) setMsg(done);
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const over = m.state === "declined" || m.state === "stopped";
  const toggle = (k: keyof Share) => (x: boolean) => run(() => partnerOp("share", { share: { ...(m.pending?.kind === "share" && m.pending.share ? m.pending.share : m.share), [k]: x } }));
  const shown = m.pending?.kind === "share" && m.pending.share ? m.pending.share : m.share;
  return (
    <div data-partner-status={m.state}>
      <Card className="mt-4">
        <p className="text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">Your partner</p>
        <h2 className="font-display mt-1 text-[1.5rem]">{m.partner}</h2>
        <p className="text-[0.9375rem] text-muted">
          {m.email} · &ldquo;{m.goal}&rdquo;
        </p>
        <p className="mt-3">{STATE_TEXT[m.state]}</p>
        {m.state === "invited" && (
          <Button small tone="secondary" className="mt-3" disabled={busy} onClick={() => run(() => partnerOp("resend"), "Sent again.")}>
            Send the invite again
          </Button>
        )}
        {over && (
          <Button small className="mt-3" onClick={() => run(forgetPartner)}>
            Ask someone else
          </Button>
        )}
      </Card>

      {!over && (
        <Card className="mt-4">
          <h2 className="font-semibold">What they get</h2>
          <p className="mt-1 mb-2 text-[0.9375rem]">A weekly note, always.</p>
          <Toggle label="A heads-up if you go quiet" checked={shown.silence} onChange={toggle("silence")} />
          <Toggle label="A note when you report a rough night" checked={shown.slip} onChange={toggle("slip")} />
          <Toggle label="A note when you reach your reward" checked={shown.reward} onChange={toggle("reward")} />
          {m.pending && (
            <div className="mt-3 rounded-2xl bg-dawn-soft p-4 text-[0.9375rem]" data-partner-pending>
              <p>
                {m.pending.kind === "end" ? `Ending on ${when(m.pending.at)}. ${m.partner} will be told it stopped.` : `Your change takes effect on ${when(m.pending.at)}.`} Changes that loosen this wait 24 hours.
              </p>
              <button type="button" className="mt-1 min-h-11 font-semibold text-tide-ink" disabled={busy} onClick={() => run(() => partnerOp("cancel"), "Cancelled. Nothing changed.")}>
                Cancel the change
              </button>
            </div>
          )}
          {m.pending?.kind !== "end" && (
            <Button small tone="quiet" className="mt-4" disabled={busy} onClick={() => run(() => partnerOp("end"))}>
              End partner notes
            </Button>
          )}
        </Card>
      )}
      {msg && (
        <p role="status" className="mt-4 font-semibold">
          {msg}
        </p>
      )}
    </div>
  );
}

/** No server (the static preview): the user sends this week's update themselves. */
function ByHand() {
  const { raw, d } = useAppData();
  const s = raw.settings;
  const [name, setName] = useState(s.partner?.name ?? raw.meta.contact?.name ?? "");
  const [msg, setMsg] = useState<string | null>(null);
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
  const text = `This week I checked in on ${summary.p} of 7 days.`;
  const share = async () => {
    const url = `${location.origin}${location.pathname.replace(/\/partner\/?$/, "")}/p#${encodeSummary(summary)}`;
    if (navigator.share) await navigator.share({ text, url }).catch(() => undefined);
    else {
      await navigator.clipboard?.writeText(`${text} ${url}`);
      setMsg("Copied. Paste it into a message.");
    }
  };
  return (
    <div data-partner-byhand>
      <Card className="mt-4" tint="dawn">
        <p className="text-[0.9375rem]">Automatic partner emails need the app&rsquo;s server, which this preview doesn&rsquo;t have. You can still send this week&rsquo;s update yourself: counts only, never details.</p>
      </Card>
      <Card className="mt-4">
        <TextInput label="Who gets your weekly update" value={name} onChange={setName} maxLength={40} />
        <Toggle label="Include rough nights" hint="Off by default." checked={!!s.partner?.shareLapses} onChange={(v) => patchSettings({ partner: { name: name.trim() || "Partner", shareLapses: v } })} />
        <p className="mt-2 text-[0.9375rem]">&ldquo;{text}&rdquo;</p>
        <Button
          className="mt-4"
          disabled={!name.trim()}
          onClick={async () => {
            await patchSettings({ partner: { name: name.trim(), shareLapses: !!s.partner?.shareLapses } });
            await share();
          }}
        >
          Send this week&rsquo;s update
        </Button>
        {msg && <p className="mt-3 font-semibold">{msg}</p>}
      </Card>
    </div>
  );
}
