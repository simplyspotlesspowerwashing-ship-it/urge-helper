/**
 * Plan generation from intake. SPEC.md "Onboarding and intake: How the plan is built".
 * Where the spec says "mostly" or "high" without a number, the threshold is defined here
 * and covered by tests, so it can be tuned in one place.
 */
import type { ModuleNumber } from "@content/types";
import { PPCS6_CUTOFF } from "@content/ppcs6";
import type { Intake, Plan, PlanWeights, RiskMap, Track } from "./types";
import { buildCalendar, isIntro } from "./calendar";

/** Values-check items are rated 1–5. 4 or 5 counts as high. */
export const HIGH = 4;
/** Severe-distress screen at intake: shows the Help page before starting. Needs clinical sign-off. */
export const SEVERE_PPCS = 36;

export const RISKY_WINDOWS: Record<string, { start: string; end: string }> = {
  "Late night": { start: "23:00", end: "01:00" },
  Evening: { start: "20:00", end: "23:00" },
  Afternoon: { start: "13:00", end: "17:00" },
  Morning: { start: "06:00", end: "09:00" },
};
const RISKY_PRIORITY = ["Late night", "Evening", "Afternoon", "Morning"];

export function isNightBedroom(risk: RiskMap): boolean {
  const night = risk.times.filter((t) => t === "Late night" || t === "Evening").length;
  const hasNight = risk.times.includes("Late night") || risk.situations.includes("Late at night");
  const bedroom = risk.places.includes("Bedroom");
  if (!hasNight || !bedroom) return false;
  const timesMostlyNight = risk.times.length === 0 || night / risk.times.length >= 0.5;
  const placesMostlyBedroom = risk.places.filter((p) => p === "Bedroom").length / risk.places.length >= 0.5;
  return timesMostlyNight && placesMostlyBedroom;
}

export function isStressMood(risk: RiskMap): boolean {
  const moods = risk.moods.length;
  if (moods < 2) return false;
  return moods >= Math.max(risk.places.length, risk.situations.length, risk.devices.length, risk.times.length);
}

export function chooseTrack(intake: Pick<Intake, "ppcsScore" | "attempts" | "duration" | "valuesConflict" | "lossOfControl">): Track {
  const atRisk = intake.ppcsScore >= PPCS6_CUTOFF;
  const bothHigh = intake.valuesConflict >= HIGH && intake.lossOfControl >= HIGH;
  if (bothHigh) return "intensive";
  if (atRisk && (intake.attempts === "3+" || intake.duration === "Over 2 years")) return "intensive";
  if (atRisk) return "standard";
  return "light";
}

export function weightsFor(intake: Intake): PlanWeights {
  const vcHigh = intake.valuesConflict >= HIGH;
  const locHigh = intake.lossOfControl >= HIGH;
  return {
    valueConflict: vcHigh,
    lossOfControl: locHigh,
    nightBedroom: isNightBedroom(intake.risk),
    stressMood: isStressMood(intake.risk),
  };
}

export function moduleOrder(w: PlanWeights): ModuleNumber[] {
  return w.nightBedroom ? [1, 3, 2, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
}

export function focusAreas(w: PlanWeights): string[] {
  const out: string[] = [];
  if (w.valueConflict) out.push("Values, shame, and self-compassion");
  if (w.lossOfControl) out.push("Your environment and urge skills");
  if (w.nightBedroom) out.push("Environment changes start in week 2");
  if (w.stressMood) out.push("Extra coping-skills practice");
  if (out.length === 0) out.push("The full course, one step at a time");
  return out;
}

export function riskyWindowFor(risk: RiskMap): { start: string; end: string } | null {
  const pick = RISKY_PRIORITY.find((t) => risk.times.includes(t));
  if (pick) return RISKY_WINDOWS[pick];
  if (risk.situations.includes("Late at night")) return RISKY_WINDOWS["Late night"];
  return null;
}

export function isSevereDistress(intake: Pick<Intake, "ppcsScore" | "valuesConflict" | "lossOfControl">): boolean {
  return intake.ppcsScore >= SEVERE_PPCS || (intake.valuesConflict === 5 && intake.lossOfControl === 5);
}

export function generatePlan(intake: Intake, now: Date = new Date(), dailyMinutes: 5 | 10 | 20 = 10): Plan {
  const weights = weightsFor(intake);
  return {
    track: chooseTrack(intake),
    dailyMinutes,
    moduleOrder: moduleOrder(weights),
    weights,
    focusAreas: focusAreas(weights),
    atRisk: intake.ppcsScore >= PPCS6_CUTOFF,
    severeDistress: isSevereDistress(intake),
    morningTime: "08:00",
    eveningTime: "21:30",
    riskyWindow: riskyWindowFor(intake.risk),
    createdAt: now.toISOString(),
  };
}

/** Length of each track at one day a day, from the calendar itself so it can't drift. */
function trackInfo(track: Track, name: string): { name: string; weeks: number; days: number } {
  const none: PlanWeights = { valueConflict: false, lossOfControl: false, nightBedroom: false, stressMood: false };
  const days = buildCalendar(track, [1, 2, 3, 4, 5, 6], none).filter((u) => !isIntro(u)).length;
  return { name, weeks: Math.ceil(days / 7), days };
}

export const TRACK_INFO: Record<Track, { name: string; weeks: number; days: number }> = {
  light: trackInfo("light", "Light"),
  standard: trackInfo("standard", "Standard"),
  intensive: trackInfo("intensive", "Intensive"),
};
