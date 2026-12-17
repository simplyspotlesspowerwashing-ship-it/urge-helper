/**
 * Explore lessons: interactive lessons outside the daily plan that fill gaps the course doesn't
 * cover in depth (sleep, boredom, loneliness, self-talk). Same cards as the course, so they make
 * you think, not just read. Every claim is tied to a source in `sources`; every DOI was checked
 * on Crossref. Copy rules from SPEC.md apply.
 */
import type { LessonCard } from "./program/types";
import { S, type Source } from "./explore";

export interface ExploreLesson {
  id: string;
  title: string;
  teaser: string;
  cards: LessonCard[];
  /** The line set apart. Must appear word for word in one text card. */
  keyLine: string;
  /** One line to take away, shown at the end. */
  takeaway: string;
  sources: Source[];
}

export const EXPLORE_LESSONS: ExploreLesson[] = [
  {
    id: "sleep",
    title: "Sleep: the trigger behind the trigger",
    teaser: "Why the same urge hits harder after a short night, and the one change that helps every other skill.",
    cards: [
      {
        t: "predict",
        q: "In sleep studies, what happens to the brain's emotional and reward areas after a night without sleep?",
        options: ["They quiet down, because you're too tired to want much", "They react more strongly, while the brakes from the front of the brain get weaker", "Nothing measurable changes after one night"],
        answer: 1,
        reveal: "Brain-imaging studies reviewed by Andrea Krause and colleagues found that after sleep loss, emotional and reward areas react more strongly, while their link with the prefrontal cortex, which helps you pause and choose, gets weaker. A tired brain wants more and brakes less.",
      },
      "That's part of why so many urges arrive late at night, or on the day after a bad night. It isn't a coincidence and it isn't a flaw in your character. Short on sleep, the same cue lands harder and the plan you made feels further away. The hour matters, and so does how you slept last night.",
      {
        t: "think",
        id: "sleep-pattern",
        q: "Look back at your hardest nights. How had you slept the night before, and what time was it when the urge showed up?",
        compare: "Many people find one of two patterns. One is the late-night loop: staying up past tired, phone in hand, when the brakes are weakest. The other is the morning after a short night, when the whole day feels raw and the habit promises relief. If either fits you, sleep isn't a side topic. It's part of your plan.",
      },
      "Here's the trap: the habit and short sleep feed each other. Staying up late gives the habit more room, and the habit keeps you up later. Protecting sleep is one of the few changes that makes every other skill easier at once.",
      {
        t: "sort",
        prompt: "Helps sleep, or works against it? Sort each one.",
        groups: ["Helps sleep", "Works against it"],
        items: [
          { s: "A set time when devices go away", g: 0, why: "It ends the late-night loop and protects the next day too." },
          { s: "Scrolling in bed until you feel sleepy", g: 1, why: "Endless content keeps the brain alert, and bed becomes a cue for the phone instead of for sleep." },
          { s: "Getting up at the same time, even after a bad night", g: 0, why: "A steady wake time is a core part of standard sleep advice. It helps you feel sleepy at the right time the next night." },
          { s: "Lying awake in bed for an hour, trying to force sleep", g: 1, why: "Standard sleep therapy advice is to get up, do something calm in dim light, and come back when sleepy. Bed should mean sleep." },
        ],
      },
      "You don't need a perfect routine. Pick one change for the next week: a device curfew, a fixed wake-up time, or a rule that if you're awake and restless in bed, you get up and read in another room. One change you keep beats five you drop by Thursday.",
      {
        t: "think",
        id: "sleep-change",
        q: "Which one change will you make this week, and what will make it hard?",
        compare: "Naming the obstacle is the useful part. If it's 'I'll want to finish the episode', set the curfew alarm earlier than the real deadline. If it's 'I can't fall asleep without my phone', try an audiobook or podcast on a timer, played from a speaker outside the bed. Plan for the obstacle, not just the goal.",
      },
    ],
    keyLine: "Protecting sleep is one of the few changes that makes every other skill easier at once.",
    takeaway: "Short sleep makes urges louder and brakes weaker. One protected sleep habit helps every other skill.",
    sources: [S.krause2017],
  },
  {
    id: "boredom",
    title: "Boredom is a signal",
    teaser: "What boredom is actually asking for, and why the habit answers it so fast and so badly.",
    cards: [
      {
        t: "predict",
        q: "People were left alone with their thoughts for 6 to 15 minutes, with a button that gave them a mild electric shock. What happened?",
        options: ["Almost no one pressed it", "Many pressed it, including people who'd said they'd pay to avoid the shock", "Most found the time relaxing"],
        answer: 1,
        reveal: "In the study by Timothy Wilson and colleagues, 67% of men and 25% of women shocked themselves at least once, though most had said beforehand they'd pay money not to be shocked again. Sitting with nothing to do was unpleasant enough that people chose pain.",
      },
      "Boredom isn't a lack of things to do. The psychologists Erin Westgate and Timothy Wilson describe it as a signal that your attention isn't caught by something that feels worth doing. Either the activity doesn't fit your mind right now, too easy or too hard for the energy you have, or it doesn't feel meaningful. Often both.",
      "That matters here because the habit answers boredom fast. It grabs attention instantly and asks nothing of you. But a fast answer isn't a good one. Boredom is asking for engagement or meaning, and the habit gives you neither for long.",
      {
        t: "sort",
        prompt: "What's missing in each moment? Sort them.",
        groups: ["Attention isn't caught", "It doesn't feel worth it"],
        items: [
          { s: "Flicking between the same three apps on a Sunday afternoon", g: 0, why: "Nothing asks enough of you to hold your attention. The fix is something with a bit of challenge." },
          { s: "Paperwork you see no point in", g: 1, why: "It might even be hard enough, but it doesn't connect to anything you care about." },
          { s: "Too tired to follow the book you wanted to read", g: 0, why: "A mismatch the other way: the task asks more than you have tonight. Something lighter fits better." },
          { s: "A free evening with nothing planned that matters to you", g: 1, why: "Time isn't the problem. Meaning is. Something connected to a person or a goal fits." },
        ],
      },
      {
        t: "think",
        id: "boredom-when",
        q: "When does boredom show up for you most, and what does it usually turn into?",
        compare: "Common answers: weekend afternoons, the gap after work, waiting to fall asleep, a slow day at home. Look at what it turns into. If boredom is often the first link in your chain, the fix isn't more willpower. It's having something ready that actually engages you at that hour.",
      },
      {
        t: "try",
        title: "Notice the itch",
        steps: "Put your phone face down and do nothing for the length of the timer. No screen, no task. Notice what it's like, and tap each time you feel the pull to pick something up.",
        seconds: 60,
        counter: "I felt the pull",
        after: "You felt it {n} times. That restlessness is what the habit has been answering for you. You've now felt it go unanswered, and you were fine.",
      },
      "The best answers match the cause. If your attention isn't caught, pick something with some challenge and a clear next step: a game with someone, cooking something new, a walk with a podcast, fixing something. If it doesn't feel worth it, choose something tied to what matters to you: a message to a friend, a project, helping someone out.",
      {
        t: "think",
        id: "boredom-menu",
        q: "Write three things you could do the next time boredom shows up at your riskiest hour. Make at least one involve another person.",
        compare: "Check each one: is it available at that hour, does it take your hands or your full attention, and does it lead somewhere other than a screen? Anything that fails all three will lose to the habit. Keep the ones that pass. They belong on your delay list.",
      },
    ],
    keyLine: "Boredom is asking for engagement or meaning, and the habit gives you neither for long.",
    takeaway: "Boredom means attention or meaning is missing. Answer the cause: a challenge, or something that matters.",
    sources: [S.wilson2014, S.westgate2018],
  },
  {
    id: "loneliness",
    title: "Loneliness and the habit",
    teaser: "Why the habit can feel like company, and what actually meets the need.",
    cards: [
      "Loneliness isn't the same as being alone. It's the gap between the connection you have and the connection you want. You can feel it in a full room, and not feel it at all on a quiet night by yourself.",
      {
        t: "predict",
        q: "A review pooled 148 studies following over 300,000 people. How did the strength of people's social relationships relate to how long they lived?",
        options: ["No clear link", "Stronger relationships went with about 50% higher odds of survival", "Only family relationships mattered"],
        answer: 1,
        reveal: "Julianne Holt-Lunstad and colleagues found people with stronger social ties had about 50% higher odds of survival over the studies' follow-up, an effect on the scale of well-known health risks. Connection isn't a luxury. It's a basic need.",
      },
      "Researchers have also looked at loneliness and porn use. In a survey of adults, Mathew Butler and colleagues found that more use went with more loneliness. Their data came from one point in time, so they couldn't show which causes which. Their proposal is that it runs both ways: loneliness pulls people toward the habit for comfort, and the habit can deepen loneliness by standing in for real connection.",
      "That's the trap. The habit offers something that looks like closeness, with none of the risk. It can feel like company, but it can't return any of what you give it. Real connection is slower and riskier, and it's the thing that actually meets the need.",
      {
        t: "think",
        id: "lonely-moments",
        q: "When do you feel most disconnected, and who, if anyone, comes to mind in those moments?",
        compare: "If someone came to mind, even someone you haven't spoken to in a while, that's a door, and it's still open. If no one came to mind, that's important to know, not a verdict on you. It means building connection belongs in your plan, and small steps count.",
      },
      {
        t: "scene",
        setup: "Friday night. Everyone else seems to have plans. You feel the pull, and part of it is simply wanting to feel less alone.",
        q: "What meets the need?",
        options: [
          { text: "Watch something to take the edge off", then: "It takes the edge off for a while. Many people find the empty feeling comes back afterwards, sometimes stronger. It answers the urge, not the loneliness." },
          { text: "Send one low-stakes message: 'Saw this and thought of you'", then: "Small, but it's real connection, and it starts a thread you can pick up again. It doesn't have to turn into plans tonight." },
          { text: "Go somewhere with people around, even without talking to anyone", then: "A café, a gym, a busy street. Being around people changes the feel of a night, and it takes you out of the room where the habit lives." },
        ],
      },
      {
        t: "think",
        id: "connection-step",
        q: "Write one small step toward connection you'll take this week, and when.",
        compare: "Good steps are specific and small enough to do on a bad day: a text on Tuesday evening, one group session, a call on the walk home, saying yes to the next invitation. One person you message regularly does more over months than a big plan you never start.",
      },
    ],
    keyLine: "It can feel like company, but it can't return any of what you give it.",
    takeaway: "The habit can stand in for connection without meeting the need. Small, real steps toward people do.",
    sources: [S.holtlunstad2010, S.butler2017],
  },
  {
    id: "self-talk",
    title: "Talk to yourself like a coach",
    teaser: "A small change in the words you use in your head that changes how loud a feeling gets.",
    cards: [
      {
        t: "predict",
        q: "Before a stressful speech, people thought about their nerves either as 'I' ('Why am I nervous?') or using their own name ('Why is Sam nervous?'). How did the name group do?",
        options: ["They felt more self-conscious", "They gave better speeches and dwelt on it less afterwards", "No difference"],
        answer: 1,
        reveal: "In studies led by Ethan Kross, people who used their own name or 'you' instead of 'I' felt less anxious, were rated as giving better speeches, and dwelt on it less afterwards. A small change in words put a little distance between them and the feeling.",
      },
      "Kross calls the inner stream of words 'chatter'. When it gets loud, it narrows your view to the feeling right in front of you. Distanced self-talk is a way to step back: you speak to yourself the way you'd speak to a friend, by name, from a little outside the moment.",
      "It works with urges too. 'I need this right now' is the voice of the moment. 'Alex, you're tired and it's late, and you know how this goes' is the voice of someone on your side. Same person, different distance.",
      {
        t: "sort",
        prompt: "Close up, or with some distance? Sort each line.",
        groups: ["Close up", "With distance"],
        items: [
          { s: "'I can't handle this tonight.'", g: 0, why: "First person, all feeling, no wider view." },
          { s: "'You've handled harder nights than this one.'", g: 1, why: "'You' gives a coach's view, with your own track record in it." },
          { s: "'Why do I always do this?'", g: 0, why: "A question with no answer, asked from inside the feeling." },
          { s: "'Jordan, what would you tell a friend who felt like this?'", g: 1, why: "Your name, plus a friend's view: two kinds of distance at once." },
        ],
      },
      {
        t: "think",
        id: "inner-voice",
        q: "What does your inner voice usually say in the moment before a slip? Write it word for word.",
        compare: "Most people find it's short, urgent and in the first person: 'I need this', 'I deserve it', 'Whatever, I don't care.' That's what makes it convincing. You don't have to argue with it. You only have to add a second voice that sees more of the picture.",
      },
      {
        t: "think",
        id: "coach-line",
        q: "Now rewrite it the way a coach would say it to you, using your name or 'you'.",
        compare: "A good coaching line is calm, honest and specific: 'You're wiped out and it's past midnight. Phone in the kitchen, then bed.' It doesn't pretend the urge isn't there, and it doesn't shame you. Keep yours. It's worth saying out loud the next time.",
      },
      {
        t: "try",
        title: "Say it out loud",
        steps: "Read your coaching line out loud, or under your breath, three times. Notice how it sounds in your own voice.",
        seconds: 20,
        after: "Words you've said out loud tend to come back more easily than words you've only read. Now it's in your voice, ready for the moment you need it.",
      },
    ],
    keyLine: "Same person, different distance.",
    takeaway: "Talk to yourself by name or as 'you', the way a coach would. Distance turns the volume down.",
    sources: [S.kross2014],
  },
];

export const exploreLesson = (id: string) => EXPLORE_LESSONS.find((l) => l.id === id);
