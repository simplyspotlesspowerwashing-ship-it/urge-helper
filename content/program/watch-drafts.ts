/**
 * Draft video lessons, not yet in the course. Each names the day it would open, so it can be
 * previewed and checked before a lesson is rebuilt around it. The content tests hold these to the
 * same rules as the videos already in lessons. Captions only restate what the day's lesson says.
 */
import type { LessonCard } from "./types";

export interface WatchDraft {
  /** The unit and day it is written for. */
  module: number;
  n: number;
  card: Extract<LessonCard, { t: "watch" }>;
}

export const WATCH_DRAFTS: WatchDraft[] = [
  {
    module: 4,
    n: 4,
    card: {
      t: "watch",
      title: "The loud passenger",
      steps: [
        { say: "When an urge shows up, what do you do with it? Here's why fighting keeps it loud, and what works better.", art: "title" },
        { say: "Fighting feels like the right move: argue with it, push it away, grit your teeth.", art: "fight" },
        { say: "But a fight keeps your attention locked on the urge, and every round still feels like losing.", art: "fight" },
        {
          ask: "In a trial of about 2,400 adults quitting cigarettes, an acceptance-based app beat a standard quit app. What did the analysis point to behind the difference?",
          options: ["Stronger warnings about health", "Learning to accept cravings instead of fighting them", "More reminders each day"],
          answer: 1,
          why: "Accepting cravings rather than fighting them. Part of the gain ran through that one skill.",
        },
        { say: "After a year, 28 percent had quit with the acceptance-based app, against 21 percent with the standard one.", art: "bars-28-21" },
        { say: "Willingness is a different move. You let the urge be there, as a feeling and a stream of thoughts, and keep doing your plan.", art: "willing" },
        { say: "Picture driving a bus. The urge is a loud passenger, shouting directions from the back.", art: "bus" },
        { say: "You can't throw it off, and arguing takes your eyes off the road.", art: "bus-argue" },
        {
          think: {
            id: "urge-lines",
            q: "What does your urge usually shout from the back of the bus? Write its usual lines, word for word.",
            compare: "Most urges repeat a small set of lines: 'just once', 'you deserve it', 'you've had a hard day', 'it doesn't matter'. Writing them down takes away some of their surprise. Next time you'll hear a familiar passenger with a familiar script, and you can keep driving.",
          },
        },
        { say: "So let it shout, and keep driving where you planned. It can come along. It doesn't get to drive.", art: "bus-drive" },
        {
          ask: "True or false: making room for an urge means giving in to it.",
          options: ["True", "False"],
          answer: 1,
          why: "False. Willingness is about the feeling, not the action. You let the urge be there and do your plan anyway.",
        },
        { say: "Strong isn't the same as in charge. You can feel a 9 and still walk out of the room.", art: "meter-walk" },
      ],
    },
  },
  {
    module: 5,
    n: 3,
    card: {
      t: "watch",
      title: "The story after a slip",
      steps: [
        { say: "After a slip, a second thought often arrives: 'I already blew it, so it doesn't matter now.'", art: "slip-thought" },
        { say: "The psychologist Alan Marlatt named this the abstinence violation effect. A slip starts to feel like proof you've failed completely.", art: "slip-name" },
        {
          ask: "In Marlatt's model, what usually does more damage?",
          options: ["The first slip itself", "What you tell yourself about the slip", "The number of days since your last slip"],
          answer: 1,
          why: "What you tell yourself about it. The story after the slip decides whether it stays a slip.",
        },
        { say: "A slip is one event. 'I'm a failure, it's pointless' turns one event into a run of them.", art: "domino" },
        { say: "Two things drive it. First, all-or-nothing thinking: either perfect or ruined, nothing in between.", art: "all-or-nothing" },
        { say: "Second, blaming who you are ('I'm weak') instead of what happened ('I was exhausted and took the phone to bed').", art: "who-vs-what" },
        {
          ask: "Which of these gives you something to change?",
          options: ["'I'm weak'", "'I was exhausted, and the phone was in bed'"],
          answer: 1,
          why: "What happened can be changed: sleep, where the phone charges, who you text. 'I'm weak' gives you nothing to work with.",
        },
        { say: "This program never resets your practice to zero, on purpose. Your skills, plans and good days are still there.", art: "no-reset" },
        {
          think: {
            id: "hour-after",
            q: "If you slipped tonight, what would you most want to be doing in the hour after?",
            compare: "Good answers are kind and practical: going to bed, drinking some water, putting the phone in another room, writing two lines about what happened, texting your person. Deciding now means that hour has a plan, instead of being handed to 'might as well'.",
          },
        },
        { say: "That happened. The next hour is still yours, and now it has a plan.", art: "next-hour" },
      ],
    },
  },
  {
    module: 6,
    n: 4,
    card: {
      t: "watch",
      title: "The real timeline",
      steps: [
        { say: "How long until a new habit feels automatic? You've probably heard a number. Let's check it.", art: "calendar-21" },
        {
          ask: "In a study of 96 people building a new daily habit, how long did it take on average for the habit to feel automatic?",
          options: ["21 days", "About 66 days", "A full year"],
          answer: 1,
          why: "The middle of the range was 66 days, and it varied a lot from person to person.",
        },
        { say: "About 66 days in the middle, but anywhere from 18 to 254 days, depending on the person.", art: "range-66" },
        { say: "The '21 days' figure you may have heard doesn't come from this kind of study.", art: "myth-21" },
        { say: "The same study found that missing one day didn't materially set people back. The habit kept building as long as they returned.", art: "curve-dip" },
        {
          ask: "True or false: one missed day wipes out the progress.",
          options: ["True", "False"],
          answer: 1,
          why: "False. In that study a single missed day didn't materially affect the habit. Returning is what matters.",
        },
        { say: "Progress in habit change isn't a streak that breaks. It's a curve that keeps rising with repetition.", art: "curve-dip" },
        { say: "The old habit fades the same way: not on a date, but as its cues keep not being followed by it.", art: "fade-waves" },
        { say: "Now and then an old cue still fires hard: a hotel room, an old app, a hard week. That's normal.", art: "fade-waves" },
        {
          think: {
            id: "old-cue",
            q: "What's one old cue that could catch you off guard months from now: a place, a trip, an app, a kind of night?",
            compare: "Common ones: a hotel room alone, an old device, a breakup, a long weekend with no plans, a song or a show tied to old nights. Naming one now means that when it fires, it's a cue you expected, not a sign that nothing has changed.",
          },
        },
        {
          ask: "Day 40, and a strong urge arrives out of nowhere. What does it most likely mean?",
          options: ["You're back at the start", "An old cue fired: use a skill and log it", "The program doesn't work for you"],
          answer: 1,
          why: "The habit fades in waves, not a straight line. One strong night doesn't erase forty days.",
        },
        { say: "So measure the trend, not perfection: is this easier than it was a month ago? It moves slowly, and it moves.", art: "trend" },
      ],
    },
  },
];
