/**
 * Unit 3, Change your environment: cue control, friction, if-then plans, and deciding ahead.
 * One week; day 7 is the review. Unit 1 Day 5 already introduced room rules, so this unit goes
 * further: devices, hours, feeds, if-then plans tied to the user's chains, replacements for the
 * jobs the habit did, and commitments made in advance.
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
        t: "try",
        title: "Find the switch",
        steps: "Open your phone's settings and find where screen time or content limits live (Screen Time on iPhone, Digital Wellbeing on Android). Don't change anything yet. Just find it.",
        seconds: 60,
        after: "Found it? That's half the battle: most people never look. The exercise next walks you through each setting, one at a time.",
      },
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
      options: ["It makes slipping impossible", "It adds delay and effort, which gives an urge time to pass", "Each time you see the block, your willpower gets stronger"],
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
      {
        t: "scene",
        setup: "10:25 PM. Your curfew alarm goes off in five minutes, and you're halfway through a video.",
        q: "What happens when the alarm rings?",
        options: [
          {
            text: "'Five more minutes'",
            then: "Five more minutes tends to become forty, and the rule becomes a suggestion. Rules work because they aren't renegotiated at the hour your judgment is worst.",
          },
          {
            text: "Stop at the alarm, phone to the charger, finish it tomorrow",
            then: "This is the rule doing its job. The video will still be there. Each night you follow it, the curfew gets more automatic.",
          },
          {
            text: "Turn off the curfew just for tonight",
            then: "One night off feels harmless, but it teaches the rule that it can be switched off. If the time doesn't fit, move it once, on purpose, in daylight.",
          },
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
      {
        t: "sort",
        prompt: "For most people, which of these is more likely to open the door? Sort them.",
        groups: ["Often a door in", "Usually safer"],
        items: [
          { s: "Autoplay recommendations late at night", g: 0, why: "Autoplay asks you again every few seconds, which is the opposite of a decision made once." },
          { s: "A group chat with friends", g: 1, why: "Usually safer: it connects you to real people. Unless a particular chat is where things start for you." },
          { s: "An explore or 'for you' tab", g: 0, why: "Built to learn what holds attention. Worth hiding or limiting." },
          { s: "A podcast or audiobook app", g: 1, why: "Usually safer, and a good replacement for scrolling at night." },
        ],
      },
      "Look at your top chains from last unit. Which app was open near the start? That's the one to change first. You don't need a perfect phone. You need the door your chains walk through most often to be a little harder to open.",
    ],
    keyLine: "A feed is the opposite of a decision made once: it asks you again every few seconds.",
    check: {
      q: "Why does a few minutes on suggestive content late at night tend to make later nights harder?",
      options: ["The feed learns from it and shows more of the same", "It's harmless as long as you don't click anything explicit", "It doesn't; feeds show everyone the same things"],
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
        t: "yours",
        from: "chain",
        lead: "These are the chains you named last unit:",
        then: "Each gets its own plan today. Aim the 'if' at the earliest link you can catch, not the moment the urge is strongest.",
        fallback: "Think of the two or three situations where slips happen most for you. Each gets its own plan today. Aim the 'if' at the earliest link you can catch.",
      },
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
      options: ["Nothing; it's a good plan", "The 'if' is vague and the 'then' isn't an action", "The 'then' should describe how you'll feel instead"],
      answer: 1,
      why: "A plan needs a cue you'll recognize and an action you can do in seconds. 'Tempted' and 'strong' are neither.",
    },
    exercise: { kind: "ifThen", prompt: "Write an if-then plan for each of your top three chains. The 'if' is filled in from each chain's weakest link; edit the 'then' until it sounds like you." },
    mission: {
      title: "Say your first plan out loud",
      detail: "Read your first plan aloud once now and once before bed. If any part of it sounds unlikely, change it until it doesn't.",
    },
    reflection: "Which of your plans will be hardest to follow, and what would make it easier?",
    sources: ["Implementation intentions meta-analysis"],
  },
  {
    module: 3,
    n: 5,
    title: "Filling the gap",
    hook: "What takes over the jobs the habit used to do.",
    cards: [
      {
        t: "yours",
        from: "jobs",
        lead: "On Day 2 of the course you named the main jobs the habit does for you:",
        then: "Those needs don't leave when the habit does. If nothing new takes the job, the old route stays open. Today each one gets a replacement.",
        fallback: "On Day 2 of the course you named the jobs the habit does for you: stress relief, boredom, loneliness, sleep, reward. Those needs don't leave when the habit does. If nothing new takes the job, the old route stays open.",
      },
      {
        t: "predict",
        q: "In a study of about 2,600 people, which reasons for watching were linked to problem use?",
        options: ["Only pleasure", "Stress relief, boredom and escaping feelings, as well as pleasure", "None; reasons didn't matter"],
        answer: 1,
        reveal: "Several jobs each linked to problem use. That's why one replacement rarely covers it: each job needs its own.",
      },
      {
        t: "yours",
        from: "think:would-miss",
        lead: "In week one, you wrote what you'd honestly miss about the habit:",
        then: "That's the job description for a replacement. Whatever you choose today has to give you some of that, at the same hour, or the gap will pull you back.",
        fallback: "Think about what you'd honestly miss if the habit were gone. That's the job description for a replacement: whatever you choose has to give you some of that, at the same hour.",
      },
      "A good replacement does the same job, is available at the same time, and is something you'd actually choose. A walk replaces stress relief well in the afternoon and badly at midnight. A call replaces loneliness well, if there's someone to call. Match the replacement to the job and the hour.",
      {
        t: "flip",
        prompt: "A job, and replacements that fit it. Tap each.",
        items: [
          { front: "Stress relief", back: "A walk, a hard workout, a shower, writing the worry down with one next step." },
          { front: "Boredom", back: "A project with a next step ready, an instrument, a game with friends, a book on paper." },
          { front: "Loneliness", back: "A call, a standing weekly plan, a club or a class, a group in your community." },
          { front: "Help falling asleep", back: "A wind-down: phone away, dim light, an audiobook or reading, a set bedtime." },
        ],
      },
      "Also give yourself a reward on purpose. One small, real thing you enjoy, built into each day. It makes the life you're building feel worth protecting, and it quiets 'I deserve it' because you've already given yourself something.",
    ],
    keyLine: "Match the replacement to the job and the hour.",
    check: {
      q: "Your top job is loneliness, mostly late at night. Which replacement fits best?",
      options: ["A run", "A standing late call or message with a friend, plus a wind-down", "Scrolling social media"],
      answer: 1,
      why: "It does the same job at the same hour. A run at midnight isn't realistic, and scrolling often leads back.",
    },
    exercise: { kind: "replacements", prompt: "For each of your top jobs, choose a replacement. Then pick one daily reward to schedule." },
    mission: {
      title: "Use one replacement on purpose",
      detail: "Today, when one of your jobs comes up, use the replacement you chose, even if there's no urge. You're building the new route.",
    },
    reflection: "What did you do for fun before this habit took up so much space?",
    sources: ["Pornography use motivations"],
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
      {
        t: "scene",
        setup: "Friday afternoon. You know the weekend will be quiet: no plans, the place to yourself. Weekends like this have been hard before.",
        q: "What does the calm Friday version of you set up now?",
        options: [
          {
            text: "Nothing. You'll handle it when it comes",
            then: "That leaves Saturday night's decision to Saturday night's you, who'll be bored, alone and tired. Hardest version of the fight.",
          },
          {
            text: "One plan for each evening, a filter that's locked, and a check-in with your partner on Saturday",
            then: "That's deciding ahead. None of it is a wall, but each piece means the hard moment arrives with an answer already in place.",
          },
          {
            text: "Delete every app on your phone for the weekend",
            then: "Strong, but hard to keep up and easy to reverse at midnight. Pick the one or two changes that cover your riskiest hour.",
          },
        ],
      },
      "This app already works this way. Your accountability partner settings can be tightened at once but loosening them waits 24 hours. That's on purpose: the version of you who set them up gets the last word over the version who wants them gone.",
    ],
    keyLine: "It's a promise the calm self makes on behalf of the 1 AM self.",
    check: {
      q: "Why do some commitments wait 24 hours before they can be loosened?",
      options: ["So changing your mind feels like a penalty", "Because urges rarely last that long, so the calm self gets the final say", "Because a day without access resets the habit"],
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
      "A week of building. Your devices, your hours, your feeds, your plans and your replacements are set up differently than they were seven days ago. That work keeps paying off on nights you don't think about it at all.",
      {
        t: "flip",
        prompt: "Quick recall. Answer before you tap.",
        items: [
          { front: "What do people with strong self-control do?", back: "Arrange their lives so they face fewer temptations, and need self-control less." },
          { front: "Rule or hope?", back: "'Phone on the hall charger at 10:30' is a rule. 'Try not to stay up' is a hope." },
          { front: "What makes an if-then plan hold?", back: "A specific 'if' you'll recognize, and a physical 'then' small enough to do tired." },
          { front: "What makes a good replacement?", back: "It does the same job, at the same hour, and it's something you'd actually choose." },
        ],
      },
      {
        t: "yours",
        from: "roomRules",
        lead: "The room rules you picked back in week one:",
        then: "Are they still in place? Rules drift quietly. Today is a good day to check each one against what your rooms actually look like.",
        fallback: "Think back to the changes you made to your rooms and devices. Are they all still in place? Rules drift quietly. Today is a good day to check.",
      },
      "Check what's actually working. Settings drift: a filter gets switched off 'for a minute', the phone creeps back to the bedroom, a muted app gets reinstalled. Drift is normal. Catching it early is the skill.",
      {
        t: "truefalse",
        items: [
          { s: "Once your setup is done, it keeps itself working.", true: false, why: "Settings drift. A quick weekly check catches it before a chain does." },
          { s: "One replacement can cover every job the habit did.", true: false, why: "Each job needs its own. Stress, boredom and loneliness call for different things at different hours." },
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
    reflection: "Which change from this week would you be most sorry to undo?",
    sources: ["Testing and pretesting effects", "Everyday temptations"],
  },
];
