"use client";
/** Practice one coping skill from Explore: why it works, when to use it, then the exercise itself. */
import { useEffect, useState } from "react";
import { COPING, READS } from "@content/explore";
import Link from "next/link";
import { BackLink, Button, Card, Empty, Screen } from "@/components/ui";
import { SkillRunner } from "@/components/skill-runner";
import { PhotoBand } from "@/components/photo-backdrop";
import { CALM_SKILLS as CALM } from "@/lib/skills";
import { useAppData } from "@/components/shell";
import { logPractice } from "@/lib/actions";
import { matchPlan } from "@/lib/derive";
import { feedback } from "@/lib/feel";
import { useQueryParam } from "@/lib/hooks";
import { markDone } from "@/lib/explore";
import { UpNext } from "@/components/explore-item";
import { skill } from "@/lib/skills";

export default function ExplorePractice() {
  const { raw, now } = useAppData();
  const id = useQueryParam("id") ?? "";
  const c = COPING.find((x) => x.id === id);
  const [stage, setStage] = useState<"about" | "running" | "done">("about");
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [stage]);

  if (!c) {
    return (
      <Screen className="pt-6 pb-40">
        <BackLink href="/app/explore">Explore</BackLink>
        <Empty title="That skill isn't here">Every skill is listed in Explore.</Empty>
      </Screen>
    );
  }
  const s = skill(c.id);
  const related = READS.filter((r) => r.tryIt?.skill === c.id).slice(0, 2);

  if (stage === "running") {
    return (
      <Screen className="pt-4 pb-16">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Practice · {s.name}</span>
          <button className="min-h-12 px-2 text-muted underline-offset-4 hover:underline" onClick={() => setStage("about")}>
            Close
          </button>
        </div>
        {CALM.has(c.id) && <PhotoBand className="mt-4" />}
        <div className="mt-6">
          <SkillRunner
            id={c.id}
            practice
            ctx={{ meta: raw.meta }}
            plan={matchPlan(raw.plans, now)}
            onDone={async () => {
              await logPractice(c.id);
              markDone(`practice:${c.id}`);
              feedback("done");
              setStage("done");
            }}
          />
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/explore">Explore</BackLink>
      <p className="text-[0.8125rem] font-semibold text-muted">Coping skill · {s.length}</p>
      <h1 className="mt-1 text-[2rem] leading-tight">{s.name}</h1>
      <p className="mt-2 text-[1.0625rem]">{s.what}.</p>

      {stage === "done" && (
        <Card tint="tide" className="mt-5" as="div">
          <p role="status">Practice logged. Each practice makes it easier to reach for when an urge comes.</p>
        </Card>
      )}

      <div className="mt-6 space-y-4">
        <Card as="div">
          <h2 className="text-[1.0625rem]">Why it works</h2>
          <p className="mt-1">{c.why}</p>
          {c.source && (
            <p className="mt-2 text-[0.8125rem] text-muted">
              Source:{" "}
              <a href={c.source.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {c.source.label}
              </a>
            </p>
          )}
        </Card>
        <Card as="div">
          <h2 className="text-[1.0625rem]">When to use it</h2>
          <p className="mt-1">{c.when}</p>
        </Card>
      </div>

      <Button full className="mt-6" onClick={() => setStage("running")}>
        {stage === "done" ? "Practice again" : "Start practice"}
      </Button>

      {stage === "done" && <UpNext after={`practice:${c.id}`} />}

      {related.length > 0 && (
        <section aria-labelledby="related" className="mt-10">
          <h2 id="related" className="text-[1.25rem]">
            Read more
          </h2>
          <div className="mt-3 space-y-3">
            {related.map((r) => (
              <Link key={r.id} href={`/app/explore/read?id=${r.id}`} className="block rounded-[var(--radius-card)] bg-surface p-4">
                <span className="font-display block text-[1.0625rem] leading-snug">{r.title}</span>
                <span className="mt-1 block text-[0.875rem] text-muted">{r.teaser}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </Screen>
  );
}
