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
