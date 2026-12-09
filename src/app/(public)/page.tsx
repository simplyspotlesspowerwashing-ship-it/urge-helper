import Link from "next/link";
import type { ReactNode } from "react";
import { IconBrain, IconCloudOff, IconEyeOff, IconFlask, IconTarget, IconTrash, IconUserOff, IconWifiOff } from "@tabler/icons-react";
import { LANDING } from "@content/landing";
import { Milo } from "@/components/art";
import { DawnHero } from "./dawn-hero";
import { PathNode } from "@/components/path";
import { UNIT_COLORS } from "@/lib/unit-colors";
import { LandingClient } from "./landing-client";

const cta =
  "pressable font-display inline-flex min-h-14 items-center justify-center rounded-[var(--radius-btn)] bg-tide px-10 text-[1.1875rem] font-extrabold text-on-tide [--edge:var(--c-tide-edge)]";

export default function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-text">
      <main id="main">
        <DawnHero />

        <LandingClient />

        {/* How it works: three steps, each with a small picture of the real screen element. */}
        <section id="how" className="scroll-mt-[72px] bg-course py-16" aria-labelledby="how-h">
          <div className="mx-auto max-w-6xl px-5">
            <h2 id="how-h" className="text-center text-[2rem]">
              How it works
            </h2>
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              <Step n={1} title={LANDING.steps[0].title} body={LANDING.steps[0].body} art={<QuizArt />} />
              <Step n={2} title={LANDING.steps[1].title} body={LANDING.steps[1].body} art={<PathArt />} />
              <Step n={3} title={LANDING.steps[2].title} body={LANDING.steps[2].body} art={<UrgeArt />} full />
            </ol>
          </div>
        </section>

        {/* Slips line, with Milo. */}
        <section className="mx-auto max-w-3xl px-5 py-16">
          <div className="flex flex-col items-center gap-5 rounded-[var(--radius-card)] bg-dawn-soft p-7 text-center sm:flex-row sm:text-left">
            <Milo pose="cheer" size={96} />
            <p className="font-display text-[1.375rem] leading-snug">{LANDING.slips}</p>
          </div>
        </section>

        {/* Science: three cards, then the full page. */}
        <section className="mx-auto max-w-6xl px-5 pb-16" aria-labelledby="sci">
          <h2 id="sci" className="text-center text-[2rem]">
            Built on what works
          </h2>
          <p className="mx-auto mt-3 max-w-[40rem] text-center text-muted">{LANDING.science}</p>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <Fact icon={<IconFlask size={26} />} color={UNIT_COLORS[0]} big="6 units" title="The best-tested online program">
              Its structure comes from Hands-off, the online program for problematic porn use with the strongest trial result. In that trial most people quit early, so this app adds short daily
              levels, reminders, and progress you can see.
            </Fact>
            <Fact icon={<IconTarget size={26} />} color={UNIT_COLORS[1]} big="94 studies" title="If-then plans">
              Deciding ahead &ldquo;if this happens, then I&rsquo;ll do that&rdquo; has a medium-to-large effect across 94 studies. The course helps you build yours.
            </Fact>
            <Fact icon={<IconBrain size={26} />} color={UNIT_COLORS[2]} big="CBT" title="Skills you practise calm">
              Chain analysis, urge surfing, and values work from CBT, mindfulness, and ACT. You practise each one before you need it.
            </Fact>
          </div>
          <p className="mt-8 text-center">
            <Link href="/science" className="inline-flex min-h-12 items-center font-semibold text-tide-ink underline underline-offset-4">
              {LANDING.scienceLink}: every method and every source
            </Link>
          </p>
        </section>

        {/* Privacy: four tiles. */}
        <section className="bg-surface py-16" aria-labelledby="privacy">
          <div className="mx-auto max-w-6xl px-5">
            <h2 id="privacy" className="text-center text-[2rem]">
              Private by design
            </h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Tile icon={<IconUserOff size={26} />} title="No account">
                No email, no phone number, no sign-up.
              </Tile>
              <Tile icon={<IconCloudOff size={26} />} title="Stays on your device">
                Everything you enter is stored here. Nothing is uploaded.
              </Tile>
              <Tile icon={<IconEyeOff size={26} />} title="Discreet">
                On your home screen it&rsquo;s just &ldquo;Helper&rdquo; with a leaf.
              </Tile>
              <Tile icon={<IconTrash size={26} />} title="Yours to delete">
                Export or erase everything in two taps. No ads, no trackers.
              </Tile>
            </ul>
          </div>
        </section>

        {/* Final call. */}
        <section className="mx-auto max-w-3xl px-5 py-16 text-center">
          <h2 className="text-[2rem]">Start with a few questions.</h2>
          <p className="mx-auto mt-3 max-w-[32rem] text-muted">About 8 minutes. You get a plan of 4, 6, or 10 weeks that fits your pattern.</p>
          <Link href="/onboarding" className={`${cta} mt-7`}>
            {LANDING.start}
          </Link>
          <p className="mx-auto mt-8 max-w-[34rem] text-[0.875rem] text-muted">{LANDING.notTherapy}</p>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-5 py-6 text-[0.875rem] text-muted">
          <Link href="/science" className="underline underline-offset-4">
            Science
          </Link>
          <Link href="/help" className="underline underline-offset-4">
            Help and crisis lines
          </Link>
          <span className="inline-flex items-center gap-1">
            <IconWifiOff size={16} aria-hidden /> Works offline. No cookies. No trackers.
          </span>
        </div>
      </footer>
    </div>
  );
}

