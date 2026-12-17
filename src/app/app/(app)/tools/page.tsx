"use client";
/** Skills library: every skill, its unlock, personal success rate, practice mode, favorite and hide. */
import { useState } from "react";
import { PLACES } from "@content/course";
import type { ModuleNumber } from "@content/types";
import { IconEye, IconEyeOff, IconStar, IconStarFilled } from "@tabler/icons-react";
import { BackLink, Button, Card, PageTitle, Screen } from "@/components/ui";
import { SkillRunner } from "@/components/skill-runner";
import { PhotoBand } from "@/components/photo-backdrop";
import { CALM_SKILLS as CALM } from "@/lib/skills";
import { useAppData } from "@/components/shell";
import { logPractice } from "@/lib/actions";
import { updateMeta } from "@/lib/db";
import { matchPlan } from "@/lib/derive";
import { feedback } from "@/lib/feel";
import { useQueryParam } from "@/lib/hooks";
import { inRotation, SKILLS, skill } from "@/lib/skills";
import type { SkillId } from "@/lib/types";

const UNLOCK_TEXT = (s: (typeof SKILLS)[number]) =>
  s.unlock.type === "day1" ? "Available from day 1" : s.unlock.type === "maintenance" ? "Unlocks after graduation" : `Unlocks at ${PLACES[s.unlock.module as ModuleNumber].place}, lesson ${s.unlock.session}`;

export default function Tools() {
  const { raw, d, now } = useAppData();
  const q = useQueryParam("practice") as SkillId | null;
  const [running, setRunning] = useState<SkillId | null>(() => (q && SKILLS.some((s) => s.id === q) && d.unlocked(q) ? q : null));
  const [done, setDone] = useState<SkillId | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const favorites = raw.meta.favoriteSkills ?? [];
  const hidden = raw.meta.hiddenSkills ?? [];
  const toggle = (key: "favoriteSkills" | "hiddenSkills", id: SkillId) =>
    updateMeta(key, (prev) => (prev?.includes(id) ? prev.filter((x) => x !== id) : [...(prev ?? []), id]));

  if (running) {
    return (
      <Screen className="pt-4 pb-16">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted">Practice · {skill(running).name}</span>
          <button className="min-h-12 px-2 text-muted underline-offset-4 hover:underline" onClick={() => setRunning(null)}>
            Close
          </button>
        </div>
        {CALM.has(running) && <PhotoBand className="mt-4" />}
        <div className="mt-6">
          <SkillRunner
            id={running}
            practice
            ctx={{ meta: raw.meta }}
            plan={matchPlan(raw.plans, now)}
            onDone={async () => {
              await logPractice(running);
              feedback("done");
              setDone(running);
              setRunning(null);
            }}
          />
        </div>
      </Screen>
    );
  }

  const list = [...SKILLS].sort((a, b) => Number(favorites.includes(b.id)) - Number(favorites.includes(a.id)));
  const visible = list.filter((s) => showHidden || !hidden.includes(s.id));

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/app/explore">Explore</BackLink>
      <PageTitle sub="How each skill has worked for you. Star the ones you like; hide the ones you don't, and the Urge button stops offering them.">Your skills</PageTitle>
      {done && (
        <Card tint="tide" className="mt-4" as="div">
          <p role="status">
            Practice logged: {skill(done).name}. {d.stats[done].practices + 0 >= 2 && skill(done).reviewable ? "It's in your urge review rotation." : ""}
          </p>
        </Card>
      )}
      <ul className="mt-6 space-y-3">
        {visible.map((s) => {
          const unlocked = d.unlocked(s.id);
          const st = d.stats[s.id];
          const fav = favorites.includes(s.id);
          const hid = hidden.includes(s.id);
          const rotation = s.reviewable && inRotation(s.id, st, unlocked) && !hid;
          return (
            <li key={s.id}>
              <Card className={unlocked ? "" : "opacity-70"}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg">{s.name}</h2>
                    <p className="text-[0.9375rem] text-muted">
                      {s.what}. {s.length}.
                    </p>
                  </div>
                  <div className="flex shrink-0">
                    <button type="button" aria-pressed={fav} aria-label={fav ? `Remove ${s.name} from favorites` : `Favorite ${s.name}`} className="flex h-12 w-12 items-center justify-center text-dawn-ink" onClick={() => toggle("favoriteSkills", s.id)}>
                      {fav ? <IconStarFilled size={22} /> : <IconStar size={22} />}
                    </button>
                    <button type="button" aria-pressed={hid} aria-label={hid ? `Show ${s.name}` : `Hide ${s.name}`} className="flex h-12 w-12 items-center justify-center text-muted" onClick={() => toggle("hiddenSkills", s.id)}>
                      {hid ? <IconEyeOff size={22} /> : <IconEye size={22} />}
                    </button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-muted">
                  {unlocked
                    ? [
                        st.uses ? `Worked ${st.successes} of ${st.uses} times in urge reviews` : null,
                        st.practices ? `${st.practices} ${st.practices === 1 ? "practice" : "practices"}` : null,
                        rotation ? "In your review rotation" : s.reviewable ? "Joins the review rotation after 2 practices" : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")
                    : UNLOCK_TEXT(s)}
                </p>
                <p className="mt-1 text-xs text-muted">Evidence: {s.evidence}</p>
                {unlocked && (
                  <Button small tone="secondary" className="mt-3" onClick={() => setRunning(s.id)}>
                    Practice
                  </Button>
                )}
              </Card>
            </li>
          );
        })}
      </ul>
      {hidden.length > 0 && (
        <Button tone="quiet" className="mt-4" onClick={() => setShowHidden(!showHidden)}>
          {showHidden ? "Hide hidden skills" : `Show ${hidden.length} hidden`}
        </Button>
      )}
    </Screen>
  );
}
