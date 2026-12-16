/**
 * Copy for the Urge session (ported from the first Urge Helper site). Lines that have a recorded
 * voice clip in public/voice/ are matched by a hash of the exact text, so edit them knowingly:
 * a changed line simply plays no clip. Citations are kept next to the steps they support.
 */

export type StepId =
  | "rate"
  | "away"
  | "why"
  | "move"
  | "breathe"
  | "blocks"
  | "dot"
  | "reach"
  | "meaning"
  | "plan"
  | "walk"
  | "picture"
  | "lock"
  | "hold";

export const STEP_INFO: Record<StepId, { label: string; est: string }> = {
  rate: { label: "Check in", est: "10 sec" },
  away: { label: "Step away", est: "15 sec" },
  why: { label: "What led here", est: "20 sec" },
  move: { label: "Move", est: "2 min" },
  breathe: { label: "Breathe", est: "45 sec" },
  blocks: { label: "Stack", est: "3 min" },
  dot: { label: "Follow the dot", est: "40 sec" },
  reach: { label: "Reach out", est: "2 min" },
  meaning: { label: "What matters", est: "1 min" },
  plan: { label: "Lock it in", est: "45 sec" },
  walk: { label: "Walk it off", est: "10 min" },
  picture: { label: "Somewhere else", est: "1 min" },
  lock: { label: "Lock it down", est: "1 min" },
  hold: { label: "Hold it", est: "2 min" },
};

export type TriggerKey = "stress" | "bored" | "lonely" | "down" | "tired" | "cue" | "habit";

/** What set the urge off decides the two middle steps; iff/then seed the closing if-then plan. */
export const TRIGGERS: { k: TriggerKey; t: string; path: [StepId, StepId]; hi: [StepId, StepId]; iff: string; then: string; why: string }[] = [
  {
    k: "stress", t: "Stressed or anxious", path: ["hold", "blocks"], hi: ["blocks", "dot"], iff: "Stressed or wound up", then: "Walk it off",
    why: "Stress and anxiety came right before binges in a 10-week diary study (Wordecha et al. 2018). Hard muscle work burns off the wound-up feeling faster than sitting still, and short bouts of exercise lowered cravings in studies of other habits (Haasova et al. 2013). Breathing is there in the quick list if you want it.",
  },
  {
    k: "bored", t: "Bored", path: ["blocks", "dot"], hi: ["blocks", "dot"], iff: "Bored with nothing on", then: "Do 20 pushups",
    why: "Escaping boredom is one of the motives most tied to problem use (Bőthe et al. 2021). Boredom leaves your imagination free for the urge, so you get two tasks that occupy it (Skorka-Brown et al. 2015; Littel et al. 2016).",
  },
  {
    k: "lonely", t: "Lonely", path: ["reach", "blocks"], hi: ["blocks", "reach"], iff: "Lonely or cut off", then: "Text my person",
    why: "Using porn to escape bad feelings is tied to problem use (Bőthe et al. 2021). Connection is the real fix, so you reach out first, or talk it through here if there’s no one.",
  },
  {
    k: "down", t: "Down or upset", path: ["picture", "blocks"], hi: ["blocks", "picture"], iff: "Down or upset", then: "Text someone or go for a walk",
    why: "Low mood came before binges (Wordecha et al. 2018). Picturing somewhere you love lifts you and crowds out the urge’s pictures (Knäuper et al. 2011), and stacking blocks finishes the job.",
  },
  {
    k: "tired", t: "Tired or up late", path: ["blocks", "dot"], hi: ["blocks", "dot"], iff: "Up late and tired", then: "Put the phone in the kitchen",
    why: "Late at night, alone with your phone, is the classic risky situation that CBT programs plan around (Hallberg et al. 2019; Bőthe et al. 2021). Two short tasks fill your head, then the plan gets the phone out of the bedroom and you to sleep.",
  },
  {
    k: "cue", t: "Saw something that set it off", path: ["dot", "blocks"], hi: ["dot", "blocks"], iff: "Something sets me off", then: "Look away and leave the room",
    why: "A cue plants a vivid picture, and cravings run on pictures (Kavanagh et al. 2005). Eye movements fade that picture first (Littel et al. 2016), then stacking blocks crowds it out.",
  },
  {
    k: "habit", t: "Out of nowhere, just habit", path: ["blocks", "picture"], hi: ["blocks", "dot"], iff: "In bed with my phone", then: "Put the phone in the kitchen",
    why: "Habit urges arrive with no feeling attached, so the fastest fix is filling the mental space they use with blocks, then a pleasant picture of your own (Skorka-Brown et al. 2015; Knäuper et al. 2011).",
  },
];

