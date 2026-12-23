/**
 * A reply to a written answer, worked out on the device: nothing is sent anywhere. It reads the
 * answer for a few things a CBT workbook would point out (a time, a place or device, a feeling,
 * a person or value, a permission-giving thought, an all-or-nothing line), quotes the person's own
 * words back, and says one useful thing about each. It is pattern matching, not understanding, so
 * it only says what is safe to say about any answer that contains those words.
 */

export type Reply = {
  /** One to three short lines, each tied to something they wrote. */
  lines: string[];
  /** Words that suggest they may be in danger: the card points to Help. */
  crisis: boolean;
};

type Rule = { key: string; re: RegExp; say: (quote: string, word: string) => string };

const CRISIS = /\b(kill myself|killing myself|end my life|end it all|suicid\w*|don'?t want to (be alive|live|exist)|better off dead|hurt myself|self[- ]harm)\b/i;

// Order matters: the first rules are the most useful to point out.
const RULES: Rule[] = [
  {
    key: "allornothing",
    re: /\b(never (going to |gonna )?(beat|stop|change|quit|get better|be free)|i'?ll never|always fail|hopeless|pointless|no point|can'?t do (this|it)|give up|worthless|hate myself|i'?m (disgusting|broken|pathetic|weak))\b/i,
    say: (q) => `You wrote “${q}”. That's an all-or-nothing thought, and it's common after hard days. It's a feeling about right now, not a prediction. One honest next step counts more than how you feel about the whole thing.`,
  },
  {
    key: "permission",
    re: /\b(just (this )?once|one (more )?time|quick look|just a (little|bit|peek|look)|i (deserve|earned)|i'?ve earned|treat myself|already (blew|ruined|messed)|what'?s the harm|doesn'?t (really )?matter|no one (will )?know|nobody (will )?know|it'?s not that bad)\b/i,
    say: (q) => `“${q}” is a permission thought: the line that makes a slip feel allowed. Spotting it in your own words is the skill. Next time it shows up, you'll recognize it as the urge talking.`,
  },
  {
    key: "time",
    re: /\b(late at night|late night|at night|midnight|after midnight|[0-9]{1,2} ?(am|pm|a\.m\.|p\.m\.)|after work|after school|weekends?|sunday|saturday|friday night|in the morning|first thing|bedtime|before bed|can'?t sleep|couldn'?t sleep|insomnia|evenings?|late)\b/i,
    say: (q, w) => `You named a time: “${q}”. ${/sleep|bed|night|late|midnight|am\b|pm\b/i.test(w) ? "Late hours come back every day, which makes them the easiest part to plan for: the phone's place and your bedtime can be set before you're tired." : "Times repeat, so this is something you can plan for in advance instead of deciding in the moment."}`,
  },
  {
    key: "device",
    re: /\b(phone|laptop|computer|tablet|ipad|headphones|screen|scrolling|scrolled|browser)\b/i,
    say: (q) => `“${q}”: the device is part of the chain. Where it charges and when it leaves the room are changes you make once and then don't have to fight about.`,
  },
  {
    key: "place",
    re: /\b(in bed|bedroom|bathroom|shower|couch|sofa|desk|my room|dorm|home alone|alone at home|house (was |is )?(empty|quiet)|alone)\b/i,
    say: (q) => `“${q}”: a place or setting is part of the chain. Changing the setting ahead of time is easier than resisting inside it.`,
  },
  {
    key: "feeling",
    re: /\b(stress(ed)?|anxious|anxiety|worried|bored|boredom|lonely|loneliness|alone|tired|exhausted|sad|(?:feel|feeling|felt|was|am|i'?m) down|depressed|numb|angry|frustrated|rejected|restless|overwhelmed|ashamed|shame|guilty|guilt|hurt|horny|aroused)\b/i,
    say: (_q, w) => {
      const f = w.toLowerCase().replace(/^(feel|feeling|felt|was|am|i'?m)\s+/, "");
      const job: Record<string, string> = {
        bored: "something to do",
        boredom: "something to do",
        lonely: "company",
        loneliness: "company",
        tired: "an easy way to switch off",
        exhausted: "an easy way to switch off",
        horny: "a quick release",
        aroused: "a quick release",
      };
      const need = job[f] ?? (/stress|anxi|worr|overwhelm|restless/.test(f) ? "relief" : /sad|down|depress|empty|numb|hurt|reject/.test(f) ? "comfort" : /angry|frustrat/.test(f) ? "a way to let off steam" : /asham|shame|guilt/.test(f) ? "escape from a bad feeling" : "relief");
      return `You named a feeling: ${f}. When that's there, the habit has been doing a job, usually ${need}. The plan works best when it gives you some of that ${need} another way.`;
    },
  },
  {
    key: "person",
    re: /\b(my (partner|girlfriend|boyfriend|wife|husband|fianc[eé]e?|kids?|son|daughter|children|family|mom|mum|dad|parents|brother|sister|friends?|faith|church)|god|faith|future self|the person i want to be)\b/i,
    say: (q) => `You brought up “${q}”. That's a reason with a face on it, and those hold up better on hard nights than general reasons do. It's worth keeping where you'll see it.`,
  },
  {
    key: "action",
    re: /\b(i (get up|got up|leave|left|walk|walked|go outside|went outside|call|called|text|texted|put|plug|charge|turn off|shower|read|went to bed|go to bed)|put (it|the phone|my phone)|walk(ed)? out|charger|kitchen)\b/i,
    say: (q) => `“${q}” is a physical action, which is what makes a plan work at 1 AM. Moving your body or your phone beats trying to out-think the urge.`,
  },
];

/** The phrase around a match, so the reply quotes the person's words rather than a keyword. */
function quoteAround(text: string, index: number, length: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  // Find the clause (between , . ; ! ? and dashes) containing the match.
  const before = clean.slice(0, index);
  const start = Math.max(before.search(/[^.,;!?\u2014-]*$/), 0);
  const restIdx = clean.slice(index + length).search(/[.,;!?\u2014]/);
  const end = restIdx === -1 ? clean.length : index + length + restIdx;
  let q = clean.slice(start, end).trim();
  if (q.length > 70) {
    // Keep a window of whole words around the match.
    const a = Math.max(0, index - start - 25);
    let w = q.slice(a, a + 70);
    if (a > 0) w = "…" + w.replace(/^\S*\s/, "");
    if (a + 70 < q.length) w = w.replace(/\s\S*$/, "") + "…";
    q = w.trim();
  }
  return q.replace(/^["“”']+|["“”']+$/g, "");
}

export function replyTo(text: string): Reply {
  const t = text.replace(/\s+/g, " ").trim();
  if (CRISIS.test(t)) {
    return {
      crisis: true,
      lines: ["Thank you for writing that down. If you're thinking about hurting yourself, please reach out to someone right now: the Help page has crisis lines you can call or text any time."],
    };
  }
  const words = t ? t.split(" ").length : 0;
  const lines: string[] = [];
  const used = new Set<string>();
  for (const r of RULES) {
    if (lines.length >= 2) break;
    const m = r.re.exec(t);
    if (!m || used.has(r.key)) continue;
    // "alone" can be a place or a feeling; let the first rule that takes it keep it.
    if (r.key === "feeling" && used.has("place") && /^alone$/i.test(m[0])) continue;
    // A device and a place in the same clause make the same point; say it once.
    if (r.key === "place" && used.has("device")) continue;
    used.add(r.key);
    lines.push(r.say(quoteAround(t, m.index, m[0].length), m[0]));
  }
  if (words < 8) lines.push(lines.length ? "If you can, add one more detail next time: when, where, or what you felt. Details are what make a plan fit." : "Short and honest is a good start. If you can, add one detail: when it was, where you were, or what you felt. Details are what make a plan fit you.");
  else if (!lines.length) lines.push("You put real thought into that. It's saved in My answers, and later lessons will bring it back when it's useful.");
  return { lines, crisis: false };
}
