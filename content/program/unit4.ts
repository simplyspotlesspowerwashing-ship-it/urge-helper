/**
 * Unit 4, Skills while calm: what to do when an urge is already here. Changing the situation,
 * delay and distraction, movement, making room for an urge (ACT willingness), a full rehearsal, and choosing the skills that
 * work for this user. One week; day 7 is the review.
 */
import type { ProgramDay } from "./types";

export const UNIT_4: ProgramDay[] = [
  {
    module: 4,
    n: 1,
    title: "Change the situation",
    hook: "A three-part exit for your riskiest hour.",
    cards: [
      "Most slips don't come from one overwhelming urge. They come from a situation: alone, late, phone in hand, nothing planned for the next hour. Change the situation and the urge has much less to work with.",
      {
        t: "predict",
        q: "An urge shows up at 11 PM in bed. Which response gives it the least to work with?",
        options: ["Lie still and try not to think about it", "Phone to the hall, get up, go to the kitchen, make tea and read", "Scroll something harmless until it passes"],
        answer: 1,
        reveal: "It changes three things at once: what's in your hand, where you are, and what you're doing next. Lying still keeps the whole setting intact, and 'harmless' scrolling is often the first link of the chain.",
      },
      "An exit has three parts. Where the phone goes. Where you go. What you do for the next hour. Most people plan the first move and stop there, then find themselves back in the same spot twenty minutes later with nothing to do. The third part is what makes the exit hold.",
      {
        t: "flip",
        prompt: "The three parts of an exit. Tap each.",
        items: [
          { front: "Where the phone goes", back: "Out of reach: another room, a drawer, handed to someone, or on the charger in the hall." },
          { front: "Where you go", back: "Somewhere with other people, light and no bed: the kitchen, the living room, outside." },
          { front: "What you do next", back: "Something absorbing for the next hour: a shower, a call, a show with someone, a project, sleep." },
        ],
      },
      "Then rehearse it once with your body, not only in your head: put the phone where it goes and walk to where you'd go. It takes a minute. Rehearsed actions come back more easily under pressure, which is why fire drills are walked, not read. An exit you've walked once is far easier to find at 11 PM.",
    ],
    keyLine: "An exit you've walked once is far easier to find at 11 PM.",
    check: {
      q: "Why plan what you'll do for the next hour, not just the first move?",
      options: ["The first move is enough on its own", "Without a next hour, you often drift back to the same setting", "So the hour feels productive"],
      answer: 1,
      why: "A first move breaks the moment. A next hour keeps you out of the setting until the urge is gone.",
    },
    exercise: { kind: "exitPlan", prompt: "Pick your riskiest time, then set three things for it: where the phone goes, where you go, and what you do for the next hour. Then walk it once now." },
    mission: {
      title: "Walk your exit once tonight",
      detail: "At your risky time tonight, do the exit even if there's no urge: phone away, go to your spot, start the next thing. You're practicing the route.",
    },
    reflection: "Which of the three moves is hardest for you, and what would make it easier?",
    sources: ["Implementation intentions meta-analysis", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 4,
    n: 2,
    title: "Delay and distract",
    hook: "How to answer 'now' without saying yes or no.",
    cards: [
      "An urge comes with a feeling of now. The delay skill answers that one feeling. You don't decide yes or no. You decide 'not for ten minutes', and you spend those minutes doing something that takes your hands and attention.",
      {
        t: "truefalse",
        items: [
          { s: "Delaying is just resisting with extra steps.", true: false, why: "Resisting means arguing with the urge. Delay skips the argument: there's nothing to decide for ten minutes." },
          { s: "What you do while you delay matters.", true: true, why: "Something absorbing for your hands and attention gives the urge less room. Scrolling gives it more." },
          { s: "If the urge is still there after ten minutes, you've failed.", true: false, why: "You can delay again, or switch to another skill. Each round is practice." },
        ],
      },
      "Not every distraction works. The best ones are absorbing, screen-free, and available at your risky times. A shower at 11 PM works. A run at 11 PM probably won't. Scrolling 'something else' on the same phone usually leads straight back.",
      {
        t: "flip",
        prompt: "What makes a distraction work. Tap each.",
        items: [
          { front: "Absorbing", back: "It takes your attention: a call, a puzzle, an instrument, cleaning one thing properly." },
          { front: "Screen-free", back: "The phone is where the chain ends. Swapping one app for another keeps you in the same place." },
          { front: "Available at your risky time", back: "If your risky time is midnight, your list needs midnight things: a shower, push-ups, a book." },
          { front: "Ready before you need it", back: "Decide your list now. At full strength, an urge is good at rejecting every idea you have." },
        ],
      },
      "The ten minutes isn't a promise that the urge will be gone. It's a promise to yourself that you'll decide later, not now. Very often, later, the decision is easy.",
    ],
    keyLine: "You don't decide yes or no.",
    check: {
      q: "Which is the best distraction for a midnight urge?",
      options: ["Scrolling a different app", "A shower, then a book", "A run outside"],
      answer: 1,
      why: "It's absorbing, screen-free, and available at midnight. The others keep you on the phone or aren't realistic at that hour.",
    },
    exercise: { kind: "distraction", prompt: "Build a list of 5 activities that are absorbing, screen-free and available at your risky times. Then try the 10-minute timer once." },
    mission: {
      title: "Delay once for real",
      detail: "Next time an urge shows up, say 'not for ten minutes', start the timer in the Urge button, and do the first thing on your list.",
    },
    reflection: "Which activity on your list is easiest to start at 11 PM?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 4,
    n: 3,
    title: "Move",
    hook: "Why two minutes of movement can take the edge off an urge.",
    cards: [
      {
        t: "predict",
        q: "In studies of cravings for other habits, how much exercise did it take to lower cravings?",
        options: ["An hour or more", "Short bouts, like a brisk walk", "Exercise had no effect"],
        answer: 1,
        reveal: "A review of these studies found that short bouts of moderate exercise, like a brisk walk, lowered cravings. Most of the research is on other habits, but the move is free and safe to try.",
      },
      "Movement does three things at once. It changes your body state: heart rate up, attention pulled outward. It changes your setting: you stand up and usually leave the spot where the urge started. And it fills the minutes the urge wants for itself.",
      "You don't need a workout. Squats, push-ups, stairs, a fast walk around the block. Two minutes is enough to notice whether it helps you. Rate your energy before and after; the number makes the effect harder to dismiss.",
      {
        t: "flip",
        prompt: "Movement for each setting. Tap each.",
        items: [
          { front: "In a small room", back: "Twenty squats, a wall sit, or push-ups against the desk." },
          { front: "At home with stairs", back: "Up and down twice, fast." },
          { front: "Late at night", back: "Five minutes of stretching on the floor, lights on, phone in another room." },
          { front: "Daytime", back: "Out the door for a ten-minute walk. Fresh air and a new setting at once." },
        ],
      },
      {
        t: "truefalse",
        items: [
          { s: "You need to be fit for movement to help.", true: false, why: "The studies used moderate activity like brisk walking. Anyone can do a version of it." },
          { s: "Regular exercise also helps with sleep and mood, two common triggers.", true: true, why: "Better sleep and a steadier mood mean fewer of the states that make urges strong." },
        ],
      },
    ],
    keyLine: "Movement does three things at once.",
    check: {
      q: "Besides changing your body state, why does moving help with an urge?",
      options: ["It gets you out of the spot where the urge started", "It burns off the urge like calories", "It doesn't; it's only a distraction"],
      answer: 0,
      why: "Standing up and moving usually means leaving the setting, and the setting is half the urge.",
    },
    exercise: { kind: "move", prompt: "Rate your energy from 1 to 10, move for 2 minutes right now (squats, a walk, stairs), then rate it again." },
    mission: {
      title: "Two minutes, then decide",
      detail: "The next time an urge shows up, move for two minutes before doing anything else. Notice the before-and-after.",
    },
    reflection: "What changed after 2 minutes?",
    sources: ["Exercise and cravings meta-analysis"],
  },
  {
    module: 4,
    n: 4,
    title: "Room for the urge",
    hook: "Why fighting an urge keeps it loud, and the skill that works better.",
    cards: [
      {
        t: "predict",
        q: "In a trial of about 2,400 adults quitting cigarettes, an app built on acceptance skills beat a standard quit app. What did the analysis point to behind the difference?",
        options: ["Stronger warnings about health", "Learning to accept cravings instead of fighting them", "More reminders each day"],
        answer: 1,
        reveal: "After a year, 28 percent of people with the acceptance-based app had quit, against 21 percent with the standard one. Part of that gain ran through one skill: accepting cravings rather than fighting them. Acceptance-based therapy has also cut porn viewing in a small trial.",
      },
      "Fighting an urge feels like the right move: argue with it, push it away, grit your teeth. But a fight keeps your attention locked on the urge, and every round still feels like losing. Willingness is a different move. You let the urge be there, as a feeling in your body and a stream of thoughts, and you keep doing what you'd planned.",
      {
        t: "flip",
        prompt: "Fighting it, then making room for it. Tap each.",
        items: [
          { front: "\"I can't stand this\"", back: "\"This is an urge. It's uncomfortable, and I can have it while I put the phone in the kitchen.\"" },
          { front: "Arguing with every thought", back: "\"I'm having the thought that one look won't matter.\" Noticed, not obeyed." },
          { front: "Waiting for it to go before you act", back: "Start your plan now, with the urge still there. It doesn't have to leave first." },
          { front: "Treating a strong urge as an emergency", back: "Strong isn't the same as in charge. You can feel a 9 and still walk out of the room." },
        ],
      },
      "Picture driving a bus. The urge is a loud passenger shouting directions from the back. You can't throw it off, and arguing takes your eyes off the road. You can let it shout and keep driving where you planned. The goal isn't to feel nothing. It's to have the urge and still choose.",
      {
        t: "truefalse",
        items: [
          { s: "Making room for an urge means giving in to it.", true: false, why: "Willingness is about the feeling, not the action. You let the urge be there and do your plan anyway." },
          { s: "Trying hard not to think about something tends to bring it back.", true: true, why: "Pushed-down thoughts tend to rebound. Unit 5 goes further into this." },
          { s: "You have to wait until the urge drops before you can act.", true: false, why: "Your plan works with the urge still there. Acting while it's loud is the whole skill." },
        ],
      },
      "Willingness works with your other skills, not instead of them. Changing the scene, delaying, moving and messaging your person all get easier once you stop waiting to feel ready. Today you'll pick the line you'll say to yourself when an urge shows up, so it's ready before you need it.",
    ],
    keyLine: "The goal isn't to feel nothing. It's to have the urge and still choose.",
    check: {
      q: "An urge is at 8 and your plan is to leave the room. What does willingness look like?",
      options: ["Wait until it drops below 5, then leave", "Leave now, with the urge still there", "Argue with it until it gives up"],
      answer: 1,
      why: "Willingness means acting on your plan while the urge is present. It doesn't have to leave first.",
    },
    exercise: {
      kind: "pick",
      prompt: "Pick the line you'll say to yourself when an urge shows up. You can change it later.",
      options: ["This is an urge. I can have it and still choose.", "Loud isn't the same as in charge.", "I'm having the thought that I need this.", "Feel it, and do the plan anyway.", "It can come along. It doesn't get to drive."],
      followUp: "Say it once now, out loud or in your head. Next time an urge shows up, say it first, then start your plan.",
    },
    mission: {
      title: "Act with the urge still there",
      detail: "Next time an urge shows up, say your line, then start your plan before the urge has dropped. Notice that you could.",
    },
    reflection: "What usually happens when you try to fight an urge head-on?",
    sources: ["App-delivered ACT for quitting cigarettes", "ACT for problematic pornography viewing", "Thought suppression"],
  },
  {
    module: 4,
    n: 5,
    title: "Practice day",
    hook: "A fire drill for your next urge.",
    cards: [
      "A fire drill isn't for the fire. It's so your body already knows what to do. Today you rehearse while calm, so that on a hard night the moves feel familiar instead of new.",
      {
        t: "predict",
        q: "In CBT research, what tracked most with better results?",
        options: ["How much people read about the method", "How much people practiced between sessions, and how well", "How motivated they felt at the start"],
        answer: 1,
        reveal: "A review of 17 studies with over 2,000 clients found that doing more between-session practice, and doing it well, went with better outcomes. Practice is where skills become yours.",
      },
      "Skills you've only read about are hard to reach under pressure. Skills you've rehearsed come back faster. That's why this program asks you to do things, not just learn them, and why today is a run-through instead of a lesson.",
      {
        t: "flip",
        prompt: "The routine the Urge button walks you through. Tap each.",
        items: [
          { front: "1. Notice", back: "'This is an urge.' Name it. Rate it from 1 to 10." },
          { front: "2. Move", back: "Change the situation: phone away, leave the room." },
          { front: "3. Use a skill", back: "Delay, move, reach out, or your if-then plan." },
          { front: "4. Look back", back: "How strong is it now? What helped? The app saves it so you learn what works for you." },
        ],
      },
      "Today's run-through: a minute of your first move, for real, with your body. Then you picture each of your top if-then plans for thirty seconds: the situation, then exactly what you do, in as much detail as you can. Mental rehearsal makes a plan easier to recall at the moment it's needed. Last, you choose the order the Urge button offers your skills.",
    ],
    keyLine: "A fire drill isn't for the fire.",
    check: {
      q: "Why rehearse the urge routine when you don't have an urge?",
      options: ["It's too hard to do anything during an urge", "Rehearsed actions come back faster under pressure", "So you can skip it during real urges"],
      answer: 1,
      why: "Practice makes the routine familiar, so on a hard night you follow it instead of having to figure it out.",
    },
    exercise: { kind: "practiceDay", prompt: "A practice run (nothing is logged as an urge): one minute of movement, then picture each of your top 2 if-then plans for 30 seconds, then pick the order your skills are offered in." },
    mission: {
      title: "Use the routine once for real",
      detail: "The next time an urge shows up, open the Urge button and follow the routine you rehearsed today, start to finish.",
    },
    reflection: "Which part of the run-through felt most useful?",
    sources: ["Homework in CBT", "Implementation intentions meta-analysis"],
  },
  {
    module: 4,
    n: 6,
    title: "What works for you",
    hook: "Your own data on which skills actually help.",
    cards: [
      "Every person's toolkit ends up different. For one person, a cold shower ends the urge almost every time. For another, only leaving the house works. Research tells you which skills are worth trying. Your own data tells you which ones to keep.",
      {
        t: "truefalse",
        items: [
          { s: "The best skill is the same for everyone.", true: false, why: "The skills in this program are all supported, but which one works best varies from person to person and from situation to situation." },
          { s: "A skill that works at 3 PM might not work at midnight.", true: true, why: "Your energy, setting and options change across the day. Many people need a daytime skill and a night skill." },
        ],
      },
      "Each time you use a skill from the Urge button, the app saves which one it was and whether it helped. Over a few weeks that becomes a personal record: which skills worked, and which you tend to skip. The app uses it to put the skills that help you most first.",
      {
        t: "flip",
        prompt: "Questions to ask your own record. Tap each.",
        items: [
          { front: "Which skill helped most often?", back: "That's your first move. Put it at the top of your plan." },
          { front: "Which skill do you skip?", back: "Maybe it's too hard at your risky time. Swap it for one that isn't." },
          { front: "What works at night?", back: "Night needs its own skill. Tired brains need simple moves." },
          { front: "What works when you're with people?", back: "Leaving quietly, a text to a friend, a glass of water. Not every skill fits every place." },
        ],
      },
      "If your record is still thin, that's fine. Pick the skills you'd try first. The point today is to start choosing on evidence, your own included, instead of on what sounds good.",
    ],
    keyLine: "Your own data tells you which ones to keep.",
    check: {
      q: "Your record shows delay rarely helps at midnight, but a shower almost always does. What's the move?",
      options: ["Keep using delay until it works", "Make the shower your first move at night", "Stop using skills at night"],
      answer: 1,
      why: "Use what your own evidence shows works, in the setting where it works.",
    },
    exercise: {
      kind: "pick",
      prompt: "Which skills will be your first moves? Pick up to three, using your record if you have one.",
      options: ["Change the scene: leave the room", "Delay ten minutes with something absorbing", "Two minutes of movement", "A shower", "Message my person", "My if-then plan", "Breathing, then decide"],
      multi: true,
      followUp: "Lead with these next time. The Urge button also learns from what helps you and moves those skills up.",
    },
    mission: {
      title: "Test one skill you haven't tried",
      detail: "Next time an urge shows up, try a skill you haven't used yet and rate the urge before and after. One test adds to your record.",
    },
    reflection: "Which skill surprised you, for better or worse?",
    sources: ["Psychotherapy for problematic pornography use", "JITAI review"],
  },
  {
    module: 4,
    n: 7,
    title: "Unit 4 review",
    hook: "Unit 4 review, and this week's reward.",
    cards: [
      "A week of skills. You have an exit for your riskiest hour, a delay list, a movement routine, a way to make room for an urge, a rehearsed routine and a record of what works for you. That's a full kit.",
      {
        t: "flip",
        prompt: "Quick recall. Answer before you tap.",
        items: [
          { front: "The three parts of an exit", back: "Where the phone goes, where you go, what you do for the next hour." },
          { front: "What makes a distraction work?", back: "Absorbing, screen-free, available at your risky time, decided ahead." },
          { front: "Willingness, in one line", back: "Have the urge and still choose: start the plan while it's still there." },
          { front: "What tracked most with results in CBT?", back: "Practice between sessions, and doing it well." },
        ],
      },
      "Skills fade if they're never used, and they get sharper each time. This week, count how many times you used a skill, not how many urges you had. How many urges come isn't fully in your control. Using a skill is.",
      {
        t: "truefalse",
        items: [
          { s: "A skill only counts if the urge went away completely.", true: false, why: "Bringing an urge from 8 to 5, or buying ten minutes, is a win and good practice." },
          { s: "Using a skill while calm makes it easier to use under pressure.", true: true, why: "That's what the practice day was for. Rehearsal makes the move familiar." },
          { s: "Your setup from last unit and your skills from this one do the same job.", true: false, why: "Setup makes urges rarer. Skills make the ones that still come shorter and easier." },
        ],
      },
      "Next unit goes after the thoughts that lead back: the voice that says 'just once', the one that says 'I already blew it', and the shame that keeps the habit hidden.",
    ],
    keyLine: "How many urges come isn't fully in your control. Using a skill is.",
    check: {
      q: "Which number is the best measure of progress this week?",
      options: ["How many urges you had", "How many times you used a skill", "How long since your last slip"],
      answer: 1,
      why: "Urges aren't fully in your control. Using a skill is, and it's what changes the pattern over time.",
    },
    exercise: { kind: "reflect", prompt: "Which skill did you use most this week, and what happened when you did?", placeholder: "The skill, the moment, how it went." },
    mission: {
      title: "Teach one skill to someone",
      detail: "Explain one skill to a friend, in a sentence or two, for any habit they're working on. Explaining something is a strong way to remember it.",
    },
    reflection: "Which urge this week did you handle better than you would have a month ago?",
    sources: ["Testing and pretesting effects", "Giving advice raises motivation"],
  },
];
