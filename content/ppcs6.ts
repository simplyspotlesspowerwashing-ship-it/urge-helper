/**
 * Problematic Pornography Consumption Scale, short form (PPCS-6).
 * Bőthe, Baumgartner, Schaub, Demetrovics & Orosz (2021), J Sex Research 58(3), 342–352.
 * Scoring: six items on a 7-point scale, summed (6–42). A total of 20 or more indicates
 * possible problematic use.
 *
 * BEFORE LAUNCH (SPEC.md "Open questions"): confirm the authors' permission and check every
 * item below against the published instrument. The item wording here is not yet verified.
 */
export const PPCS6_PERIOD = "Thinking about the last 6 months, how often did these apply to you?";

export const PPCS6_ITEMS = [
  "I felt that porn is an important part of my life.",
  "I used porn to restore the tranquility of my feelings.",
  "I felt porn caused problems in my sexual life.",
  "I felt that I had to watch more and more porn for satisfaction.",
  "I unsuccessfully tried to reduce the amount of porn I watch.",
  "I became stressed when something prevented me from watching porn.",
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
