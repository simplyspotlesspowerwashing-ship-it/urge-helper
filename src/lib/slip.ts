/** Slip protocol helpers. */
import { SLIP_CHOSE } from "@content/lists";

/** A plan written for exactly this situation, for the user to edit. */
export function suggestPlan(f: { time: string; place: string; mood: string; device: string; before: string; missing: string; thought?: string }): { ifText: string; thenText: string } {
  // A choice, not a gap: the plan goes at the moment of deciding, not the situation.
  if (f.missing === SLIP_CHOSE) {
    const t = f.thought?.replace(/^["“'\s]+|["”'.!\s]+$/g, "");
    return {
      ifText: t ? `I catch myself thinking "${t}"` : "I notice myself starting to decide to do it",
      thenText: `I tap "I'm about to give in" and wait 10 minutes before I decide anything`,
    };
  }
  const bits: string[] = [];
  if (f.time) bits.push(f.time === "Late night" ? "it's late at night" : `it's ${f.time.toLowerCase()}`);
  if (f.place) bits.push(f.place === "Alone at home" ? "I'm alone at home" : `I'm in the ${f.place.toLowerCase()}`);
  if (f.mood) bits.push(`I feel ${f.mood.toLowerCase()}`);
  const ifText = bits.length ? bits.join(" and ") : "I notice the same situation again";
  let thenText: string;
  if (f.missing === "Didn't use the tools") thenText = "I open the urge button before deciding anything";
  else if (f.place === "Bedroom" || f.time === "Late night") thenText = `I put the ${(f.device || "phone").toLowerCase()} outside the room and leave for 5 minutes`;
  else if (f.device) thenText = `I put the ${f.device.toLowerCase()} down and go somewhere with other people`;
  else thenText = "I stand up, leave the room, and text someone";
  return { ifText, thenText };
}
