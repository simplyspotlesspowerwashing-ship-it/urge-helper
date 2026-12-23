"use client";
/** Journal: write an entry any time, with an optional prompt and mood. Past entries below, newest first. */
import { useState } from "react";
import { BackLink, Button, Card, Screen } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { addJournal, deleteJournal } from "@/lib/actions";
import { formatDay } from "@/lib/appday";
import { feedback } from "@/lib/feel";

const PROMPTS = [
  "What's on my mind right now",
  "What made today harder or easier",
  "Where I want to be in 10 years",
  "One thing that went right today",
  "What I'd tell a friend in my place",
];
const MOODS = ["Rough", "Low", "Okay", "Good", "Great"];

export default function Journal() {
  const { raw } = useAppData();
  const entries = [...(raw.meta.journal ?? [])].reverse();
  const [text, setText] = useState("");
  const [prompt, setPrompt] = useState<string | null>(null);
  const [mood, setMood] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null);

  const save = async () => {
    const body = prompt ? `${prompt}:\n${text.trim()}` : text;
    await addJournal(body, mood);
    feedback("done");
    setText("");
    setPrompt(null);
    setMood(null);
    setSaved(true);
  };

  return (
    <Screen className="pt-4 pb-40">
      <BackLink href="/app/me">Me</BackLink>
      <h1 className="font-display mt-2 text-[1.75rem]">Journal</h1>
      <p className="text-muted">Write whatever helps. Saved on this device, and in your account backup if you turn one on.</p>

      <Card className="mt-5 border-2 border-line">
        <p className="text-[0.875rem] font-semibold text-muted">Need a start? Swipe and pick one.</p>
        <div className="-mx-5 mt-2 flex snap-x gap-2 overflow-x-auto scroll-px-5 px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="radiogroup" aria-label="Prompt" data-journal-prompts>
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={prompt === p}
              onClick={() => setPrompt(prompt === p ? null : p)}
              className={`min-h-11 shrink-0 snap-start rounded-full border-2 px-3 text-[0.875rem] font-semibold whitespace-nowrap ${prompt === p ? "border-tide bg-tide-soft text-tide-ink" : "border-line text-muted"}`}
            >
              {p}
            </button>
          ))}
        </div>
        <label htmlFor="entry" className="mt-4 block font-semibold">
          {prompt ?? "New entry"}
        </label>
        <textarea
          id="entry"
          value={text}
          maxLength={5000}
          rows={6}
          onChange={(e) => {
            setText(e.target.value);
            setSaved(false);
          }}
          placeholder="Start typing…"
          className="mt-2 w-full rounded-[var(--radius-input)] border-2 border-line bg-surface p-3 text-[1.0625rem] leading-relaxed"
        />
        <p className="mt-3 text-[0.875rem] font-semibold text-muted">How are you feeling? (optional)</p>
        <div className="mt-2 grid grid-cols-5 gap-1.5" role="radiogroup" aria-label="Mood">
          {MOODS.map((m, i) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mood === i + 1}
              onClick={() => setMood(mood === i + 1 ? null : i + 1)}
              className={`min-h-11 rounded-xl border-2 text-[0.8125rem] font-semibold ${mood === i + 1 ? "border-tide bg-tide-soft text-tide-ink" : "border-line text-muted"}`}
            >
              {m}
            </button>
          ))}
        </div>
        <Button full className="mt-4" disabled={!text.trim()} onClick={save}>
          Save entry
        </Button>
        {saved && (
          <p className="mt-2 text-center text-[0.9375rem] font-semibold text-tide-ink" role="status">
            Saved.
          </p>
        )}
      </Card>

      <h2 className="mt-8 text-[1.25rem]">Past entries</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-muted">Nothing yet. Your entries show up here.</p>
      ) : (
        <ol className="mt-3 space-y-3" data-journal-entries>
          {entries.map((e) => (
            <li key={e.id}>
              <Card>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[0.8125rem] font-bold text-muted">
                    {formatDay(e.day, { weekday: "short", month: "short", day: "numeric" })} · {new Date(e.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                    {e.mood ? ` · ${MOODS[e.mood - 1]}` : ""}
                  </p>
                  {confirm === e.id ? (
                    <span className="flex gap-1">
                      <Button small tone="quiet" onClick={() => setConfirm(null)}>
                        Keep
                      </Button>
                      <Button
                        small
                        tone="ember"
                        onClick={async () => {
                          await deleteJournal(e.id);
                          setConfirm(null);
                        }}
                      >
                        Delete
                      </Button>
                    </span>
                  ) : (
                    <button type="button" className="min-h-11 px-1 text-[0.875rem] font-semibold text-muted underline underline-offset-4" onClick={() => setConfirm(e.id)}>
                      Delete
                    </button>
                  )}
                </div>
                <p className="mt-2 whitespace-pre-wrap">{e.text}</p>
              </Card>
            </li>
          ))}
        </ol>
      )}
    </Screen>
  );
}
