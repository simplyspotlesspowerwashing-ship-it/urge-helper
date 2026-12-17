/**
 * Unit 2, Map your pattern: CBT behavior analysis. One week; day 7 is the review.
 * Habit loops, triggers (outside and inside), the chain, HALT states, feelings as triggers,
 * and the user's own top chains. Exercises reuse the course exercise kinds.
 */
import type { ProgramDay } from "./types";

export const UNIT_2: ProgramDay[] = [
  {
    module: 2,
    n: 1,
    title: "How habits form",
    hook: "Why deciding to stop rarely holds, and what does.",
    cards: [
      {
        t: "predict",
        q: "Guess: in a diary study of everyday life, how much of what people did was repeated in the same setting while their mind was on something else?",
        options: ["About 5 percent", "About 40 percent", "About 90 percent"],
        answer: 1,
        reveal: "Roughly 40 percent. A big share of any day runs on habit: same place, same time, same move, attention elsewhere. That's normal, and most of the time it's useful.",
      },
      "A habit is a shortcut your brain builds from repetition. It has three parts. A cue: the time, place, feeling or device that comes first. A routine: what you do. A reward: what you get, often relief, distraction or a lift in mood. Repeat the loop in the same setting enough and the cue starts the routine before you've decided anything.",
      "That's why 'just decide to stop' rarely holds. The decision lives in the part of you that plans. The habit lives in the setting. Late at night, tired, phone in hand, the setting wins unless something about it has changed.",
      {
        t: "flip",
        prompt: "One loop, three parts. Tap each.",
        items: [
          { front: "Cue", back: "11:30 PM, in bed, phone in hand, a long day behind you." },
          { front: "Routine", back: "Scrolling, then a search, then an hour gone." },
          { front: "Reward", back: "A stretch of not thinking about tomorrow. Then sleep comes later than it should." },
        ],
      },
      {
        t: "sort",
        prompt: "Cue or reward? Sort each one.",
        groups: ["Cue", "Reward"],
        items: [
          { s: "Getting into bed with the phone", g: 0, why: "A cue: the place and the object that start the loop." },
          { s: "The stress of the day going quiet for a while", g: 1, why: "A reward: what the loop pays out. This one says the job is stress relief." },
          { s: "Sunday evening dread about the week", g: 0, why: "A cue, and an inside one: a feeling that sets the loop going." },
          { s: "Feeling numb enough to fall asleep", g: 1, why: "A reward. If sleep is the payoff, a better route to sleep is part of the fix." },
        ],
      },
      "Look closely at the reward. The reward tells you what the loop is really for. If it's relief from stress, the loop is a stress tool. If it's company, it's a loneliness tool. You don't have to get rid of the need. You need another route to it.",
      {
        t: "truefalse",
        items: [
          { s: "A 'dopamine detox' resets your brain's reward system.", true: false, why: "Dopamine mostly drives wanting, the pull toward something, more than the pleasure itself. It isn't a tank you can drain and refill. The useful part of a 'detox' is cutting cues, which is what this unit and the next are for." },
          { s: "Knowing your cue gives you a place to act before the routine starts.", true: true, why: "The cue comes first, so it's the earliest point where you can step in." },
          { s: "The reward is always as big as the urge promised.", true: false, why: "Many people find, when they look closely, that it's smaller and shorter than expected. Noticing that gap loosens the loop." },
        ],
      },
    ],
    keyLine: "The reward tells you what the loop is really for.",
    check: {
      q: "Which part of a habit loop is easiest to change ahead of time?",
      options: ["The reward", "The cue", "The strength of the urge"],
      answer: 1,
      why: "Cues live in your setting and your schedule, which you can change while calm. The urge and the reward come after the cue has fired.",
    },
    exercise: { kind: "loop", prompt: "Build one loop from a recent day: the cue (time, place, feeling), the routine (what you did), and the reward (what you got from it)." },
    mission: {
      title: "Spot one cue as it happens",
      detail: "Before tomorrow, catch one cue in the moment: a time, a place or a feeling that usually comes first. You don't have to do anything about it yet. Just name it to yourself: 'That's a cue.'",
    },
    reflection: "Was the reward what you expected?",
    sources: ["Habits in everyday life", "Wanting and liking", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 2,
    n: 2,
    title: "Your triggers",
    hook: "The outside triggers and the inside ones, and which matter most for you.",
    cards: [
      "A trigger is anything that makes an urge more likely. Triggers come from two places. Outside: times, places, devices, being alone, certain apps or content. Inside: feelings like stress, boredom, loneliness or feeling low, and body states like being tired or wound up.",
      {
        t: "predict",
        q: "Which kind of trigger do people usually notice last?",
        options: ["Outside triggers, like a place or a device", "Inside triggers, like a feeling", "They notice both equally"],
        answer: 1,
        reveal: "Outside triggers are easy to see: the bed, the phone, the closed door. Feelings are quieter. Many people only spot them when they look back over a few weeks of check-ins.",
      },
      {
        t: "yours",
        from: "think:hour-before",
        lead: "On your first day, you described the hour before a hard moment:",
        then: "Read it again with today's lens. Which parts are outside triggers, like a time, place or device, and which are inside ones, like a feeling? Most first answers hold both.",
        fallback: "Think back to the hour before your last hard moment: where you were, the time, the device, how you felt. Which parts were outside triggers, and which were inside ones? Most moments hold both.",
      },
      "Triggers stack. One on its own is often easy to handle. Tired plus alone plus phone plus a bad day is a different situation. That's useful to know, because you don't have to remove every trigger. Taking one out of the stack is often enough to change how the night goes.",
      {
        t: "flip",
        prompt: "One trigger, two kinds of fix. Tap each.",
        items: [
          { front: "Outside: phone in bed", back: "Change the setting. The phone charges in another room, and the bed stops being a cue." },
          { front: "Inside: stressed after work", back: "Give the feeling another route: a walk, a shower, a call, ten minutes of something absorbing." },
          { front: "Both: home alone on a weekend", back: "Plan the day ahead of time. Unplanned hours alone are where many slips start." },
        ],
      },
      {
        t: "sort",
        prompt: "Outside or inside? Sort each trigger.",
        groups: ["Outside", "Inside"],
        items: [
          { s: "Being home alone on a Saturday", g: 0, why: "Outside: a situation. Those are the easiest to plan around." },
          {
            s: "Feeling rejected after a message goes unanswered",
            g: 1,
            why: "Inside: a feeling. People tend to notice these last, which is why they're worth naming.",
          },
          { s: "The laptop open in bed", g: 0, why: "Outside: a place and a device together." },
          { s: "A restless, can't-settle feeling", g: 1, why: "Inside. Restlessness often shows up before the urge itself." },
          { s: "Scrolling a feed late at night", g: 0, why: "Outside, and often an early link in the chain." },
        ],
      },
      "Your check-ins already record times, moods and places. The app has sorted them by how often they showed up before urges. Today you'll check that list against your own sense of things. You know things a log doesn't, and a log catches things memory smooths over.",
      {
        t: "truefalse",
        items: [
          { s: "You need to remove every trigger to make progress.", true: false, why: "Triggers stack. Taking one out of the stack often changes the whole night." },
          { s: "Feelings can be triggers just as much as places.", true: true, why: "In a study of about 2,600 people, stress relief, boredom and escaping feelings were each linked to problem use." },
        ],
      },
    ],
    keyLine: "Taking one out of the stack is often enough to change how the night goes.",
    check: {
      q: "Tired, alone, phone in hand, after a bad day. What's the most useful first step?",
      options: ["Wait for all four to pass", "Take one trigger out of the stack, like the phone", "Count on willpower tonight"],
      answer: 1,
      why: "You don't have to fix everything at once. One trigger removed changes the whole situation.",
    },
    exercise: { kind: "triggers", prompt: "Here are your triggers from your risk map and recent logs, sorted by how often they showed up. Confirm, remove or add, then rank your top 5." },
    mission: {
      title: "Remove one trigger from the stack",
      detail: "Pick your number one trigger and take it out of tonight in one concrete way: the phone in another room, the door open, a plan for the hour you'd be alone.",
    },
    reflection: "Which trigger surprised you?",
    sources: ["Pornography use motivations", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 2,
    n: 3,
    title: "The chain",
    hook: "Slips are rarely one decision. Here's how to see the links.",
    cards: [
      "A slip is rarely one decision. It's a chain: a trigger, then a thought, a feeling, an urge, then a few small choices, each one easy on its own. By the time the urge is strong, most of the chain is already behind you.",
      {
        t: "flip",
        prompt: "One chain, link by link. Tap each.",
        items: [
          { front: "8 PM", back: "A tense call with family. Feeling flat." },
          { front: "9 PM", back: "'I'll just watch something to unwind.' Takes the laptop to the bedroom." },
          { front: "10:30 PM", back: "Stays up 'one more video'. The door is closed." },
          { front: "11:15 PM", back: "Scrolling turns into searching. The urge is strong now." },
        ],
      },
      "The psychologist Alan Marlatt called the middle links 'seemingly irrelevant decisions': choices that don't look like they're about the habit at all, like taking the laptop to the bedroom or staying up later than planned. They're where most chains can be broken, because at that point there's no urge to fight yet.",
      {
        t: "predict",
        q: "In the chain above, where is it easiest to step off?",
        options: ["11:15 PM, when the urge is strong", "9 PM, when the laptop goes to the bedroom", "The next morning"],
        answer: 1,
        reveal: "At 9 PM there's no urge yet, only a small choice. Leaving the laptop in the living room costs almost nothing then. At 11:15 it costs a lot.",
      },
      {
        t: "scene",
        setup: "Friday. Your housemates are away for the weekend. Plans with a friend fall through, and you think: 'Fine, I'll just stay in and rest.' You take the laptop to bed to watch a show.",
        q: "Which of these choices is the 'seemingly irrelevant decision'?",
        options: [
          {
            text: "Letting the plans fall through",
            then: "Plans fall through. That one wasn't really your choice. The links to look at are the ones you made next.",
          },
          {
            text: "Taking the laptop to bed",
            then: "That's the one. It doesn't look like a decision about the habit, but it puts you alone, in bed, with a screen, on a free night. A small choice that sets up the big one.",
          },
          {
            text: "Wanting to rest",
            then: "Resting is fine and often needed. The question is where and how. Resting on the couch with a show is a different night than resting in bed with the laptop.",
          },
        ],
      },
      "Chain analysis is a standard part of the CBT programs that worked in trials. It isn't about blame. It's like a coach reviewing a game: what happened, in what order, and where a different move was cheapest. The earliest link you can reach is usually the best one to plan for.",
    ],
    keyLine: "The earliest link you can reach is usually the best one to plan for.",
    check: {
      q: "What's a 'seemingly irrelevant decision'?",
      options: ["A choice that doesn't look like it's about the habit but leads toward it", "Any decision made after the urge starts", "A decision you regret afterward"],
      answer: 0,
      why: "Taking the laptop to bed or staying up late doesn't feel like a decision about the habit, which is exactly why it's easy to miss and cheap to change.",
    },
    exercise: { kind: "chain", prompt: "Take your most recent strong urge or slip. Build it link by link: what was happening, what you thought, what you felt, the small choices, what happened and how you felt after. Then mark the earliest link where you could have stepped off." },
    mission: {
      title: "Catch one early link",
      detail: "Watch for one 'seemingly irrelevant decision' before tomorrow, like the laptop heading to the bedroom or 'just five more minutes'. When you see it, make the other choice.",
    },
    reflection: "What would stepping off at that link have looked like?",
    sources: ["Abstinence violation effect", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 2,
    n: 4,
    title: "HALT",
    hook: "Four body states that make almost any urge stronger.",
    cards: [
      "Some states make almost any urge stronger. A common shorthand from recovery groups is HALT: Hungry, Angry, Lonely, Tired. Many people add Bored and Stressed. It isn't a research scale. It's a quick check that catches what you'd otherwise miss.",
      {
        t: "truefalse",
        items: [
          { s: "Being tired makes it harder to stick to plans you made earlier.", true: true, why: "Tired brains default to habit. It's one reason late nights are the riskiest window for so many people." },
          { s: "If you feel lonely, the habit is a fair fix for it.", true: false, why: "It can numb the feeling for a while, but it doesn't add any connection. Often the evening feels lonelier after." },
          { s: "A HALT state means a slip is coming.", true: false, why: "It means the next hour deserves a plan, not that the outcome is set." },
        ],
      },
      "HALT works because it turns a vague urge into a need you can answer. An urge at 11 PM feels like it's about the habit. Asked 'am I hungry, angry, lonely or tired?', the honest answer is often 'tired', and the real fix is sleep.",
      {
        t: "flip",
        prompt: "Each state, and what it's usually asking for. Tap each.",
        items: [
          { front: "Hungry", back: "Eat something real. Hunger makes everything feel more urgent than it is." },
          { front: "Angry", back: "Move, or write it out. Anger looks for an outlet; give it one that doesn't cost you." },
          { front: "Lonely", back: "Contact, even small: a text, a call, a walk somewhere with people." },
          { front: "Tired", back: "Bed, without the phone. Tired is the state that most often turns 'one video' into an hour." },
        ],
      },
      {
        t: "scene",
        setup: "It's 11 PM. You skipped dinner, slept five hours last night, and the urge is strong.",
        q: "What answers it best?",
        options: [
          {
            text: "Grit your teeth and hold out with willpower",
            then: "Possible, but you're asking a tired, hungry brain to do the hardest thing. HALT says to answer the need first.",
          },
          {
            text: "Eat something simple and go to bed",
            then: "That answers two of the four letters at once. Urges often drop noticeably once the body's real need is met.",
          },
          {
            text: "Scroll something harmless to take your mind off it",
            then: "Scrolling while tired in bed keeps you close to the cue and awake longer. It often leads back to the chain.",
          },
        ],
      },
      "From today your evening check-in includes HALT tags. After a couple of weeks you'll see which state shows up most before your urges. For most people it's one or two, and that tells you which need to plan for first.",
    ],
    keyLine: "HALT works because it turns a vague urge into a need you can answer.",
    check: {
      q: "It's late and the urge is strong. You run a HALT check and the answer is 'tired'. What's the move?",
      options: ["Push through until the urge passes", "Go to bed, phone outside the room", "Scroll until you feel sleepy"],
      answer: 1,
      why: "The urge is borrowing energy from being tired. Sleep answers the real need, and the phone outside the room removes the cue.",
    },
    exercise: { kind: "halt", prompt: "Do a HALT scan right now: tap any that apply. From today, the evening check-in includes HALT tags." },
    mission: {
      title: "Run HALT once when it counts",
      detail: "The next time you feel an urge, ask the four questions before anything else. Answer the need you find, then see what's left of the urge.",
    },
    reflection: "Which HALT state shows up most before your urges?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 2,
    n: 5,
    title: "When feelings are the trigger",
    hook: "The feelings that do the most damage, and why avoiding them feeds the loop.",
    cards: [
      {
        t: "predict",
        q: "When Marlatt interviewed people about what came right before a relapse, across several kinds of habits, what came up most?",
        options: ["Being bored with nothing to do", "Bad moods, conflict with someone, and social pressure", "Seeing something by accident"],
        answer: 1,
        reveal: "Negative feelings, conflict with another person, and pressure from others led the list. Not chance exposure. The hardest moments are usually emotional ones.",
      },
      "Many people use the habit, without quite meaning to, as a way not to feel something: stress, rejection, sadness, worry about tomorrow. It works for a few minutes, which is exactly why it gets repeated. The feeling is still there afterward, now with regret on top.",
      "This is the trap of avoidance. Each time a feeling is escaped instead of handled, the brain learns two things: that the feeling was unbearable, and that the habit is the exit. Both make the next round more likely.",
      {
        t: "flip",
        prompt: "Feeling, then a way through it that doesn't cost you. Tap each.",
        items: [
          { front: "Rejected or embarrassed", back: "Name it in one word, then tell one person something true about your day." },
          { front: "Worried about tomorrow", back: "Write the worry down with one next step. It doesn't have to be solved tonight." },
          { front: "Flat, nothing feels good", back: "Do one small thing that used to feel good, even if it doesn't yet. Mood often follows action." },
          { front: "Wound up after an argument", back: "Move hard for two minutes. Then decide what, if anything, to say." },
        ],
      },
      {
        t: "try",
        title: "Name it",
        steps: "Think of something mildly stressful from this week: not the worst thing, just something. Start the timer. Notice the feeling it brings up and where you feel it in your body: chest, stomach, shoulders, jaw. Then put a name on it, in a few words.",
        seconds: 30,
        after: "That's the skill. A named feeling, like 'worry about money, tight in the chest', is easier to answer than a vague bad mood. You can do this in ten seconds when an urge shows up.",
      },
      "You don't have to like the feeling. Naming it is a strong first step: 'this is stress about money' is easier to sit with than a vague pressure in your chest. A feeling you can name is a feeling you can plan for. The aim is to make the feeling something you can carry for a while, not something you have to escape right now.",
    ],
    keyLine: "A feeling you can name is a feeling you can plan for.",
    check: {
      q: "Why does escaping a feeling with the habit tend to make the next round more likely?",
      options: ["It teaches the brain the feeling was unbearable and the habit is the exit", "It uses up willpower for the week", "It doesn't; it's a neutral way to cope"],
      answer: 0,
      why: "Escape works briefly, so it's learned. The feeling comes back, and so does the pull toward the same exit.",
    },
    exercise: {
      kind: "pick",
      prompt: "Which feelings most often come right before an urge for you? Pick all that fit.",
      options: ["Stressed", "Lonely", "Rejected", "Anxious about tomorrow", "Angry", "Sad or flat", "Bored", "Restless", "Not sure yet"],
      multi: true,
      followUp: "Next time one of these shows up, name it out loud in a word or two. That small step gives you a moment to choose.",
    },
    mission: {
      title: "Name a feeling before it turns into an urge",
      detail: "Once before tomorrow, when you notice a hard feeling, say it in a few words ('this is stress about work') and do one thing from the cards that fits it.",
    },
    reflection: "Which feeling is hardest for you to just sit with?",
    sources: ["Abstinence violation effect", "Pornography use motivations"],
  },
  {
    module: 2,
    n: 6,
    title: "Your top three chains",
    hook: "Most slips come from a few patterns. Today you name yours.",
    cards: [
      "Most people find that a few patterns cause most of their slips. Not dozens. Two or three chains that repeat with small changes: the late-night one, the bored-weekend one, the after-an-argument one.",
      {
        t: "truefalse",
        items: [
          { s: "You need a different plan for every possible situation.", true: false, why: "A few chains cover most slips. A good plan for each of those does more than a thin plan for everything." },
          { s: "Naming a chain makes it easier to spot early.", true: true, why: "A pattern with a name ('the Sunday slump') is recognized sooner, often a link or two earlier." },
        ],
      },
      "The app has looked at your logs and suggested the chains that come up most. Each one gets a short name, and a weakest link: the point where stepping off is cheapest. Usually that's an early, small choice, not the moment the urge is at its strongest.",
      {
        t: "flip",
        prompt: "Three common chains and their weakest links. Tap each.",
        items: [
          { front: "The late-night chain", back: "Weakest link: the phone going to bed with you. Charge it elsewhere." },
          { front: "The bored-weekend chain", back: "Weakest link: an unplanned afternoon at home. Put one thing on the calendar." },
          { front: "The after-a-fight chain", back: "Weakest link: going off alone to 'cool down' with a screen. Go for a walk instead." },
        ],
      },
      {
        t: "yours",
        from: "think:biggest-trigger",
        lead: "Before this unit started, you guessed your biggest trigger:",
        then: "Compare it with the chains above. Was the guess right, partly right, or did the map show something you hadn't seen? Either way, you now know more than a guess.",
        fallback: "Think back to what you would have guessed was your biggest trigger before this unit. Compare it with the chains above: was the guess right, or did the map show something new?",
      },
      {
        t: "yours",
        from: "triggers",
        lead: "On Day 2 you ranked these as your top triggers:",
        then: "Your chains will usually start with one of them. As you name your three, check which trigger sits at the start of each.",
        fallback: "Think of the triggers that come up most for you: a time, a place, a feeling. Your chains will usually start with one of them.",
      },
      "These three chains become the backbone of your plan. Next unit you'll set up your space around them, and later you'll write an if-then plan for each. Watch for one chain at a time. Catching one early, even once, teaches you more than any lesson can.",
    ],
    keyLine: "Most people find that a few patterns cause most of their slips.",
    check: {
      q: "What's the 'weakest link' in a chain?",
      options: ["The moment the urge is strongest", "The point where stepping off costs the least", "The slip itself"],
      answer: 1,
      why: "Early, small choices are cheap to change. That's where a plan pays off most.",
    },
    exercise: { kind: "topChains", prompt: "Confirm or edit your 3 suggested chains, give each a short name, and mark its weakest link." },
    mission: {
      title: "Watch for chain number one",
      detail: "Keep your first chain in mind until tomorrow. If you see its weakest link coming, step off there, and note in your check-in what happened.",
    },
    reflection: "Which chain will you watch for first?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 2,
    n: 7,
    title: "Unit 2 review",
    hook: "Unit 2 review, and this week's reward.",
    cards: [
      "A week of mapping. You now know more about your own pattern than most people ever look at: the loop, your triggers, the chain, the states that make it worse, and the few chains that cause most of the trouble.",
      {
        t: "flip",
        prompt: "Quick recall. Answer before you tap.",
        items: [
          { front: "The three parts of a habit loop", back: "Cue, routine, reward. The cue is the easiest to change ahead of time." },
          { front: "What does HALT stand for?", back: "Hungry, Angry, Lonely, Tired. Many people add Bored and Stressed." },
          { front: "Where's the best place to break a chain?", back: "The earliest link you can reach, usually a small choice before any urge." },
          { front: "Why name a feeling?", back: "A feeling you can name is a feeling you can plan for." },
        ],
      },
      {
        t: "yours",
        from: "chain",
        lead: "Your three chains, as you named them:",
        then: "Next week you'll build your setting around these. Which one did you notice most this week?",
        fallback: "Think of the chain that came up most for you this week, from trigger to slip. Next week you'll build your setting around it.",
      },
      "Look back at the week. Did knowing your cues change anything, even once? Did you catch a link earlier than you would have a month ago? Small catches are the point. Each one is practice at the exact moment that matters.",
      {
        t: "truefalse",
        items: [
          { s: "Mapping your pattern is only useful if you stopped slipping this week.", true: false, why: "The map is for the weeks ahead. A slip this week is one more data point on it." },
          { s: "A trigger you can predict is a trigger you can plan for.", true: true, why: "That's the whole idea of this unit, and it's what the next unit puts into practice." },
          { s: "Seemingly irrelevant decisions are usually made while the urge is strong.", true: false, why: "They usually come earlier, before any urge, which is why they're easy to miss and cheap to change." },
        ],
      },
      "Next unit, you'll change your setting around what you found: your devices, your rooms, your hours and the feeds that start the chain. The map tells you where to build.",
    ],
    keyLine: "The map tells you where to build.",
    check: {
      q: "Which is the best use of your top three chains?",
      options: ["Proof of how stuck you are", "A guide to where to change your setting and plan", "Something to keep private from yourself"],
      answer: 1,
      why: "Patterns you can see are patterns you can plan for. The chains point straight at what to change next.",
    },
    exercise: { kind: "reflect", prompt: "What's one thing you learned about your own pattern this week that you didn't know before?", placeholder: "A cue, a feeling, a time, a link in the chain." },
    mission: {
      title: "Share one thing you learned",
      detail: "Tell one person, or write in your journal, one thing you noticed about your pattern this week. Saying it out loud makes it easier to act on.",
    },
    reflection: "Which of your chains did you catch early this week, even once?",
    sources: ["Testing and pretesting effects", "Psychotherapy for problematic pornography use"],
  },
];
