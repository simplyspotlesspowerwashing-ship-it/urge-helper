"use client";
/**
 * After a session, two quick questions on the next visit (45 minutes to 36 hours later). If the
 * slip came soon after a session, "the minutes after" run 10 minutes longer next time (up to 40).
 */
import Link from "next/link";
import { useEffect, useState } from "react";
import { dueSlipCheck, nextAfterMins, store, type SessionLog } from "@/lib/session-store";
import { Chips, DarkSheet, Pill } from "./kit";

export function SlipCheck() {
  const [last, setLast] = useState<SessionLog | null>(null);
  const [page, setPage] = useState<"ask" | "ok" | "slip" | "saved">("ask");
  const [when, setWhen] = useState<string[]>([]);
  const [what, setWhat] = useState<string[]>([]);
  const [mins, setMins] = useState(0);
  useEffect(() => {
    // Sessions with their own check-ins (aftershock-check.tsx) aren't asked about twice.
    const r = requestAnimationFrame(() => {
      const l = dueSlipCheck(store.log(), Date.now());
      setLast(l && store.aftershock()?.sid !== l.start ? l : null);
    });
    return () => cancelAnimationFrame(r);
  }, []);
  if (!last) return null;
  const mark = () => store.save({ ...last, checked: true });
  const close = () => setLast(null);
  return (
    <DarkSheet>
      {page === "ask" && (
        <>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Quick check on last time.</h2>
          <p className="text-white/60">After your last session, did you stay clear? Be honest. It only helps this get better for you, and no person reads it.</p>
          <Pill
            onClick={() => {
              store.save({ ...last, checked: true, clear90: true });
              setPage("ok");
            }}
          >
            Yes, I held on
          </Pill>
          <Pill glass onClick={() => setPage("slip")}>
            No, I slipped
          </Pill>
          <Link href="/app/urge" onClick={close} className="grid min-h-11 place-items-center text-[0.9375rem] text-white/55">
            I&rsquo;m having an urge right now
          </Link>
          <button
            type="button"
            className="min-h-11 text-[0.9375rem] text-white/55"
            onClick={() => {
              mark();
              close();
            }}
          >
            Not now
          </button>
        </>
      )}
      {page === "ok" && (
        <>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">That&rsquo;s huge.</h2>
          <p className="text-white/60">Every urge you get through without giving in makes the next one a little easier to get through.</p>
          <Pill onClick={close}>Thanks</Pill>
          <Link href="/app/journal" onClick={close} className="grid min-h-11 place-items-center text-[0.9375rem] text-white/55">
            Write a few lines about it in your journal
          </Link>
        </>
      )}
      {page === "slip" && (
        <>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Thanks for being straight with yourself.</h2>
          <p className="text-sm font-semibold text-white/60">When was it?</p>
          <Chips items={["Right after it ended", "Within the hour", "Later that day"]} value={when} onChange={setWhen} />
          <p className="text-sm font-semibold text-white/60">What was going on?</p>
          <Chips items={["Still on my phone", "In bed", "Bored", "Stressed", "Lonely", "Something set me off", "Just habit", "I just chose to"]} value={what} onChange={setWhat} multi />
          <Pill
            disabled={!when.length}
            onClick={() => {
              store.addSlip({ at: Date.now(), sid: last.start, when: when[0], what });
              store.save({ ...last, checked: true, clear90: when[0] === "Later that day" ? last.clear90 : false });
              const n = nextAfterMins(store.afterMins(), when[0]);
              store.setAfterMins(n);
              setMins(n);
              setPage("saved");
            }}
          >
            Save
          </Pill>
        </>
      )}
      {page === "saved" && (
        <>
          <h2 className="text-[1.75rem] leading-tight font-medium tracking-[-0.03em]">Got it.</h2>
          <p className="text-white/60">
            {when[0] !== "Later that day" ? (
              <>
                That&rsquo;s the exact window this is built for, so next time the minutes after your session run <b className="text-white">{mins} minutes</b> instead.
              </>
            ) : (
              "Next time, open this the moment it starts, before it builds."
            )}{" "}
            You&rsquo;re still in this.
          </p>
          <Pill onClick={close}>Okay</Pill>
          <Link href="/app/slip" onClick={close} className="grid min-h-11 place-items-center text-[0.9375rem] text-white/55">
            Look at what happened
          </Link>
        </>
      )}
    </DarkSheet>
  );
}