/** Things the urge says to talk you into it. Tap only, never typed, so there is no room to argue for it. */
export const THOUGHTS = ["Just this once", "I deserve it", "I already slipped today", "It’s not a big deal", "I’ll start fresh tomorrow", "I’ll just look for a second", "No one will know"] as const;

/** What's actually true, for each excuse. Challenging these thoughts is a core CBT skill. */
export const TRUTH: Record<(typeof THOUGHTS)[number], string> = {
  "Just this once": "It’s never just once. “Just once” is how the habit keeps itself going, and every time makes the next urge a little stronger.",
  "I deserve it": "You do deserve to feel good. This won’t do that. It takes more than it gives, and you’ll feel worse after, not better.",
  "I already slipped today": "One slip doesn’t write off the day. Stopping now still counts, and it’s the part that matters most.",
  "It’s not a big deal": "If it weren’t a big deal to you, you wouldn’t be here. You came here because it matters.",
  "I’ll start fresh tomorrow": "Tomorrow starts today. The fresh start you want is this exact moment.",
  "I’ll just look for a second": "A second is how it always starts. Looking isn’t a safe middle ground, it’s the first step of giving in.",
  "No one will know": "You’ll know. And you’re the one this is for.",
};

/** The scripted talk-through for when there is nobody to reach. Tap replies only. */
export const TALK = {
  open: ["That’s okay. A lot of people feel exactly like this, especially in a moment like this one.", "You don’t have to tell anyone about this. You can just talk it through here.", "Which of these feels closest?"],
  reply: {
    "I don’t want anyone to know about this": "That’s completely fair. This is private, and you never have to tell anyone. You can talk it through here, and it stays here.",
    "It’s too personal to talk about": "Makes sense. Some things are just yours. You can still get it out of your head without saying it to anyone. That’s what we’re doing right now.",
    "There’s honestly no one right now": "That’s a hard place to be, and it’s far more common than people admit. You’re not the only one sitting with this right now.",
    "My friendships aren’t that close": "A lot of people feel that way, especially as life gets busier. Closeness can be rebuilt one small message at a time. It doesn’t have to happen today.",
    "I don’t have a partner right now": "That can make nights like this feel louder. The urge offers a shortcut to feeling wanted. It just never delivers the real thing, and you deserve the real thing.",
    "Everyone’s busy or asleep": "Timing is rough sometimes. You don’t need anyone awake to get through the next ten minutes.",
    "I’ve drifted from people": "Drifting happens quietly, and it’s not a verdict on you. People are often glad to hear from someone they’ve lost touch with, whenever you’re ready.",
    "I feel like a burden": "Most people are glad to hear from someone. Reaching out is far more often a gift than a burden. You’re allowed to take up a little space.",
    "I just feel empty": "That empty feeling is exactly what the urge feeds on. It promises to fill it, then leaves you emptier. Let’s give you something real instead.",
  } as Record<string, string>,
  helpQ: "What would help most right now?",
  help: {
    "Just get through the next few minutes": "Then that’s the whole goal. Nothing bigger. One step at a time, and you’ve already taken the first.",
    "Feel a little less alone": "You’re not alone in this. Plenty of people are getting through this exact moment tonight.",
    "Stop thinking about it": "Fighting a thought tends to bring it back. So we won’t fight it. We’ll give your mind something better to hold for a few minutes.",
    "Honestly, I’m not sure": "That’s okay. You don’t need to know. Showing up here instead of giving in already says a lot about you.",
  } as Record<string, string>,
  moodQ: "Last one. How are you doing underneath all this?",
  moods: ["I’m okay, just stuck in the moment", "Pretty low", "Kind of hopeless", "I’ve had thoughts of hurting myself"],
  harm: ["Thank you for saying so. That matters more than any urge, and you deserve to talk to a real person about it.", "You can call or text 988, any time, day or night. It’s free and confidential, and you don’t have to give your name.", "You can also keep going here."],
  okay: ["Good. Stuck moments pass. This one will too."],
  low: ["That’s a heavy thing to carry, and it makes sense the urge shows up when you feel this way. Low moments don’t last, even when they feel like they will.", "Getting through today without giving in is a real win."],
  close: "You showed up for yourself just now. That counts. Next is a game that crowds out the urge.",
};

