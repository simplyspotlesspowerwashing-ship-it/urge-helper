/**
 * Unit 3, Change your environment: cue control, friction, if-then plans, and deciding ahead.
 * One week; day 7 is the review. Unit 1 Day 5 already introduced room rules, so this unit goes
 * further: devices, hours, feeds, if-then plans tied to the user's chains, fresh starts, and
 * commitments made in advance.
 */
import type { ProgramDay } from "./types";

export const UNIT_3: ProgramDay[] = [
  {
    module: 3,
    n: 1,
    title: "Set up your devices",
    hook: "What people with strong self-control actually do differently.",
    cards: [
      {
        t: "predict",
        q: "Researchers beeped 205 adults through a week to ask about their desires. Compared with everyone else, how did people with the best self-control spend their time?",
        options: ["Resisting temptation more often", "Resisting temptation less often", "Having fewer desires overall"],
        answer: 1,
        reveal: "They had about as many desires, but resisted less often, because they ran into fewer temptations. They had set up their lives so they didn't need to win so many fights.",
      },
      "That finding changes the goal. You aren't trying to become someone who can say no a hundred times a night. You're trying to set things up so you face the question less often. People with strong self-control mostly arrange their lives so they need it less.",
      "Your phone and computer are the most important part of that setup, because for most people they're where the chain ends. Every device has free, built-in tools: content filters, screen time limits, app limits and downtime. A few minutes of setup now does work for you every night after.",
      {
        t: "flip",
        prompt: "Each setup step, and why it helps. Tap each.",
        items: [
          { front: "Built-in content filter", back: "Blocks most adult sites with one switch. Not airtight, but it adds steps, and steps give an urge time to pass." },
          { front: "Clear history and saved sites", back: "Removes one-tap shortcuts your thumb already knows." },
          { front: "Log out of accounts that lead there", back: "Logging back in is a small pause where you can choose." },
          { front: "Someone else holds the passcode", back: "Optional and strong. The filter can't be switched off at 1 AM on a whim." },
        ],
      },
      {
        t: "truefalse",
        items: [
          { s: "A filter is pointless if you know how to get around it.", true: false, why: "The point is delay and effort, not a wall. Most urges weaken when there's time between the urge and the act." },
          { s: "Setting up devices while calm is a sign of weakness.", true: false, why: "It's what people with strong self-control do. Deciding ahead is a skill, not a crutch." },
          { s: "One evening of setup can pay off for months.", true: true, why: "The setup keeps working every night without needing a decision from you." },
        ],
      },
    ],
    keyLine: "People with strong self-control mostly arrange their lives so they need it less.",
    check: {
      q: "Why turn on a filter you know you could get around?",
      options: ["It makes slipping impossible", "It adds delay and effort, which gives an urge time to pass", "It proves you're serious to other people"],
      answer: 1,
      why: "No filter is perfect. Extra steps are the point: they turn an automatic act into a choice, and a choice can go the other way.",
    },
    exercise: { kind: "deviceChecklist", prompt: "Work through the checklist for your phone and computer. Each step has instructions for your device. Check off or skip each one." },
    mission: {
      title: "Finish one step you skipped",
      detail: "If you skipped a step today because it felt like too much, do just that one before tomorrow. If you did them all, test the filter once to make sure it's working.",
    },
    reflection: "Which step felt hardest, and why?",
    sources: ["Everyday temptations", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 3,
    n: 2,
    title: "Time rules",
    hook: "Your riskiest hours, and a curfew that protects them.",
    cards: [
      "Urges aren't spread evenly across the day. For most people they cluster in one or two windows: late at night, the first hour after waking, the gap after work, a weekend afternoon with nothing planned. Your logs show yours.",
      {
        t: "predict",
        q: "Which change to a risky late-night window usually helps most?",
        options: ["Promising yourself to be strong tonight", "A phone curfew: devices away at a set time", "Staying up until you're too tired to want anything"],
        answer: 1,
        reveal: "Staying up late usually backfires, because tired is one of the strongest states for slips. A set time for devices to go away takes the decision out of the riskiest hour.",
      },
      "A time rule is a decision made once instead of every night. 'The phone goes on the charger in the kitchen at 10:30' is a rule. 'I'll try not to stay up too late' is a hope. Rules work because they don't need a debate at the exact hour your judgment is worst.",
      {
        t: "flip",
        prompt: "A risky window, and something to put in it. Tap each.",
        items: [
          { front: "Late night", back: "A wind-down: phone away, a shower, a book or an audiobook, lights out." },
          { front: "First hour after waking", back: "Phone stays on the charger until you're dressed and out of the bedroom." },
          { front: "After work", back: "A transition: a walk, the gym, a call, cooking. Something between work and the couch." },
          { front: "Weekend afternoon", back: "One thing on the calendar with other people or out of the house." },
        ],
      },
      "An empty window fills itself, usually with the habit. A rule says what stops; a plan for the window says what starts. You need both. Today the app also sets a reminder just before your risky window, so the rule doesn't depend on remembering it.",
    ],
    keyLine: "A time rule is a decision made once instead of every night.",
    check: {
      q: "Why does a set phone curfew beat deciding each night?",
      options: ["It removes the decision from the hour your judgment is worst", "It's stricter, so it hurts more to break", "Nights don't matter much for most people"],
      answer: 0,
      why: "Deciding once, while calm, means you don't have to win an argument at 11 PM.",
    },
    exercise: { kind: "timeRules", prompt: "Set a phone curfew time and confirm your risky window (filled in from your logs). This sets the reminder for that window." },
    mission: {
      title: "Keep the curfew once",
      detail: "Tonight, put the phone away at your curfew time. Plan the first ten minutes after it: what you'll do instead.",
    },
    reflection: "What will you do in that window instead?",
    sources: ["Psychotherapy for problematic pornography use", "Implementation intentions meta-analysis"],
  },
  {
    module: 3,
    n: 3,
    title: "Apps and feeds",
    hook: "The harmless-looking apps where most chains begin.",
    cards: [
      "For many people the chain doesn't start on an adult site. It starts somewhere that seems harmless: a social feed, a short-video app, an image search, an explore page. A suggestive post leads to a profile, a profile to a search, a search to the habit.",
      {
        t: "truefalse",
        items: [
          { s: "Feeds show you what you choose to see.", true: false, why: "Feeds show you what kept you watching last time. If you lingered on suggestive content, you'll be shown more of it." },
          { s: "Muting accounts and resetting interests changes what a feed shows over time.", true: true, why: "Recommendations learn from what you do. Change the signal and the feed changes with it." },
          { s: "You have to delete every app to make progress.", true: false, why: "Most people need to change only the one or two apps that start their chains." },
        ],
      },
      "Recommendation feeds are built to learn what holds your attention and show more of it. That's neutral by itself, but it means a few late-night minutes on the wrong content trains the feed to bring that content back. A feed is the opposite of a decision made once: it asks you again every few seconds.",
      {
        t: "flip",
        prompt: "Ways to close a door without leaving the app. Tap each.",
        items: [
          { front: "Mute or unfollow", back: "Takes out the accounts that start chains. Quick, and you can do it in bulk." },
          { front: "Turn off explore or suggested content", back: "Most apps let you hide or reset suggestions. Less to scroll into." },
          { front: "Log out", back: "Logging back in is a pause where you can choose." },
          { front: "Time limit or delete", back: "For the app that starts most chains, a limit at night or a break of a few weeks." },
        ],
      },
      "Look at your top chains from last unit. Which app was open near the start? That's the one to change first. You don't need a perfect phone. You need the door your chains walk through most often to be a little harder to open.",
    ],
    keyLine: "A feed is the opposite of a decision made once: it asks you again every few seconds.",
    check: {
      q: "Why does a few minutes on suggestive content late at night tend to make later nights harder?",
      options: ["The feed learns from it and shows more of the same", "It uses up a week's willpower", "It doesn't; feeds show everyone the same things"],
      answer: 0,
      why: "Recommendation feeds learn from what holds your attention. Change what you linger on, mute what starts chains, and the feed changes too.",
    },
    exercise: { kind: "feedAudit", prompt: "List the apps that start your chains, then pick an action for each: delete, log out, mute or unfollow, turn off explore pages, or set a time limit." },
    mission: {
      title: "Close the biggest door",
      detail: "Do the action you picked for your number one app right now or before bed. If it's muting accounts, mute at least five.",
    },
    reflection: "Which app is the biggest door for you?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 3,
    n: 4,
    title: "If-then plans that hold",
    hook: "Why most plans fail, and the version that works.",
    cards: [
      "On Day 1 you made one if-then plan. Today you'll make one for each of your top chains, and learn what makes the difference between a plan that holds and one you forget the moment you need it.",
      {
        t: "stat",
        value: 94,
        label: "studies pooled in a review of if-then plans. Linking a situation to an action ahead of time helped people follow through on goals they already had.",
        source: "Implementation intentions meta-analysis",
      },
      "An if-then plan works because it hands the decision to the situation. You decide now what you'll do when the cue shows up, so in the moment you don't have to decide anything. The cue itself starts the new action, the same way it used to start the old one.",
      {
        t: "predict",
        q: "Which plan is most likely to work?",
        options: ["'I'll try harder at night'", "'If I'm in bed and reach for my phone, then I put it on the charger in the hall'", "'I won't watch anything this week'"],
        answer: 1,
        reveal: "It names a specific situation you'll recognize, and a specific action you can do in seconds. Vague plans and promises give the moment nothing to grab onto.",
      },
      {
        t: "flip",
        prompt: "What makes a plan hold. Tap each.",
        items: [
          { front: "A specific 'if'", back: "A place, a time or a feeling you'll recognize: 'If I'm alone after 10 PM'. Not 'if I'm tempted'." },
          { front: "A physical 'then'", back: "Something your body does: stand up, leave the room, hand over the phone. Not 'I'll resist'." },
          { front: "Small enough to do tired", back: "If it needs energy you won't have at midnight, it won't happen at midnight." },
          { front: "Said or read out loud", back: "Rehearsing it once makes the link stronger. It should sound like something you'd actually do." },
        ],
      },
    ],
    keyLine: "An if-then plan works because it hands the decision to the situation.",
    check: {
      q: "What's wrong with the plan 'If I'm tempted, then I'll be strong'?",
      options: ["Nothing; it's a good plan", "The 'if' is vague and the 'then' isn't an action", "It's too short"],
      answer: 1,
      why: "A plan needs a cue you'll recognize and an action you can do in seconds. 'Tempted' and 'strong' are neither.",
    },
    exercise: { kind: "ifThen", prompt: "Write an if-then plan for each of your top three chains. The 'if' is filled in from each chain's weakest link; edit the 'then' until it sounds like you." },
    mission: {
      title: "Say your first plan out loud",
      detail: "Read your first plan aloud once now and once before bed. If any part of it sounds unlikely, change it until it doesn't.",
    },
    reflection: "Read your first plan out loud. Does it sound like something you'd actually do?",
    sources: ["Implementation intentions meta-analysis"],
  },
  {
    module: 3,
    n: 5,
    title: "Fresh starts",
    hook: "Why a change of setting is a window to change a habit.",
    cards: [
      {
        t: "predict",
        q: "Researchers followed students who moved to a new university. What happened to their old habits, like exercise or TV watching?",
        options: ["Habits came along unchanged", "Habits held only where the new setting matched the old one", "All habits disappeared"],
        answer: 1,
        reveal: "Where the setting changed, old habits broke up and what students intended started to guide what they did. Where it stayed the same, the habit came along.",
      },
      "That's the hopeful side of habit research. Habits are tied to settings. When the setting changes, the habit loses its grip for a while. That opens a window where what you want can take over. You don't have to wait for a move to get that window. You can make smaller ones.",
      "Small changes to the setting count: the desk in a different spot, a new evening routine, the bed used only for sleep, the laptop living in the kitchen. Each one takes away part of a cue your brain had learned. Combine a change with an if-then plan and the new routine has somewhere to go.",
      {
        t: "flip",
        prompt: "Small fresh starts. Tap each.",
        items: [
          { front: "Rearrange one room", back: "Move the desk, the chair or the bed. The cue tied to that spot weakens." },
          { front: "Change one routine", back: "A new first 20 minutes after work or before bed. Same time, different first move." },
          { front: "Use a landmark", back: "A new week, month or birthday is a natural point to reset a rule. Pick one and use it." },
          { front: "Travel and big changes", back: "A trip, a new job or a move is a window. Set your rules on day one there, not day ten." },
        ],
      },
      "Also look at your rooms again. Your chains from last unit may point to a place you didn't set rules for on Day 5. Today, add a rule for that room.",
    ],
    keyLine: "When the setting changes, the habit loses its grip for a while.",
    check: {
      q: "Why is a new job, a move or a trip a good time to set new rules?",
      options: ["You'll have more willpower there", "The old cues are missing, so old habits have less grip", "It isn't; change makes everything harder"],
      answer: 1,
      why: "Habits are tied to settings. A new setting is a window where what you intend can guide what you do, as long as you set rules early.",
    },
    exercise: { kind: "roomRules", prompt: "Look at the rooms in your top chains. Pick at least 2 rules, including one for a room you haven't set a rule for yet, or write your own." },
    mission: {
      title: "Make one small fresh start",
      detail: "Change one thing about a risky room or routine tonight: move something, change the first move after work, or make the bed for sleep only.",
    },
    reflection: "What's one change of setting coming up that you could use as a fresh start?",
    sources: ["Changing circumstances disrupt habits", "Habits in everyday life"],
  },
  {
    module: 3,
    n: 6,
    title: "Deciding ahead",
    hook: "Binding your future self, the way gambling treatment does.",
    cards: [
      "Some decisions are best made by the calm version of you for the tired version of you. Treatment for gambling problems uses this openly: people sign up in advance to be blocked from betting sites, paired with therapy. The block isn't a punishment. It's a promise the calm self makes on behalf of the 1 AM self.",
      {
        t: "truefalse",
        items: [
          { s: "Needing a block means you're weak.", true: false, why: "It means you know when your judgment is weakest and planned for it. That's a skill." },
          { s: "A block works best alongside skills and a plan.", true: true, why: "In gambling treatment, blocks are paired with therapy, not used alone. The block buys time; the skills use it." },
        ],
      },
      "Deciding ahead can be small. Someone else holds the passcode for the content filter. The laptop gets returned to a shared room by a set time. A rule that 'if I unblock anything, I tell my partner the next day'. Each one moves the decision away from the moment and toward a time you're thinking clearly.",
      {
        t: "flip",
        prompt: "Ways to decide ahead, lightest to strongest. Tap each.",
        items: [
          { front: "A rule you write down", back: "'I don't take devices into the bedroom.' Written rules are easier to keep than ones in your head." },
          { front: "A delay", back: "Any change to your blocker waits 24 hours. The urge rarely lasts that long." },
          { front: "Someone else in the loop", back: "You tell one person whenever you loosen a setting. Knowing you'll say it out loud changes the decision." },
          { front: "Someone else holds the key", back: "They keep the passcode. The strongest option, and the one to use if others keep failing." },
        ],
      },
      "This app already works this way. Your accountability partner settings can be tightened at once but loosening them waits 24 hours. That's on purpose: the version of you who set them up gets the last word over the version who wants them gone.",
    ],
    keyLine: "It's a promise the calm self makes on behalf of the 1 AM self.",
    check: {
      q: "Why do some commitments wait 24 hours before they can be loosened?",
      options: ["To punish you", "Because urges rarely last that long, so the calm self gets the final say", "It's a technical limit"],
      answer: 1,
      why: "A delay moves the decision from the urge to a calmer time. If you still want the change tomorrow, it happens.",
    },
    exercise: {
      kind: "pick",
      prompt: "Which ways of deciding ahead will you use? Pick all that fit.",
      options: ["A written rule about devices and rooms", "A 24-hour delay before changing my blocker", "I tell someone when I loosen a setting", "Someone else holds my filter passcode", "A set time the laptop goes back to a shared room", "None yet, but I'll think about it"],
      multi: true,
      followUp: "Set up the first one you picked today. The calm version of you is the right one to do it.",
    },
    mission: {
      title: "Set up one commitment",
      detail: "Put the first commitment you picked in place before tomorrow: write the rule down, hand over the passcode, or turn on partner notes in the app.",
    },
    reflection: "Which decision would you most like your calm self to make for your 1 AM self?",
    sources: ["Gambling iCBT plus self-exclusion", "Spelpaus self-exclusion trial"],
  },
  {
    module: 3,
    n: 7,
    title: "Unit 3 review",
    hook: "Unit 3 review, and this week's reward.",
    cards: [
      "A week of building. Your devices, your hours, your feeds, your rooms and your plans are set up differently than they were seven days ago. That work keeps paying off on nights you don't think about it at all.",
      {
        t: "flip",
        prompt: "Quick recall. Answer before you tap.",
        items: [
          { front: "What do people with strong self-control do?", back: "Arrange their lives so they face fewer temptations, and need self-control less." },
          { front: "Rule or hope?", back: "'Phone on the hall charger at 10:30' is a rule. 'Try not to stay up' is a hope." },
          { front: "What makes an if-then plan hold?", back: "A specific 'if' you'll recognize, and a physical 'then' small enough to do tired." },
          { front: "Why use a fresh start?", back: "When the setting changes, the habit loses its grip for a while." },
        ],
      },
      "Check what's actually working. Settings drift: a filter gets switched off 'for a minute', the phone creeps back to the bedroom, a muted app gets reinstalled. Drift is normal. Catching it early is the skill.",
      {
        t: "truefalse",
        items: [
          { s: "Once your setup is done, it keeps itself working.", true: false, why: "Settings drift. A quick weekly check catches it before a chain does." },
          { s: "A change of setting gives you a window to change a habit.", true: true, why: "Habits are tied to settings, so a new one loosens the old link." },
          { s: "If-then plans should describe how you'll feel.", true: false, why: "They should describe what you'll do. Actions are what the cue can trigger." },
        ],
      },
      "Next unit is about the moment itself: what to do with your body, your hands and your next ten minutes when an urge is already here. Your setup makes those moments rarer. The skills make them shorter.",
    ],
    keyLine: "Drift is normal. Catching it early is the skill.",
    check: {
      q: "You notice the phone has been charging in the bedroom again this week. What's the most useful response?",
      options: ["Decide the setup didn't work", "Move it back and ask what made it drift", "Start the whole unit over"],
      answer: 1,
      why: "Drift is expected. Fixing it and asking why it happened keeps the setup working.",
    },
    exercise: { kind: "reflect", prompt: "Which change from this week is making the biggest difference so far, and which one has already started to drift?", placeholder: "What's working, and what's slipping." },
    mission: {
      title: "Do a two-minute setup check",
      detail: "Check your filter is on, your phone's night spot, and your top app's settings. Fix anything that drifted.",
    },
    reflection: "What went better this week than you expected?",
    sources: ["Testing and pretesting effects", "Everyday temptations"],
  },
];
