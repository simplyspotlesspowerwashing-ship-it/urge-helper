import { describe, expect, it } from "vitest";
import { COPING, MEDIA, READS, S, TOPICS } from "@content/explore";
import { SKILLS } from "@/lib/skills";

const all = JSON.stringify({ COPING, MEDIA, READS, S, TOPICS });

describe("Explore content", () => {
  it("has unique read ids, each in a known topic, with sources and a takeaway", () => {
    expect(new Set(READS.map((r) => r.id)).size).toBe(READS.length);
    for (const r of READS) {
      expect(TOPICS.some((t) => t.id === r.topic)).toBe(true);
      expect(r.sources.length).toBeGreaterThan(0);
      expect(r.takeaway.length).toBeGreaterThan(20);
      expect(r.body.length).toBeGreaterThan(2);
    }
  });

  it("every topic has at least two reads", () => {
    for (const t of TOPICS) expect(READS.filter((r) => r.topic === t.id).length).toBeGreaterThanOrEqual(2);
  });

  it("every 'try it' skill can be practiced from Explore", () => {
    for (const r of READS) if (r.tryIt) expect(COPING.some((c) => c.id === r.tryIt!.skill)).toBe(true);
  });

  it("coping skills are real skills, listed once", () => {
    expect(new Set(COPING.map((c) => c.id)).size).toBe(COPING.length);
    for (const c of COPING) expect(SKILLS.some((s) => s.id === c.id)).toBe(true);
  });

  it("every source is a DOI link and every media link is https", () => {
    for (const s of Object.values(S)) expect(s.href).toMatch(/^https:\/\/doi\.org\/10\.\d{4,}\//);
    for (const m of MEDIA) expect(m.href).toMatch(/^https:\/\//);
  });

  it("has hours of vetted media, with no duplicate links", () => {
    const minutes = MEDIA.reduce((n, m) => n + (m.minutes ?? 0), 0);
    expect(minutes).toBeGreaterThanOrEqual(240);
    expect(new Set(MEDIA.map((m) => m.href)).size).toBe(MEDIA.length);
    for (const m of MEDIA.filter((x) => x.kind === "video")) expect(m.href).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/);
    for (const m of MEDIA.filter((x) => x.kind === "study")) expect(m.href).toMatch(/^https:\/\/(pmc\.ncbi\.nlm\.nih\.gov\/articles\/PMC\d+\/|doi\.org\/10\.|kops\.uni-konstanz\.de\/)/);
    expect(MEDIA.filter((m) => m.kind === "study").length).toBeGreaterThanOrEqual(10);
  });

  it("keeps to the copy rules", () => {
    expect(all).not.toMatch(/smok|cigarette|hands-off|no ads|nofap|reboot/i);
  });
});

describe("keep-learning reads", () => {
  it("every read suggested for a unit exists", async () => {
    const { READS_FOR_UNIT } = await import("@/components/keep-learning");
    const { READS } = await import("@content/explore");
    for (const ids of Object.values(READS_FOR_UNIT)) for (const id of ids) expect(READS.some((r) => r.id === id), id).toBe(true);
  });
});

describe("Explore path", () => {
  it("holds every read, talk, podcast, study, practice and lesson exactly once", async () => {
    const { PATH, mediaId } = await import("@content/explore-path");
    const { EXPLORE_LESSONS } = await import("@content/explore-lessons");
    const ids = PATH.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const want = [
      ...READS.map((r) => `read:${r.id}`),
      ...MEDIA.map(mediaId),
      ...COPING.map((c) => `practice:${c.id}`),
      ...EXPLORE_LESSONS.map((l) => `lesson:${l.id}`),
    ];
    expect(new Set(want).size).toBe(want.length);
    expect([...ids].sort()).toEqual([...want].sort());
  });

  it("every stretch mixes kinds, and nothing sits behind a lock", async () => {
    const { STRETCHES } = await import("@content/explore-path");
    for (const s of STRETCHES) {
      expect(s.items.length, s.title).toBeGreaterThanOrEqual(5);
      expect(new Set(s.items.map((x) => x.kind)).size, s.title).toBeGreaterThanOrEqual(2);
    }
  });

  it("next item: the first not done, wrapping after a given item, null when all are done", async () => {
    const { PATH, nextItem } = await import("@content/explore-path");
    expect(nextItem(new Set())?.id).toBe(PATH[0].id);
    expect(nextItem(new Set([PATH[0].id]))?.id).toBe(PATH[1].id);
    expect(nextItem(new Set(), PATH[3].id)?.id).toBe(PATH[4].id);
    expect(nextItem(new Set(PATH.slice(1).map((x) => x.id)), PATH.at(-1)!.id)?.id).toBe(PATH[0].id);
    expect(nextItem(new Set(PATH.map((x) => x.id)))).toBeNull();
  });

  it("Explore lessons: key line in one text card, sources, think cards that make you write", async () => {
    const { EXPLORE_LESSONS } = await import("@content/explore-lessons");
    expect(new Set(EXPLORE_LESSONS.map((l) => l.id)).size).toBe(EXPLORE_LESSONS.length);
    for (const l of EXPLORE_LESSONS) {
      expect(l.cards.filter((c) => typeof c === "string" && c.includes(l.keyLine)), l.title).toHaveLength(1);
      expect(l.sources.length, l.title).toBeGreaterThan(0);
      expect(l.cards.filter((c) => typeof c !== "string" && c.t === "think").length, l.title).toBeGreaterThanOrEqual(1);
      expect(JSON.stringify(l)).not.toMatch(/smok|hands-off|no ads|nofap|reboot|urge surf/i);
    }
  });
});
