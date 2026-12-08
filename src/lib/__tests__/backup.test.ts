import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { UrgeDB } from "../db";
import { exportAll, importAll, parseBackup } from "../backup";

describe("backup", () => {
  it("round-trips every table and drops reminder sync state", async () => {
    const a = new UrgeDB("a");
    await a.meta.put({ key: "reasons", value: ["sleep"] } as never);
    await a.meta.put({ key: "reminderSync", value: { hash: "x", at: "y" } } as never);
    await a.plans.add({ ifText: "late", thenText: "walk", source: "user", tags: [], createdAt: "2026-12-01" });
    const file = JSON.stringify(await exportAll(a));
    const parsed = parseBackup(file);
    expect(typeof parsed).toBe("object");
    const b = new UrgeDB("b");
    await b.slips.add({ day: "2026-12-01" } as never);
    await importAll(parsed as never, b);
    expect(await b.slips.count()).toBe(0);
    expect((await b.plans.toArray())[0].thenText).toBe("walk");
    expect(await b.meta.get("reasons" as never)).toBeTruthy();
    expect(await b.meta.get("reminderSync" as never)).toBeUndefined();
  });
  it("rejects files that aren't ours", () => {
    expect(parseBackup("not json")).toMatch(/isn't a backup/);
    expect(parseBackup(JSON.stringify({ app: "other" }))).toMatch(/isn't a backup/);
    expect(parseBackup(JSON.stringify({ app: "urge-helper", version: 2, tables: {} }))).toMatch(/newer/);
    expect(parseBackup(JSON.stringify({ app: "urge-helper", version: 1, tables: { plans: "x" } }))).toMatch(/damaged/);
    expect(parseBackup(JSON.stringify({ app: "urge-helper", version: 1, tables: { meta: [{ value: 1 }] } }))).toMatch(/damaged/);
  });
});
