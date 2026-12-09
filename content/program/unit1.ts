/**
 * Unit 1, The Lighthouse: why you're here. Days 1 to 15.
 * Methods: motivational interviewing (reasons, values, discrepancy, importance and confidence),
 * CBT self-monitoring and functional analysis, psychoeducation on cravings, wise
 * social-psychological techniques (as in Hands-off), and shame-versus-guilt work.
 */
import type { ProgramDay } from "./types";

export const UNIT_1: ProgramDay[] = [
  {
    module: 1,
    n: 1,
    title: "How this works",
    cards: [
      "Welcome. Over the next 90 days you'll do one short session a day, about five to eight minutes. Each one has a lesson like this, a quick question, an exercise, and one small thing to try in real life before tomorrow. After day 90, a lighter maintenance phase keeps going for the rest of the year.",
      "This isn't a willpower contest. It's built on cognitive behavioral therapy (CBT) and motivational interviewing, the methods tested most in research on problematic porn use. A 2025 review pooled 20 studies with over 2,000 people and found that these therapies cut use and loss of control by a large amount, and the gains held at follow-up.",
      "A web program much like this one, called Hands-off, was tested with 264 people over six weeks. Compared with people who waited, the people who used it watched less often, felt less hooked, and felt more able to say no. Many people in that study also dropped out early. Showing up each day is the part most programs lose, so this one is built around it.",
      "Here's how a day works. Morning: a 30-second check-in on sleep, mood, and how risky the day looks. Any time: today's session. Evening: a 30-second check-in on urges and whether you used. The Urge button is there whenever you need it, on every screen.",
      "The research also shows something worth knowing on day one. Behavior usually changes faster than cravings do. You may still want it for a while even as you watch less. That's expected, and it isn't a sign the program isn't working. Cravings fade with time and practice, more slowly than habits change.",
      "Slips happen to most people who change a habit. In this program a slip is information, not a reset. Your practice streak counts the days you show up, not the days you were perfect, and you'll learn exactly what to do after a slip so one bad night doesn't turn into a bad week.",
      "Today's job is small: start, and make the Urge button easy to reach. Everything else builds from here.",
    ],
    keyLine: "Behavior usually changes faster than cravings do.",
    check: {
      q: "In the research, what usually changes first?",
      options: [
        "Cravings disappear, then behavior follows",
        "Behavior changes, while cravings fade more slowly",
        "Both change on the same day",
      ],
      answer: 1,
      why: "Use and loss of control dropped by a lot, while craving dropped less. Wanting it for a while is normal and doesn't mean you're failing.",
    },
    exercise: {
      kind: "reflect",
      prompt:
        "In a sentence or two: what made you start today, and not some other day?",
      placeholder:
        "For example: I'm tired of feeling like it controls my evenings.",
    },
    mission: {
      title: "Put the Urge button within reach",
      detail:
        "Add this app to your home screen so the Urge button is one tap away. If an urge shows up today, open it, even just to look.",
    },
    reflection: "What do you hope is different 90 days from now?",
    sources: ["Psychotherapy for problematic pornography use", "Hands-off RCT"],
  },
  {
    module: 1,
    n: 2,
    title: "What it does for you",
    cards: [
      "This habit isn't random. It does jobs for you. For most people those jobs are things like relief from stress, a break from boredom, company when lonely, help falling asleep, or a quick reward after a hard day.",
      "Those are real needs. The problem isn't that you have them. The problem is that one habit is handling too many of them, and it costs more than it gives.",
      "In CBT this is called a functional analysis: before changing a behavior, you work out what it's doing for you. People who skip this step often stop the habit and then feel the gap it leaves. A stressful week arrives, the old way of coping is gone, nothing has replaced it, and the habit quietly fills the gap again.",
      "An example. Sam noticed that most of his urges came after work, when he got home tired and wired. When he looked closer, the job wasn't really sex. It was switching off. Once he knew that, the fix wasn't only 'try harder.' It was a different way to switch off at 6 PM: a shower, a walk, a game with a friend.",
      "Most people have two or three main jobs, not one. Stress and sleep often go together. Loneliness and boredom often go together. Curiosity or plain habit can be on the list too. There's no wrong answer, and your list will get sharper as your check-ins pile up.",
      "Later in the program you'll find other ways to do each job. Stress gets its own tools. So do loneliness, boredom, and sleep. For now you're only naming them. You can't replace something until you know what it's doing.",
    ],
    keyLine: "You can't replace something until you know what it's doing.",
    check: {
      q: "Why name the jobs before trying to stop?",
      options: [
        "So you can judge yourself for them",
        "So each job can get a replacement, and the gap doesn't pull you back",
        "Because the jobs aren't real needs",
      ],
      answer: 1,
      why: "The needs are real. If nothing else meets them, the old habit tends to come back to fill the gap.",
    },
    exercise: {
      kind: "jobs",
      prompt: "Tap every job it does for you. Then pick the top 3.",
    },
    mission: {
      title: "Catch one job in the act",
      detail:
        "Next time you notice the pull today, ask: which job is it trying to do right now? Stress, boredom, loneliness, sleep, or something else. Just name it.",
    },
    reflection: "Which of these jobs would be hardest to give up?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 3,
    title: "Keeping score honestly",
    cards: [
      "Nearly every CBT program for habits starts with tracking. Writing down when, where, and how strong an urge was turns a blur into a pattern you can see. Without a log, most people remember the dramatic nights and forget the ordinary ones, which is where the pattern usually lives.",
      "Tracking also changes behavior by itself. Researchers call this reactivity: when people log a habit, they often do less of it, simply because each moment becomes a choice they notice. That's one reason the check-ins come before the hard skills.",
      "Your morning and evening check-ins are your log. The morning one takes about 30 seconds and asks how you slept, how you feel, and how risky today looks. The evening one asks about urges, how strong the strongest one was, and whether you used.",
      "Honest logs are worth more than good-looking ones. A day marked as a slip still counts as a practice day. Nothing here is graded, and only you can see it. If you're tempted to skip the evening check-in after a hard day, that's exactly the day it's most useful.",
      "Here's what a few weeks of logs can show. Maybe nearly every urge comes after 11 PM. Maybe bad sleep the night before doubles the odds of a hard day. Maybe weekends are fine and Tuesdays aren't. The Progress page turns your check-ins into these patterns automatically.",
      "The rest of the program uses what the log shows to aim your plans where they're needed. A plan for 11 PM in bed is very different from a plan for Saturday afternoon. You can only build the right one if you know which one you need.",
    ],
    keyLine: "Honest logs are worth more than good-looking ones.",
    check: {
      q: "What happens to a day you log as a slip?",
      options: [
        "Your practice streak resets",
        "It still counts as a practice day, and the log gets more useful",
        "It's hidden from your progress",
      ],
      answer: 1,
      why: "The streak counts showing up, not perfection. An honest slip tells you where to aim your plans.",
    },
    exercise: {
      kind: "pick",
      prompt: "When does it usually happen? Pick all that fit.",
      options: [
        "Late at night",
        "In bed",
        "Right after waking",
        "When home alone",
        "After a stressful day",
        "When bored at a desk",
        "In the bathroom",
        "Weekends",
        "After drinking",
        "No clear pattern yet",
      ],
      multi: true,
      followUp:
        "Your evening check-ins will confirm or correct this over the next two weeks.",
    },
    mission: {
      title: "Do tonight's evening check-in",
      detail:
        "Before bed, open the app and answer the evening check-in honestly. It takes under a minute.",
    },
    reflection: "Is there a time of day you already know is your hardest?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 4,
    title: "What it costs you",
    cards: [
      "Most people feel two ways about changing a habit at once. Part of you wants to stop. Part of you doesn't. Both parts are real, and pretending the second one isn't there usually backfires, because it shows up anyway, usually late at night when you're least ready for it.",
      "That's today's job. You're making a fair list, the way you'd weigh any big decision. The good things about the habit go on the list too. Leaving them off makes the list less useful, not more honest. If it helps you relax or fall asleep, write that down.",
      "This four-box grid comes from motivational interviewing. It works because you write your reasons in your own words, and people are far more persuaded by their own reasons than by anyone else's. Nobody can lecture you into changing, including you. But your own list, in your own words, has real weight.",
      "Look for costs that are easy to miss. Time: how many hours a week, really? Sleep: how late does it keep you up? Focus the next morning. How you feel about yourself afterward. What it does to closeness with a partner, or to wanting to date at all. The energy spent hiding it.",
      "Also look at the hard things about changing. Maybe you'll lose your main way to unwind for a while. Maybe you're worried you'll fail and feel worse. Writing those down isn't negative. Each one is a problem you can plan for later in the program.",
      "There's no score at the end. You're looking for what stands out when it's all in one place.",
    ],
    keyLine: "You're making a fair list, the way you'd weigh any big decision.",
    check: {
      q: "Why put the good things about the habit on the list?",
      options: [
        "To give yourself permission",
        "Because ignoring the part of you that wants it usually backfires",
        "It doesn't matter either way",
      ],
      answer: 1,
      why: "Both parts are real. Planning for the part that wants it is how you get ahead of it.",
    },
    exercise: {
      kind: "grid",
      prompt: "Fill the four boxes. One or more items per box, tap or type.",
    },
    mission: {
      title: "Reread one box tonight",
      detail:
        "Before bed, reread the box of costs. Notice which one you'd most like to be rid of.",
    },
    reflection: "Looking at all four boxes, what stands out?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 5,
    title: "How a craving works",
    cards: [
      "Your brain learns fast what predicts a reward. After enough repeats, the things that came before the habit, like a time of night, being alone with your phone, or a certain feeling, start to trigger the urge on their own. Psychologists call this cue reactivity.",
      "That's why urges can show up out of nowhere. They're not proof you secretly want it more than anything, or that something is wrong with you. An urge is a learned prediction, not an order. Your brain is saying 'this usually happens now,' not 'you have to.'",
      "Urges also change over time. They rise, peak, and fade, even if you do nothing about them. Most people find they pass faster than it feels while they're in one. The feeling that it will only get worse until you give in is part of the urge, not a fact about it.",
      "Each time an urge passes without the habit, the learned link gets a little weaker. Each time it's followed by the habit, it gets stronger. That's the whole game in two sentences, and it's why every urge you ride out counts, even the ones that felt close.",
      "An example. Alex found the urge hit hardest the moment he lay down with his phone. The urge wasn't about anything he'd seen that day. Bed plus phone plus tired had become the cue. When he started charging the phone in the kitchen, the urge at bedtime got weaker within a couple of weeks.",
      "You don't have to win against an urge at full strength. Much of this program is about catching it early, changing the cues, and having something to do while it passes. Today you'll start by learning what an urge feels like in your body, so you can spot one early.",
    ],
    keyLine: "An urge is a learned prediction, not an order.",
    check: {
      q: "What happens when an urge passes without the habit?",
      options: [
        "Nothing; urges don't change",
        "The learned link gets a little weaker",
        "The next urge will be stronger",
      ],
      answer: 1,
      why: "Each urge that passes unanswered teaches your brain the cue doesn't always lead there.",
    },
    exercise: {
      kind: "pick",
      prompt: "What does an urge feel like for you? Pick all that fit.",
      options: [
        "Restless or fidgety",
        "Tight chest or stomach",
        "Racing thoughts",
        "Warmth or arousal",
        "Bored and empty",
        "A sudden 'just this once' thought",
        "Hard to focus",
        "Hard to tell",
      ],
      multi: true,
      followUp: "Knowing your early signs lets you act before the urge builds.",
    },
    mission: {
      title: "Time one urge",
      detail:
        "Next time an urge shows up, note the time it starts and the time it fades. Use the Urge button if you'd like a timer.",
    },
    reflection:
      "Does thinking of an urge as a learned prediction change how it feels?",
    sources: ["Mindfulness-based relapse prevention"],
  },
  {
    module: 1,
    n: 6,
    title: "What matters to you",
    cards: [
      "Reasons to stop can fade. Values last longer. A value is something you care about for its own sake: health, closeness, honesty, faith, being dependable, learning, adventure. It isn't a rule. It's a direction you want your life to go.",
      "A goal gets finished; a value is a direction. You never complete 'being a good friend.' You just move toward it, or away from it, one choice at a time. That makes values useful on bad days too: even after a slip, you can take one step back toward them.",
      "In hard moments, 'I shouldn't' tends to lose. 'This is what I care about' holds up better, because it points at something you want, not just something you're avoiding. Acceptance and commitment therapy (ACT), one of the approaches tested for problematic porn use, is built on this idea.",
      "An example. Jordan's top value was being present with his kids. He didn't use that to shame himself. He used it as a question at 10 PM: 'What would help me be the dad I want to be tomorrow morning?' Usually the answer was sleep. That one question did more than a hundred rules.",
      "Today you'll sort a set of value cards and choose the ones that matter most to you. There are no right answers. Pick what's true for you, not what sounds good. Your list can change later, and you'll revisit it in maintenance.",
      "Your top values will come back in your hardest moments: the Urge tool can show them when you need them most.",
    ],
    keyLine: "A goal gets finished; a value is a direction.",
    check: {
      q: "Why lean on values instead of only rules?",
      options: [
        "Values point at what you want, which holds up better under pressure",
        "Rules never work",
        "Values are easier to forget",
      ],
      answer: 0,
      why: "Moving toward something you care about lasts longer than only avoiding something.",
    },
    exercise: {
      kind: "valuesSort",
      prompt: "Pick 5 value cards, then rank your top 3.",
    },
    mission: {
      title: "One small act for your top value",
      detail:
        "Do one small thing today that fits your number one value. Five minutes counts.",
    },
    reflection: "Why is your number one value at the top?",
    sources: ["ACT for problematic pornography viewing"],
  },
  {
    module: 1,
    n: 7,
    title: "Week one, looked at honestly",
    cards: [
      "One week in. Whatever this week looked like, you kept showing up, and that's the habit this program is building first. Showing up on hard days matters more than doing it perfectly on easy ones.",
      "Look back without grading yourself. Which days were easier? Which were harder? What was different about them: sleep, stress, being alone, a particular time of day, alcohol, a fight with someone, a long stretch of scrolling?",
      "Many people notice in week one that urges cluster. They come at the same few times, in the same few places, after the same few feelings. That's good news. A pattern you can see is a pattern you can plan for, and most of the next unit is about doing exactly that.",
      "If you slipped this week, it doesn't erase anything. Ask what led up to it, the way a coach reviews a game. Where were you? What time was it? What were you feeling an hour before? That question is worth more than any amount of regret, because it points at what to change.",
      "There's a well-known trap after a slip, described by the psychologist Alan Marlatt: 'I've already blown it, so I might as well keep going.' It turns one slip into a long run. Knowing the trap has a name makes it easier to spot. You'll learn how to answer it in Unit 5.",
      "Next week you'll name two more ideas, then start turning what you've learned into plans for your hardest moments.",
    ],
    keyLine: "A pattern you can see is a pattern you can plan for",
    check: {
      q: "What's the most useful question after a hard day?",
      options: [
        "Why am I like this?",
        "What led up to it?",
        "How do I make up for it?",
      ],
      answer: 1,
      why: "The chain of events before a slip is where change is easiest. Regret doesn't show you the chain.",
    },
    exercise: {
      kind: "reflect",
      prompt:
        "What was one hard moment this week, and what came right before it?",
      placeholder: "Time, place, feeling, what you were doing.",
    },
    mission: {
      title: "Name next week's hardest moment",
      detail:
        "Look at the week ahead and pick the one time most likely to be hard. Just knowing it's coming helps. You'll plan for it soon.",
    },
    reflection: "What went better this week than you expected?",
    sources: ["Abstinence violation effect"],
  },
  {
    module: 1,
    n: 8,
    title: "The gap",
    cards: [
      "Motivational interviewing has a simple idea at its center: people change when they notice a gap between who they are and who they want to be. Not a gap someone else points out. One they see for themselves.",
      "That gap isn't something to punish yourself with. It's the distance between where you are and where you want to be, and distances can be closed. Every day in this program is a step across it, including the days that don't go well.",
      "The gap is usually concrete. It's the morning you were too tired to focus. The evening you meant to call someone and didn't. The time you felt far from a partner while sitting beside them. The hobby you used to love that slowly got crowded out.",
      "Writing it down in one sentence makes it real and specific. Vague reasons fade. 'I want to be better' doesn't hold up at midnight. 'I want to be someone who's rested and present at work, and this gets in the way by keeping me up until 2' does.",
      "Look back at your values from Day 6 and your costs from Day 4. Your gap sentence usually sits right where they meet: a value you care about, and a cost that pulls you away from it.",
      "Today you'll finish that sentence. Keep it honest, and keep it yours. You'll see it again when it matters.",
    ],
    keyLine:
      "It's the distance between where you are and where you want to be, and distances can be closed.",
    check: {
      q: "What makes a reason to change keep its pull?",
      options: [
        "Being vague so it covers everything",
        "Being specific and in your own words",
        "Being harsh with yourself",
      ],
      answer: 1,
      why: "Specific reasons in your own words are the ones that come back to you in a hard moment.",
    },
    exercise: {
      kind: "gapSentence",
      prompt:
        'Finish the sentence: "I want to be someone who ___, and this habit gets in the way by ___."',
    },
    mission: {
      title: "Say it once",
      detail:
        "Read your sentence out loud once today, or put it somewhere you'll see it, like a phone note.",
    },
    reflection: "How would your week look different if that gap closed?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 9,
    title: "How much it matters",
    cards: [
      "Two questions predict a lot about change. How important is it to you? And how confident are you that you can do it? Motivational interviewing asks both on a scale of 0 to 10, because the answers point at different kinds of help.",
      "The number matters less than what comes next. Say you pick 6. Asking yourself 'why not 10?' just lists your doubts. The useful question isn't 'why not 10?' It's 'why not 3?' Your answer to that is a list of reasons you already have.",
      "Then a second question: what would move it up one point? Not to 10. Just one point. That's usually something small and doable, like reading your gap sentence each morning, or noticing how you feel the day after a good night's sleep.",
      "Importance and confidence can be different. Some people care a lot but doubt they can do it. They need skills and early wins, which is what Units 2 to 4 give. Others feel able but aren't sure it matters that much. They need to look harder at costs and values, like you did this week.",
      "Your answer can change from day to day. It often drops after a hard night and rises after a good week. That's normal. What helps is knowing your own reasons well enough that a bad night doesn't erase them.",
      "Today you'll rate importance. On Day 12 you'll rate confidence too.",
    ],
    keyLine: "The useful question isn't 'why not 10?' It's 'why not 3?'",
    check: {
      q: "You rate importance a 6. What's the most useful next question?",
      options: [
        "Why isn't it a 10?",
        "Why isn't it a 3?",
        "Will it ever be a 10?",
      ],
      answer: 1,
      why: "Asking why it isn't lower brings up the reasons you already hold, in your own words.",
    },
    exercise: {
      kind: "ruler",
      prompt:
        "How important is changing this habit to you right now, from 0 to 10?",
      lowQ: "Why isn't it lower?",
      upQ: "What would move it up one point?",
    },
    mission: {
      title: "Do the one-point thing",
      detail:
        "Look at what you said would move it up one point. If it's something you can do today, do it.",
    },
    reflection:
      "Did anything surprise you about your answer to 'why isn't it lower'?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 10,
    title: "Two minds about it",
    cards: [
      "Feeling two ways about quitting isn't a sign you're not serious. It's what changing a habit feels like. Researchers call it ambivalence, and nearly everyone who changes a habit goes through it, often for a long time.",
      "Ambivalence becomes a problem only when one side does all the talking in the hard moment. At 1 AM, the side that wants it is loud and persuasive, and the side that wants to change is tired, quiet, or asleep.",
      "The fix is to hear both sides now, while you're calm, and write down what the side that wants to change would say if it got a turn at 1 AM. Not a lecture. A message from someone on your side who understands exactly how it feels.",
      "You'll also notice the side that wants it isn't evil. It wants relief, comfort, distraction, or a break. Those are things you deserve and can get other ways. Treating that side as an enemy tends to make the fight louder. Treating it as a part of you with real needs makes it easier to answer.",
      "An example message: 'I know you're wired and lonely right now. Watching will feel good for ten minutes and bad for the rest of the night. Text Chris, put the phone in the kitchen, and see how you feel in twenty minutes.' Short, kind, specific.",
      "Today, give both sides a fair hearing, then write the message.",
    ],
    keyLine: "Feeling two ways about quitting isn't a sign you're not serious.",
    check: {
      q: "Why write down the 'change' side while you're calm?",
      options: [
        "Because in a hard moment, the side that wants it is the loudest",
        "To prove the other side wrong",
        "So you never feel the urge again",
      ],
      answer: 0,
      why: "In the moment, one side does all the talking. A message written in advance gives the other side a voice.",
    },
    exercise: {
      kind: "reflect",
      prompt:
        "Write a short message from the part of you that wants to change, to read when an urge is at its strongest.",
      placeholder: "Start with: Hey, I know you want relief right now...",
    },
    mission: {
      title: "Save the message where you'll see it",
      detail:
        "Your message is saved here. If you'd like, copy it into a phone note too, so it's there at the hard time.",
    },
    reflection: "What does the side that wants the habit really want?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 11,
    title: "Advice to someone else",
    cards: [
      "Here's an odd finding from social psychology: giving advice can change the person who gives it. When people explain to someone else how to make a change, they tend to believe it more themselves and act on it more. It's sometimes called the saying-is-believing effect.",
      "Hands-off included techniques like this, called wise social-psychological interventions. They're small, and they work by changing how you see yourself and your situation, not by adding rules.",
      "A related idea. Self-control isn't a fixed trait you have or don't. It's a set of skills, and skills grow with practice. People who see it that way tend to keep going after setbacks, because a hard day becomes practice instead of proof they can't do it.",
      "It also helps to know you're not unusual. Large surveys find that a meaningful share of adults say their porn use feels out of control or causes them distress. Wanting to change it is common, and so is finding it hard at first.",
      "So today you're the coach. Imagine a friend, or a younger version of you, who's just starting what you're doing. They're nervous, a bit ashamed, and not sure it's possible.",
      "What would you tell them about the hard nights? About slips? About why it's worth it? Write it in your own words. You'll probably find you know more than you think.",
    ],
    keyLine:
      "Self-control isn't a fixed trait you have or don't. It's a set of skills, and skills grow with practice.",
    check: {
      q: "How does this program treat self-control?",
      options: [
        "As a trait you're born with or without",
        "As a set of skills that grow with practice",
        "As something only willpower can fix",
      ],
      answer: 1,
      why: "Skills improve with practice, so a hard day is practice, not proof you can't do it.",
    },
    exercise: {
      kind: "reflect",
      prompt:
        "Write a few sentences of advice to someone just starting this. What should they know?",
      placeholder: "If I could tell you one thing...",
    },
    mission: {
      title: "Take your own advice once",
      detail: "Reread what you wrote and pick one line to follow today.",
    },
    reflection: "Was it easier to be kind to them than to yourself?",
    sources: ["Hands-off RCT"],
  },
  {
    module: 1,
    n: 12,
    title: "A letter for a hard night",
    cards: [
      "Hard moments rarely come with clear thinking. Stress, tiredness, and arousal all make it harder to remember why you started. That's why it helps to prepare words in advance, from the version of you who's calm and can see the whole picture.",
      "Today you'll write a short letter to yourself one year from now. What do you hope is different? How do you want to feel waking up? What would you want to thank yourself for? Three to five sentences is plenty.",
      "A few prompts if you're stuck: what you'd like to have more time for, who you'd like to be closer to, what you'd like to stop hiding, and what you'd tell yourself about the hard nights it took to get there.",
      "Then you'll rate your confidence from 0 to 10, with the same two questions as on Day 9: why isn't it lower, and what would move it up one point? Confidence often starts low. It grows from small wins, and the next units are built to give you some early.",
      "Many people find a reason in this letter they didn't know they had. That reason is a strength you already have.",
      "Your letter stays private on this device. The Urge tool can bring it back when it might help, and you'll reread it at the end of the program.",
    ],
    keyLine: "That reason is a strength you already have.",
    check: {
      q: "Why write the letter now instead of during an urge?",
      options: [
        "Calm thinking is hard to reach in the moment, so you prepare it in advance",
        "Letters only work in the morning",
        "So you can show someone else",
      ],
      answer: 0,
      why: "In a hard moment your best reasons are hard to reach. Writing them now puts them where you'll need them.",
    },
    exercise: {
      kind: "letter",
      prompt:
        "Write a short letter to yourself one year from now (3 to 5 sentences), then rate your confidence.",
    },
    mission: {
      title: "Commit to one thing this week",
      detail:
        "Choose one specific thing you'll do this week, and when. For example: phone out of the bedroom by 11 PM on weeknights.",
    },
    reflection: "What's one thing you're committing to this week?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 13,
    title: "Guilt, shame, and your values",
    cards: [
      "Guilt and shame feel similar, but they push in opposite directions. Guilt says 'I did something that doesn't fit who I want to be.' Shame says 'I am bad.'",
      "Guilt tends to lead to repair: you make a plan, you apologize, you try again. Shame tends to lead to hiding, and hiding is where this habit grows. Shame also feels terrible, and for many people the habit is how they escape bad feelings, so shame can feed the next round.",
      "Research by Joshua Grubbs and others found that much of the distress people feel about porn comes from a clash with their own values or beliefs, sometimes more than from how much they watch. If that's you, it's worth knowing: the goal is to live by your values, not to punish yourself into it.",
      "None of this makes the habit fine if it isn't fine for you. It means harshness isn't the tool. People who meet a slip with a plan are more likely to get back on track than people who meet it with self-criticism.",
      "Here's the difference in practice. Shame after a slip: 'I'm disgusting, I'll never change.' Guilt after a slip: 'That's not who I want to be. It started when I took my phone to bed. Tonight it charges in the kitchen.' Same event, very different next day.",
      "Today, practice telling the two apart, starting with the thoughts that show up for you.",
    ],
    keyLine:
      "Shame tends to lead to hiding, and hiding is where this habit grows.",
    check: {
      q: "Which thought is guilt rather than shame?",
      options: [
        "I'm disgusting",
        "I did something that doesn't fit who I want to be, and I can do it differently",
        "I'll never change",
      ],
      answer: 1,
      why: "Guilt is about an action you can change. Shame is about who you are, and it tends to push you to hide.",
    },
    exercise: {
      kind: "pick",
      prompt:
        "Which of these thoughts show up for you after a slip? Pick all that fit.",
      options: [
        "I'm disgusting",
        "I'll never change",
        "I've ruined everything",
        "No one can know",
        "I might as well keep going",
        "I don't deserve help",
      ],
      multi: true,
      followUp:
        "These are shame thoughts. In Unit 5 you'll practice answering each one. For now, just noticing them is the skill.",
    },
    mission: {
      title: "Say it the guilt way",
      detail:
        "If a harsh thought about yourself shows up today, rewrite it as something you did, not something you are.",
    },
    reflection: "How do you usually talk to yourself after a hard day?",
    sources: ["Moral incongruence", "Abstinence violation effect"],
  },
  {
    module: 1,
    n: 14,
    title: "Who's in your corner",
    cards: [
      "Habits that live in secret are harder to change. You don't have to tell anyone, and you never have to tell everyone. But one person who knows you're working on something, even without details, makes a real difference.",
      "Hiding feeds the habit. Connection weakens it. In research on many kinds of habits and addictions, ongoing support is linked to keeping a change going. Part of that is practical: someone to text at a hard moment. Part of it is that secrets carry shame, and sharing even a little lightens it.",
      "The person doesn't need to be a therapist or an expert. A friend, a partner, a sibling, or someone from your faith community can work. What matters is that you trust them and can message them when a night gets hard.",
      "You can choose how much to share. 'I'm working on a habit I'm not proud of, and some nights are hard. Can I text you when that happens?' is enough. They don't need details to help. They just need to answer.",
      "Today you'll choose that person and save a short message you could send. You decide if and when to send it. Saving it now means you don't have to find words in a hard moment, when finding words is the hardest part.",
      "If no one comes to mind yet, that's okay. The Help page lists other places to turn, including therapists who work with this.",
    ],
    keyLine: "Hiding feeds the habit. Connection weakens it.",
    check: {
      q: "Why save a message now instead of writing it when you need it?",
      options: [
        "Finding words is hard in the moment, so it's ready to send",
        "So the other person can read it early",
        "It doesn't help to plan ahead",
      ],
      answer: 0,
      why: "In a hard moment the step of writing a message is often what stops people from reaching out.",
    },
    exercise: {
      kind: "reachOut",
      prompt: "Choose one person, and save a ready-to-send message.",
    },
    mission: {
      title: "Make contact, about anything",
      detail:
        "Message or call that person today about anything at all. It keeps the line open for when it matters.",
    },
    reflection: "What makes reaching out hard for you?",
    sources: ["Continuing care review"],
  },
  {
    module: 1,
    n: 15,
    title: "What you've built",
    cards: [
      "That's Unit 1. In two weeks you've named what the habit does for you, weighed what it costs, picked your values, put the gap into words, written to your future self, and chosen someone in your corner.",
      "None of that is about willpower. It's the groundwork that makes the next units work. People who know their reasons hold on longer when it gets hard. You'll lean on what you wrote here many times.",
      "Look at how much you know now that you didn't two weeks ago: when your urges tend to come, what they're trying to do for you, and what you'd lose by keeping the habit. That's a map most people never draw.",
      "Unit 2 is the Chart Room. You'll map your triggers and the chain of small steps that leads to the habit, using your check-ins from these two weeks. You'll learn the HALT check: are you hungry, angry, lonely, or tired?",
      "The early links in that chain are the easiest to break. That's where most of the progress happens, and it's why tracking came first.",
      "Before you go on, take a minute with today's review. It's the last step of the Lighthouse.",
    ],
    keyLine: "People who know their reasons hold on longer when it gets hard.",
    check: {
      q: "What's Unit 2 about?",
      options: [
        "Mapping your triggers and the chain of steps that leads to the habit",
        "Blocking every website",
        "Starting over",
      ],
      answer: 0,
      why: "Unit 2 uses your check-ins to find where your chains start, so you can break them early.",
    },
    exercise: {
      kind: "reflect",
      prompt:
        "Of everything in Unit 1, what's the one thing you most want to remember?",
      placeholder: "A reason, a value, a line from your letter...",
    },
    mission: {
      title: "Reread your letter",
      detail:
        "Open My plan and reread your letter and your values. Then come back tomorrow for Unit 2.",
    },
    reflection: "How do you feel about the next 75 days?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
];
