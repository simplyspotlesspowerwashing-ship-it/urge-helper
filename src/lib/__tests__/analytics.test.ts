import { beforeEach, describe, expect, it } from "vitest";
import { captureSource, cleanSource, readSource } from "../analytics";

// A tiny stand-in for the browser's localStorage (tests run in Node).
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Pick<Storage, "getItem" | "setItem" | "clear"> }).localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => void store.set(k, String(v)),
  clear: () => store.clear(),
};

describe("source labels", () => {
  beforeEach(() => localStorage.clear());

  it("keeps short plain labels and turns anything else into other", () => {
    expect(cleanSource("TikTok")).toBe("tiktok");
    expect(cleanSource("group_stjohns-2")).toBe("group_stjohns-2");
    expect(cleanSource("a b")).toBe("other");
    expect(cleanSource("me@example.com")).toBe("other");
    expect(cleanSource("x".repeat(25))).toBe("other");
    expect(cleanSource("")).toBeNull();
    expect(cleanSource(null)).toBeNull();
  });

  it("first visit wins; no label reads as direct", () => {
    expect(readSource()).toBe("direct");
    captureSource("?x=1");
    expect(readSource()).toBe("direct");
    captureSource("?utm_source=tiktok");
    captureSource("?utm_source=instagram");
    expect(readSource()).toBe("tiktok");
  });
});
