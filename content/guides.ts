/**
 * Guides: public articles at the addresses the old site had in search results.
 * Every claim points at a source that is also on the Science page, or at a short list of extra ones.
 * Links in text use [label](href): an href starting with "/" stays on the site.
 * Rules for this copy: never promise an urge ends by a set time, no shame, say "quitting cigarettes".
 */

export type GuideSection = { h: string; p?: string[]; list?: string[] };
export type Guide = {
  /** Site path with a trailing slash, e.g. "/how-to-stop-porn-urges/". */
  path: string;
  /** The page heading. */
  title: string;
  /** The search-result title (the site name is added after it). */
  metaTitle: string;
  description: string;
  /** Date of the last real edit, YYYY-MM-DD. */
  updated: string;
  intro: string;
  sections: GuideSection[];
  sources: { label: string; href: string }[];
  related: string[];
};

const S = {
  suppression: { label: "Wegner et al. 1987, thought suppression (the white bear studies)", href: "https://doi.org/10.1037/0022-3514.53.1.5" },
  exercise: { label: "Haasova et al. 2013, short exercise and cigarette cravings, meta-analysis", href: "https://pubmed.ncbi.nlm.nih.gov/22861822/" },
  visual: { label: "Skorka-Brown et al. 2015, playing Tetris and cravings in everyday life", href: "https://pubmed.ncbi.nlm.nih.gov/26275843/" },
  ifthen: { label: "Gollwitzer and Sheeran 2006, if-then plans, meta-analysis of 94 studies", href: "https://doi.org/10.1016/S0065-2601(06)38002-1" },
  temptation: { label: "Hofmann et al. 2012, everyday temptations and self-control", href: "https://pubmed.ncbi.nlm.nih.gov/22149456/" },
  ave: { label: "Larimer, Palmer and Marlatt 1999, relapse prevention and the abstinence violation effect", href: "https://pubmed.ncbi.nlm.nih.gov/10890810/" },
  compassion: { label: "Breines and Chen 2012, self-compassion after failure", href: "https://pubmed.ncbi.nlm.nih.gov/22645164/" },
  lally: { label: "Lally et al. 2010, how habits form in daily life", href: "https://doi.org/10.1002/ejsp.674" },
  wood2002: { label: "Wood, Quinn and Kashy 2002, habits in everyday life", href: "https://doi.org/10.1037/0022-3514.83.6.1281" },
  wood2005: { label: "Wood, Tam and Guerrero Witt 2005, changing circumstances disrupt habits", href: "https://doi.org/10.1037/0022-3514.88.6.918" },
  motives: { label: "Bőthe et al. 2021, why people use pornography", href: "https://pubmed.ncbi.nlm.nih.gov/32730047/" },
  abstain: { label: "Fernandez et al. 2023, a 7-day pornography abstinence trial", href: "https://doi.org/10.1007/s10508-022-02519-w" },
  moral: { label: "Moral incongruence and problematic pornography use, 2025", href: "https://pubmed.ncbi.nlm.nih.gov/40126576/" },
  therapy: { label: "Psychotherapy for problematic pornography use, meta-analysis of 20 studies", href: "https://pubmed.ncbi.nlm.nih.gov/40126561/" },
  online: { label: "A six-week online program for problematic pornography use, randomized trial", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8987418/" },
  goals: { label: "PornLoS trial protocol: quitting vs cutting back (results pending)", href: "https://real.mtak.hu/210288" },
  homework: { label: "Kazantzis et al. 2016, practice between sessions in CBT", href: "https://pubmed.ncbi.nlm.nih.gov/27816086/" },
  gambling: { label: "Online CBT plus self-exclusion for gambling, trial", href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8997228/" },
  sighing: { label: "Balban et al. 2023, cyclic sighing and mood", href: "https://doi.org/10.1016/j.xcrm.2022.100895" },
};

export const GUIDES: Guide[] = [
  {
    path: "/how-to-stop-porn-urges/",
    title: "How to stop a porn urge in the moment",
    metaTitle: "How to Stop Porn Urges: What to Do in the Moment",
    description:
      "Five steps for the moment an urge hits: name it, move, change the setting, give your mind a picture to hold, and use an if-then plan. Based on craving research.",
    updated: "2026-12-19",
    intro:
      "An urge feels like it needs an answer right now. You don't have to win an argument with it. The aim is to get through the next few minutes with a plan you made while you were calm, and each of the steps below has been tested on cravings.",
    sections: [
      {
        h: "1. Name it and rate it",
        p: [
          "Say to yourself, \"This is an urge,\" and give it a number from 1 to 10. Naming it turns it into something you notice instead of an order you follow, and the number helps you see it change.",
          "Don't try to force the thought out. In the classic \"white bear\" studies, people told not to think about something thought about it more. Letting the urge be there while you do something else works better than wrestling with it.",
        ],
      },
      {
        h: "2. Move for a couple of minutes",
        p: [
          "Short bursts of activity are among the best-tested ways to lower a craving while it's happening: squats, push-ups, stairs or a brisk walk. Across 15 studies, short bouts of exercise cut craving strength by a large amount. Those studies were on cigarette cravings, so for porn urges it's applied by analogy, but it's quick, safe and costs nothing to try.",
        ],
      },
      {
        h: "3. Change the setting",
        p: [
          "Get up and go somewhere else: another room, outside, somewhere with other people or the lights on. Put the phone down in a different room from you.",
          "People who seem to have strong self-control mostly meet fewer temptations. In a week-long study that checked in with 205 adults through the day, they reported as many desires as everyone else but ran into fewer situations where they had to resist. Changing the setting does the same thing on purpose.",
        ],
      },
      {
        h: "4. Give your mind a picture to hold",
        p: [
          "One leading theory of craving holds that urges are built from mental images, which fits how vivid porn urges can be. A task that keeps your mind's eye busy competes with those images. In a small week-long study, three minutes of Tetris lowered everyday cravings of many kinds, sex included. Picturing a place you know well in detail, or the evening you want to have instead, uses the same channel.",
        ],
      },
      {
        h: "5. Use an if-then plan",
        p: [
          "Decide ahead of time what you'll do in a specific moment: \"If I'm in bed with my phone after 11, then the phone goes on the charger in the hall.\" Plans in this if-then form had a medium-to-large effect on reaching goals across 94 studies. They work because the decision is already made before the moment arrives.",
          "Write one for the situation that catches you most often. Keep it short enough to remember when you're tired.",
        ],
      },
      {
        h: "Afterwards",
        p: [
          "Once it has passed, take a minute to note what set it off: the time, the place, how you were feeling. That's how you find the next if-then plan to write. If it didn't go the way you wanted, read [what to do after a relapse](/relapsed-what-now/).",
        ],
      },
    ],
    sources: [S.suppression, S.exercise, S.temptation, S.visual, S.ifthen],
    related: ["/how-long-does-a-porn-urge-last/", "/why-porn-urges-hit-at-night/", "/guides/how-to-quit-porn/"],
  },
  {
    path: "/how-long-does-a-porn-urge-last/",
    title: "How long does a porn urge last?",
    metaTitle: "How Long Does a Porn Urge Last? An Honest Answer",
    description:
      "There's no fixed number of minutes. What research says about how urges rise and ease, what keeps one going, what helps, and how things change over weeks.",
    updated: "2026-12-19",
    intro:
      "The honest answer is that there's no fixed number. How long an urge lasts depends on the person, the setting and what you do while it's there, so any promise of \"it'll be gone in X minutes\" is a guess. What research does show is what tends to make one last longer, and what helps.",
    sections: [
      {
        h: "What usually happens",
        p: [
          "Urges usually rise, peak and ease rather than staying at full strength, especially once you've named one and stopped feeding it. They also come back, often in the same places and at the same times of day, because they're tied to cues like your bed, your phone or a feeling such as boredom or stress.",
        ],
      },
      {
        h: "What keeps an urge going",
        list: [
          "Staying in the setting where it started, like lying in bed with the phone.",
          "\"Just checking\" something on the phone, which adds more cues.",
          "Arguing with it or trying to push the thought out. Trying not to think about something tends to bring it back more often.",
          "Telling yourself the night is already lost.",
        ],
      },
      {
        h: "What helps while it's there",
        p: [
          "Moving for a couple of minutes, leaving the room, and giving your mind a visual task all have evidence behind them. They're covered step by step in [how to stop a porn urge in the moment](/how-to-stop-porn-urges/).",
        ],
      },
      {
        h: "What about withdrawal?",
        p: [
          "In a trial where 176 regular users were randomly assigned to go 7 days without porn or carry on as usual, the abstinence group didn't report more withdrawal-type symptoms than the others. There was an early hint of stronger cravings only among people with very frequent, high-problem use, and the authors treat that as exploratory. So stopping isn't usually a medical event, though urges can still feel strong.",
        ],
      },
      {
        h: "Over weeks, not minutes",
        p: [
          "Habits change gradually. In a study of people building a new daily habit, it took a median of 66 days for it to become automatic, with a wide range from 18 to 254 days, and missing a single day didn't materially set people back. Expect progress to come in waves rather than a straight line, and judge it over weeks.",
        ],
      },
    ],
    sources: [S.suppression, S.abstain, S.lally],
    related: ["/how-to-stop-porn-urges/", "/relapsed-what-now/", "/why-porn-urges-hit-at-night/"],
  },
  {
    path: "/relapsed-what-now/",
    title: "Relapsed? What to do next",
    metaTitle: "Relapsed on Porn? What to Do Next, Without Starting Over",
    description:
      "A slip doesn't erase your progress. How to stop one slip turning into a run: skip the verdict, write down what happened, change one thing, and plan the next hour.",
    updated: "2026-12-19",
    intro:
      "A slip is information, not a verdict. What you do in the next hour matters more than the slip itself, and there's research on why.",
    sections: [
      {
        h: "Watch for \"I already blew it\"",
        p: [
          "Right after a slip, a thought often shows up: \"I already blew it, so why stop now?\" Relapse researchers call it the abstinence violation effect. The more someone treats a slip as proof that they've failed, the more likely one slip is to become several.",
          "Being kind to yourself here isn't letting yourself off the hook. In four experiments, people who responded to a failure with self-compassion put in more effort to improve afterwards than people given a self-esteem boost.",
        ],
      },
      {
        h: "What to do in the next hour",
        list: [
          "Get out of the setting: leave the room, and put the phone somewhere else.",
          "Write down what happened, not who you are: the time, the place, how you felt, and what came right before.",
          "Change one thing about that setting for tonight, such as charging the phone outside the bedroom.",
          "Decide what you want the next hour to look like, and start it.",
        ],
      },
      {
        h: "You haven't started over",
        p: [
          "Your skills, your plans and your good days don't disappear. In research on how habits form, missing a single day didn't materially set people back. That's why Urge Helper counts your total days and never resets them to zero after a slip.",
          "Look at the pattern over weeks instead of the streak. If slips keep happening in the same situation, that's the place for your next [if-then plan](/how-to-stop-porn-urges/).",
        ],
      },
    ],
    sources: [S.ave, S.compassion, S.lally],
    related: ["/how-to-stop-porn-urges/", "/guides/how-to-quit-porn/", "/how-long-does-a-porn-urge-last/"],
  },
  {
    path: "/why-porn-urges-hit-at-night/",
    title: "Why porn urges hit hardest at night",
    metaTitle: "Why Porn Urges Hit Hardest at Night, and What to Change",
    description:
      "Late at night the setting does most of the work: same bed, same phone, same hour. What habit research says, and four changes to make tonight.",
    updated: "2026-12-19",
    intro:
      "It's often less about the night and more about the setting. Same bed, same phone, same hour, often tired and alone. That combination is a strong cue for any habit.",
    sections: [
      {
        h: "The setting starts the habit",
        p: [
          "In a diary study, roughly 40 percent of what people did each day was repeated in the same setting, often while they were thinking about something else. Habits run on cues, and a late-night bed with a phone in hand is a very consistent one.",
          "When students moved to a new university, their old habits held only where the setting stayed the same. Change the setting and the habit loses its cue.",
        ],
      },
      {
        h: "Why the night adds pressure",
        p: [
          "Research on why people use porn found that stress reduction, distraction from difficult feelings and avoiding boredom were each linked to problematic use. Late evening is when many people are tired, unoccupied and winding down from the day, so those reasons tend to stack up.",
        ],
      },
      {
        h: "Four changes for tonight",
        list: [
          "Charge the phone outside the bedroom. Use a cheap alarm clock if you need one.",
          "Write a bedtime if-then plan: \"If I'm still awake and restless after 11, then I get up, turn a light on and read in another room.\"",
          "Have one thing ready to do with your hands and eyes: a book, a puzzle, a podcast with the screen off.",
          "Go to bed when you're tired, not after you've run out of things to scroll.",
        ],
      },
    ],
    sources: [S.wood2002, S.wood2005, S.motives, S.ifthen],
    related: ["/guides/stop-porn-on-your-phone/", "/how-to-stop-porn-urges/", "/how-long-does-a-porn-urge-last/"],
  },
  {
    path: "/guides/how-to-quit-porn/",
    title: "How to quit porn: a plan built on research",
    metaTitle: "How to Quit Porn: A Step-by-Step Plan Built on Research",
    description:
      "Pick quitting or cutting back, learn your pattern, change the setting, plan for urges and slips, and practise a little every day. The methods with the most evidence.",
    updated: "2026-12-19",
    intro:
      "Quitting goes better with a plan than with willpower alone. These steps come from the methods with the most evidence for problematic porn use and for related habits like gambling and quitting cigarettes.",
    sections: [
      {
        h: "1. Choose your goal: quit or cut back",
        p: [
          "Both are legitimate goals, and a trial comparing them is underway. Pick the one you'll actually work towards. You can change it later.",
        ],
      },
      {
        h: "2. Learn your pattern",
        p: [
          "For a week, note each urge: the time, the place, what you were doing and how you felt. Most people find a few situations account for most of their urges. Cognitive behavioural therapy, which has the strongest evidence for problematic porn use, starts the same way, by tracing what leads up to it.",
        ],
      },
      {
        h: "3. Change the setting",
        p: [
          "Habits run on cues, so the cheapest change is often physical: [the phone out of the bedroom](/why-porn-urges-hit-at-night/), [blocks and friction on your devices](/guides/stop-porn-on-your-phone/), and different routines at the times that catch you.",
        ],
      },
      {
        h: "4. Write if-then plans",
        p: [
          "For each of your top situations, write what you'll do instead: \"If I get home tired and alone, then I go for a ten-minute walk before I sit down.\" Across 94 studies, plans like this had a medium-to-large effect on reaching goals.",
        ],
      },
      {
        h: "5. Plan for urges",
        p: [
          "Decide now what you'll do in the moment: move for a couple of minutes, leave the room, give your mind a visual task. See [how to stop a porn urge in the moment](/how-to-stop-porn-urges/).",
        ],
      },
      {
        h: "6. Plan for slips",
        p: [
          "Slips are common, and the reaction to a slip matters more than the slip. Decide in advance that a slip means writing down what happened and changing one thing, not giving up. See [what to do after a relapse](/relapsed-what-now/).",
        ],
      },
      {
        h: "7. Practise a little every day",
        p: [
          "In CBT, people who did more practice between sessions, and did it well, tended to have better outcomes. A few minutes a day on these skills beats one long session when you're motivated.",
        ],
      },
      {
        h: "When to get more help",
        p: [
          "Psychological treatment for problematic porn use has been studied across 20 studies with over 2,000 people. If it's affecting your work, relationships or mood, or you've tried on your own for a while, a therapist who works with compulsive sexual behaviour is worth contacting.",
        ],
      },
    ],
    sources: [S.goals, S.therapy, S.online, S.ifthen, S.homework, S.wood2005],
    related: ["/how-to-stop-porn-urges/", "/guides/stop-porn-on-your-phone/", "/relapsed-what-now/"],
  },
  {
    path: "/guides/stop-porn-on-your-phone/",
    title: "How to stop watching porn on your phone",
    metaTitle: "How to Stop Watching Porn on Your Phone: What Works",
    description:
      "Built-in iPhone and Android settings that block adult sites, plus the habits that matter more: where the phone sleeps, friction, and a plan for the moment.",
    updated: "2026-12-19",
    intro:
      "For most people the phone is where it happens, because it's always within reach, private and full of cues. Blocking helps by adding friction, but the bigger wins usually come from where and when you use the phone.",
    sections: [
      {
        h: "Turn on the built-in filters",
        list: [
          "iPhone: Settings, then Screen Time, then Content & Privacy Restrictions. Turn it on, open the web content setting and choose Limit Adult Websites. Ask someone you trust to set the Screen Time passcode so you can't turn it off in a weak moment.",
          "Android: menus differ by phone. Turning on SafeSearch in Google's search settings filters explicit search results. Under Network & internet, a Private DNS provider with a family filter blocks adult sites in every app; Cloudflare's is family.cloudflare-dns.com.",
          "Remove apps where the content finds you, and log out of accounts you only use for it.",
        ],
      },
      {
        h: "Why friction works, and its limits",
        p: [
          "In gambling, blocking access is paired with treatment in trials rather than used alone, and that's a good model here. A block won't stop someone who's determined, but it adds a pause, and a pause is often enough to choose differently.",
        ],
      },
      {
        h: "Change where the phone lives",
        list: [
          "Charge it outside the bedroom. [Late at night](/why-porn-urges-hit-at-night/) is when the setting does most of the work.",
          "Keep it out of the bathroom and away from the bed.",
          "Move the browser off your home screen, or into a folder on the last page.",
          "Turn on grayscale in the accessibility settings for the evening.",
        ],
      },
      {
        h: "Have a plan for the moment",
        p: [
          "Filters cut down the temptations you run into, which is most of what good self-control looks like in practice. For the urges that still come, have a plan ready: put the phone down in another room and move for two minutes. More in [how to stop a porn urge in the moment](/how-to-stop-porn-urges/).",
        ],
      },
    ],
    sources: [S.gambling, S.temptation, S.wood2005],
    related: ["/why-porn-urges-hit-at-night/", "/how-to-stop-porn-urges/", "/guides/how-to-quit-porn/"],
  },
  {
    path: "/guides/porn-and-anxiety/",
    title: "Porn and anxiety: what research says",
    metaTitle: "Porn and Anxiety: Stress, Guilt and What Actually Helps",
    description:
      "Using porn to cope with stress, distress about your own use, and whether quitting causes withdrawal. What studies found, and what helps.",
    updated: "2026-12-19",
    intro:
      "Anxiety and porn use can feed each other in two directions: using porn to escape stress, and feeling anxious or guilty about using it. Both are common, and both can be worked on.",
    sections: [
      {
        h: "Using porn to cope",
        p: [
          "In three samples of about 2,600 people, reducing stress, distracting from difficult feelings and avoiding boredom were each linked to problematic use. When porn is the main way someone calms down, an anxious day turns into an urge. The fix is to have other ways to come down that you've practised before you need them.",
        ],
      },
      {
        h: "Distress about your own use",
        p: [
          "Research on moral incongruence finds that people whose porn use conflicts with their values tend to feel more distressed about it and more \"addicted\", sometimes more than their amount of use alone would suggest. That doesn't make the distress less real. It means working on how you relate to your values and slips can help, alongside working on the habit.",
        ],
      },
      {
        h: "Will quitting make anxiety worse?",
        p: [
          "In a trial where 176 regular users went 7 days without porn or carried on as usual, the abstinence group didn't report more withdrawal-type symptoms, including mood symptoms, than the others. Urges can still be strong at first, but quitting isn't usually a medical event.",
        ],
      },
      {
        h: "What helps",
        list: [
          "A quick way to calm your body down. In one early trial, five minutes a day of slow breathing with long exhales improved mood more than mindfulness meditation. It hasn't been repeated yet, but it's easy to try.",
          "Moving for a few minutes when stress spikes.",
          "Treating slips as information, not proof of failure. See [what to do after a relapse](/relapsed-what-now/).",
          "Talking to a doctor or therapist if anxiety is persistent or getting in the way of daily life. Urge Helper is a self-help program, not treatment.",
        ],
      },
    ],
    sources: [S.motives, S.moral, S.abstain, S.sighing],
    related: ["/how-to-stop-porn-urges/", "/relapsed-what-now/", "/guides/how-to-quit-porn/"],
  },
  {
    path: "/guides/porn-and-relationships/",
    title: "Porn and relationships: talking about it and changing it",
    metaTitle: "Porn and Relationships: How to Talk About It and Change It",
    description:
      "How to tell a partner, what to ask of them, how to handle slips together, and when couples counselling makes sense. Practical, without shame.",
    updated: "2026-12-19",
    intro:
      "Porn use can become a source of secrecy and conflict in a relationship. Couples differ in what they're comfortable with, so there isn't one right rule. What helps is being clear about your own goal and honest about how it's going.",
    sections: [
      {
        h: "Start with your own goal",
        p: [
          "Decide what you want, quitting or cutting back, for your own reasons. A goal you hold yourself tends to last longer than one taken on only to keep the peace. Values conflict also matters: people whose use goes against their own values tend to feel more distress about it.",
        ],
      },
      {
        h: "Telling a partner",
        list: [
          "Pick a calm time, not right after a slip or an argument.",
          "Be specific about what you're changing and why, without minimising or dramatising.",
          "Expect hurt or anger, and let them have their reaction without arguing it down.",
          "Say what support would help, and accept that they may not want to be part of it.",
        ],
      },
      {
        h: "Don't make your partner the monitor",
        p: [
          "Asking a partner to police your phone often turns them into a guard and you into a suspect. If you want accountability, a friend, a group or a counsellor can take that role, and you can share progress with your partner in a way you both agree on.",
        ],
      },
      {
        h: "When slips happen",
        p: [
          "Treat a slip as something to learn from, not a verdict on you or the relationship. The thought \"I already blew it\" makes it more likely one slip becomes several. Agree in advance how you'll talk about slips, if at all. See [what to do after a relapse](/relapsed-what-now/).",
        ],
      },
      {
        h: "When to get help together",
        p: [
          "If it keeps coming up in arguments, or trust has been badly hurt, a couples counsellor or a therapist who works with sexual behaviour can help you both. That's a normal step, not a sign the relationship is failing.",
        ],
      },
    ],
    sources: [S.moral, S.ave, S.therapy],
    related: ["/guides/how-to-quit-porn/", "/relapsed-what-now/", "/guides/porn-and-anxiety/"],
  },
];

export const guideByPath = (path: string): Guide => {
  const g = GUIDES.find((x) => x.path === path);
  if (!g) throw new Error(`No guide at ${path}`);
  return g;
};