export const MEANING_PICKS = ["Someone I love", "Who I want to be", "A goal I’m working toward", "My faith or values", "My health", "The people counting on me"] as const;
export const MEANING_MID: Record<(typeof MEANING_PICKS)[number], string[]> = {
  "Someone I love": ["Picture their face. Hear their voice.", "Think about who you want to be around them.", "What would they want you to do in the next ten minutes?"],
  "Who I want to be": ["Who do you want to become?", "Picture that version of you, a year from now.", "What would they want you to do in the next ten minutes?"],
  "A goal I’m working toward": ["Picture the day you reach it. Where are you? Who’s there?", "Think about what it takes from you, day by day.", "Spend the next ten minutes on that, not on this."],
  "My faith or values": ["Name the value. One word is enough.", "Think of a time you lived by it, even when it was hard.", "What does it ask of you in the next ten minutes?"],
  "My health": ["Picture yourself rested, clear-headed, with energy to spare.", "Think about how you want to feel when you wake up tomorrow.", "What would help your body most in the next ten minutes?"],
  "The people counting on me": ["Picture them. See their faces.", "Think about what they need from you, and what you want to give them.", "What would they want you to do in the next ten minutes?"],
};
export const meaningLines = (pick: (typeof MEANING_PICKS)[number]) => [
  `Picture it: ${pick[0].toLowerCase() + pick.slice(1)}.`,
  "See it clearly. A face, a place, a moment.",
  "Why does it matter to you?",
  ...MEANING_MID[pick],
  "Hold onto that. It’s bigger than this urge.",
];

/** Think past the urge to how it ends: the long-term-consequences strategy from regulation-of-craving research. */
export const WALK = [
  "Pick up the pace a little.", "Swing your arms. Breathe through your nose.", "Name five things you can see.", "Notice your feet hitting the ground.",
  "If the urge comes back, pick up the pace.", "Feel the air on your face.", "Halfway. You’re doing it.", "Four things you can hear.", "Keep the pace up a little longer.", "Almost there. Start heading back.",
];

export const PLACES = ["A beach at sunset", "A forest trail", "Your favorite meal", "A game you love", "Swimming", "A trip you took"];
export const placeLines = (place: string) => [
  `Picture ${place}. Make it as real as you can.`,
  "Look around. What colors do you see? Where’s the light coming from?",
  "Listen. What can you hear?",
  "Is there a smell? A taste?",
  "Feel it. The air on your skin, the ground under you.",
  "Stay a little longer. Nothing to do but be there.",
];

/** Why someone hits the X, and the answer to each. Leaving takes a deliberate hold. */
export const LEAVE = {
  better: { t: "I feel better now", h: "Quieter isn’t gone.", p: "Right when it eases is when most people stop, and it’s when the urge sneaks back. Finish with a plan for next time.", stay: "Finish with a plan" },
  givein: { t: "I’m about to give in", h: "That’s the urge talking.", p: "You don’t have to win the argument. Push the decision back 10 minutes and spend them away from the screen.", stay: "Decide in 10 minutes" },
  nothelp: { t: "This isn’t helping", h: "Let’s switch it up.", p: "Not every tool works every time. Skip to the next one.", stay: "Try the next one" },
  time: { t: "I don’t have time", h: "Two minutes still counts.", p: "Finish this step, then decide.", stay: "Okay, back to it" },
} as const;
export type LeaveKey = keyof typeof LEAVE;

/** One-tap rounds offered in the minutes after a session. */
export const QUICK: [StepId, string, string][] = [
  ["blocks", "Stack blocks", "The strongest one · 3 min"],
  ["breathe", "Breathe", "Slow it down · 45 sec"],
  ["dot", "Follow the dot", "Fades the picture · 40 sec"],
  ["walk", "Walk it off", "Out the door · 10 min"],
];

/**
 * "Stay with me": the screen to leave open after a session. No countdown and no finish line: the
 * risk runs for hours (urges recur; lapses follow context, not the peak of one urge), so it counts
 * up and the user turns it off. Lines rotate over the photos; the user's own reasons come up
 * every other line. No line promises the urge ends by a set time.
 */
