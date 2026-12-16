import { beforeEach, describe, expect, it } from "vitest";
import { DELAY_MS, change, due, end, local, memoryMailer, memoryPartnerStore, parseSetup, ping, respond, setup, tick, type PartnerRecord } from "../partner";

const TZ = "America/New_York";
/** A New York wall-clock time as epoch ms (EDT in June: UTC-4). */
const ny = (iso: string) => Date.parse(`${iso}-04:00`);

let store: ReturnType<typeof memoryPartnerStore>;
let mailer: ReturnType<typeof memoryMailer>;

beforeEach(() => {
  const g = globalThis as Record<string, unknown>;
  delete g.__uhPartner;
  delete g.__uhPartnerHits;
  delete g.__uhOutbox;
  store = memoryPartnerStore();
  mailer = memoryMailer();
});

const input = { user: "Sam", partner: "Alex", email: "alex@example.com", goal: "my phone-at-night goal", tz: TZ, share: { silence: true, slip: false, reward: true } };

async function active(now = ny("2026-06-01T20:00:00")): Promise<PartnerRecord> {
  const r = await setup({ store, mailer, now }, input, "1.1.1.1");
  if ("error" in r) throw new Error(r.error);
  const rec = (await store.get(r.id))!;
  return respond({ store, mailer, now }, rec, "accept");
}

describe("partner setup", () => {
  it("validates input", () => {
    expect(parseSetup({ ...input, email: "nope" })).toBe("bad email");
    expect(parseSetup({ ...input, tz: "Mars/Base" })).toBe("bad time zone");
    expect(parseSetup({ ...input, goal: " " })).toBe("missing name or goal");
    const ok = parseSetup({ ...input, user: "  Sam <b>  ", email: "Alex@Example.com" });
    expect(ok).toMatchObject({ user: "Sam b", email: "alex@example.com" });
  });
  it("sends one invite with confirm links, and nothing that names the app or the topic", async () => {
    const r = await setup({ store, mailer }, input, "1.1.1.1");
    expect("id" in r).toBe(true);
    expect(mailer.sent).toHaveLength(1);
    const m = mailer.sent[0];
    expect(m.to).toBe("alex@example.com");
    expect(m.text).toContain("my phone-at-night goal");
    expect(m.text).toMatch(/a=accept/);
    expect(m.text).toMatch(/a=stop/);
    expect(`${m.subject} ${m.text} ${m.html}`).not.toMatch(/urge helper|porn|addict|relapse/i);
  });
  it("limits setups per address", async () => {
    for (let i = 0; i < 5; i++) await setup({ store, mailer }, input, "2.2.2.2");
    expect(await setup({ store, mailer }, input, "2.2.2.2")).toMatchObject({ status: 429 });
  });
  it("sends nothing to someone who hasn't said yes", async () => {
    const r = await setup({ store, mailer, now: ny("2026-06-01T20:00:00") }, input, "1.1.1.1");
    if ("error" in r) throw new Error();
    mailer.sent.length = 0;
    await tick({ store, mailer, now: ny("2026-06-07T19:00:00") });
    expect(mailer.sent).toHaveLength(0);
  });
});

describe("silence", () => {
  it("one note at noon after a whole day without checking in, then quiet after two", async () => {
    let r = await active();
    // Showed up Tuesday, nothing Wednesday.
    r = await ping({ store, mailer, now: ny("2026-06-02T21:00:00") }, r, { days: ["2026-06-02"], urges: {}, slips: [] });
    expect(due(r, ny("2026-06-04T11:00:00")).mails).toHaveLength(0);
    const at = due(r, ny("2026-06-04T12:05:00"));
    expect(at.mails).toHaveLength(1);
    expect(at.mails[0].body.join(" ")).toContain("since Tuesday");
    // Not again for the same day, nor within 2 days.
    expect(due(at.next, ny("2026-06-04T18:00:00")).mails).toHaveLength(0);
    expect(due(at.next, ny("2026-06-05T12:30:00")).mails).toHaveLength(0);
    const second = due(at.next, ny("2026-06-06T12:30:00"));
    expect(second.mails).toHaveLength(1);
    // Two in a row, then it stops until they show up again.
    expect(due(second.next, ny("2026-06-08T12:30:00")).mails.filter((m) => m.subject.includes("haven't heard"))).toHaveLength(0);
  });
  it("checking in the next morning cancels the note", async () => {
    let r = await active();
    r = await ping({ store, mailer, now: ny("2026-06-04T08:00:00") }, r, { days: ["2026-06-04"], urges: {}, slips: [] });
    expect(due(r, ny("2026-06-04T12:30:00")).mails).toHaveLength(0);
  });
  it("never for the day it was set up", async () => {
    const r = await active(ny("2026-06-01T20:00:00"));
    expect(due(r, ny("2026-06-02T13:00:00")).mails).toHaveLength(0);
  });
});