function Step({ n, title, body, art, full }: { n: number; title: string; body: string; art: ReactNode; full?: boolean }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-[var(--radius-card)] border-2 border-line bg-surface">
      <div className={`flex h-52 items-center justify-center bg-bg ${full ? "" : "px-6"}`}>{art}</div>
      <div className="p-6">
        <p className="text-[0.8125rem] font-extrabold tracking-wider text-tide-ink uppercase">Step {n}</p>
        <h3 className="mt-1 text-[1.375rem]">{title}</h3>
        <p className="mt-2 text-muted">{body}</p>
      </div>
    </li>
  );
}

function Fact({ icon, color, big, title, children }: { icon: ReactNode; color: string; big: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border-2 border-line bg-surface p-6">
      <span className="flex h-12 w-12 items-center justify-center rounded-full text-white" style={{ background: color }}>
        {icon}
      </span>
      <p className="font-display mt-4 text-[2rem] leading-none" style={{ color }}>
        {big}
      </p>
      <h3 className="mt-2 text-xl">{title}</h3>
      <p className="mt-2 text-[0.9375rem] text-muted">{children}</p>
    </div>
  );
}

function Tile({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="rounded-[var(--radius-card)] bg-bg p-5">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-tide-soft text-tide-ink">{icon}</span>
      <h3 className="mt-3 text-lg">{title}</h3>
      <p className="mt-1 text-[0.9375rem] text-muted">{children}</p>
    </li>
  );
}

/* Small pictures of the real screen elements. Decorative: the step text says the same thing. */

function QuizArt() {
  return (
    <div className="w-full max-w-[15rem]" aria-hidden>
      <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full w-2/5 rounded-full bg-tide" />
      </div>
      <p className="font-display mt-3 text-[1rem] leading-tight">How risky does today look?</p>
      {["Calm", "A few risky moments", "Risky"].map((t, i) => (
        <div
          key={t}
          className={`mt-2 rounded-xl border-2 px-3 py-1.5 text-[0.8125rem] font-semibold ${i === 1 ? "border-tide bg-tide-soft text-tide-ink" : "border-line bg-surface"}`}
          style={{ boxShadow: `0 3px 0 0 ${i === 1 ? "var(--c-tide)" : "var(--c-line)"}` }}
        >
          {t}
        </div>
      ))}
    </div>
  );
}

function PathArt() {
  return (
    <div className="flex items-center gap-5 pt-10" aria-hidden>
      <span className="-translate-y-4">
        <PathNode state="done" color={UNIT_COLORS[0]} icon="lesson" label="" size={52} />
      </span>
      <span className="translate-y-3">
        <PathNode state="current" color={UNIT_COLORS[0]} icon="lesson" label="" size={62} bubble="START" />
      </span>
      <span className="-translate-y-4">
        <PathNode state="locked" color={UNIT_COLORS[0]} icon="lesson" label="" size={52} />
      </span>
    </div>
  );
}

function UrgeArt() {
  // Two copies of the wave side by side, scrolled by half their width, loop seamlessly.
  const wave = (y: number, amp: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x < 640; x += 80) d += ` q20 ${-amp} 40 0 t40 0`;
    return `${d} V160 H0 Z`;
  };
  return (
    <div className="relative h-full w-full overflow-hidden" aria-hidden>
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, #cfe3f0, #f3ddb8 70%, #f6c38a)" }} />
      <div className="absolute top-6 right-8 h-12 w-12 rounded-full bg-[#f7c552]" />
      <svg className="anim-wave-slow absolute bottom-0 left-0 h-[46%] w-[200%]" viewBox="0 0 640 160" preserveAspectRatio="none">
        <path d={wave(40, 22)} fill="#8bd3c6" />
      </svg>
      <div className="anim-surf absolute bottom-[26%] left-[30%]">
        <Milo pose="surfing" size={92} />
      </div>
      <svg className="anim-wave-fast absolute bottom-0 left-0 h-[30%] w-[200%]" viewBox="0 0 640 160" preserveAspectRatio="none">
        <path d={wave(50, 26)} fill="#1f8a7a" />
      </svg>
      <span
        className="font-display absolute right-4 bottom-3 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[0.9375rem] font-extrabold text-white"
        style={{ background: "var(--c-ember)", boxShadow: "0 4px 0 0 color-mix(in oklab, var(--c-ember) 70%, black)" }}
      >
        Urge
      </span>
    </div>
  );
}
