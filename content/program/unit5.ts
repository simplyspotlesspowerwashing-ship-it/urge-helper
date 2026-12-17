/**
 * Unit 5, Thoughts that lead back: CBT thought work, ACT defusion, the relapse prevention
 * model's abstinence violation effect, guilt versus shame (moral incongruence), and
 * self-compassion. One week; day 7 is the review.
 */
import type { ProgramDay } from "./types";

export const UNIT_5: ProgramDay[] = [
  {
    module: 5,
    n: 1,
    title: "\"Just once\"",
    hook: "The thought that gives permission, and how to answer it.",
    cards: [
      "Before most slips there's a thought that gives permission. 'Just once.' 'I deserve it.' 'I'll only look for a minute.' 'No one will know.' They sound reasonable in the moment, because the urge is choosing the words.",
      {
        t: "truefalse",
        items: [
          { s: "Permission thoughts usually sound like the habit talking.", true: false, why: "They usually sound like you being reasonable: tired, fair, deserving a break. That's why they work." },
          { s: "Spotting a permission thought gives you a moment to choose.", true: true, why: "A thought you recognize as a pattern has less pull than one that feels like a fresh idea." },
        ],
      },
      "These thoughts have one thing in common: they stop the story at the good part. 'Just once' never mentions the hour that follows, the late night, or how the next morning feels. The answer is to finish the story. Play it forward: what happens after the first ten minutes, and how do you feel at 1 AM?",
      {
        t: "flip",
        prompt: "Permission thought, then the story played forward. Tap each.",
        items: [
          { front: "\"Just once.\"", back: "Play it forward: once has usually meant an hour, and it makes tomorrow's 'just once' easier to believe." },
          { front: "\"I deserve it.\"", back: "Play it forward: you do deserve something good. Is this what you'd choose for yourself if you were rested?" },
          { front: "\"I'll only look for a minute.\"", back: "Play it forward: how often has it been a minute? What time will it be when you stop?" },
          { front: "\"No one will know.\"", back: "Play it forward: you'll know. That's the person you're doing this for." },
        ],
      },
      {
        t: "try",
        title: "Play it forward",
        steps: "Pick the permission thought that sounds most like yours, like 'just once' or 'I deserve it.' Start the timer and play the story forward: what happens one minute after? Thirty minutes? The next morning?",
        seconds: 30,
        after: "That's the whole skill. The thought stopped the story at the good part, and you finished it. Next time, you only need the first few seconds of this.",
      },
      "You don't have to win the debate. You only have to recognize the voice. Many people find it helps to give their permission thoughts a name, like an old sales pitch you've heard before. A pitch you recognize is easy to turn down.",
    ],
    keyLine: "The answer is to finish the story.",
    check: {
      q: "What does 'play it forward' mean?",
      options: ["Promise to do better tomorrow", "Picture what happens after the first ten minutes, and how you'll feel later", "Argue until the thought goes away"],
      answer: 1,
      why: "Permission thoughts stop at the good part. Finishing the story puts the rest of it back in view.",
    },
    exercise: { kind: "permission", prompt: "Pick the permission thoughts you recognize, add your own, and write a one-line answer to each, starting with 'Play it forward: ...'" },
    mission: {
      title: "Catch one permission thought",
      detail: "Next time a permission thought shows up, name it ('there's the just-once pitch') and play it forward once before you do anything else.",
    },
    reflection: "Which permission thought is the most convincing for you?",
    sources: ["Psychotherapy for problematic pornography use", "Abstinence violation effect"],
  },
  {
    module: 5,
    n: 2,
    title: "Thoughts aren't orders",
    hook: "Why trying not to think about it makes it louder.",
    cards: [
      {
        t: "predict",
        q: "In a classic experiment, people were told not to think about a white bear for five minutes. What happened?",
        options: ["They stopped thinking about it after a minute", "The bear kept coming back, and more so later", "They forgot the instruction"],
        answer: 1,
        reveal: "They kept thinking about it. And people who had tried to suppress the thought thought about it more afterward than people who had been allowed to think about it all along.",
      },
      {
        t: "try",
        title: "The white bear, live",
        steps: "For the length of the timer, don't think about a white bear. Any white bear. Every time one shows up, tap.",
        seconds: 30,
        counter: "There it is",
        after: "It showed up {n} times. Most people get several. That's what happens when you try to push a thought away: you have to keep checking for it. Today's lesson is about doing something else instead.",
      },
      "That's the problem with 'just don't think about it'. Pushing a thought away keeps you checking whether it's gone, and the checking brings it back. Urges work the same way. Fighting every thought about the habit can keep the habit at the center of your attention.",
      {
        t: "stat",
        value: 93,
        suffix: "%",
        label: "less weekly viewing after 12 sessions of ACT, against 21% for men still waiting for treatment. A small trial of 28 men, so a promising result, not a settled one.",
        source: "ACT for problematic pornography viewing",
      },
      "Acceptance and commitment therapy (ACT), the method in that trial, takes another route: notice the thought, name it as a thought, and go on doing what matters. You don't have to argue with it or make it disappear. You only have to stop treating it as an order.",
      {
        t: "flip",
        prompt: "Three ways to step back from a thought. Tap each.",
        items: [
          { front: "Add 'I'm having the thought that...'", back: "'I need it now' becomes 'I'm having the thought that I need it now.' Same words, less grip." },
          { front: "Name the story", back: "'Here's the I've-had-a-hard-day story again.' Stories you've heard before lose their urgency." },
          { front: "Let it ride along", back: "The thought can be there while you put the phone away and leave the room. It doesn't need to leave first." },
        ],
      },
      {
        t: "truefalse",
        items: [
          { s: "You have to stop the thought before you can act differently.", true: false, why: "You can act while the thought is still there. That's the whole skill." },
          { s: "Naming a thought as a thought tends to loosen its pull.", true: true, why: "It puts a little distance between you and the thought, so it feels less like an instruction." },
        ],
      },
    ],
    keyLine: "You only have to stop treating it as an order.",
    check: {
      q: "Which response to 'I need it now' is most in line with today's lesson?",
      options: ["'Stop thinking that!'", "'I'm having the thought that I need it now', then leave the room", "Wait until the thought goes away before moving"],
      answer: 1,
      why: "Noticing the thought as a thought and acting anyway works better than trying to push it out, which tends to bring it back.",
    },
    exercise: {
      kind: "pick",
      prompt: "Which thoughts get loudest when an urge builds? Pick all that fit.",
      options: ["I need it now", "I can't stand this feeling", "It doesn't matter anyway", "I'll never get past this", "Everyone does it", "I've had such a hard day", "Something else"],
      multi: true,
      followUp: "Next time one shows up, say it back with 'I'm having the thought that...' in front, then do your first move with the thought still there.",
    },
    mission: {
      title: "Let one thought ride along",
      detail: "Next time an urge thought shows up, put 'I'm having the thought that...' in front of it, and do your first move without waiting for the thought to leave.",
    },
    reflection: "What's the thought that feels most like an order to you?",
    sources: ["Thought suppression", "ACT for problematic pornography viewing"],
  },
  {
    module: 5,
    n: 3,
    title: "\"I already blew it\"",
    hook: "The thought after a slip that does more damage than the slip.",
    cards: [
      "After a slip, a second thought often arrives: 'I already blew it, so it doesn't matter now.' The psychologist Alan Marlatt named this the abstinence violation effect. A slip feels like proof that you've failed completely, so the rest of the night, or the week, seems not to matter.",
      {
        t: "predict",
        q: "In Marlatt's model, what usually does more damage?",
        options: ["The first slip itself", "What you tell yourself about the slip", "The number of days since your last slip"],
        answer: 1,
        reveal: "A slip is one event. 'I'm a failure, it's pointless' turns one event into a run of them. The story after the slip decides whether it stays a slip.",
      },
      "Two things drive it. One is all-or-nothing thinking: either perfect or ruined, nothing in between. The other is blaming the slip on who you are ('I'm weak') instead of on what happened ('I was exhausted and took the phone to bed'). Who you are feels fixed. What happened can be changed.",
      {
        t: "yours",
        from: "think:confidence-drop",
        lead: "In week two, you wrote what usually knocks your confidence down:",
        then: "If a slip is on that list, today's lesson is the plan for it. If it's something else, notice whether the same 'I've blown it' story shows up there too.",
        fallback: "Think about what usually knocks your confidence down. If a slip is on that list, today's lesson is the plan for it. If it's something else, notice whether the same story shows up there too.",
      },
      {
        t: "flip",
        prompt: "The story after a slip, two ways. Tap each.",
        items: [
          { front: "All or nothing", back: "'The streak's gone, so tonight doesn't matter.' → 'One night is one night. The next hour still counts.'" },
          { front: "It's who I am", back: "'I'm weak.' → 'I was exhausted and alone with my phone. That's a setup problem.'" },
          { front: "It's pointless", back: "'I'll never change.' → 'I've had more good days this month than last. This is one data point.'" },
        ],
      },
      {
        t: "scene",
        setup: "It's 7:30 PM. You slipped half an hour ago. The thought arrives: 'Tonight's ruined anyway. Might as well.'",
        q: "What do you tell yourself?",
        options: [
          {
            text: "'It's ruined. Start again tomorrow.'",
            then: "This is the abstinence violation effect in action. One slip becomes a lost evening, then a lost week. Nothing about the slip requires the second one.",
          },
          {
            text: "'That happened. The next hour is still mine.'",
            then: "This is the move. Then something concrete: leave the room, eat, text someone, log what led up to it. A slip followed by a good hour is a very different night.",
          },
          {
            text: "'I'm hopeless at this.'",
            then: "A harsh verdict that also isn't true. People who slip and recover are doing exactly what successful change looks like.",
          },
        ],
      },
      "This program never resets your practice to zero, on purpose. Your skills, your plans and your good days don't disappear when you slip. A slip is information, not a verdict. Today you'll write the answer you want to hear on that night, in your own words. The app shows it to you after a slip, and in Thought check.",
    ],
    keyLine: "A slip is information, not a verdict.",
    check: {
      q: "Which response to a slip makes another one less likely?",
      options: ["'I'm weak, I'll never change'", "'I was exhausted and took the phone to bed. Tonight it charges in the hall'", "'The week's ruined, I'll start again Monday'"],
      answer: 1,
      why: "It blames something you can change and names the next step. The other two turn one slip into a run.",
    },
    exercise: { kind: "blewIt", prompt: "Write your own answer to 'I already blew it.' You'll see it after a slip and in Thought check." },
    mission: {
      title: "Read your answer once more",
      detail: "Read your answer again tonight, and change any word that doesn't sound like you. It's for the version of you who'll need it most.",
    },
    reflection: "After past slips, what did you usually tell yourself?",
    sources: ["Abstinence violation effect"],
  },
  {
    module: 5,
    n: 4,
    title: "Guilt, shame and your values",
    hook: "Two feelings that look alike and push in opposite directions.",
    cards: [
      "Guilt and shame feel similar, but they push in opposite directions. Guilt says 'I did something that doesn't fit who I want to be.' Shame says 'I am bad.'",
      "Guilt tends to lead to repair: you make a plan, you apologize, you try again. Shame tends to lead to hiding, and hiding is where this habit grows. Shame also feels terrible, and for many people the habit is how they escape bad feelings, so shame can feed the next round.",
      {
        t: "predict",
        q: "Research led by Joshua Grubbs looked at why people feel distressed about their porn use. What often mattered as much as, or more than, how much they watched?",
        options: ["Their age", "A clash with their own values or beliefs", "Which device they used"],
        answer: 1,
        reveal: "Much of the distress came from a gap between behavior and values. If that's you, the goal is to live by those values, not to punish yourself into it.",
      },
      {
        t: "sort",
        prompt: "Guilt or shame? Sort each thought.",
        groups: ["Guilt", "Shame"],
        items: [
          { s: "'I did something that doesn't fit who I want to be.'", g: 0, why: "Guilt: about the act, and it points toward repair." },
          { s: "'I'm disgusting.'", g: 1, why: "Shame: about the whole self. It points toward hiding." },
          { s: "'Tomorrow I'll do my check-in and look at what happened.'", g: 0, why: "Guilt doing its job: a plan." },
          { s: "'No one can ever know about this.'", g: 1, why: "Shame. Hiding is where this habit grows." },
        ],
      },
      "None of this makes the habit fine if it isn't fine for you. It means harshness isn't the tool. Here's the difference in practice. Shame after a slip: 'I'm disgusting, I'll never change.' Guilt after a slip: 'That's not who I want to be. It started when I took my phone to bed. Tonight it charges in the kitchen.' Same event, very different next day.",
      {
        t: "truefalse",
        items: [
          { s: "Feeling worse about yourself makes you more likely to change.", true: false, why: "Shame tends to push toward hiding and escape. Guilt, focused on the action, pushes toward repair." },
          { s: "You can hold high standards and still be kind to yourself.", true: true, why: "Your values are the reason you're here, not a reason to punish yourself." },
        ],
      },
    ],
    keyLine: "Shame tends to lead to hiding, and hiding is where this habit grows.",
    check: {
      q: "Which thought is guilt rather than shame?",
      options: ["I'm disgusting", "I'll never change", "I did something that doesn't fit who I want to be, and I can do it differently"],
      answer: 2,
      why: "Guilt is about an action you can change. Shame is about who you are, and it tends to push you to hide.",
    },
    exercise: { kind: "reframe", prompt: "Rewrite one harsh thing you've said to yourself into a values-based sentence: 'I'm disgusting' becomes 'I care about this because I value ___, and I'm working on it.'" },
    mission: {
      title: "Say it the guilt way",
      detail: "If a harsh thought about yourself shows up today, rewrite it as something you did, not something you are, and add the next step.",
    },
    reflection: "How do you usually talk to yourself after a hard day?",
    sources: ["Moral incongruence", "Abstinence violation effect"],
  },
  {
    module: 5,
    n: 5,
    title: "Self-compassion",
    hook: "Why kindness after a failure leads to more effort, not less.",
    cards: [
      "Many people worry that being kind to themselves after a slip will make them lazy. The research points the other way.",
      {
        t: "predict",
        q: "Students who did badly on a hard test were given either a self-compassionate message, a self-esteem boost, or nothing. Who studied longest for the next test?",
        options: ["The self-esteem group", "The self-compassion group", "The group that got nothing"],
        answer: 1,
        reveal: "In a set of four experiments, self-compassion after a failure led to more effort to improve than a self-esteem boost did. Kindness made it safer to look at the mistake, and easier to work on it.",
      },
      "Self-compassion isn't letting yourself off the hook. It's treating yourself the way you'd treat a friend in the same spot: honest about what happened, and on your side about what comes next. It has three parts. This is hard right now. Other people struggle with this too. What do I need right now?",
      {
        t: "flip",
        prompt: "The three parts, in practice. Tap each.",
        items: [
          { front: "This is hard right now", back: "Name the pain without making it bigger or smaller. 'This is a rough night.'" },
          { front: "Other people struggle with this too", back: "You aren't uniquely broken. Many people are working on the same thing tonight." },
          { front: "What do I need right now?", back: "Sleep, a walk, a call, food, a plan for tomorrow. Answer the question, then do the thing." },
        ],
      },
      {
        t: "try",
        title: "Three lines",
        steps: "Think of a recent moment you were hard on yourself. Start the timer. If it feels okay, put a hand on your chest. Say, in your head: 'This is hard right now. Lots of people struggle with this. What would help me right now?'",
        seconds: 30,
        after: "How did that feel? It can feel strange at first, and that's normal. With practice it becomes something you reach for on a hard night.",
      },
      "The third question is the one that changes the night. Self-criticism asks 'what's wrong with me?' and has no answer. Self-compassion asks 'what do I need?' and usually has a simple one. Today you'll practice the script once and change the words until they sound like you.",
    ],
    keyLine: "Self-criticism asks 'what's wrong with me?' and has no answer.",
    check: {
      q: "What's the difference between self-compassion and letting yourself off the hook?",
      options: ["There's no difference", "Self-compassion is honest about what happened and focused on what comes next", "Self-compassion means not caring about slips"],
      answer: 1,
      why: "It keeps the standard and drops the attack. That makes it easier to look at what happened and fix it.",
    },
    exercise: { kind: "compassion", prompt: "Practice the three-step script once, out loud or in your head, then edit the wording so it sounds like you." },
    mission: {
      title: "Use the third question once",
      detail: "The next time you're hard on yourself, ask 'what do I need right now?' and do the answer, however small.",
    },
    reflection: "What would you say to a friend in your position?",
    sources: ["Self-compassion and motivation", "Moral incongruence"],
  },
  {
    module: 5,
    n: 6,
    title: "Thought record",
    hook: "A practice run on one real thought from a hard moment.",
    cards: [
      "Thought skills need practice like any other skill. A thought record is the core CBT tool for it: you take one real thought from a real moment, write it down, and look at it in daylight instead of at midnight.",
      {
        t: "flip",
        prompt: "The five parts of a thought record. Tap each.",
        items: [
          { front: "1. Situation", back: "Where, when, what was happening. 'Sunday, 10 PM, alone, after a long call.'" },
          { front: "2. The thought", back: "The exact words. 'I've had a terrible week, I deserve this.'" },
          { front: "3. How true it felt", back: "From 0 to 100, in the moment. Often 80 or 90." },
          { front: "4. An answer", back: "What you'd tell a friend. 'I do deserve something good. A call, a shower, sleep.'" },
          { front: "5. How true it feels now", back: "Rate it again. A drop from 85 to 40 is a big change." },
        ],
      },
      {
        t: "sort",
        prompt: "A thought or a fact? Sort each one.",
        groups: ["Thought", "Fact"],
        items: [
          { s: "'I'll never change.'", g: 0, why: "A thought: a prediction dressed as a fact." },
          { s: "'I slipped on Tuesday.'", g: 1, why: "A fact. It happened, and it's useful to know." },
          { s: "'Everyone else finds this easy.'", g: 0, why: "A thought. You can't see inside other people's nights." },
          { s: "'I did my check-in four days this week.'", g: 1, why: "A fact, and one the first thought tends to leave out." },
        ],
      },
      "The point isn't to prove the thought wrong. Sometimes the thought is partly right: you did have a terrible week. The point is to see what it leaves out, and what else is also true. A thought you've looked at in daylight has less pull the next time it shows up at night.",
      {
        t: "truefalse",
        items: [
          { s: "A thought record only works if the belief drops to zero.", true: false, why: "Any drop is useful. Even 'less sure' gives you room to choose." },
          { s: "Writing a thought down helps you see it as a thought, not a fact.", true: true, why: "On paper it's one sentence among others, not the voice in your head." },
        ],
      },
      {
        t: "stat",
        value: 17,
        label: "studies in a review of CBT practice between sessions. Doing more of it, and doing it well, went with better outcomes.",
        source: "Homework in CBT",
      },
    ],
    keyLine: "The point is to see what it leaves out, and what else is also true.",
    check: {
      q: "What's the goal of a thought record?",
      options: ["To prove every urge thought is a lie", "To see what the thought leaves out, and what else is true", "To stop all thoughts about the habit"],
      answer: 1,
      why: "Thoughts are rarely all wrong. Seeing the whole picture is what loosens their grip.",
    },
    exercise: { kind: "thoughtRecord", prompt: "Do a thought record on one real past urge: the situation, the thought, how strongly you believed it (0 to 100), your answer, and how strongly you believe it now. Then run the Thought check skill once in practice mode." },
    mission: {
      title: "Do one quick thought check",
      detail: "Next time a strong thought shows up, open Thought check in the Urge button and do it once. It's the short version of today.",
    },
    reflection: "Did your belief in the thought change?",
    sources: ["Homework in CBT", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 5,
    n: 7,
    title: "Unit 5 review",
    hook: "Unit 5 review, and this week's reward.",
    cards: [
      "A week on thoughts. Not to control them, which doesn't work, but to recognize the ones that lead back and answer them before they decide for you.",
      {
        t: "flip",
        prompt: "Quick recall. Answer before you tap.",
        items: [
          { front: "How to answer 'just once'", back: "Play it forward: finish the story past the first ten minutes." },
          { front: "Why not just push the thought away?", back: "Suppression tends to bring it back. Name it and act anyway." },
          { front: "The abstinence violation effect", back: "'I already blew it, so it doesn't matter.' The story after a slip that turns one into many." },
          { front: "Guilt or shame?", back: "Guilt: 'I did something.' Shame: 'I am bad.' Guilt leads to repair, shame to hiding." },
        ],
      },
      {
        t: "yours",
        from: "value",
        lead: "The values you ranked in week two:",
        then: "When a familiar thought comes back, these are what it's competing with. Which one has helped you most when a thought got loud?",
        fallback: "Think of what matters to you most: the values you ranked in week two. When a familiar thought comes back, those are what it's competing with.",
      },
      "Thoughts come back. That's normal, and it doesn't mean the skills failed. Each time you recognize a familiar thought a bit earlier, or answer it a bit more calmly, the pattern weakens.",
      {
        t: "truefalse",
        items: [
          { s: "Being kind to yourself after a slip makes another slip more likely.", true: false, why: "In experiments, self-compassion after a failure led to more effort to improve, not less." },
          { s: "A thought can be partly true and still not be a good reason.", true: true, why: "'I had a terrible week' can be true. It doesn't decide what you do next." },
          { s: "If a thought keeps coming back, the skills aren't working.", true: false, why: "Thoughts recur. The skill is recognizing them sooner and following them less." },
        ],
      },
      "The last unit pulls everything together into a long-term plan: your warning signs, a life with enough in it, the hard times coming up, and what keeps you going once the course is done.",
    ],
    keyLine: "Each time you recognize a familiar thought a bit earlier, or answer it a bit more calmly, the pattern weakens.",
    check: {
      q: "A thought you've answered before comes back. What does that mean?",
      options: ["The skills don't work for you", "Nothing unusual: thoughts recur, and recognizing it sooner is progress", "You need to fight it harder"],
      answer: 1,
      why: "Recurring thoughts are expected. Recognizing them earlier and following them less is how the pattern weakens.",
    },
    exercise: { kind: "reflect", prompt: "Which thought from this unit do you recognize most in yourself, and what's your answer to it now?", placeholder: "The thought, then your answer." },
    mission: {
      title: "Write your answer where you'll see it",
      detail: "Put your answer to your most common thought somewhere you'll see at your risky time: a note by the bed, your lock screen, or the Urge button.",
    },
    reflection: "Which thought has lost the most power over you this week?",
    sources: ["Testing and pretesting effects", "Self-compassion and motivation"],
  },
];
