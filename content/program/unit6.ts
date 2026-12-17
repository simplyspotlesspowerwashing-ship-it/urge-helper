/**
 * Unit 6, Your long-term plan: relapse prevention planning and continuing care. Warning signs,
 * lifestyle balance, sex, desire and choosing your goal, how long change takes, future high-risk
 * times, the written plan, and maintenance. One week; day 7 is the review and set-up.
 */
import type { ProgramDay } from "./types";

export const UNIT_6: ProgramDay[] = [
  {
    module: 6,
    n: 1,
    title: "Warning signs",
    hook: "Relapse usually starts before the slip. Here's what it looks like.",
    cards: [
      "Relapse usually starts before the slip. It begins with drift: skipping check-ins, sleeping badly, pulling away from people, keeping small secrets, reinstalling an app 'just to check'. None of these is a slip. Together they make one much more likely.",
      {
        t: "predict",
        q: "In relapse prevention, when is the best time to act?",
        options: ["Right after a slip", "When warning signs start to stack up", "Once urges are at their strongest"],
        answer: 1,
        reveal: "Warning signs show up days or weeks before a slip. Acting then is far easier than acting once the urge is strong.",
      },
      "Marlatt's relapse prevention model treats relapse as a process, not an event. The early part of the process is quiet and easy to explain away: 'I'm just busy this week.' That's what makes it dangerous, and what makes it worth naming ahead of time.",
      {
        t: "flip",
        prompt: "Common warning signs, and what they often mean. Tap each.",
        items: [
          { front: "Skipping check-ins", back: "Not wanting to look. Often the first sign, and the easiest to fix: one check-in tonight." },
          { front: "Testing yourself", back: "'I'll just see if I can handle it.' It's a permission thought dressed up as a challenge." },
          { front: "Pulling away from people", back: "Less contact means fewer interruptions to a chain. Send one message." },
          { front: "Sleeping badly for days", back: "Tired is one of the strongest states for slips. Treat sleep as part of the plan." },
        ],
      },
      {
        t: "scene",
        setup: "For three days you've skipped check-ins, stayed up past 1, and said no to a friend's plans. No slip yet.",
        q: "What's the best move today?",
        options: [
          {
            text: "Nothing. There hasn't been a slip",
            then: "This is exactly the drift relapse prevention is about. It's much easier to turn around now than after the slip.",
          },
          { text: "Do one check-in and go to bed on time tonight", then: "That's it. Small, and aimed at the earliest sign. Catching drift early is the skill." },
          { text: "Promise to fix everything on Monday", then: "Mondays help, but the drift is happening now. One small step today beats a big plan later." },
        ],
      },
      "You'll pick five warning signs that fit you. The app can watch for some of them on its own, like missed check-ins, rising urges and short sleep, and flag them when they show up. Spot two or more, and it's time to go back to basics: setup, plan, a person to call.",
    ],
    keyLine: "Relapse usually starts before the slip.",
    check: {
      q: "You've skipped check-ins for three days and the phone is back in the bedroom. What's the move?",
      options: ["Wait and see if anything happens", "Treat it as a warning sign and go back to basics tonight", "Decide you've relapsed"],
      answer: 1,
      why: "These are signs of drift, not a relapse. Acting now, while it's easy, is the whole point of naming them.",
    },
    exercise: { kind: "warningSigns", prompt: "Pick your 5 personal warning signs from a list built from common ones plus your own logs." },
    mission: {
      title: "Check yourself against the list",
      detail: "Before bed, look at your five signs. If any are already showing, do one thing about it tonight.",
    },
    reflection: "What's the first sign that you're drifting?",
    sources: ["Abstinence violation effect", "Continuing care review"],
  },
  {
    module: 6,
    n: 2,
    title: "Lifestyle balance",
    hook: "Why a life with too little reward pulls you back.",
    cards: [
      "A life that's all pressure and no reward pushes people back toward quick escapes. Marlatt's model calls this lifestyle balance: when 'shoulds' (work, chores, obligations) far outweigh 'wants' (things you enjoy for their own sake), the habit starts to feel deserved.",
      {
        t: "truefalse",
        items: [
          { s: "Removing the habit is enough; the rest of life can stay the same.", true: false, why: "The habit did jobs for you. If nothing else does them, the gap pulls you back." },
          { s: "'I deserve it' gets louder when life has little reward in it.", true: true, why: "A week with no wants makes permission thoughts easy to believe." },
          { s: "Balance means everything is perfect in every area.", true: false, why: "It means no area is so empty it drags the rest down. One small change often lifts the others." },
        ],
      },
      "Five areas cover most of it. Sleep. Movement. Connection. Fun. Purpose. You don't need all five to be great. Look for the one that's lowest, because a very low area tends to pull the others down with it: bad sleep makes everything harder, isolation makes evenings longer.",
      {
        t: "flip",
        prompt: "A small weekly action for each area. Tap each.",
        items: [
          { front: "Sleep", back: "A fixed time for devices to go away, most nights." },
          { front: "Movement", back: "Two walks a week with a set day and time." },
          { front: "Connection", back: "One plan with a person every week, even a short call." },
          { front: "Fun", back: "One thing you enjoy for its own sake, on the calendar." },
          { front: "Purpose", back: "An hour a week on something that matters to you: a skill, a project, helping someone." },
        ],
      },
      {
        t: "try",
        title: "Just for fun",
        steps: "Start the timer and think back over the last week. Tap once for each thing you did purely because you enjoyed it, with no screen involved.",
        seconds: 30,
        counter: "Found one",
        after: "You found {n}. If it was low, that's useful to know: fun is one of the five areas, and it's often the first one to disappear when life gets busy.",
      },
      "Small and regular beats big and rare. One walk every Wednesday changes a week more than a plan to 'get fit'. Today you'll rate the five areas and pick one weekly action for the lowest.",
    ],
    keyLine: "Small and regular beats big and rare.",
    check: {
      q: "Why does lifestyle balance matter for relapse?",
      options: ["It doesn't; only skills matter", "A life with too little reward makes the habit feel deserved", "Staying busy every minute is the real fix"],
      answer: 1,
      why: "When 'shoulds' crowd out 'wants', permission thoughts get easier to believe.",
    },
    exercise: { kind: "balance", prompt: "Rate each area from 1 to 5: sleep, movement, connection, fun, purpose. Pick the lowest and set one small weekly action for it." },
    mission: {
      title: "Put the action on the calendar",
      detail: "Give your weekly action a day and a time this week, and add it to your calendar or set a reminder.",
    },
    reflection: "Which area, if it improved, would help everything else?",
    sources: ["Abstinence violation effect", "Pornography use motivations"],
  },
  {
    module: 6,
    n: 3,
    title: "Sex, desire and your goal",
    hook: "What the research says about desire and masturbation, and why your goal is yours to set.",
    cards: [
      {
        t: "truefalse",
        items: [
          { s: "Strong sexual desire means something is wrong with you.", true: false, why: "Desire is a normal part of being human. This course is about changing a habit, not getting rid of desire." },
          { s: "Masturbation has been shown to harm health.", true: false, why: "There's no good evidence that masturbation itself harms physical or mental health." },
          { s: "When porn clashes with your values, the habit can feel more out of control than the amount alone would explain.", true: true, why: "Across many studies, conflict with your values goes with feeling addicted and distressed, beyond how much someone actually watches." },
        ],
      },
      "That last point matters. When the habit clashes with what you believe, each slip can feel like proof that something is deeply wrong with you, and that shame feeds the next round. Your values are a good reason to change. Shame is a poor engine for it.",
      {
        t: "flip",
        prompt: "Goals people choose. Tap each.",
        items: [
          { front: "No porn", back: "Clear and specific. Masturbation stays a separate, personal choice." },
          { front: "No porn and no masturbation", back: "A fine goal if it comes from your values or faith. A wider goal has more ways to break, so plan for slips without shame." },
          { front: "Less, not none, for now", back: "A real step. Many people narrow it further once the first change holds." },
        ],
      },
      "Whichever you pick, choose it on purpose, for your own reasons, and keep it clear enough to recover from a slip. The wider the goal, the more ways there are to 'break' it, and every break invites 'I already blew it'. A goal you chose is easier to keep than one a forum handed you.",
      {
        t: "flip",
        prompt: "What porn leaves out. Tap each.",
        items: [
          { front: "Endless novelty", back: "Real intimacy runs on attention to one person, including the ordinary parts." },
          { front: "No awkwardness", back: "Real sex includes talking, fumbling and laughing. That's part of it, not a flaw." },
          { front: "Nobody else's feelings", back: "Consent and what you both want are the point, not obstacles to it." },
        ],
      },
      "If you have a partner, you don't owe them every detail of your history. But a shared plan ('I'm working on a habit, and late evenings are hard for me') usually goes better than a secret. Decide what you want to share and when, the same way you chose your goal.",
      "One more thing. Some people have sexual thoughts they find repugnant, that feel stuck, and that they check or argue with over and over. That pattern can be OCD rather than desire, and it needs different help: a clinician who treats OCD. The skills in this course aren't built for it. The Help page says where to turn.",
    ],
    keyLine: "A goal you chose is easier to keep than one a forum handed you.",
    check: {
      q: "Why does a clear goal you chose yourself help after a slip?",
      options: ["It means you won't slip", "It leaves less room for 'I've blown everything' and the shame that follows", "It doesn't; any goal works the same"],
      answer: 1,
      why: "A specific goal you chose on purpose gives a slip less room to turn into a verdict on yourself.",
    },
    exercise: {
      kind: "pick",
      prompt: "Which goal fits you right now? There's no right answer, and you can change it later.",
      options: ["No porn; masturbation is my own separate choice", "No porn and no masturbation, for my own reasons", "Less porn for now, working toward none", "Not sure yet"],
      followUp: "Put it in one sentence, in your own words. If it ever starts to feel like someone else's rule, come back and choose again.",
    },
    mission: {
      title: "Say your goal in one sentence",
      detail: "Write your goal in one plain sentence in your own words, and read it once before bed tonight.",
    },
    reflection: "Where did your idea of what your goal should be come from?",
    sources: ["Moral incongruence", "Abstinence violation effect"],
  },
  {
    module: 6,
    n: 4,
    title: "How long change takes",
    hook: "The real timeline for a new habit, and why a missed day doesn't reset it.",
    cards: [
      {
        t: "predict",
        q: "In a study of 96 people building a new daily habit, how long did it take on average for the habit to feel automatic?",
        options: ["21 days", "About 66 days", "A full year"],
        answer: 1,
        reveal: "The middle of the range was 66 days, and it varied from 18 to 254 days from person to person. The '21 days' figure you may have heard doesn't come from this kind of study.",
      },
      "That study also found something just as important: missing one day didn't materially set people back. The habit kept building as long as they returned to it. Progress in habit change isn't a streak that breaks. It's a curve that keeps rising with repetition.",
      {
        t: "truefalse",
        items: [
          { s: "If it doesn't feel easier after three weeks, it isn't working.", true: false, why: "For most people new habits take longer than that to feel automatic. Two to three months is normal; some take longer." },
          { s: "One missed day wipes out the progress.", true: false, why: "In that study a single missed day didn't materially affect the habit. Returning is what matters." },
          { s: "Repeating the new routine in the same setting helps it stick.", true: true, why: "Consistency of setting is what turns an action into a habit: same cue, same response." },
        ],
      },
      {
        t: "flip",
        prompt: "Popular claims about quitting, checked. Tap each.",
        items: [
          { front: "\"90 days resets your brain\"", back: "No study tests a 90-day figure. Change is gradual, and it varies a lot from person to person." },
          { front: "\"Expect a withdrawal flatline\"", back: "In a 2023 trial, a week without porn caused no more withdrawal-type symptoms than carrying on. Expect urges, not a set period of feeling flat." },
          { front: "\"Day 7 brings a testosterone surge\"", back: "It traces to one small 2003 study, since retracted, that found only a brief peak. No lasting 'superpowers' have been shown." },
          { front: "\"Milestone days matter\"", back: "Day 7, 30 or 90 are good moments to notice progress. Nothing biological switches on at them." },
        ],
      },
      {
        t: "scene",
        setup: "It's day 40. A strong urge arrives out of nowhere, as strong as anything in week one.",
        q: "What does it mean?",
        options: [
          {
            text: "Nothing has changed, and you're back at the start",
            then: "It feels that way, but the habit fades in waves, not a straight line. An old cue can still fire hard now and then.",
          },
          {
            text: "An old cue fired. Use a skill and log it",
            then: "Yes. Use what you've practiced, and log the time and situation. A strong urge on day 40 is often a cue you haven't planned for yet.",
          },
          { text: "The program doesn't work for you", then: "One strong night doesn't erase forty days. Look at the trend over weeks, not a single evening." },
        ],
      },
      "The same applies in reverse. The old habit doesn't vanish on a date. It fades as cues keep not being followed by it, and it can come back for a moment when an old cue shows up unexpectedly: a hotel room, an old app, a hard week. That's normal. It's why the next days are about planning for those times.",
      "So measure progress the right way. Not 'have I been perfect?' but 'is this getting easier than it was a month ago?' Look at your check-ins: how often urges came, how strong they were, how often a skill helped. Those numbers move slowly, and they move.",
    ],
    keyLine: "Progress in habit change isn't a streak that breaks.",
    check: {
      q: "In the habit study, what happened when people missed a single day?",
      options: ["They had to start from zero", "It didn't materially set them back", "Their habit got stronger"],
      answer: 1,
      why: "Habit strength kept building as long as people returned to the routine. A missed day is a missed day, not a reset.",
    },
    exercise: {
      kind: "pick",
      prompt: "How will you measure progress over the next few months? Pick all that fit.",
      options: ["Urges coming less often", "Urges less strong when they come", "Skills helping more often", "Better sleep", "More time on things that matter", "Feeling better about myself", "Fewer slips over a month"],
      multi: true,
      followUp: "Your Progress tab tracks several of these from your check-ins. Look at it once a month, not once a day.",
    },
    mission: {
      title: "Compare this month to last",
      detail: "Open your Progress tab and compare your first week with your most recent one. Note one thing that's easier now.",
    },
    reflection: "What's easier now than it was when you started?",
    sources: ["Habit formation in daily life", "Pornography abstinence trial"],
  },
  {
    module: 6,
    n: 5,
    title: "Future high-risk times",
    hook: "The predictable hard times ahead, planned for now.",
    cards: [
      "Some situations are predictably hard: holidays, travel, a breakup, exam or work stress, long stretches alone. One surprises people more than the others: a big win, when you feel you've earned a reward.",
      {
        t: "truefalse",
        items: [
          { s: "Hard times are only the stressful ones.", true: false, why: "Good news, celebrations and long stretches of feeling fine can all lead to 'I've earned it' or 'I'm fixed'." },
          { s: "Hotel rooms and travel are risky for many people.", true: true, why: "New setting, a private screen, odd hours and no routine. Plan before you go, not on night two." },
        ],
      },
      "The hardest of all is complacency: 'I'm fixed, I don't need any of this.' It usually arrives after a good stretch, which is exactly when your setup starts to drift. Feeling good is the goal. Dropping everything that got you there is the risk.",
      {
        t: "flip",
        prompt: "A hard time, and a plan for it. Tap each.",
        items: [
          { front: "Travel", back: "If I'm in a hotel, then the phone charges by the door and I tell my person I've arrived." },
          { front: "A breakup", back: "If I'm alone after a breakup, then I make a plan with a friend for each of the first three evenings." },
          { front: "A big win", back: "If something great happens, then I celebrate it with someone, out of the house." },
          { front: "Feeling fixed", back: "If I catch myself thinking I don't need this anymore, then I do one check-in and one setup check." },
        ],
      },
      {
        t: "predict",
        q: "Researchers followed students who moved to a new university. What happened to old habits like exercise or TV watching?",
        options: ["They came along unchanged", "They held only where the new setting matched the old one", "They all disappeared"],
        answer: 1,
        reveal: "Where the setting changed, old habits loosened and what students intended started to guide what they did. A move, a new job or a trip cuts both ways: old cues are missing, and so is your setup. Set your rules on day one there, not day ten.",
      },
      {
        t: "yours",
        from: "warningSigns",
        lead: "Your warning signs from earlier in this unit:",
        then: "Hard times tend to set these off. As you plan for each hard time, add a line: which of these will you watch for?",
        fallback: "Think of the warning signs that tend to show up before a slip for you, like sleep slipping or check-ins stopping. Hard times tend to set them off.",
      },
      "You'll pick two hard times you can see coming and write an if-then plan for each. When one arrives, the plan is already there, made by the calm version of you.",
    ],
    keyLine: "Feeling good is the goal. Dropping everything that got you there is the risk.",
    check: {
      q: "Why can a long good stretch be a risky time?",
      options: ["It can't; it means you're done", "Complacency sets in and the setup drifts", "The habit grows stronger the longer you go without it"],
      answer: 1,
      why: "Feeling fixed makes it easy to drop check-ins, blockers and plans. The habit hasn't forgotten its cues.",
    },
    exercise: { kind: "futurePlans", prompt: "Pick 2 upcoming high-risk situations and write an if-then plan for each." },
    mission: {
      title: "Put the next one on your calendar",
      detail: "Find the next hard time on your calendar and add a note to that day with your plan.",
    },
    reflection: "Which hard time worries you most, and what part of your plan for it feels shakiest?",
    sources: ["Implementation intentions meta-analysis", "Abstinence violation effect", "Changing circumstances disrupt habits"],
  },
  {
    module: 6,
    n: 6,
    title: "Your relapse prevention plan",
    hook: "Everything you've built, on one page.",
    cards: [
      "Everything you've built over this course goes into one page: your reasons, your top chains and their weakest links, your setup, your if-then plans, your best skills, your person, your warning signs, your answer to 'I already blew it', and your plans for hard times.",
      {
        t: "predict",
        q: "When is a relapse prevention plan most useful?",
        options: ["During a strong urge", "When you read it during a calm moment, before warning signs pile up", "Only after a relapse"],
        answer: 1,
        reveal: "A plan reread while calm keeps it fresh. In the middle of an urge you'll use the Urge button; the plan is what keeps the whole system running.",
      },
      {
        t: "yours",
        from: "reason",
        lead: "Your plan starts where you started, with your reasons:",
        then: "Everything else in the plan serves these. When the plan feels like a chore, come back to this line.",
        fallback: "Your plan starts with your reasons: why you began this. Everything else in the plan serves those reasons.",
      },
      "The plan is written in your own words, from your own answers. That matters. A plan someone hands you is a list of rules. A plan you built from your own patterns is a description of how you work. It holds what you've learned works for you.",
      {
        t: "flip",
        prompt: "How to use the plan. Tap each.",
        items: [
          { front: "Once a month", back: "Reread it. Change anything that no longer fits." },
          { front: "When warning signs show", back: "Go straight to the setup and skills sections. Back to basics." },
          { front: "After a slip", back: "Read your answer to 'I already blew it', then trace the chain and update one plan." },
          { front: "Before a hard time", back: "Reread the plan for that situation the day before." },
        ],
      },
      {
        t: "truefalse",
        items: [
          { s: "A good plan never needs changing.", true: false, why: "Your life changes. The plan should change with it. A monthly reread keeps it current." },
          { s: "Sharing your plan with someone you trust can make it stronger.", true: true, why: "It puts another person in the loop, which helps against secrecy and drift." },
        ],
      },
    ],
    keyLine: "A plan you built from your own patterns is a description of how you work.",
    check: {
      q: "Why does a plan built from your own answers tend to hold up better than a list of rules?",
      options: ["It's longer and more detailed", "It describes how you actually work, so it fits your real situations", "It doesn't; a good expert list works just as well"],
      answer: 1,
      why: "Rules someone hands you don't know your cues, hours or chains. Your plan does, because you built it from them.",
    },
    exercise: { kind: "rpPlan", prompt: "Review your plan section by section, edit anything, and save. You can export it as a file or print it." },
    mission: {
      title: "Put the plan where you'll find it",
      detail: "Export or print your plan and keep it somewhere you'll see it, or set a monthly reminder to reread it in the app.",
    },
    reflection: "Which part of your plan matters most?",
    sources: ["Continuing care review", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 6,
    n: 7,
    title: "Unit 6 review and what comes next",
    hook: "The last review, and how to keep going after the course.",
    cards: [
      "This is the last day of the course. You've built a full system: your reasons, your map, your setup, your skills, your answers to the thoughts that lead back, and a plan for the long run.",
      {
        t: "flip",
        prompt: "The whole course in five cards. Answer before you tap.",
        items: [
          { front: "An urge is...", back: "A learned prediction, not an order." },
          { front: "Fight the urge or change the cue?", back: "Change the cue. People with strong self-control face fewer temptations, not more." },
          { front: "Where to break a chain", back: "At the earliest link you can reach." },
          { front: "After a slip", back: "A slip is information, not a verdict. Trace the chain, update a plan." },
          { front: "How long change takes", back: "Months, not weeks, and a missed day doesn't reset it." },
        ],
      },
      "The course ends. Practice doesn't have to. Research on continuing care after treatment for addictive behaviors finds that ongoing, lighter contact helps people keep their gains. That's what maintenance is: shorter check-ins, a booster lesson now and then, and your partner if you want one.",
      {
        t: "truefalse",
        items: [
          { s: "Finishing the course means the work is done.", true: false, why: "The skills keep working as long as you use them. Light maintenance keeps them in reach." },
          { s: "Lighter, ongoing check-ins can help keep gains after a program ends.", true: true, why: "That's the finding behind continuing care, and why maintenance mode exists." },
          { s: "You can come back to any lesson at any time.", true: true, why: "Every lesson stays in Learn, and every skill stays in the Urge button." },
        ],
      },
      {
        t: "flip",
        prompt: "Times to add a professional, whatever your numbers say. Tap each.",
        items: [
          { front: "It's causing serious harm", back: "Trouble with the law, money, work or a relationship. A clinician who treats compulsive sexual behavior can help." },
          { front: "Thoughts that feel stuck and repugnant", back: "Unwanted sexual thoughts you check or argue with over and over can be OCD, which has its own treatment." },
          { front: "Low mood or anxiety that hangs on", back: "Worth seeing a doctor or therapist on its own terms, whatever happens with the habit." },
          { front: "No change after a few months of steady effort", back: "Not a failure. A therapist trained in ACT or CBT adds what an app can't." },
        ],
      },
      {
        t: "yours",
        from: "think:thank-yourself",
        lead: "Near the start, you wrote what you'd want to thank yourself for a year from now:",
        then: "You're part of the way there. What you've built here is how you keep going toward it after the course ends.",
        fallback: "Near the start, you thought about what you'd want to thank yourself for a year from now. You're part of the way there, and maintenance is how you keep going toward it.",
      },
      {
        t: "yours",
        from: "gap",
        lead: "In week two you wrote this sentence:",
        then: "Read it again. Has the gap closed at all? Even a little is the course working. Maintenance is how you keep closing it.",
        fallback: "In week two you wrote about the gap between who you want to be and what the habit gets in the way of. Think of it now. Has it closed at all? Even a little is the course working.",
      },
      "Today you'll set up maintenance: how often to check in, when a booster lesson comes, and whether to keep your partner. Then you graduate. Whatever your numbers look like, you've learned how your habit works and how to change it. That knowledge stays.",
    ],
    keyLine: "The course ends. Practice doesn't have to.",
    check: {
      q: "Why keep light check-ins after the course?",
      options: ["Because the habit returns once the course ends unless you keep going daily", "Ongoing, lighter contact helps people keep their gains", "To keep your streak going"],
      answer: 1,
      why: "Continuing care research shows lighter, ongoing contact helps people hold onto what they built.",
    },
    exercise: { kind: "maintenanceSetup", prompt: "Choose your check-in frequency, booster lesson day, whether to keep your accountability partner, and milestone notifications." },
    mission: {
      title: "Tell someone you finished",
      detail: "Tell one person you finished the course, and one thing you learned about yourself. You don't have to say what it was for.",
    },
    reflection: "What will keep you showing up once the course is done?",
    sources: ["Continuing care review", "Habit formation in daily life"],
  },
];
