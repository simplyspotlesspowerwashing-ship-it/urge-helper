import { describe, expect, it } from "vitest";
import { replyTo } from "../reply";

describe("replies to a written answer", () => {
  it("quotes a time and a device back", () => {
    const r = replyTo("Usually late at night, in bed with my phone, after a stressful day at work.");
    expect(r.crisis).toBe(false);
    expect(r.lines[0]).toContain("You named a time: “Usually late at night”");
    expect(r.lines[1]).toMatch(/^“in bed with my phone”: the device is part of the chain/);
  });
  it("names a permission thought before anything else", () => {
    const r = replyTo("I tell myself it's just once and I deserve a break after a long week.");
    expect(r.lines[0]).toMatch(/permission thought/);
    expect(r.lines[0]).toContain("“I tell myself it's just once and I deserve a break after a long week”");
  });
  it("answers an all-or-nothing line first", () => {
    const r = replyTo("Honestly I'll never beat this, I've tried so many times.");
    expect(r.lines[0]).toMatch(/all-or-nothing thought/);
  });
  it("gives the job a feeling points to", () => {
    expect(replyTo("I was bored out of my mind with nothing planned all afternoon").lines.join(" ")).toContain("usually something to do");
    expect(replyTo("Felt lonely and kind of empty after everyone went home for the weekend").lines.join(" ")).toMatch(/company/);
  });
  it("asks for a detail when the answer is short", () => {
    const r = replyTo("Not sure really.");
    expect(r.lines).toEqual(["Short and honest is a good start. If you can, add one detail: when it was, where you were, or what you felt. Details are what make a plan fit you."]);
  });
  it("falls back to a plain acknowledgement", () => {
    expect(replyTo("Learning guitar took months of practice and many sore fingers before it clicked properly.").lines[0]).toMatch(/real thought/);
  });
  it("points to Help on crisis words, and says nothing else", () => {
    const r = replyTo("Some nights I don't want to live anymore");
    expect(r.crisis).toBe(true);
    expect(r.lines).toHaveLength(1);
  });
  it("never gives more than two observations plus a nudge, and shortens long quotes", () => {
    const r = replyTo("At midnight in my bedroom on the laptop, stressed and lonely, telling myself just once, my girlfriend asleep in the next room and I walked out to the kitchen eventually after a long while of going back and forth about it");
    expect(r.lines.length).toBeLessThanOrEqual(3);
    for (const l of r.lines) expect(l.match(/“([^”]*)”/)?.[1]?.length ?? 0).toBeLessThanOrEqual(75);
  });
});

describe("reply edge cases", () => {
  it("doesn't read 'lying down' as a feeling, and names the phone over the setting", () => {
    const r = replyTo("Lying down after a long call, the house quiet, phone on the pillow.");
    expect(r.lines.join(" ")).not.toMatch(/feeling/);
    expect(r.lines[0]).toMatch(/“phone on the pillow”: the device is part of the chain/);
  });
  it("still hears 'feeling down'", () => {
    expect(replyTo("I was feeling down all evening after the argument with my brother").lines.join(" ")).toMatch(/You named a feeling: down/);
  });
});
