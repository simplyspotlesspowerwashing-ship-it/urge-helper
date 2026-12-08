"use client";
/** Learn library: every lesson unlocked so far, searchable. */
import { useEffect, useMemo, useState } from "react";
import { ALL_SESSIONS, getModule, getSession, lessonParagraphs, PLACES } from "@content/course";
import { BackLink, Card, Empty, PageTitle, Screen, TextInput } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { useClientValue } from "@/lib/hooks";

export default function Learn() {
  const { d } = useAppData();
  const [q, setQ] = useState("");
  const hash = useClientValue(() => window.location.hash.slice(1), "");
  const [picked, setOpen] = useState<string | null | undefined>(undefined);
  const open = picked === undefined ? hash || null : picked;
  const unlocked = useMemo(() => {
    const all = [...ALL_SESSIONS];
    if (d.doneSessions.has("5.6")) all.push(getSession(5, 6));
    return all.filter((s) => d.doneSessions.has(`${s.module}.${s.n}`));
  }, [d.doneSessions]);
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (h) requestAnimationFrame(() => document.getElementById(h)?.scrollIntoView({ block: "start" }));
  }, []);
  const term = q.trim().toLowerCase();
  const shown = term ? unlocked.filter((s) => `${s.title} ${s.lesson} ${s.exercise}`.toLowerCase().includes(term)) : unlocked;

  return (
    <Screen className="pt-6 pb-40">
      <BackLink href="/course">Course</BackLink>
      <PageTitle sub="Every lesson you've reached, to read again.">Learn</PageTitle>
      {unlocked.length === 0 ? (
        <Empty title="Nothing here yet">Lessons appear here after you finish them.</Empty>
      ) : (
        <>
          <div className="mt-4">
            <TextInput label="Search lessons" value={q} onChange={setQ} type="search" />
          </div>
          {shown.length === 0 && <p className="mt-6 text-muted">No lesson mentions &ldquo;{q}&rdquo;.</p>}
          <ul className="mt-6 space-y-3">
            {shown.map((s) => {
              const isOpen = open === s.id || !!term;
              return (
                <li key={s.id} id={s.id} className="scroll-mt-4">
                  <Card>
                    <button type="button" aria-expanded={isOpen} className="w-full text-left" onClick={() => setOpen(isOpen && !term ? null : s.id)}>
                      <span className="block text-sm text-muted">
                        {PLACES[s.module].place} · {getModule(s.module).title}
                      </span>
                      <span className="font-display block text-lg">{s.title}</span>
                    </button>
                    {isOpen && (
                      <div className="mt-3 space-y-3">
                        {lessonParagraphs(s.lesson, s.keyLine).map((p, i) =>
                          p.key ? (
                            <p key={i} className="font-display border-l-4 border-dawn pl-3 text-lg">
                              {p.text}
                            </p>
                          ) : (
                            <p key={i}>{p.text}</p>
                          ),
                        )}
                        <p className="text-sm text-muted">Exercise: {s.exercise}</p>
                      </div>
                    )}
                  </Card>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Screen>
  );
}
