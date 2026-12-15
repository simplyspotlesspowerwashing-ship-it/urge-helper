import { describe, expect, it } from "vitest";
import { readdirSync } from "node:fs";
import { lineHash, Voice } from "./audio";
import { SURF, FORWARD } from "@content/session";

describe("voice clips", () => {
  it("hashes lines the way the clips were named", () => {
    expect(lineHash("Read your promise. Then press and hold to keep it.")).toBe("fac8b966");
  });
  it("every id has a file, and the surf lines are all voiced", () => {
    const files = new Set(readdirSync("public/voice"));
    for (const t of SURF) {
      expect(Voice.has(t)).toBe(true);
      expect(files.has(`${lineHash(t)}.m4a`)).toBe(true);
    }
    expect(files.size).toBe(90);
    expect(FORWARD.some((t) => Voice.has(t))).toBe(false);
  });
});
