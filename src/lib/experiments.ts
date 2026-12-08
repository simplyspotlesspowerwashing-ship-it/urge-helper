/**
 * Experiments. SPEC.md "Experiments": the device assigns itself a variant on first open and
 * stores it; variants are switched on from a static flags file (public/flags.json).
 */
export interface ExperimentFlag {
  id: string;
  on: boolean;
  variants: string[];
}

export interface Flags {
  experiments: ExperimentFlag[];
}

/** Pure assignment from a random number in [0, 1). */
export function assignVariant(variants: string[], r: number): string {
  if (!variants.length) throw new Error("No variants");
  const i = Math.min(variants.length - 1, Math.floor(r * variants.length));
  return variants[i];
}

/** The first experiment that is on; its variant rides along with events as "id:variant". */
export function activeVariant(flags: Flags | null, stored: Record<string, string>): string | null {
  const exp = flags?.experiments.find((e) => e.on);
  if (!exp) return null;
  const v = stored[exp.id];
  return v ? `${exp.id}:${v}` : null;
}

export function ensureAssignments(flags: Flags | null, stored: Record<string, string>, rand: () => number = Math.random): Record<string, string> {
  const out = { ...stored };
  for (const e of flags?.experiments ?? []) {
    if (!out[e.id] && e.variants.length) out[e.id] = assignVariant(e.variants, rand());
  }
  return out;
}

export function variantFor(flags: Flags | null, stored: Record<string, string>, id: string): string | null {
  const e = flags?.experiments.find((x) => x.id === id);
  if (!e || !e.on) return null;
  return stored[id] ?? null;
}
