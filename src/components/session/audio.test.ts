import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { lineHash, Voice } from "./audio";
import { FORWARD } from "@content/session";

describe("voice clips", () => {
  it("hashes lines the way the clips were named", () => {
    expect(lineHash("Read your promise. Then press and hold to keep it.")).toBe("fac8b966");
  });
  it("every id has a file and every file has an id", () => {
    const files = readdirSync("public/voice").map((f) => f.replace(/\.mp3$/, "")).sort();
    const ids = readFileSync("src/components/session/audio.ts", "utf8").match(/new Set\("([^"]+)"/)![1].split(" ").sort();
    expect(ids).toEqual(files);
    expect(files.length).toBe(81);
    expect(Voice.has("Read your promise. Then press and hold to keep it.")).toBe(true);
    expect(FORWARD.some((t) => Voice.has(t))).toBe(false);
  });
});
