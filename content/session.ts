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
  | "surf"
  | "blocks"
  | "dot"
  | "journal"
  | "reach"
  | "meaning"
  | "plan"
  | "forward"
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
  surf: { label: "Ride it out", est: "90 sec" },
  blocks: { label: "Stack", est: "3 min" },
  dot: { label: "Follow the dot", est: "40 sec" },
  journal: { label: "Write it out", est: "2 min" },
  reach: { label: "Reach out", est: "2 min" },
  meaning: { label: "What matters", est: "1 min" },
  plan: { label: "Lock it in", est: "45 sec" },
  forward: { label: "Think it through", est: "1 min" },
  walk: { label: "Walk it off", est: "10 min" },
  picture: { label: "Somewhere else", est: "1 min" },
  lock: { label: "Lock it down", est: "1 min" },
  hold: { label: "Hold it", est: "2 min" },
};

export type TriggerKey = "stress" | "bored" | "lonely" | "down" | "tired" | "cue" | "habit";

/** What set the urge off decides the two middle steps; iff/then seed the closing if-then plan. */
export const TRIGGERS: { k: TriggerKey; t: string; path: [StepId, StepId]; hi: [StepId, StepId]; iff: string; then: string; why: string }[] = [
  {
    k: "stress", t: "Stressed or anxious", path: ["breathe", "blocks"], hi: ["breathe", "blocks"], iff: "Stressed or wound up", then: "Breathe, then walk it off",
    why: "Stress and anxiety came right before binges in a 10-week diary study (Wordecha et al. 2018), so you calm your body first with long exhales (Balban et al. 2023).",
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
    k: "down", t: "Down or upset", path: ["picture", "blocks"], hi: ["blocks", "picture"], iff: "Down or upset", then: "Write it out here",
    why: "Low mood came before binges (Wordecha et al. 2018). Picturing somewhere you love lifts you and crowds out the urge’s pictures (Knäuper et al. 2011), and stacking blocks finishes the job.",
  },
  {
    k: "tired", t: "Tired or up late", path: ["breathe", "blocks"], hi: ["breathe", "blocks"], iff: "Up late and tired", then: "Put the phone in the kitchen",
    why: "Late at night, alone with your phone, is the classic risky situation that CBT programs plan around (Hallberg et al. 2019; Bőthe et al. 2021). You settle down, then the plan gets you to sleep.",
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
    "Just get through the next few minutes": "Then that’s the whole goal. Nothing bigger. Urges rise, peak and fade, and you’re already partway through this one.",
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
export const FORWARD = [
  "If you gave in, how would you feel ten minutes later?",
  "How would you feel about it tomorrow morning?",
  "What would it cost you? Your time, your streak, how you see yourself.",
  "Now think about getting through today instead.",
  "How would you feel tomorrow morning then?",
  "That’s the version worth choosing.",
];

export const WALK = [
  "Pick up the pace a little.", "Swing your arms. Breathe through your nose.", "Name five things you can see.", "Notice your feet hitting the ground.",
  "If the urge comes back, just notice it. Keep walking.", "Feel the air on your face.", "Halfway. You’re doing it.", "Four things you can hear.", "Keep the pace up a little longer.", "Almost there. Start heading back.",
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

export const SURF = [
  "Get comfortable. Keep your eyes on the little light riding the wave.",
  "Tell yourself: this is an urge. It’s a feeling. It doesn’t get to give orders.",
  "Where do you feel it? Your chest, your stomach, your hands?",
  "What’s it like? Tight, warm, buzzy, heavy? You don’t have to change it.",
  "Breathe into that spot. Let it sit there.",
  "Think of it as a wave. You’re riding on top, not getting pulled under.",
  "If your mind starts making a case for it, notice that. It’s just thinking. Come back to your body.",
  "Waves crest and break. Has it shifted at all? Even a little?",
  "One long breath out. You just watched an urge and didn’t act on it.",
];

export const JOURNAL_QS = ["What was happening right before it hit?", "What were you actually feeling underneath it?", "What helped most just now?", "What would you tell a friend who felt this way?"];
export const TAGS = ["Hungry", "Angry", "Lonely", "Tired", "Bored", "Stressed", "Anxious", "Sad", "In bed", "Late night"];
export const FIX: Record<string, string> = {
  Hungry: "Go eat something, even something small, and drink some water.",
  Angry: "Write one sentence about what got to you, then let it sit until tomorrow.",
  Tired: "Honestly, sleep is the best move. Leave the phone charging outside your room.",
  Lonely: "Reach out to one person. It doesn’t have to be deep.",
};
export const TEXTS = ["Hey, rough night. Got five minutes to talk?", "Thinking of you. How’s your week going?", "Want to grab food or walk tomorrow?"];

/** Why someone hits the X, and the answer to each. Leaving takes a deliberate hold. */
export const LEAVE = {
  better: { t: "I feel better now", h: "Quieter isn’t gone.", p: "Right when it eases is when most people stop, and it’s when the urge sneaks back. Finish with a quick plan. It takes two minutes.", stay: "Finish with a plan" },
  givein: { t: "I’m about to give in", h: "That’s the urge talking.", p: "It’s at its loudest right now, and the loudest point is the peak. You don’t have to win the argument. Just push the decision back 10 minutes.", stay: "Decide in 10 minutes" },
  nothelp: { t: "This isn’t helping", h: "Let’s switch it up.", p: "Not every tool works every time. Skip to the next one. The urge is already weaker than when you started, even if it doesn’t feel like it.", stay: "Try the next one" },
  time: { t: "I don’t have time", h: "Two minutes still counts.", p: "Even a couple more minutes cuts the urge. Finish this step, then decide.", stay: "Okay, back to it" },
} as const;
export type LeaveKey = keyof typeof LEAVE;

/** One-tap rounds offered in the minutes after a session. */
export const QUICK: [StepId, string, string][] = [
  ["blocks", "Stack blocks", "The strongest one · 3 min"],
  ["breathe", "Breathe", "Slow it down · 45 sec"],
  ["dot", "Follow the dot", "Fades the picture · 40 sec"],
  ["surf", "Ride it out", "Watch it pass · 90 sec"],
];

export const HOUR_PICKS = ["Go for a walk", "Call someone", "Read", "Cook something", "Go to sleep"];
export const THEN_DEFAULTS = ["Put the phone in the kitchen", "Do 20 pushups", "Open Urge Helper", "Text my person"];

/**
 * "I'm about to give in": push the decision back 10 minutes instead of fighting it. Cravings
 * peak and fade, so a delay alone takes much of the force out (Marlatt & Gordon 1985; urge
 * delay in CBT). The lines go after the pleasure the urge promises: wanting and liking run on
 * different brain systems, so the pull can promise more than the act delivers (Berridge &
 * Robinson 2016), and questioning what you expect from it lowers the pull (expectancy
 * challenge; Darkes & Goldman 1993). Boredom is the opening, so there's something to do.
 */
export const DECIDE = {
  mins: 10,
  title: "You don’t have to decide now.",
  sub: "Push the decision back 10 minutes. If you still want to when the timer ends, decide then. Urges peak and pass, and most are a lot weaker 10 minutes later.",
  lines: [
    "The urge is promising something good. Think about how it actually goes.",
    "The good part lasts a few minutes. Then what?",
    "Picture right after. Phone in your hand, tab still open. How do you feel?",
    "Wanting something and enjoying it run on different systems in the brain. The urge can promise more than it delivers.",
    "Has it ever been as good as the urge said it would be?",
    "Bored is when the urge gets loud. Give your hands something to do for these 10 minutes.",
  ],
  feelQ: "Honestly, 10 minutes after giving in, how do you usually feel?",
  feel: ["Worse than now", "About the same", "Better"],
  feelReply: {
    "Worse than now": "Hold on to that. It’s the part the urge leaves out.",
    "About the same": "So it doesn’t fix anything. It just costs you.",
    "Better": "Maybe for a few minutes. Is that still true an hour later?",
  } as Record<string, string>,
  text: "Rough moment. Can you check on me in 10 minutes?",
  endTitle: "Ten minutes. Where’s it at now?",
};
