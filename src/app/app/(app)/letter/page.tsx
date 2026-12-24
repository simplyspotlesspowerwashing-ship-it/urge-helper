"use client";
/**
 * A letter for a hard moment: written on a calm day, in three short parts, and shown in the urge
 * helper whenever an urge is rated 8 or more.
 */
import { useState } from "react";
import { BackLink, Button, Card, PageTitle, Screen, TextArea } from "@/components/ui";
import { useAppData } from "@/components/shell";
import { setMeta } from "@/lib/db";
import { feedback } from "@/lib/feel";
import { LETTER_AT, LETTER_PARTS } from "@/lib/urge-log";

export default function Letter() {
  const { raw } = useAppData();
  const cur = raw.meta.hardLetter;
  const [editing, setEditing] = useState(!cur);
  const [parts, setParts] = useState<string[]>(() => cur?.parts ?? ["", "", ""]);

  return (
    <Screen>
      <BackLink href="/app/me">Me</BackLink>
      <PageTitle sub={`Write it now, while things are calm. The next time an urge is ${LETTER_AT} or more, the urge helper shows it to you before anything else.`}>
        A letter for a hard moment
      </PageTitle>
      {!editing && cur ? (
        <div data-letter-saved>
          <Card tint="dawn" as="div">
            {LETTER_PARTS.map((p, i) =>
              cur.parts?.[i]?.trim() ? (
                <div key={p.label} className="mb-3 last:mb-0">
                  <p className="text-[0.8125rem] font-extrabold text-muted">{p.label}</p>
                  <p className="mt-0.5">{cur.parts[i]}</p>
                </div>
              ) : null,
            )}
          </Card>
          <Button tone="secondary" full className="mt-6" onClick={() => setEditing(true)}>
            Rewrite it
          </Button>
        </div>
      ) : (
        <div data-letter-form>
          <p className="text-muted">Write to yourself, as you&apos;d talk to a friend in the middle of a strong urge. A sentence or two for each is enough.</p>
          {LETTER_PARTS.map((p, i) => (
            <div key={p.label} className="mt-4">
              <TextArea label={p.label} value={parts[i]} rows={2} placeholder={p.placeholder} maxLength={400} onChange={(v) => setParts(parts.map((x, j) => (j === i ? v : x)))} />
            </div>
          ))}
          <Button
            full
            className="mt-6"
            disabled={parts.filter((p) => p.trim()).length < 2}
            onClick={async () => {
              const clean = parts.map((p) => p.trim());
              await setMeta("hardLetter", { parts: clean, text: clean.filter(Boolean).join("\n\n"), at: new Date().toISOString() });
              feedback("done");
              setEditing(false);
            }}
          >
            Save the letter
          </Button>
          {cur && (
            <Button tone="quiet" full className="mt-3" onClick={() => setEditing(false)}>
              Keep the one I have
            </Button>
          )}
        </div>
      )}
    </Screen>
  );
}