export const STAY = {
  lines: [
    "You chose this tonight. Keep choosing it.",
    "Nothing to fix right now. Just stay out of reach of it.",
    "Phone down, hands busy, eyes up.",
    "Bored is fine. Bored is safe.",
    "The plan is already made. Just follow it.",
    "Tomorrow-you is counting on tonight-you.",
    "You don’t have to feel strong. You just have to stay here.",
    "One quiet evening at a time.",
    "If it pulls, tap below. Don’t wait to see where it goes.",
    "This is what holding the line looks like.",
    "Nobody sees this part. It still counts.",
    "You’ve done harder things than sit through a boring hour.",
  ],
  /** Every five minutes, out loud. */
  voice: ["Still here. You’re doing it.", "Another five minutes. Still with you.", "Still going. Keep it easy.", "Five more minutes held. Nice and steady."],
  goalVoice: "That’s your first goal. Keep it open as long as you like.",
  /** "I'm bored": boredom is where the evening tips. Things to do away from the screen. */
  bored: ["Take a hot shower", "Make something to eat", "Tidy one surface", "Text a friend about anything else", "Put on a show, on the TV", "Read a few pages", "Do 20 squats", "Get ready for bed"],
  /** In-app, and back here after. */
  boredApp: [
    ["blocks", "Stack blocks", "Hands and head busy · 3 min"],
    ["walk", "Walk it off", "Out the door · 10 min"],
    ["breathe", "Breathe", "Slow it down · 45 sec"],
  ] as [StepId, string, string][],
} as const;

export const HOUR_PICKS = ["Go for a walk", "Call someone", "Read", "Cook something", "Go to sleep"];

/**
 * The next few hours. The risk is the evening, not the urge: slips cluster after a session ends,
 * alone with the phone. So the plan covers where the device goes, what happens next, and what
 * to do if it comes back (if-then plans: Gollwitzer & Sheeran 2006; stimulus control).
 */
export const TEXTS = ["Hey, rough night. Got five minutes to talk?", "Thinking of you. How’s your week going?", "Want to grab food or walk tomorrow?"];
export const PHONE_PICKS = ["Charging outside the bedroom", "In another room", "Blocker on, then put away", "Handed to someone"];
export const BACK_PICKS = ["Open Help now", "Change rooms", "Text my person", "Do 20 squats", "Go to sleep"];

/**
 * "I'm about to give in": push the decision back 10 minutes and spend them changing the
 * situation, not thinking about the urge. Delay is a standard relapse-prevention step (Marlatt &
 * Gordon 1985); brief exercise lowered acute cravings in studies of other habits (Haasova et al.
 * 2013); distance from the device is stimulus control. No line asks them to picture the act or
 * weigh how it would feel: dwelling on a craving tends to build it (Kavanagh et al. 2005).
 */
export const DECIDE = {
  mins: 10,
  title: "You don’t have to decide now.",
  sub: "If you still want to when the timer ends, decide then. Until then, keep your body busy.",
  lines: [
    "You don’t have to argue with it. Just don’t decide yet.",
    "Put the phone somewhere you can’t reach from where you are.",
    "Stand up and change rooms. The urge is tied to where you are.",
    "Give your hands something to do: water, pushups, dishes, a shower.",
    "Text someone. Anything. A reply changes the moment.",
    "What’s the next thing on tonight? Start it now.",
  ],
  text: "Rough moment. Can you check on me in 10 minutes?",
  endTitle: "Ten minutes. Where’s it at now?",
};

/**
 * Right after a slip: a guided reset, not an analysis. The danger now is the abstinence violation
 * effect: "I've already blown it" turns one slip into a binge (Marlatt & Gordon 1985; Curry,
 * Marlatt & Gordon 1987). Self-criticism after a setback lowers the effort to do better, and
 * self-kindness raises it (Breines & Chen 2012). So: close it, move, answer the "blown it"
 * thought, show what still counts, and lock in the next hour. Looking at what happened waits
 * until the next day.
 */
export const SLIPPED = {
  lines: [
    "This was one slip. It isn’t who you are.",
    "Right now your mind may say: I’ve already blown it, so why stop now.",
    "That thought is how one slip turns into a whole night. It’s a feeling, not a fact.",
    "Nothing you built is gone. Every day you showed up still counts.",
    "Feeling bad means you care where this goes. Keep the care. Let go of the shame.",
    "The only job left tonight is the next hour.",
  ],
  next: ["Go to sleep", "Take a shower", "Eat something", "Go for a walk", "Call someone", "Read"],
};
