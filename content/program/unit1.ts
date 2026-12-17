/**
 * Unit 1, The Lighthouse: why you're here. Two weeks, days 1 to 14; days 7 and 14 are reviews.
 * Week 1 starts with skills usable the same night (Day 1: an urge plan; Day 4: how cravings
 * work; Day 5: changing cues), because many people only ever see the first days. Around them:
 * motivational interviewing (jobs, costs, values, discrepancy, importance and confidence), CBT
 * self-monitoring, wise social-psychological techniques, and social support. The app
 * introduction is in intro.ts.
 * The guilt-versus-shame day moved to Unit 5 (thoughts and slips): see unit5-draft.txt.
 * `hook` is shown on the previous day's end screen as "Tomorrow: ...".
 */
import type { ProgramDay } from "./types";

export const UNIT_1: ProgramDay[] = [
  /* ---------------- Week 1 ---------------- */
  {
    module: 1,
    n: 1,
    title: "Your first urge plan",
    hook: "Three moves that work on day one, and a plan for your hardest moment.",
    cards: [
      {
        t: "truefalse",
        items: [
          { s: "Quitting is mostly about willpower.", true: false, why: "Studies of everyday self-control find that the people who seem to have the most of it mostly avoid temptations rather than out-resisting them. What works is skills, plans and changing the cues around you." },
          { s: "A slip means you have to start over.", true: false, why: "A slip is information. Your practice streak counts the days you show up, not the days you were perfect." },
          { s: "You can still want it for a while even as you watch less.", true: true, why: "Behavior usually changes faster than cravings do. That's expected, and it isn't a sign the program isn't working." },
        ],
      },
      "This program is built on cognitive behavioral therapy (CBT) and motivational interviewing, the methods tested most in research on problematic porn use. Day one starts with the part you can use tonight.",
      { t: "stat", value: 20, label: "studies with over 2,000 people, pooled in a 2025 review. Therapy like this cut use and loss of control by a large amount.", source: "Psychotherapy for problematic pornography use" },
      "Why it's hard to stop is no mystery. The habit gives fast relief: from stress, boredom, loneliness or a hard day, and brains learn fast relief quickest of all. The costs come later: lost sleep, a flat mood, regret. Regret is stress, and stress is one of the things the habit relieves. That loop is why it can feel like it runs itself.",
      {
        t: "think",
        id: "hour-before",
        q: "Think about the last few times. What was happening in the hour before? Where were you, what time was it, and how were you feeling?",
        hint: "No need to be precise. A rough picture is enough.",
        compare: "Most people's answer has four parts: a time (late, after work), a place (bed, couch, bathroom), a device, and a feeling (tired, stressed, bored, lonely). Together they're your pattern's fingerprint. Tonight's plan is aimed at that exact picture, which is why it works better than a general promise to do better.",
      },
      "An urge feels like an order, but it's a signal. You don't have to make it go away, and you don't have to argue with it. Your job is to change what's around you, fast: where you are, what's in your hand, what you do next.",
      {
        t: "flip",
        prompt: "Three moves that work from day one. Tap each.",
        items: [
          { front: "Change the scene", back: "Stand up and leave the room, ideally to where other people are. Urges are tied to places, and moving breaks the link." },
          { front: "Delay ten minutes", back: "Tell yourself 'not for ten minutes' and do something with your hands. You decide after, not now." },
          { front: "Put distance in the way", back: "Phone charging in another room, a blocker on, the door open. Make the easy path a hard one before the urge builds." },
        ],
      },
      {
        t: "predict",
        q: "Guess: when do most people's hardest moments come?",
        options: ["At random, with no pattern", "At the same few times and places, again and again", "Mostly first thing in the morning"],
        answer: 1,
        reveal: "For most people urges cluster: late at night, home alone, phone in hand, after a bad day. That's good news. A hard moment you can see coming is one you can plan for.",
      },
      {
        t: "scene",
        setup: "It's 11 PM. You're in bed, scrolling nothing in particular. Then the familiar pull shows up, and your thumb already knows the way.",
        q: "What do you do in the next ten seconds?",
        options: [
          {
            text: "Tell yourself to be strong and keep scrolling",
            then: "Same bed, same phone, same position, with only willpower in the way. It can work, but it means winning the same fight again tomorrow night, at the hour you're most tired.",
          },
          {
            text: "Put the phone on the charger across the room and get up",
            then: "That's 'change the scene' and 'put distance in the way' at once. The pull may still be there for a while, but the easy path is gone and you've bought time to choose.",
          },
          {
            text: "Wait and see how strong it gets",
            then: "Waiting hands the decision to the urge. The stronger it gets, the harder it is to think clearly. Today's plan is about deciding before that point, not during it.",
          },
        ],
      },
      "Because the hardest moments repeat, you can get ahead of them. A plan made now, while you're calm, beats a decision made at full strength. Researchers call this an if-then plan: 'If it's after 11 and I'm in bed, then the phone goes on the hall charger.' Across 94 studies, plans like this helped people follow through on goals they already had.",
      {
        t: "think",
        id: "first-move",
        q: "Picture tonight. The urge shows up anyway. What's the first thing you physically do?",
        compare: "Look at whether you wrote an action ('phone to the kitchen charger, then I get up and get water') or an intention ('I'll be strong'). Actions hold up when you're tired; intentions don't give you much to grip. If yours was an intention, turn it into something a camera could film. That's the plan you're about to build.",
      },
      "Here's what the next weeks look like. Each day takes about 10 to 15 minutes: a lesson with a few questions to think through about your own life, one exercise, and a mission to try in real life. Your place saves as you go, so you can stop and come back. You'll map your own pattern, set up your space, build skills for the moment itself, learn to answer the thoughts that pull you back, and finish with a plan to keep going. Expect urges to stick around for a while, and expect hard days. Neither means it isn't working.",
    ],
    keyLine: "A plan made now, while you're calm, beats a decision made at full strength.",
    check: {
      q: "An urge shows up at full strength. What's your first move?",
      options: ["Argue with it until it goes away", "Change where you are and what's in your hand", "Prove you have more willpower"],
      answer: 1,
      why: "Moving first beats arguing. A new room and an empty hand take away the easy path, and you don't have to win a debate with the urge.",
    },
    exercise: { kind: "firstPlan", prompt: "Make your first if-then plan: pick your riskiest moment, then your first move. It goes straight into the Urge button." },
    mission: {
      title: "Get tonight's plan ready",
      detail: "Set up the first move now, while it's easy (for example, put the charger in the kitchen). Then add this app to your home screen so the Urge button is one tap away.",
    },
    reflection: "What made you start today, and not some other day?",
    sources: ["Psychotherapy for problematic pornography use", "Everyday temptations", "Exercise and cravings meta-analysis", "Implementation intentions meta-analysis"],
  },
  {
    module: 1,
    n: 2,
    title: "What it does for you",
    hook: "The real reason the habit keeps coming back. It's not what most people think.",
    cards: [
      {
        t: "predict",
        q: "Guess: in studies of why people watch, which reasons are linked to use becoming a problem?",
        options: ["Only sexual desire", "Desire, plus stress relief, boredom, and escaping bad feelings", "None; it's just habit"],
        answer: 1,
        reveal: "Pleasure is a real reason. But a study of about 2,600 people found stress relief, boredom, and escaping feelings were also each linked to problem use. The habit is usually doing more than one job.",
      },
      "This habit isn't random. It does jobs for you. Those are real needs. The problem is that one habit is handling too many of them, and it costs more than it gives.",
      "In CBT this is called a functional analysis: before changing a behavior, you work out what it's doing for you. People who skip this step often stop, feel the gap it leaves, and the habit quietly fills the gap again.",
      {
        t: "flip",
        prompt: "Tap each one to see the job underneath.",
        items: [
          { front: "Every night at 11 PM, phone in bed", back: "Help falling asleep, or switching off a busy mind" },
          { front: "Right after a hard day at work", back: "Relief from stress, a reward for getting through" },
          { front: "Home alone on a Saturday", back: "Boredom, loneliness, or both" },
        ],
      },
      {
        t: "scene",
        setup: "6:40 PM. You get home after a long day, tired and wired at once. You drop onto the couch and the phone is already in your hand.",
        q: "What is the habit most likely being hired for right now?",
        options: [
          {
            text: "Sex, plain and simple",
            then: "Sometimes, yes. But notice the timing: right after a hard day, on the couch, tired. For a lot of people the real job at this hour is switching off.",
          },
          {
            text: "Switching off after the day",
            then: "That's the common one at this hour. And it's useful to know, because switching off can be done other ways: a shower, a walk, food, a show with someone, ten minutes lying down without the phone.",
          },
          {
            text: "Nothing, it's just boredom",
            then: "Boredom is a job too, and a real one. The question today is which jobs come up most for you, because each one needs its own replacement later.",
          },
        ],
      },
      "A useful way to tell jobs apart: ask what the habit takes away and what it adds. Some jobs take something away: stress, boredom, loneliness, a racing mind at bedtime. Others add something: excitement, a sense of reward, novelty when life feels flat. Take-away jobs hide in the feeling that came before the urge. Add jobs show up when the day has had nothing in it. Most people have both, in different amounts at different times of day.",
      {
        t: "think",
        id: "before-after",
        q: "Pick one recent time. What were you feeling in the twenty minutes before, and how did you feel twenty minutes after?",
        compare: "The before tells you the job: stressed means relief, restless means stimulation, lonely means some kind of connection, even a hollow one. The after tells you how well it did the job. Many people notice the relief was short and the first feeling came back, sometimes with guilt added. That gap between what it promised and what it delivered is worth remembering.",
      },
      "Later in the program you'll find other ways to do each job. For now you're only naming them. You can't replace something until you know what it's doing.",
      {
        t: "think",
        id: "miss-most",
        q: "If the habit vanished tomorrow, which job would you miss it for most? What could you do at that hour instead?",
        compare: "If nothing came to mind for the second half, that's normal at this stage. It's exactly what Unit 3 works on. If something did, check that it does the same job at the same hour. A walk is good for stress at 6 PM, but it won't help you fall asleep at 1 AM. Matching the job and the hour is most of the trick.",
      },
    ],
    keyLine: "You can't replace something until you know what it's doing.",
    check: {
      q: "Why name the jobs before trying to stop?",
      options: ["So you can judge yourself for them", "Because the jobs aren't real needs", "So each job can get a replacement, and the gap doesn't pull you back"],
      answer: 2,
      why: "The needs are real. If nothing else meets them, the old habit tends to come back to fill the gap.",
    },
    exercise: { kind: "jobs", prompt: "Tap every job it does for you. Then pick the top 3. Last, pick what you'll do instead when boredom is the job." },
    mission: {
      title: "Catch one job in the act",
      detail: "Next time you notice the pull today, ask: which job is it trying to do right now? Stress, boredom, loneliness, sleep, or something else. Just name it.",
    },
    reflection: "Which of these jobs would be hardest to give up?",
    sources: ["Pornography use motivations", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 3,
    title: "Keeping score honestly",
    hook: "A 30-second habit that, on its own, often makes people watch less.",
    cards: [
      {
        t: "predict",
        q: "Guess: if people simply write down each time they do a habit, without trying to change it, what tends to happen?",
        options: ["Nothing changes", "They often do it less", "They do it more"],
        answer: 1,
        reveal: "Researchers call it reactivity. Logging turns each moment into a choice you notice, and that alone often reduces a habit.",
      },
      "Nearly every CBT program for habits starts with tracking. Writing down when, where, and how strong an urge was turns a blur into a pattern you can see. Without a log, most people remember the dramatic nights and forget the ordinary ones, which is where the pattern usually lives.",
      "Why would writing it down change anything? Two reasons. First, it pulls an automatic act into awareness. You can't log something without noticing it, and noticing creates a moment where you could choose. Second, it gives you a record instead of an impression. Memory is a poor record of habits: people remember the worst nights and the best weeks, and forget the ordinary Tuesday that actually shows the pattern.",
      {
        t: "think",
        id: "guess-week",
        q: "Without checking anything, guess: how many times did it happen in the last seven days, and on which days?",
        compare: "Hold on to that guess. In two weeks your check-ins will give you real numbers. Many people find their guess was off in one direction or the other, and the risky days were different from what they assumed. That's the point of logging: it swaps a story for a record.",
      },
      "Your morning and evening check-ins are your log. Each takes about 30 seconds. Morning: sleep, mood, and how risky today looks. Evening: urges, the strongest one, and whether you used.",
      "Honest logs are worth more than good-looking ones. A day marked as a slip still counts as a practice day. Nothing here is graded, and only you can see it. The evening you're tempted to skip is exactly the one most worth logging.",
      {
        t: "think",
        id: "skip-reasons",
        q: "What could make you skip or fudge a check-in? Be honest.",
        compare: "Common answers: shame after a bad night, being too tired, a good week that 'doesn't need' logging. Each has a fix. Shame: a slip logged is a practice day, and it's the day with the most to teach. Tired: the evening check-in takes about 30 seconds and works fine from bed. A good week: those are the days that show what's working. Pick the fix for the reason you wrote, and decide it now.",
      },
      {
        t: "truefalse",
        items: [
          { s: "Logging a slip breaks your practice streak.", true: false, why: "The streak counts showing up. An honest slip still counts as a practice day." },
          { s: "A few weeks of check-ins can show your riskiest hour.", true: true, why: "The Progress page turns your check-ins into patterns, like the time and day urges cluster." },
        ],
      },
      {
        t: "scene",
        setup: "Last night was rough, and you slipped. This morning the check-in asks how last night went.",
        q: "What do you put?",
        options: [
          {
            text: "Skip the check-in today",
            then: "Understandable, and very common. But the days you'd rather not log are the ones with the most to teach. A gap in the log is a gap in the map.",
          },
          {
            text: "Mark it as a clean night",
            then: "It feels better for a moment. But now your plan is built on a night that didn't happen, and the chain that led to the slip stays invisible.",
          },
          {
            text: "Log it honestly, with the time and what was going on",
            then: "This is the useful one. Your practice streak still counts the day, and you've just recorded the exact situation your next plan needs to cover.",
          },
        ],
      },
      "A plan for 11 PM in bed is very different from a plan for Saturday afternoon. You can only build the right one if you know which one you need.",
    ],
    keyLine: "Honest logs are worth more than good-looking ones.",
    check: {
      q: "What happens to a day you log as a slip?",
      options: ["It still counts as a practice day, and the log gets more useful", "Your practice streak resets", "It's hidden from your progress"],
      answer: 0,
      why: "The streak counts showing up, not perfection. An honest slip tells you where to aim your plans.",
    },
    exercise: {
      kind: "pick",
      prompt: "When does it usually happen? Pick all that fit.",
      options: ["Late at night", "In bed", "Right after waking", "When home alone", "After a stressful day", "When bored at a desk", "In the bathroom", "Weekends", "After drinking", "No clear pattern yet"],
      multi: true,
      followUp: "Your evening check-ins will confirm or correct this over the next two weeks.",
    },
    mission: {
      title: "Do tonight's evening check-in",
      detail: "Before bed, open the app and answer the evening check-in honestly. It takes under a minute.",
    },
    reflection: "Is there a time of day you already know is your hardest?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 4,
    title: "How a craving works",
    hook: "What an urge actually is, and what to do with it.",
    cards: [
      "Your brain learns fast what predicts a reward. After enough repeats, the things that came before the habit, like a time of night, being alone with your phone, or a certain feeling, start to trigger the urge on their own. Researchers call this cue reactivity.",
      {
        t: "predict",
        q: "Guess: as a habit repeats, which tends to grow stronger?",
        options: ["How much you enjoy it", "How much you want it when a cue shows up", "Both grow together"],
        answer: 1,
        reveal: "Research on wanting and liking finds the pull a cue sets off can keep strengthening with repetition, even when the enjoyment doesn't. That's why an urge can feel huge for something that doesn't feel that good anymore.",
      },
      "That's why urges can show up out of nowhere. An urge is a learned prediction, not an order. Your brain is saying 'this usually happens now,' not 'you have to.'",
      {
        t: "think",
        id: "hidden-cue",
        q: "Think of a time an urge seemed to come out of nowhere. Looking back, what was around you, or going on inside you, just before?",
        compare: "'Out of nowhere' usually means 'from a cue I didn't notice.' Common hidden ones: a particular room, the quiet of being alone in the house, a certain app, finishing something hard, lying down. If you found one, you just did the core skill of this course: tracing an urge back to what set it off.",
      },
      {
        t: "truefalse",
        items: [
          { s: "If you don't give in, an urge keeps getting stronger until you do.", true: false, why: "The feeling that it only gets worse until you act is part of the urge, not a fact about it." },
          { s: "Not acting on urges tends to make later ones weaker over time.", true: true, why: "When a cue keeps not being followed by the habit, the learned link tends to weaken. It's gradual, not one urge at a time." },
          { s: "Strong urges mean you secretly want it more than anything.", true: false, why: "They mean the cue is well learned. That's about practice, not about who you are." },
        ],
      },
      {
        t: "flip",
        prompt: "Four kinds of cue. Tap each, and notice which ones are yours.",
        items: [
          { front: "Time", back: "Late at night, Sunday evening, the first hour home after work." },
          { front: "Place", back: "Your bed, the bathroom, the desk where the laptop lives." },
          { front: "Device", back: "Phone in hand, one particular app, a private browser window." },
          { front: "Feeling", back: "Bored, stressed, lonely, or wound up after a rough day." },
        ],
      },
      {
        t: "sort",
        prompt: "Wanting or enjoying? Sort each one.",
        groups: ["Wanting", "Enjoying"],
        items: [
          {
            s: "The pull to open the app when you see your phone on the bed",
            g: 0,
            why: "That's wanting: a cue setting off a prediction. It can be strong even when the act itself isn't much fun anymore.",
          },
          {
            s: "How it actually felt twenty minutes in",
            g: 1,
            why: "That's enjoying. Many people notice it's flatter than the pull promised. Wanting and enjoying can come apart.",
          },
          {
            s: "Feeling restless the moment you're alone in the house",
            g: 0,
            why: "Wanting again. Being alone is a cue, and the restlessness is the prediction firing.",
          },
          {
            s: "The relief right afterwards, and how long it lasted",
            g: 1,
            why: "That's the payoff side. Noticing how short it was is useful information, not a judgment.",
          },
        ],
      },
      "When urges go unanswered, the learned link weakens over time. When they're followed by the habit, it gets stronger. That's the whole game in two sentences. You don't have to beat an urge at full strength: catch it early, change the cue, and have something to do instead. Tomorrow: changing the cues.",
      {
        t: "think",
        id: "accurate-line",
        q: "Write one sentence you could say to yourself when an urge shows up. Make it accurate, not a pep talk.",
        compare: "Something like: 'This is my brain predicting a reward because it's late and I'm in bed with my phone. It's a prediction, not an order.' A sentence that's true works better than one you don't believe, like 'I don't even want this.' Keep yours. You can add it to your plan.",
      },
    ],
    keyLine: "An urge is a learned prediction, not an order.",
    check: {
      q: "What happens when an urge isn't followed by the habit?",
      options: ["Nothing; urges don't change", "The next urge will be stronger", "The learned link gets a little weaker"],
      answer: 2,
      why: "Each urge that goes unanswered teaches your brain the cue doesn't always lead there.",
    },
    exercise: {
      kind: "pick",
      prompt: "What usually comes right before an urge for you? Pick all that fit.",
      options: ["Alone with my phone", "In bed at night", "Bored with nothing planned", "Stressed or wound up", "Tired", "Scrolling social media", "After a rough day", "Hard to tell"],
      multi: true,
      followUp: "Those are your early signs. When one shows up, move first, before the urge builds.",
    },
    mission: {
      title: "Move first, once",
      detail: "Next time an urge shows up, don't wait to see where it goes. Stand up, change rooms, then tap the Urge button. Afterward, note what you did and how the next hour went.",
    },
    reflection: "Does thinking of an urge as a learned prediction change how it feels?",
    sources: ["Wanting and liking", "Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 5,
    title: "Change the cues",
    hook: "Why changing the room beats fighting the urge.",
    cards: [
      {
        t: "predict",
        q: "Alex's urges hit hardest the moment he lay down with his phone. Which change would weaken them most?",
        options: ["Promising himself to be stronger tonight", "Charging the phone in the kitchen", "Waiting until he's less stressed"],
        answer: 1,
        reveal: "Bed plus phone plus tired had become the cue. When Alex moved the phone out, he broke the cue instead of fighting the urge, and bedtime urges got weaker within a couple of weeks.",
      },
      "Changing the cue is easier than beating the urge. CBT calls this stimulus control: you change the setting so the habit is harder to start and urges get fewer chances to show up.",
      "Stimulus control has four standard moves, and they work best together. Remove the cue: no phone in the bedroom. Separate it in time: devices off after a set hour. Change the setting: the laptop only at the kitchen table, door open. Add a cue for something else: a book on the pillow, a lamp on a timer. Most people try only the first, then feel like it's all willpower again. The other three make the new routine as easy to fall into as the old one.",
      {
        t: "think",
        id: "risky-objects",
        q: "Walk through your riskiest place in your mind. List every object in it that's part of the chain.",
        compare: "People usually list the phone and stop. Look again: the charger by the bed, headphones, the laptop on the nightstand, the lock on the door, the dim light, the pillow you prop the phone on. Each is a small piece of the setup that makes the habit easy. You don't have to change them all. Pick the one that would make the most difference at the hardest moment if it were gone.",
      },
      {
        t: "flip",
        prompt: "Common cues, and a change for each. Tap to see.",
        items: [
          { front: "Phone in bed", back: "The phone charges outside the bedroom. An alarm clock costs a few dollars." },
          { front: "Laptop alone behind a closed door", back: "Devices stay in a shared room, or the door stays open." },
          { front: "Scrolling late at night", back: "A screen curfew, with the phone set to switch to grayscale or limit apps at that hour." },
          { front: "One search away", back: "A content blocker, set up now while you're calm." },
        ],
      },
      "Friction works even when it isn't airtight. Anyone can get around a blocker or walk to the kitchen for a phone. The point is the delay: a few extra steps give the urge time to pass, and you time to choose.",
      {
        t: "scene",
        setup: "It's 11:20 PM. You're in bed with your phone at 14%. The charger is in the wall right beside you.",
        q: "Which version of tonight is easiest on you?",
        options: [
          {
            text: "Plug it in beside the bed, promise to put it down soon",
            then: "The cue stays within arm's reach all night, at the hour you're most tired. You'll need to win the same decision every time you wake up.",
          },
          {
            text: "Take the charger to the kitchen and plug the phone in there",
            then: "Thirty seconds of effort now, and the strongest cue is out of the room. If an urge shows up at 1 AM, there's a walk and a lit kitchen between you and it.",
          },
          {
            text: "Keep the phone but turn on the blocker first",
            then: "Better than nothing: friction helps even when you could get around it. Pairing it with distance, phone out of the room, makes it stronger still.",
          },
        ],
      },
      {
        t: "think",
        id: "add-to-space",
        q: "What's one thing you could add to that space that makes something else the easy choice?",
        compare: "Strong answers are specific and visible: a book already open on the pillow, the charger moved to where you have to walk past the kettle, a lamp that switches on at 10:30, a notepad by the bed for the thoughts that keep you up. If your answer needs a decision in the moment ('I'll read instead'), make it physical so the room makes the decision for you.",
      },
      {
        t: "truefalse",
        items: [
          { s: "A blocker is only useful if it's impossible to get around.", true: false, why: "Delay is the point. Most urges weaken in minutes, so even a small obstacle often does the job." },
          { s: "Setting things up while you're calm beats deciding in the moment.", true: true, why: "At full strength, an urge argues well. A room that's already set up doesn't need to win the argument." },
        ],
      },
    ],
    keyLine: "Changing the cue is easier than beating the urge.",
    check: {
      q: "Why set up your space while you're calm?",
      options: ["So the setting does the work when the urge is strong", "Because urges never come back once you do", "So you can test your willpower"],
      answer: 0,
      why: "Decisions made at full strength tend to favor the urge. A setting that's already changed doesn't depend on that moment.",
    },
    exercise: { kind: "roomRules", prompt: "Pick at least 2 rules for your rooms and devices, or write your own." },
    mission: {
      title: "Do one setup tonight",
      detail: "Pick one of your rules and make it real before bed: move the charger, set a screen curfew, or turn on a blocker.",
    },
    reflection: "Which room or moment would one change make the most difference to?",
    sources: ["Psychotherapy for problematic pornography use", "Hands-off RCT"],
  },
  {
    module: 1,
    n: 6,
    title: "What it costs you",
    hook: "The costs most people never count.",
    cards: [
      "Most people feel two ways about changing a habit at once. Part of you wants to stop. Part of you doesn't. Pretending the second part isn't there usually backfires, because it shows up anyway, usually late at night.",
      "That's today's job. You're making a fair list, the way you'd weigh any big decision. The good things about the habit go on the list too. If it helps you relax or fall asleep, write that down.",
      "Motivational interviewing starts from a simple observation: when someone else argues that you should change, part of you argues back. When you hear yourself make the case, it lands differently. That's why this program asks for your words instead of handing you a list of harms. In research on this approach, what people say about their own reasons for change tends to predict what they go on to do.",
      {
        t: "think",
        id: "would-miss",
        q: "What's one good thing the habit gives you that you'd honestly miss?",
        compare: "Writing that isn't a crack in your commitment. It's the honest half of the picture. People who pretend the habit had nothing going for it tend to get blindsided when they miss it. Knowing what you'd miss tells you what a replacement has to provide.",
      },
      {
        t: "predict",
        q: "Guess: whose reasons are people most persuaded by?",
        options: ["An expert's", "A partner's", "Their own, in their own words"],
        answer: 2,
        reveal: "That's the core of motivational interviewing. Nobody can lecture you into changing, including you. Your own list has real weight.",
      },
      {
        t: "flip",
        prompt: "Costs people often miss. Tap to see what each one looks like.",
        items: [
          { front: "Time", back: "Add up a week honestly. For many people it's hours, often late at night." },
          { front: "Sleep and focus", back: "Late nights become foggy mornings, and foggy mornings make the next night harder." },
          { front: "Closeness", back: "Less interest in a partner, or in dating at all. Energy spent hiding it." },
          { front: "How you feel afterward", back: "The relief lasts minutes. The low mood can last the evening." },
        ],
      },
      {
        t: "try",
        title: "Quick count: what has it cost you?",
        steps: "Start the timer and name, in your head, every cost of the habit you can think of. Sleep, time, mood, money, how you feel the next morning, things you've put off. Tap once for each one.",
        seconds: 30,
        counter: "Named one",
        after: "You named {n}. Whatever the number, those are yours, and the exercise today puts them on paper next to the good parts, so you can weigh them fairly.",
      },
      "Also look at what's hard about changing: losing your main way to unwind for a while, or worrying you'll fail. Each one is a problem you can plan for later.",
      {
        t: "think",
        id: "hidden-cost",
        q: "What has it cost you that you don't usually let yourself think about?",
        compare: "Often it isn't the obvious one. It might be how you feel about yourself the next morning, time with someone you care about, sleep before something that mattered, or the energy it takes to keep it hidden. The costs that are hardest to look at tend to carry the most weight over time. You don't have to do anything with this yet. Having it in words is the step.",
      },
    ],
    keyLine: "You're making a fair list, the way you'd weigh any big decision.",
    check: {
      q: "Why put the good things about the habit on the list?",
      options: ["To give yourself permission", "Because ignoring the part of you that wants it usually backfires", "It doesn't matter either way"],
      answer: 1,
      why: "Both parts are real. Planning for the part that wants it is how you get ahead of it.",
    },
    exercise: { kind: "grid", prompt: "Fill the four boxes. One or more items per box, tap or type." },
    mission: {
      title: "Reread one box tonight",
      detail: "Before bed, reread the box of costs. Notice which one you'd most like to be rid of.",
    },
    reflection: "Looking at all four boxes, what stands out?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 7,
    title: "Week 1 review",
    hook: "Week 1 review, and your first weekly reward.",
    cards: [
      "One week in. Whatever this week looked like, you kept showing up, and that's the habit this program builds first.",
      {
        t: "think",
        id: "understand-now",
        q: "What's one thing you understand about your habit now that you didn't a week ago?",
        compare: "Some common ones: that it has a time and place; that it does a job like switching off; that urges follow cues instead of coming from nowhere; that logging honestly is harder, and more useful, than expected. Whatever yours is, it's the start of your map. Week 2 builds the reasons you'll lean on when the map isn't enough.",
      },
      {
        t: "flip",
        prompt: "Quick recall. Try to answer before you tap.",
        items: [
          { front: "An urge is...", back: "a learned prediction, not an order. You can move before it builds." },
          { front: "Your plan for the hardest moment", back: "An if-then plan, made while you're calm. It's in the Urge button." },
          { front: "Why name the jobs the habit does?", back: "You can't replace something until you know what it's doing." },
          { front: "Fight the urge, or change the cue?", back: "Change the cue. It's easier than beating the urge at full strength." },
        ],
      },
      {
        t: "yours",
        from: "reason",
        lead: "On your first day you wrote down why you're doing this:",
        then: "After a week, do these still feel true? If one has grown stronger or changed, that's worth noticing. Reasons are allowed to evolve.",
        fallback: "On your first day you thought about why you're doing this. After a week, does that reason still feel true? Say it to yourself in one sentence. If it has changed, that's worth noticing.",
      },
      "Look back without grading yourself. Which days were easier? Which were harder? What was different: sleep, stress, being alone, a particular time of day?",
      "Many people notice in week one that urges cluster: the same few times, places, and feelings. That's good news. A pattern you can see is a pattern you can plan for.",
      "If you slipped, ask what led up to it, the way a coach reviews a game. There's a well-known trap after a slip, named by the psychologist Alan Marlatt: 'I've already blown it, so I might as well keep going.' Knowing the trap has a name makes it easier to spot.",
      {
        t: "think",
        id: "hardest-day",
        q: "Which day this week was hardest, and what was different about it?",
        compare: "Look for the ordinary things: sleep, an argument, an empty evening, a deadline, being alone. Those are the conditions to plan for, and they matter more than how strong the urge felt. If you slipped, the same questions apply. A slip with an honest look at what led to it is worth more than a clean week you don't understand.",
      },
      {
        t: "truefalse",
        items: [
          { s: "One slip means the week was wasted.", true: false, why: "That's the trap Marlatt described. One slip is one day. The skills you practiced this week are still yours." },
          { s: "A missed day of practice resets your progress here.", true: false, why: "Nothing resets. The next day waits for you, and a streak shield covers a missed day on its own." },
          { s: "Looking at what led up to a hard moment is more useful than asking why you're like this.", true: true, why: "The chain of events is something you can change. 'Why am I like this' has no next step." },
        ],
      },
    ],
    keyLine: "A pattern you can see is a pattern you can plan for",
    check: {
      q: "What's the most useful question after a hard day?",
      options: ["Why am I like this?", "What led up to it?", "How do I make up for it?"],
      answer: 1,
      why: "The chain of events before a slip is where change is easiest. Regret doesn't show you the chain.",
    },
    exercise: {
      kind: "reflect",
      prompt: "What was one hard moment this week, and what came right before it?",
      placeholder: "Time, place, feeling, what you were doing.",
    },
    mission: {
      title: "Name next week's hardest moment",
      detail: "Look at the week ahead and pick the one time most likely to be hard. Just knowing it's coming helps.",
    },
    reflection: "What went better this week than you expected?",
    sources: ["Abstinence violation effect", "Testing and pretesting effects"],
  },

  /* ---------------- Week 2 ---------------- */
  {
    module: 1,
    n: 8,
    title: "What matters to you",
    hook: "The one thing that holds up better than willpower at 1 AM.",
    cards: [
      {
        t: "predict",
        q: "At 1 AM, which thought holds up better?",
        options: ["\"I shouldn't do this.\"", "\"This isn't who I want to be for the people I care about.\""],
        answer: 1,
        reveal: "'I shouldn't' points at something to avoid, and it tends to lose. A value points at something you want, and it holds up better under pressure.",
      },
      "Reasons to stop can fade. Values last longer. A value is something you care about for its own sake: health, closeness, honesty, faith, being dependable, learning, adventure. Acceptance and commitment therapy (ACT), one of the approaches tested for problematic porn use, is built on this idea.",
      "A goal gets finished; a value is a direction. You never complete 'being a good friend.' You move toward it, or away from it, one choice at a time. That makes values useful on bad days too: even after a slip, you can take one step back toward them.",
      {
        t: "truefalse",
        items: [
          { s: "You can act on a value even on a day you slipped.", true: true, why: "A value is a direction, not a record. One step toward it counts on any day." },
          { s: "Picking the values that sound best works just as well as picking honest ones.", true: false, why: "Values you don't really hold have no pull at 1 AM. Honest ones do." },
        ],
      },
      {
        t: "sort",
        prompt: "A value or a goal? Sort each one.",
        groups: ["Value", "Goal"],
        items: [
          { s: "Being honest with the people close to me", g: 0, why: "A value: there's no finish line. You can act on it today, and again tomorrow." },
          {
            s: "90 days without watching",
            g: 1,
            why: "A goal: it has an end date. Goals are useful, but they can be broken. A value can't be 'broken', only returned to.",
          },
          { s: "Taking care of my health", g: 0, why: "A value: a direction you keep moving in." },
          { s: "In bed by 11 on weeknights", g: 1, why: "A goal, and a good one. It serves a value like health or being rested." },
        ],
      },
      "Jordan's top value was being present with his kids. He didn't use it to shame himself. He used it as a question at 10 PM: 'What would help me be the dad I want to be tomorrow morning?' Usually the answer was sleep.",
      "Pick what's true for you, not what sounds good. Your top values will come back in your hardest moments: the Urge tool can show them when you need them most.",
    ],
    keyLine: "A goal gets finished; a value is a direction.",
    check: {
      q: "Why lean on values instead of only rules?",
      options: ["Values point at what you want, which holds up better under pressure", "Rules never work", "Values are easier to forget"],
      answer: 0,
      why: "Moving toward something you care about lasts longer than only avoiding something.",
    },
    exercise: { kind: "valuesSort", prompt: "Pick 5 value cards, then rank your top 3." },
    mission: {
      title: "One small act for your top value",
      detail: "Do one small thing today that fits your number one value. Five minutes counts.",
    },
    reflection: "Why is your number one value at the top?",
    sources: ["ACT for problematic pornography viewing"],
  },
  {
    module: 1,
    n: 9,
    title: "The gap",
    hook: "One sentence that does more than a hundred rules.",
    cards: [
      "Motivational interviewing has a simple idea at its center: people change when they notice a gap between who they are and who they want to be. Not a gap someone else points out. One they see for themselves.",
      "That gap isn't something to punish yourself with. It's the distance between where you are and where you want to be, and distances can be closed.",
      {
        t: "predict",
        q: "Which reason is more likely to hold up at midnight?",
        options: ["\"I want to be better.\"", "\"I want to be rested and present at work, and this keeps me up until 2.\""],
        answer: 1,
        reveal: "Vague reasons fade. Specific ones, in your own words, keep their pull.",
      },
      "The gap is usually concrete: the morning you were too tired to focus, the call you meant to make, the time you felt far from a partner while sitting beside them, the hobby that slowly got crowded out.",
      {
        t: "flip",
        prompt: "Where the gap often shows up. Tap each one and notice which fits you.",
        items: [
          { front: "Mornings", back: "Too tired to start the day the way you meant to." },
          { front: "Work or study", back: "Focus that slips, and plans that keep sliding to tomorrow." },
          { front: "People", back: "Feeling far from a partner, or putting off dating at all." },
          { front: "Self-respect", back: "Keeping a secret that doesn't match who you want to be." },
        ],
      },
      {
        t: "yours",
        from: "value",
        lead: "Yesterday you picked these as your top values:",
        then: "Your gap sentence usually sits right where one of these meets the costs you listed on Day 6. Keep them in view while you write it.",
        fallback: "Think back to the values you'd pick as most important to you, and the costs you listed on Day 6. Your gap sentence usually sits right where they meet.",
      },
    ],
    keyLine: "It's the distance between where you are and where you want to be, and distances can be closed.",
    check: {
      q: "What makes a reason to change keep its pull?",
      options: ["Being vague so it covers everything", "Being harsh with yourself", "Being specific and in your own words"],
      answer: 2,
      why: "Specific reasons in your own words are the ones that come back to you in a hard moment.",
    },
    exercise: { kind: "gapSentence", prompt: "Finish the sentence: \"I want to be someone who ___, and this habit gets in the way by ___.\"" },
    mission: {
      title: "Say it once",
      detail: "Read your sentence out loud once today, or put it somewhere you'll see it, like a phone note.",
    },
    reflection: "How would your week look different if that gap closed?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 10,
    title: "How much it matters",
    hook: "The question that turns doubts into reasons.",
    cards: [
      "Two questions predict a lot about change. How important is it to you? And how confident are you that you can do it? Motivational interviewing asks both on a scale of 0 to 10.",
      {
        t: "predict",
        q: "You rate importance a 6. Which follow-up question helps most?",
        options: ["Why isn't it a 10?", "Why isn't it a 3?"],
        answer: 1,
        reveal: "'Why not 10?' lists your doubts. 'Why not 3?' brings up the reasons you already hold.",
      },
      "The useful question isn't 'why not 10?' It's 'why not 3?' Then a second question: what would move it up one point? Not to 10. Just one point. That's usually something small and doable.",
      {
        t: "flip",
        prompt: "Importance and confidence can be different. Tap to see what each needs.",
        items: [
          { front: "Cares a lot, doubts they can do it", back: "Needs skills and early wins. Units 2 to 4 are built for this." },
          { front: "Feels able, not sure it matters", back: "Needs a harder look at costs and values, like this week." },
        ],
      },
      {
        t: "truefalse",
        items: [
          { s: "Low confidence at the start means you probably won't manage it.", true: false, why: "Confidence usually follows small wins, not the other way round. Starting low is normal." },
          { s: "Your importance number can change from week to week.", true: true, why: "It moves with sleep, stress, and how the week went. Your reasons don't have to." },
        ],
      },
      {
        t: "scene",
        setup: "Two weeks ago you'd have rated your confidence a 7. After a hard week, it's a 4.",
        q: "What's the most useful next step?",
        options: [
          {
            text: "Decide it isn't working and stop",
            then: "A drop after a hard week is one of the most normal things in habit change. It's a reading, not a verdict.",
          },
          {
            text: "Ask why it isn't a 2, then what would move it up one point",
            then: "That's the ruler at work. 'Why not a 2?' finds what's still holding. 'What would make it a 5?' gives you something small to do this week.",
          },
          {
            text: "Wait until you feel motivated again",
            then: "Motivation tends to follow action more than it leads it. One small step usually brings confidence back faster than waiting does.",
          },
        ],
      },
      "Your answer can change from day to day. It often drops after a hard night and rises after a good week. What helps is knowing your own reasons well enough that a bad night doesn't erase them.",
    ],
    keyLine: "The useful question isn't 'why not 10?' It's 'why not 3?'",
    check: {
      q: "You rate your confidence a 5. What's the most useful next step?",
      options: ["Wait until it feels like a 9 before starting", "Ask what would move it up one point, and do that", "Commit to a 10 and push through"],
      answer: 1,
      why: "One point up is usually something small and doable. Small, real steps raise confidence more than waiting or forcing it.",
    },
    exercise: {
      kind: "ruler",
      prompt: "How important is changing this habit to you right now, from 0 to 10?",
      lowQ: "Why isn't it lower?",
      upQ: "What would move it up one point?",
    },
    mission: {
      title: "Do the one-point thing",
      detail: "Look at what you said would move it up one point. If it's something you can do today, do it.",
    },
    reflection: "Did anything surprise you about your answer to 'why isn't it lower'?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 11,
    title: "Advice to someone else",
    hook: "An odd finding from social psychology: advice changes the person who gives it.",
    cards: [
      {
        t: "predict",
        q: "Guess: people stuck on a goal could either get advice from experts or give advice to someone else. Which motivated them more?",
        options: ["Getting expert advice", "Giving advice to someone else", "Both the same"],
        answer: 1,
        reveal: "In a study of over 2,000 people, giving advice motivated them more than getting it, and most people guessed the opposite. Explaining how to change seems to strengthen your own case.",
      },
      {
        t: "scene",
        setup: "A friend texts you late at night: 'I slipped again. I'm hopeless. I don't know why I bother.'",
        q: "What would you text back?",
        options: [
          {
            text: "'You just need to try harder.'",
            then: "Most people wouldn't send this to a friend. It adds shame and no plan, and shame tends to push people toward hiding, not change.",
          },
          {
            text: "'One slip doesn't erase the work. What happened right before it?'",
            then: "Kind, and useful: it treats the slip as information and turns toward the next plan. Hold onto it. Today you'll write this kind of advice, and it counts for you too.",
          },
          {
            text: "'Honestly, maybe it's not a big deal.'",
            then: "Kind in intent, but it skips past what they told you matters to them. Taking their goal seriously is part of being on their side.",
          },
        ],
      },
      "Psychologists call small techniques like this wise interventions. They work by changing how you see yourself and your situation, not by adding rules.",
      "A related idea. Self-control isn't a fixed trait you have or don't. It works more like a set of skills, and skills grow with practice. People who see it that way tend to keep going after setbacks, because a hard day becomes practice instead of proof.",
      {
        t: "truefalse",
        items: [
          { s: "Some people just have self-control and others don't.", true: false, why: "Self-control behaves more like a skill: it grows with practice and with the right setup around you." },
          { s: "A hard day can count as practice.", true: true, why: "Every urge you notice, name, or ride out is a repetition, even on a day that didn't go how you wanted." },
        ],
      },
      "You're also not unusual. Large surveys find that a meaningful share of adults say their porn use feels out of control or causes them distress. Wanting to change it is common, and so is finding it hard at first.",
      "So today you're the coach. Imagine a friend, or a younger you, just starting this: nervous, a bit ashamed, not sure it's possible. What would you tell them about the hard nights? About slips? About why it's worth it?",
    ],
    keyLine: "It works more like a set of skills, and skills grow with practice.",
    check: {
      q: "How does this program treat self-control?",
      options: ["As a trait you're born with or without", "As a set of skills that grow with practice", "As something only willpower can fix"],
      answer: 1,
      why: "Skills improve with practice, so a hard day is practice, not proof you can't do it.",
    },
    exercise: {
      kind: "reflect",
      prompt: "Write a few sentences of advice to someone just starting this. What should they know?",
      placeholder: "If I could tell you one thing...",
    },
    mission: {
      title: "Take your own advice once",
      detail: "Reread what you wrote and pick one line to follow today.",
    },
    reflection: "Was it easier to be kind to them than to yourself?",
    sources: ["Giving advice raises motivation", "Hands-off RCT"],
  },
  {
    module: 1,
    n: 12,
    title: "A letter for a hard night",
    hook: "A letter from you, to the you of one year from now.",
    cards: [
      "Hard moments rarely come with clear thinking. Stress, tiredness, and arousal all make it harder to remember why you started. That's why it helps to prepare words in advance, from the version of you who's calm.",
      {
        t: "flip",
        prompt: "Stuck on what to write? Tap a prompt.",
        items: [
          { front: "Time", back: "What would you like to have more time for a year from now?" },
          { front: "People", back: "Who would you like to be closer to?" },
          { front: "Hiding", back: "What would you like to stop hiding?" },
          { front: "Thanks", back: "What would you want to thank yourself for?" },
        ],
      },
      "Then you'll rate your confidence from 0 to 10, with the same two questions as Day 10: why isn't it lower, and what would move it up one point? Confidence often starts low. It grows from small wins.",
      {
        t: "predict",
        q: "Guess: which helps more in a hard moment?",
        options: ["A general reminder to be strong", "Your own words, written for that exact moment"],
        answer: 1,
        reveal: "Specific words in your own voice are easier to reach and harder to argue with. That's why the letter is yours, not ours.",
      },
      {
        t: "yours",
        from: "reason",
        lead: "If you're not sure where to start, start with the reasons you gave on your first day:",
        then: "Write to the version of you who has forgotten these for an hour. Be specific: what would you want them to remember?",
        fallback: "If you're not sure where to start, start with the reason you began this course. Write to the version of you who has forgotten it for an hour.",
      },
      "Many people find a reason in this letter they didn't know they had. That reason is a strength you already have.",
      "Your letter is private: no person reads it. The Urge tool can bring it back when it might help, and you'll reread it at the end of the program.",
    ],
    keyLine: "That reason is a strength you already have.",
    check: {
      q: "Why write the letter now instead of during an urge?",
      options: ["So it reads better than something rushed", "Calm thinking is hard to reach in the moment, so you prepare it in advance", "Writing it uses up the urge before it starts"],
      answer: 1,
      why: "In a hard moment your best reasons are hard to reach. Writing them now puts them where you'll need them.",
    },
    exercise: { kind: "letter", prompt: "Write a short letter to yourself one year from now (3 to 5 sentences), then rate your confidence." },
    mission: {
      title: "Commit to one thing this week",
      detail: "Choose one specific thing you'll do this week, and when. For example: phone out of the bedroom by 11 PM on weeknights.",
    },
    reflection: "What reason showed up in your letter that you didn't expect?",
    sources: ["Psychotherapy for problematic pornography use"],
  },
  {
    module: 1,
    n: 13,
    title: "Who's in your corner",
    hook: "The one person who makes hard nights easier.",
    cards: [
      "Habits that live in secret are harder to change. You don't have to tell anyone, and you never have to tell everyone. But one person who knows you're working on something, even without details, makes a real difference.",
      "Hiding feeds the habit. Connection weakens it. In research on many kinds of habits and addictions, ongoing support is linked to keeping a change going. Part of that is practical: someone to text at a hard moment. Part is that secrets carry shame, and sharing even a little lightens it.",
      {
        t: "truefalse",
        items: [
          { s: "You have to tell them everything for it to help.", true: false, why: "'I'm working on a habit I'm not proud of. Can I text you on hard nights?' is enough." },
          { s: "It has to be a therapist or an expert.", true: false, why: "A friend, partner, sibling, or someone from your faith community can work. They just need to answer." },
        ],
      },
      "Today you'll choose that person and save a short message you could send. You decide if and when to send it. Saving it now means you don't have to find words in a hard moment, when finding words is the hardest part.",
      {
        t: "scene",
        setup: "You've decided to tell one person you're working on something. You're not sure how.",
        q: "Which approach tends to go best?",
        options: [
          {
            text: "Tell them everything, late at night, right after a slip",
            then: "Honest, but the timing works against you: you're at your rawest, and they're caught off guard. It can still go well, but it's the hard way.",
          },
          {
            text: "A short message while you're calm: 'I'm working on a habit. Can I text you on hard nights?'",
            then: "This is the one that usually goes best. It's clear, it asks for something specific, and it doesn't require any details you don't want to share.",
          },
          {
            text: "Wait until you've fixed it, then tell them",
            then: "That puts off support until you need it least. Connection does the most good while the work is still hard.",
          },
        ],
      },
      "If no one comes to mind yet, that's okay. The Help page lists other places to turn, including therapists who work with this.",
    ],
    keyLine: "Hiding feeds the habit. Connection weakens it.",
    check: {
      q: "Why save a message now instead of writing it when you need it?",
      options: ["Finding words is hard in the moment, so it's ready to send", "So the other person can read it early", "It doesn't help to plan ahead"],
      answer: 0,
      why: "In a hard moment, writing the message is often the step that stops people from reaching out.",
    },
    exercise: { kind: "reachOut", prompt: "Choose one person, and save a ready-to-send message." },
    mission: {
      title: "Make contact, about anything",
      detail: "Message or call that person today about anything at all. It keeps the line open for when it matters.",
    },
    reflection: "What makes reaching out hard for you?",
    sources: ["Continuing care review"],
  },
  {
    module: 1,
    n: 14,
    title: "Unit 1 review",
    hook: "Unit 1 wraps up, and your second weekly reward.",
    cards: [
      "That's Unit 1. In two weeks you've named what the habit does for you, weighed what it costs, picked your values, put the gap into words, written to your future self, and chosen someone in your corner.",
      {
        t: "flip",
        prompt: "Two-week recall. Try to answer before you tap.",
        items: [
          { front: "The question that turns doubts into reasons", back: "'Why isn't it lower?'" },
          { front: "What gives the 'change' side a voice at 1 AM", back: "A message written while calm." },
          { front: "Self-control is...", back: "a set of skills that grow with practice." },
          { front: "Hiding feeds the habit. What weakens it?", back: "Connection." },
        ],
      },
      {
        t: "yours",
        from: "jobs",
        lead: "Two weeks ago you named the main jobs the habit does for you:",
        then: "Unit 2 maps where those jobs show up in your day: the times, places and feelings. That map is how you get to the early links.",
        fallback: "Two weeks ago you named the jobs the habit does for you, like switching off, sleep or relief from boredom. Unit 2 maps where those jobs show up in your day.",
      },
      "None of that is about willpower. It's the groundwork the next units build on. People who know their reasons hold on longer when it gets hard.",
      "Unit 2 is the Chart Room. You'll map your triggers and the chain of small steps that leads to the habit, using your check-ins from these two weeks, and learn the HALT check: are you hungry, angry, lonely, or tired?",
      "The early links in that chain are the easiest to break. That's where most of the progress happens, and it's why tracking came first.",
      {
        t: "predict",
        q: "Guess: why one session a day, instead of the whole unit in a weekend?",
        options: ["So the lessons feel lighter", "Practice spread over days is remembered far better than cramming", "Each lesson needs a day to sink in on its own"],
        answer: 1,
        reveal: "It's the spacing effect, one of the most reliable findings in learning research: practice spread over days sticks far better than the same practice crammed together. Coming back daily also builds the habit of showing up.",
      },
    ],
    keyLine: "People who know their reasons hold on longer when it gets hard.",
    check: {
      q: "From these two weeks: what is an urge?",
      options: ["A need that keeps growing until it's met", "A prediction learned from cues, which weakens each time it isn't followed", "A sign that your willpower is low"],
      answer: 1,
      why: "An urge is a learned prediction. Each time a cue isn't followed by the habit, the link gets a little weaker. Unit 2 maps where your cues and chains start.",
    },
    exercise: {
      kind: "reflect",
      prompt: "Of everything in Unit 1, what's the one thing you most want to remember?",
      placeholder: "A reason, a value, a line from your letter...",
    },
    mission: {
      title: "Reread your letter",
      detail: "Open My plan and reread your letter and your values. Then come back tomorrow for Unit 2.",
    },
    reflection: "How do you feel about the weeks ahead?",
    sources: ["Psychotherapy for problematic pornography use", "Testing and pretesting effects", "Spacing effect"],
  },
];
