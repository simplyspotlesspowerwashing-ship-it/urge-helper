/**
 * Problematic Pornography Consumption Scale, short form (PPCS-6).
 * Bőthe, Baumgartner, Schaub, Demetrovics & Orosz (2021), J Sex Research 58(3), 342–352.
 * Scoring: six items on a 7-point scale, summed (6–42). A total of 20 or more indicates
 * possible problematic use.
 *
 * BEFORE LAUNCH (SPEC.md "Open questions"): confirm the authors' permission and check every
 * item below against the published instrument. The item wording here is not yet verified.
 */
export const PPCS6_PERIOD = "In the last 6 months:";

/**
 * Each item is asked as a "How often…" question so it reads naturally with the frequency scale.
 * Same six constructs and the same 1–7 scoring as the published statements.
 */
export const PPCS6_ITEMS = [
  "How often did porn feel like an important part of your life?",
  "How often did you use porn to calm or settle your feelings?",
  "How often did you feel porn caused problems in your sex life?",
  "How often did you feel you needed more and more porn to be satisfied?",
  "How often did you try to cut down on porn and not manage it?",
  "How often did you get stressed when something stopped you from watching porn?",
] as const;

export const PPCS6_SCALE = ["Never", "Rarely", "Occasionally", "Sometimes", "Often", "Very often", "All the time"] as const;

export const PPCS6_CUTOFF = 20;
export const PPCS6_MIN = 6;
export const PPCS6_MAX = 42;

/** Answers are 1–7 per item. */
export function scorePPCS6(answers: number[]): number {
  if (answers.length !== 6) throw new Error("PPCS-6 needs 6 answers");
  for (const a of answers) {
    if (!Number.isInteger(a) || a < 1 || a > 7) throw new Error(`Invalid PPCS-6 answer: ${a}`);
  }
  return answers.reduce((s, a) => s + a, 0);
}
