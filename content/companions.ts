/**
 * Four made-up companions, after the published online program for problematic porn use: after
 * a reflection question you can read how each of them answered the same question. They are
 * fictional and labelled so everywhere; they show different ways into the same question, not
 * results or testimonials. Answers exist for every reflection question in the course, keyed by the think card's id.
 */

import { COMPANION_ANSWERS_LATER } from "./companions-units";

export type CompanionId = "sam" | "jordan" | "alex" | "chris";

export const COMPANIONS: Record<CompanionId, { name: string; line: string }> = {
  sam: { name: "Sam", line: "Mid-20s. Late nights in bed with the phone, especially when sleep won't come." },
  jordan: { name: "Jordan", line: "Late 30s, in a relationship. A demanding job; it became the way to switch off after work." },
  alex: { name: "Alex", line: "A student living alone. Lonely, bored weekends with too much free time." },
  chris: { name: "Chris", line: "Mid-40s. Has tried to stop many times; carries a lot of shame. Cutting back first." },
};

export const COMPANION_ORDER: CompanionId[] = ["sam", "jordan", "alex", "chris"];

const UNIT1_ANSWERS: Record<string, Record<CompanionId, string>> = {
  "hour-before": {
    sam: "Almost always after 11, lying in bed. I'd been scrolling for ages because I couldn't sleep, and I felt wired and a bit flat at the same time.",
    jordan: "Home from work around 7, before my partner got back. Head still buzzing from the day, laptop open on the couch.",
    alex: "Saturday afternoons in my room with nothing planned. Everyone else seemed to be out. I was bored and lonely.",
    chris: "Late, after everyone's gone to bed. Usually after a day where I felt I hadn't done enough. That heavy feeling.",
  },
  "first-move": {
    sam: "Get out of bed and put the phone on the charger in the kitchen. Then come back without it.",
    jordan: "Close the laptop and go for a ten-minute walk round the block before I sit down again.",
    alex: "Leave my room. Kitchen, hallway, outside, anywhere with other people or at least a window.",
    chris: "Stand up and run the cold tap over my hands. It sounds silly, but it breaks the spell long enough to think.",
  },
  "before-after": {
    sam: "Before: restless and can't switch my head off. After: even more awake, and annoyed at myself.",
    jordan: "Before: wound up and tense from work. After: a few minutes of quiet, then flat and a bit guilty when my partner walks in.",
    alex: "Before: bored and lonely. After: still lonely, plus I'd lost the afternoon.",
    chris: "Before: low, like I'd failed at the day. After: lower. It never actually fixes the feeling it starts with.",
  },
  "miss-most": {
    sam: "Falling asleep. I'd miss it as a way to knock myself out. Instead: an audiobook on a sleep timer, phone across the room.",
    jordan: "The switch-off after work. Instead I could do a run or a shower as the line between work and home.",
    alex: "Filling empty time. I could go to the gym or the library on Saturdays so I'm not in my room.",
    chris: "The escape from feeling bad. I don't have a good replacement yet. Maybe calling my brother, who knows some of it.",
  },
  "guess-week": {
    sam: "Probably five times, mostly weeknights. Maybe not Friday because I was out.",
    jordan: "Three times, I think. Monday, Wednesday, and one at the weekend.",
    alex: "Honestly maybe eight or nine. Most days, twice at the weekend.",
    chris: "Four? I genuinely don't know, and that bothers me.",
  },
  "skip-reasons": {
    sam: "Being too tired at night and telling myself I'll do it tomorrow.",
    jordan: "Not wanting to write it down on a bad day, as if that makes it more real.",
    alex: "Shame. If I slipped, I'd want to pretend the day didn't happen.",
    chris: "A good week. I'd think I don't need it anymore and stop, which is exactly when it creeps back.",
  },
  "hidden-cue": {
    sam: "Looking back, it was the phone being in my hand in the dark. Nothing else had to happen.",
    jordan: "A tense call at 5 PM. By 7 I'd forgotten about it, but I was still carrying it.",
    alex: "Seeing friends' stories of a party I wasn't at. I didn't connect it at the time.",
    chris: "An email from my boss saying 'quick chat tomorrow'. I spent the evening anxious without noticing it.",
  },
  "accurate-line": {
    sam: "This is my brain expecting a reward because it's late and I'm in bed with my phone. It'll pass if I get up.",
    jordan: "This is the stress from today looking for a shortcut. A walk does the same job without the crash.",
    alex: "I'm bored and lonely, not actually wanting this. It feels urgent but it isn't.",
    chris: "This is an urge, not an order. It peaks and fades, and I don't have to do anything about it.",
  },
  "risky-objects": {
    sam: "Phone, charger right by the pillow, headphones, the dark, and the fact that the bed is where I scroll.",
    jordan: "Laptop on the couch, the empty flat, the TV remote I don't actually use, the lock on the door.",
    alex: "My desk chair, the gaming PC, the closed door, the curtains I keep shut all day.",
    chris: "The spare-room computer, the late-night quiet, a second browser I don't use for anything else.",
  },
  "add-to-space": {
    sam: "A paper book on the pillow and the phone charger moved out to the hallway.",
    jordan: "My running shoes by the front door, so the first thing I see coming home is the other option.",
    alex: "Open curtains and a list of three things to do on a Saturday stuck on the wall.",
    chris: "A sticky note on the monitor with one line from my reasons.",
  },
  "would-miss": {
    sam: "That it gets me to sleep when my head won't stop.",
    jordan: "Ten minutes where nobody needs anything from me.",
    alex: "Something that makes empty time go fast.",
    chris: "The relief, even though it's short. For a minute I don't feel anything.",
  },
  "hidden-cost": {
    sam: "How wrecked I feel at work the next morning, and that I've stopped seeing friends late because I want to get home to it.",
    jordan: "That I'm half-present with my partner. I'm in the room but somewhere else.",
    alex: "That I don't really try to meet people anymore. It's easier to stay in.",
    chris: "How I talk to myself. Years of feeling like a fraud.",
  },
  "understand-now": {
    sam: "It's almost all about where the phone is at night. Not willpower.",
    jordan: "It's doing a job: switching off after work. I need a different off-switch.",
    alex: "It's about being bored and alone, not really about porn.",
    chris: "That shame after a slip makes the next one more likely, not less.",
  },
  "hardest-day": {
    sam: "Wednesday. Couldn't sleep, had an early start, and I'd left the phone by the bed again.",
    jordan: "Tuesday. A deadline went badly and my partner was out late.",
    alex: "Saturday. No plans, rainy, everyone else busy.",
    chris: "Thursday. An awkward meeting, and I came home already feeling like I'd failed.",
  },
  "values-moment": {
    sam: "I went to bed early before a match on Sunday. That's health, and being someone the team can count on.",
    jordan: "I cooked dinner for my partner when they'd had a rough day. Being there for people.",
    alex: "I went to a study group I almost skipped. Connection, and doing well at uni.",
    chris: "I helped my son with homework instead of zoning out. Being a good dad.",
  },
  "value-1am": {
    sam: "Health. It'd say: phone in the kitchen, lights off, now.",
    jordan: "Being present. It'd say: close the laptop and go find my partner.",
    alex: "Connection. It'd say: message someone, even just a meme.",
    chris: "Self-respect. It'd say: go to bed, you can be proud of tomorrow morning.",
  },
  "gap-moment": {
    sam: "Last Sunday I was too tired to enjoy a game I'd been looking forward to, because I'd been up till 2.",
    jordan: "My partner wanted to talk about a trip and I was distracted and short with them.",
    alex: "Friends invited me out and I said no, then spent the night in my room.",
    chris: "I snapped at my daughter the morning after a bad night, out of guilt more than anything.",
  },
  "closed-gap": {
    sam: "Phone charging in the kitchen by 11, reading for a bit, asleep by midnight, actually rested.",
    jordan: "Walk after work, dinner together, phone away, an actual conversation.",
    alex: "Dinner with someone, a bit of studying, a game with friends online, bed at a normal time.",
    chris: "A normal evening I don't have to hide anything from. Bed without the weight.",
  },
  "changed-before": {
    sam: "I quit energy drinks. What worked was not buying them, not trying to resist them in the fridge.",
    jordan: "I got fit a few years ago. A fixed time and a friend expecting me.",
    alex: "Learning to drive. Lots of short practices, not one big push.",
    chris: "I quit cigarettes 10 years ago. Patches, and telling my wife so I couldn't hide it.",
  },
  "confidence-drop": {
    sam: "Bad sleep. When I'm wrecked I feel like I can't do anything right.",
    jordan: "Work stress. When work goes badly I feel like I'm failing everywhere.",
    alex: "Slipping on a Saturday. Then I think the whole week is ruined.",
    chris: "The thought 'here we go again'. Every slip feels like proof.",
  },
  "skill-grow": {
    sam: "Cooking. I burned a lot of food. It got better by doing it every day, not by reading about it.",
    jordan: "Presenting at work. Lots of small presentations, getting less bad each time.",
    alex: "Guitar. Fingers hurt for weeks, then it clicked.",
    chris: "Being patient with my kids. Messing up, apologizing, trying again.",
  },
  "advice-slip": {
    sam: "Charge the phone outside the bedroom that night, no exceptions.",
    jordan: "Do something physical as soon as you get home, before you sit down.",
    alex: "Get out of the room on Saturday before noon, and plan one thing with someone.",
    chris: "Don't spiral. Note what happened and set up one thing differently for tomorrow.",
  },
  "hard-night-self": {
    sam: "Tired and wired, telling myself 'just five minutes of scrolling'.",
    jordan: "Fried from work, telling myself I deserve a break.",
    alex: "Lonely, telling myself nobody would know or care anyway.",
    chris: "Low, telling myself I've already failed so what's the point.",
  },
  "thank-yourself": {
    sam: "Sleeping properly again.",
    jordan: "Being with my partner when I'm with them.",
    alex: "Getting out of my room and having a life.",
    chris: "Stopping the cycle of beating myself up.",
  },
  "who-safe": {
    sam: "My older brother. He's been through stuff and doesn't judge.",
    jordan: "My partner, eventually. For now, a friend from the gym who's quite open about his own stuff.",
    alex: "My cousin. We talk about everything and she doesn't gossip.",
    chris: "A counselor. I'm not ready to tell anyone I know yet.",
  },
  "friend-ask": {
    sam: "I'd be glad they trusted me. I wouldn't think less of them at all.",
    jordan: "I'd feel close to them. It would mean a lot.",
    alex: "Honestly honored. Nobody really asks me for that.",
    chris: "Glad. Which makes me realize I'm harder on myself than I'd be on anyone else.",
  },
  "useful-line": {
    sam: "Phone in the kitchen, and you'll thank yourself at 7 AM.",
    jordan: "Close the laptop and go find them.",
    alex: "You're bored, not broken. Get out of the room.",
    chris: "One slip is one event. Tomorrow morning is a separate choice.",
  },
  "biggest-trigger": {
    sam: "The phone in bed at night. Everything else is secondary.",
    jordan: "Coming home stressed to an empty flat.",
    alex: "Empty weekends alone.",
    chris: "Feeling like I've failed at something that day.",
  },
};

export const COMPANION_ANSWERS: Record<string, Record<CompanionId, string>> = { ...UNIT1_ANSWERS, ...COMPANION_ANSWERS_LATER };

/** Which companion to show first, from the intake's risky moods and times. */
export function suggestCompanion(risk: { times?: string[]; moods?: string[] } | undefined): CompanionId {
  const all = [...(risk?.times ?? []), ...(risk?.moods ?? [])].join(" ").toLowerCase();
  if (/late|night|can.?t sleep|bed/.test(all)) return "sam";
  if (/stress|work/.test(all)) return "jordan";
  if (/lonely|bored|alone/.test(all)) return "alex";
  return "chris";
}
