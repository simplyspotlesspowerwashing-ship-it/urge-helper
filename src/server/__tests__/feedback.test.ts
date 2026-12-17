import { describe, expect, it } from "vitest";
import { memoryFeedbackStore, parseFeedback, RATE, submitFeedback, upstashFeedbackStore } from "../feedback";
import type { Mailer, OutMail } from "../partner";

const fresh = () => {
  const g = globalThis as unknown as { __uhFeedback?: unknown; __uhFeedbackHits?: unknown };
  delete g.__uhFeedback;
  delete g.__uhFeedbackHits;
  return memoryFeedbackStore();
};

describe("feedback", () => {
  it("accepts a kind and a note; email and page are optional", () => {
    expect(parseFeedback({ kind: "idea", text: "  More breathing options  " })).toEqual({ kind: "idea", text: "More breathing options" });
    expect(parseFeedback({ kind: "broken", text: "x", email: "a@b.co", from: "/app/session" })).toEqual({ kind: "broken", text: "x", email: "a@b.co", from: "/app/session" });
  });

  it("refuses a missing kind, an empty or huge note, and a bad email", () => {
    expect(parseFeedback({ text: "hi" })).toMatch(/Pick/);
    expect(parseFeedback({ kind: "nope", text: "hi" })).toMatch(/Pick/);
    expect(parseFeedback({ kind: "idea", text: "   " })).toMatch(/few words/);
    expect(parseFeedback({ kind: "idea", text: "a".repeat(2001) })).toMatch(/under/);
    expect(parseFeedback({ kind: "idea", text: "hi", email: "not-an-email" })).toMatch(/email/);
  });

  it("drops an odd page path instead of storing it, and flags the bot field", () => {
    expect(parseFeedback({ kind: "idea", text: "hi", from: "https://evil.example/<script>" })).toEqual({ kind: "idea", text: "hi" });
    expect(parseFeedback({ kind: "idea", text: "hi", website: "spam.example" })).toBe("spam");
  });

  it("stores newest first and emails a copy when an address is set", async () => {
    const store = fresh();
    const sent: OutMail[] = [];
    const mailer: Mailer = { send: async (m) => (sent.push(m), true) };
    await submitFeedback({ store, mailer, to: "team@example.com" }, { kind: "idea", text: "first" }, "1.1.1.1");
    await submitFeedback({ store, mailer, to: "team@example.com" }, { kind: "broken", text: "second <b>", email: "u@example.com" }, "1.1.1.1");
    const list = await store.latest(10);
    expect(list.map((r) => r.text)).toEqual(["second <b>", "first"]);
    expect(sent).toHaveLength(2);
    expect(sent[1].subject).toBe("Beta feedback: Something's broken");
    expect(sent[1].text).toContain("Reply to: u@example.com");
    expect(sent[1].html).toContain("second &lt;b&gt;");
  });

  it("keeps the note when the email fails", async () => {
    const store = fresh();
    const mailer: Mailer = { send: async () => Promise.reject(new Error("down")) };
    const r = await submitFeedback({ store, mailer, to: "t@example.com" }, { kind: "other", text: "still saved" }, "2.2.2.2");
    expect("ok" in r).toBe(true);
    expect((await store.latest(1))[0].text).toBe("still saved");
  });

  it("limits notes per address per hour", async () => {
    const store = fresh();
    for (let i = 0; i < RATE; i++) expect("ok" in (await submitFeedback({ store }, { kind: "idea", text: `n${i}` }, "3.3.3.3"))).toBe(true);
    const r = await submitFeedback({ store }, { kind: "idea", text: "one more" }, "3.3.3.3");
    expect(r).toMatchObject({ status: 429 });
    expect("ok" in (await submitFeedback({ store }, { kind: "idea", text: "other person" }, "4.4.4.4"))).toBe(true);
  });

  it("Upstash store pushes, trims and reads back", async () => {
    const calls: unknown[][] = [];
    const fake = (async (_u: string, init: { body: string }) => {
      const cmd = JSON.parse(init.body) as unknown[];
      calls.push(cmd);
      const result = cmd[0] === "LRANGE" ? [JSON.stringify({ id: "a", at: "t", kind: "idea", text: "hi" }), "{broken"] : 1;
      return new Response(JSON.stringify({ result }));
    }) as unknown as typeof fetch;
    const s = upstashFeedbackStore("https://x", "tok", fake);
    await s.add({ id: "a", at: "t", kind: "idea", text: "hi" });
    expect(calls.map((c) => c[0])).toEqual(["LPUSH", "LTRIM"]);
    expect((await s.latest(5)).map((r) => r.id)).toEqual(["a"]);
  });
});
