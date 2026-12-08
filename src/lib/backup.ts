/** Export and import of everything on the device, as one JSON file. */
import { db, type UrgeDB } from "./db";

export const TABLES = ["meta", "checkins", "reviews", "skillUses", "slips", "plans", "scores", "unitLogs"] as const;
type TableName = (typeof TABLES)[number];

export interface Backup {
  app: "urge-helper";
  version: 1;
  exportedAt: string;
  tables: Record<TableName, unknown[]>;
}

export async function exportAll(d: UrgeDB = db()): Promise<Backup> {
  const tables = {} as Backup["tables"];
  for (const t of TABLES) tables[t] = await d.table(t).toArray();
  return { app: "urge-helper", version: 1, exportedAt: new Date().toISOString(), tables };
}

/** Checks the file is one of ours before anything on the device is touched. */
export function parseBackup(text: string): Backup | string {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return "That file isn't a backup from this app.";
  }
  const b = data as Partial<Backup>;
  if (!b || b.app !== "urge-helper" || !b.tables || typeof b.tables !== "object") return "That file isn't a backup from this app.";
  if (b.version !== 1) return "That backup is from a newer version of the app.";
  for (const t of TABLES) {
    const rows = (b.tables as Record<string, unknown>)[t];
    if (rows !== undefined && !Array.isArray(rows)) return "That backup is damaged.";
    if (Array.isArray(rows) && rows.some((r) => !r || typeof r !== "object")) return "That backup is damaged.";
  }
  const meta = ((b.tables as Record<string, unknown[]>).meta ?? []) as { key?: unknown }[];
  if (meta.some((r) => typeof r.key !== "string")) return "That backup is damaged.";
  return b as Backup;
}

/** Replaces everything on the device with the backup, in one transaction. */
export async function importAll(b: Backup, d: UrgeDB = db()): Promise<void> {
  await d.transaction("rw", TABLES.map((t) => d.table(t)), async () => {
    for (const t of TABLES) {
      await d.table(t).clear();
      let rows = (b.tables[t] ?? []) as Record<string, unknown>[];
      // Reminders are re-sent from this device after an import.
      if (t === "meta") rows = rows.filter((r) => r.key !== "reminderSync");
      if (rows.length) await d.table(t).bulkAdd(rows);
    }
  });
}