describe("weekly note and shared slips", () => {
  it("Sunday evening: days and urges, and rough nights only when shared", async () => {
    let r = await active(ny("2026-05-31T20:00:00"));
    r = await ping({ store, mailer, now: ny("2026-06-06T21:00:00") }, r, { days: ["2026-06-01", "2026-06-02", "2026-06-03", "2026-06-05", "2026-06-06"], urges: { "2026-06-02": 2 }, slips: ["2026-06-03"] });
    expect(r.slips).toEqual([]);
    const w = due(r, ny("2026-06-07T18:10:00"));
    const weekly = w.mails.find((m) => m.subject.includes("this week"))!;
    expect(weekly.body.join(" ")).toContain("5 of 7 days");
    expect(weekly.body.join(" ")).toContain("2 hard moments");
    expect(weekly.body.join(" ")).not.toMatch(/rough night/);
    expect(due(w.next, ny("2026-06-07T21:00:00")).mails.filter((m) => m.subject.includes("this week"))).toHaveLength(0);
  });
  it("a slip note goes out only if the user chose to share it, once a day", async () => {
    let r = await active();
    mailer.sent.length = 0;
    r = await ping({ store, mailer, now: ny("2026-06-02T22:00:00") }, r, { days: ["2026-06-02"], urges: {}, slips: ["2026-06-02"] }, { kind: "slip" });
    expect(mailer.sent).toHaveLength(0);
    r = await change({ store, mailer, now: ny("2026-06-02T22:05:00") }, r, { ...r.share, slip: true });
    expect(r.share.slip).toBe(true);
    r = await ping({ store, mailer, now: ny("2026-06-02T22:10:00") }, r, { days: ["2026-06-02"], urges: {}, slips: ["2026-06-02"] }, { kind: "slip" });
    r = await ping({ store, mailer, now: ny("2026-06-02T23:10:00") }, r, { days: ["2026-06-02"], urges: {}, slips: ["2026-06-02"] }, { kind: "slip" });
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0].text).toContain("rough night");
  });
});

describe("changes wait 24 hours", () => {
  it("turning a note off is delayed; turning one on is immediate", async () => {
    const t = ny("2026-06-02T22:00:00");
    let r = await active();
    r = await change({ store, mailer, now: t }, r, { silence: false, slip: true, reward: true });
    expect(r.share).toEqual({ silence: true, slip: true, reward: true });
    expect(r.pending).toMatchObject({ kind: "share", at: t + DELAY_MS });
    expect(due(r, t + DELAY_MS - 1000).next.share.silence).toBe(true);
    expect(due(r, t + DELAY_MS).next.share.silence).toBe(false);
  });
  it("ending waits 24 hours, and the partner is told", async () => {
    const t = ny("2026-06-02T22:00:00");
    let r = await active();
    r = await end({ store, mailer, now: t }, r);
    expect(r.state).toBe("active");
    const later = due(r, t + DELAY_MS);
    expect(later.next.state).toBe("ended");
    expect(later.mails[0].subject).toContain("stopped");
  });
});

describe("local time", () => {
  it("reads the day, hour and weekday in the user's zone", () => {
    expect(local(Date.parse("2026-06-07T03:30:00Z"), TZ)).toEqual({ day: "2026-06-06", hour: 23, weekday: 6 });
  });
});
