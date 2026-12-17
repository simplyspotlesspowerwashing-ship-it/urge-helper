/**
 * Explore: the open library. Separate from the daily plan: nothing here is required, tracked as
 * progress, or unlocked by the course. Every claim is tied to a source listed with the read;
 * every source and link was checked to exist (DOIs resolve on Crossref; videos checked on YouTube).
 * Copy rules from SPEC.md apply (no named trial from the course, banned words). No source from the
 * self-help "reboot" community.
 */
import type { SkillId } from "@/lib/types";

export interface Source {
  label: string;
  href: string;
}

export type TopicId = "brain" | "myths" | "habits" | "mind";

export const TOPICS: { id: TopicId; label: string; blurb: string }[] = [
  { id: "brain", label: "Your brain", blurb: "What's happening when an urge shows up" },
  { id: "myths", label: "Myths, checked", blurb: "Popular claims held up to the research" },
  { id: "habits", label: "Habits and change", blurb: "How habits form, and how they fade" },
  { id: "mind", label: "Mind and calm", blurb: "Mindfulness, stress, and being kind to yourself" },
];

export interface Read {
  id: string;
  topic: TopicId;
  title: string;
  teaser: string;
  minutes: number;
  /** Paragraphs; a paragraph that starts with "## " is a subheading. */
  body: string[];
  takeaway: string;
  /** A skill in Practice that goes with this read. */
  tryIt?: { skill: SkillId; label: string };
  sources: Source[];
}

const doi = (d: string) => `https://doi.org/${d}`;

export const S = {
  berridge2016: { label: "Berridge & Robinson (2016). Liking, wanting, and the incentive-sensitization theory of addiction. American Psychologist.", href: doi("10.1037/amp0000059") },
  schultz2016: { label: "Schultz (2016). Dopamine reward prediction error coding. Dialogues in Clinical Neuroscience.", href: doi("10.31887/DCNS.2016.18.1/wschultz") },
  wood2016: { label: "Wood & Rünger (2016). Psychology of habit. Annual Review of Psychology.", href: doi("10.1146/annurev-psych-122414-033417") },
  lally2010: { label: "Lally et al. (2010). How are habits formed: Modelling habit formation in the real world. European Journal of Social Psychology.", href: doi("10.1002/ejsp.674") },
  kuhn2014: { label: "Kühn & Gallinat (2014). Brain structure and functional connectivity associated with pornography consumption. JAMA Psychiatry.", href: doi("10.1001/jamapsychiatry.2014.93") },
  hagger2016: { label: "Hagger et al. (2016). A multilab preregistered replication of the ego-depletion effect. Perspectives on Psychological Science.", href: doi("10.1177/1745691616652873") },
  witkiewitz2004: { label: "Witkiewitz & Marlatt (2004). Relapse prevention for alcohol and drug problems: That was Zen, this is Tao. American Psychologist.", href: doi("10.1037/0003-066X.59.4.224") },
  kraus2018: { label: "Kraus et al. (2018). Compulsive sexual behaviour disorder in the ICD-11. World Psychiatry.", href: doi("10.1002/wps.20499") },
  grubbs2019: { label: "Grubbs et al. (2019). Pornography problems due to moral incongruence: An integrative model with a systematic review and meta-analysis. Archives of Sexual Behavior.", href: doi("10.1007/s10508-018-1248-x") },
  grubbs2015: { label: "Grubbs et al. (2015). Transgression as addiction: Religiosity and moral disapproval as predictors of perceived addiction to pornography. Archives of Sexual Behavior.", href: doi("10.1007/s10508-013-0257-z") },
  goyal2014: { label: "Goyal et al. (2014). Meditation programs for psychological stress and well-being: A systematic review and meta-analysis. JAMA Internal Medicine.", href: doi("10.1001/jamainternmed.2013.13018") },
  breines2012: { label: "Breines & Chen (2012). Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin.", href: doi("10.1177/0146167212445599") },
  gollwitzer2006: { label: "Gollwitzer & Sheeran (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology.", href: doi("10.1016/S0065-2601(06)38002-1") },
  sinha2008: { label: "Sinha (2008). Chronic stress, drug use, and vulnerability to addiction. Annals of the New York Academy of Sciences.", href: doi("10.1196/annals.1441.030") },
  wegner1987: { label: "Wegner et al. (1987). Paradoxical effects of thought suppression. Journal of Personality and Social Psychology.", href: doi("10.1037/0022-3514.53.1.5") },
  fernandez2023: { label: "Fernandez et al. (2023). Effects of a 7-day pornography abstinence period on withdrawal-related symptoms in regular pornography users: A randomized controlled study. Archives of Sexual Behavior.", href: doi("10.1007/s10508-022-02519-w") },
  jiang2003: { label: "Jiang et al. (2003). A research on the relationship between ejaculation and serum testosterone level in men. Journal of Zhejiang University Science (retracted).", href: doi("10.1631/jzus.2003.0236") },
  balban2023: { label: "Balban et al. (2023). Brief structured respiration practices enhance mood and reduce physiological arousal. Cell Reports Medicine.", href: doi("10.1016/j.xcrm.2022.100895") },
  krause2017: { label: "Krause et al. (2017). The sleep-deprived human brain. Nature Reviews Neuroscience.", href: doi("10.1038/nrn.2017.55") },
  wilson2014: { label: "Wilson et al. (2014). Just think: The challenges of the disengaged mind. Science.", href: doi("10.1126/science.1250830") },
  westgate2018: { label: "Westgate & Wilson (2018). Boring thoughts and bored minds: The MAC model of boredom and cognitive engagement. Psychological Review.", href: doi("10.1037/rev0000097") },
  holtlunstad2010: { label: "Holt-Lunstad, Smith & Layton (2010). Social relationships and mortality risk: A meta-analytic review. PLoS Medicine.", href: doi("10.1371/journal.pmed.1000316") },
  butler2017: { label: "Butler et al. (2018). Pornography use and loneliness: A bidirectional recursive model and pilot investigation. Journal of Sex & Marital Therapy.", href: doi("10.1080/0092623X.2017.1321601") },
  kross2014: { label: "Kross et al. (2014). Self-talk as a regulatory mechanism: How you do it matters. Journal of Personality and Social Psychology.", href: doi("10.1037/a0035173") },
  zaccaro2018: { label: "Zaccaro et al. (2018). How breath-control can change your life: A systematic review on psycho-physiological correlates of slow breathing. Frontiers in Human Neuroscience.", href: doi("10.3389/fnhum.2018.00353") },
} satisfies Record<string, Source>;

export const READS: Read[] = [
  {
    id: "wanting-vs-liking",
    topic: "brain",
    title: "Dopamine is about wanting, not liking",
    teaser: "Why you can crave something you don't even enjoy much anymore.",
    minutes: 3,
    body: [
      "Dopamine is often called the brain's pleasure chemical. The research says otherwise. Kent Berridge and Terry Robinson spent decades separating two things that feel like one: wanting something, and liking it.",
      "## Two different systems",
      "Liking is the pleasure itself. Wanting is the pull toward it: the sense that something matters and needs your attention now. Dopamine drives wanting. In rats with almost all of their dopamine removed, the facial reactions that show liking a sweet taste stayed normal. They still liked sugar. They just stopped going after it.",
      "## When wanting grows on its own",
      "With repetition, the wanting system can become more sensitive to the cues tied to a reward, while liking stays the same or fades. Berridge and Robinson call this incentive sensitization. It explains a common experience: the urge feels huge, and the thing itself feels flat or disappointing afterward.",
      "## What this means for you",
      "A strong urge is not proof that you'll enjoy it, or that you need it. It's a signal from a system that learned to flag certain cues as important. Signals can be noticed without being obeyed.",
    ],
    takeaway: "Craving and enjoyment run on different systems. An intense urge says more about past learning than about how good the thing will feel.",
    tryIt: { skill: "delay", label: "Practice the 10-minute delay" },
    sources: [S.berridge2016],
  },
  {
    id: "cue-spike",
    topic: "brain",
    title: "Why the cue hits harder than the thing",
    teaser: "Your brain learns to fire at the warning sign, not the reward.",
    minutes: 3,
    body: [
      "Wolfram Schultz recorded single dopamine neurons in monkeys. When a reward arrived unexpectedly, the neurons fired. Then he paired the reward with a signal, like a light, that came just before it.",
      "## The signal takes over",
      "After some pairings, the neurons fired at the light and stopped responding to the reward itself, because the reward was now expected. If the light came and the reward didn't, activity dipped below normal. Dopamine was tracking the difference between what was expected and what happened: a reward prediction error.",
      "## Your version of the light",
      "For most people trying to cut back, the lights are ordinary: being alone late at night, lying in bed with the phone, boredom, stress after a hard day. The brain has learned that these moments come before a reward, so the pull starts there, before you've decided anything.",
      "## The useful part",
      "Prediction errors are how the brain updates. Each time a cue shows up and the old reward doesn't follow, the link it predicted gets a little weaker. That's part of why the early weeks are the hardest and why it eases.",
    ],
    takeaway: "Cues, not rewards, start most urges. Each time a cue comes and goes without the old response, the link weakens.",
    tryIt: { skill: "changeScene", label: "Practice changing the scene" },
    sources: [S.schultz2016, S.berridge2016],
  },
  {
    id: "stress",
    topic: "brain",
    title: "Stress and urges travel together",
    teaser: "Why a bad day makes the old habit louder.",
    minutes: 2,
    body: [
      "Rajita Sinha's research at Yale looked at what sets off craving and relapse in addiction. Two triggers kept coming up: cues tied to the habit, and stress.",
      "In her lab studies, recalling a personal stressful event raised craving about as much as recalling a habit cue did. Chronic stress also changes the brain's stress and reward systems in ways that make people more likely to reach for a quick, familiar relief.",
      "## What this means for you",
      "If urges spike after conflict, a hard day at work, or poor sleep, that's not random and it's not weakness. It's a known pattern. It also means that anything that lowers stress (sleep, exercise, talking to someone, a few slow breaths) is part of handling urges, not separate from it.",
    ],
    takeaway: "Stress is one of the two biggest craving triggers. Treating stress is treating urges.",
    tryIt: { skill: "boxBreathing", label: "Practice box breathing" },
    sources: [S.sinha2008],
  },
  {
    id: "brain-shrink",
    topic: "myths",
    title: "Myth: porn shrinks your brain",
    teaser: "What the most-quoted brain study found, and what it didn't.",
    minutes: 3,
    body: [
      "This claim usually traces back to one study: Kühn and Gallinat, published in JAMA Psychiatry in 2014. It's a real, peer-reviewed study. It's also often described as showing more than it did.",
      "## What they found",
      "They scanned 64 healthy men. Those who reported more hours of porn per week had less gray matter in one area, the right caudate, and weaker connections between that area and part of the prefrontal cortex.",
      "## What it can't tell us",
      "The study took one snapshot of each person. It can show that two things go together, but not which caused which. The authors said so themselves: people with this brain structure to begin with might find porn more rewarding and watch more. One study of 64 men also can't tell you what's happening in your brain.",
      "## Why it matters",
      "Fear-based claims can backfire. If you believe you've damaged your brain, a slip can feel like proof that you're broken, and that feeling makes the next slip more likely. You don't need a scary brain story to have good reasons to change.",
    ],
    takeaway: "One study found a link between viewing hours and brain structure, but it can't show cause. Your reasons to change don't depend on it.",
    sources: [S.kuhn2014],
  },
  {
    id: "dopamine-detox",
    topic: "myths",
    title: "Myth: a dopamine detox resets your brain",
    teaser: "The idea behind it helps. The name gets the science wrong.",
    minutes: 2,
    body: [
      "A dopamine detox or fast usually means cutting out phones, porn, sugar, and anything else enjoyable for a set time, to reset your dopamine.",
      "## What's off",
      "Dopamine isn't a fuel that runs low and refills when you stop using it. It's a teaching signal that tracks what to expect and what to go after. Boredom doesn't drain it, and avoiding things doesn't top it up.",
      "## What works anyway",
      "What a break does is remove cues and stop practicing the old response. Habit research shows that's how habits weaken: the cue shows up less often, and when it does, the old response isn't automatic anymore. That's ordinary learning, not a chemical reset, and it doesn't require cutting out everything you enjoy.",
    ],
    takeaway: "You can't drain or refill dopamine. Removing cues and practicing a different response is what actually changes a habit.",
    sources: [S.schultz2016, S.wood2016],
  },
  {
    id: "ninety-days",
    topic: "myths",
    title: "Myth: it takes exactly 90 days",
    teaser: "How long habits really take, from a study that measured it.",
    minutes: 2,
    body: [
      "Fixed numbers are popular: 21 days to build a habit, 90 days to reset. Phillippa Lally's team at University College London measured it.",
      "## What they found",
      "96 people picked a new daily behavior and logged it for 12 weeks. The time until it felt automatic varied from 18 days to 254 days. The middle of the range was 66 days. Simpler behaviors settled in faster than harder ones.",
      "## Missing a day",
      "Missing one day didn't meaningfully set people back. Their progress continued from roughly where it was.",
      "## What this means for you",
      "There's no finish line where the brain flips. Change is gradual and uneven, it varies a lot by person, and a single bad day doesn't erase it.",
    ],
    takeaway: "Habit change took anywhere from about 3 weeks to 8 months. A missed day didn't reset anyone.",
    sources: [S.lally2010],
  },
  {
    id: "one-slip",
    topic: "myths",
    title: "Myth: one slip means starting over",
    teaser: "The thought that turns a lapse into a relapse.",
    minutes: 3,
    body: [
      "Alan Marlatt, who developed relapse prevention, separated a lapse (a single slip) from a relapse (going back to the old pattern). What decides which one happens is often what you think right after the slip.",
      "## The abstinence violation effect",
      "After a lapse, many people think: I've blown it, I have no willpower, I might as well keep going. Marlatt called this the abstinence violation effect. Blaming yourself completely and expecting failure makes a full relapse more likely.",
      "## A different reading",
      "A lapse is information: what was the situation, how were you feeling, what would help next time? Relapse prevention treats change as a process with ups and downs, not a streak that's either perfect or worthless.",
      "## Reset counters",
      "A day counter going back to zero doesn't undo what you've learned or practiced. The skills are still there.",
    ],
    takeaway: "A slip is one event. The \"I've blown it\" thought afterward does more damage than the slip itself.",
    tryIt: { skill: "thoughtCheck", label: "Practice answering \"I already blew it\"" },
    sources: [S.witkiewitz2004],
  },
  {
    id: "willpower",
    topic: "myths",
    title: "Myth: willpower is a tank that runs out",
    teaser: "One of psychology's best-known ideas didn't survive a big retest.",
    minutes: 2,
    body: [
      "For years, the popular idea was ego depletion: self-control draws on a limited supply, so using it on one task leaves less for the next.",
      "## The retest",
      "In 2016, 23 labs ran the same preregistered experiment with over 2,000 people. The effect was close to zero. That doesn't settle every question about self-control, but the simple tank idea is much weaker than it looked.",
      "## What works better than willpower",
      "Habit research points away from willpower altogether. People who seem disciplined mostly arrange their lives so they face fewer temptations: fewer cues, more friction in front of the old habit, a plan decided in advance.",
    ],
    takeaway: "Self-control isn't a fuel gauge. Setting up your surroundings and plans does more than trying harder.",
    tryIt: { skill: "changeScene", label: "Practice changing the scene" },
    sources: [S.hagger2016, S.wood2016],
  },
  {
    id: "white-bear",
    topic: "myths",
    title: "Myth: just don't think about it",
    teaser: "The white bear experiment, and why pushing thoughts away backfires.",
    minutes: 2,
    body: [
      "Daniel Wegner asked people to talk through their thoughts for five minutes, with one rule: don't think about a white bear. They mentioned it more than once a minute anyway.",
      "## The rebound",
      "Afterward, when they were allowed to think about it, the people who had been suppressing thought about the white bear more than people who were never told to avoid it. Pushing a thought away kept it close by.",
      "## What this means for you",
      "Fighting an urge in your head (don't think about it, don't think about it) tends to keep it front and center. Skipping the argument and turning to something that occupies your hands and attention works with how the mind behaves instead of against it.",
    ],
    takeaway: "Trying not to think about something makes it come back. Don't argue with it. Give your hands and attention something else.",
    tryIt: { skill: "move", label: "Practice two minutes of movement" },
    sources: [S.wegner1987],
  },
  {
    id: "addiction-label",
    topic: "myths",
    title: "Is it an addiction?",
    teaser: "What the diagnosis manuals say, and why the label matters less than you'd think.",
    minutes: 3,
    body: [
      "Researchers still disagree on whether compulsive porn use should be called an addiction.",
      "## What the manuals say",
      "The World Health Organization's ICD-11 includes compulsive sexual behaviour disorder (code 6C72). It describes a persistent pattern, over six months or more, of failing to control intense sexual urges, which causes marked distress or problems in daily life. ICD-11 classes it as an impulse control disorder, not an addiction. The American DSM-5 doesn't include a matching diagnosis.",
      "## Feeling addicted",
      "Studies by Joshua Grubbs and colleagues found that how addicted people feel is strongly linked to whether their use conflicts with their own moral or religious values, and not only to how much they watch. ICD-11 also notes that distress coming only from moral disapproval isn't enough for the diagnosis.",
      "## Why that's not a reason to dismiss it",
      "This doesn't mean the struggle isn't real. A habit that clashes with your values causes real distress, and wanting to live by your values is a good reason to change. The skills that help are the same whatever you call it.",
    ],
    takeaway: "Experts disagree on the label. You don't need a diagnosis to want to change, and the same skills help either way.",
    sources: [S.kraus2018, S.grubbs2015, S.grubbs2019],
  },
  {
    id: "withdrawal",
    topic: "myths",
    title: "Myth: quitting brings a withdrawal 'flatline'",
    teaser: "A trial tested a week without porn. Here's what happened.",
    minutes: 2,
    body: [
      "Recovery forums often warn of withdrawal when you stop: a 'flatline' of low mood, no energy and no interest, said to last weeks.",
      "## What a trial found",
      "In 2023 researchers randomly assigned 176 students who watched porn at least three times a week to either stop for 7 days or carry on as usual. Each night they rated craving, mood and withdrawal-type symptoms. The group that stopped didn't report more withdrawal symptoms than the group that kept watching.",
      "## The one exception",
      "In an exploratory analysis, people with both very frequent use and high problem scores showed more craving while abstaining. The authors say to treat that with caution.",
      "## What this means for you",
      "Expect urges, especially at your usual times and places, and maybe stronger ones if your use has been very frequent. That's cue-driven craving, which the skills in this course are built for. There's no evidence you need to brace for a set period of feeling flat.",
    ],
    takeaway: "In a randomized trial, a week without porn didn't cause withdrawal symptoms. Expect urges, not a 'flatline'.",
    sources: [S.fernandez2023],
  },
  {
    id: "testosterone",
    topic: "myths",
    title: "Myth: abstinence gives you a testosterone surge",
    teaser: "Where the 'day 7 peak' came from, and why it doesn't hold up.",
    minutes: 2,
    body: [
      "A popular claim says testosterone jumps by about 45 percent after 7 days without ejaculating, and that this is where 'superpowers' come from.",
      "## Where it came from",
      "The figure traces to a small study of 28 men published in 2003. It reported a brief peak on day 7 that dropped back afterward, not a lasting rise. The journal has since retracted the paper (the reason given was duplicate publication), so it can't be relied on.",
      "## What's left",
      "No good study shows that quitting porn or masturbation gives you lasting hormonal 'superpowers'. People do report feeling more energy or confidence, but those reports can't be separated from expectations and from other changes people make at the same time, like sleeping more or exercising.",
      "## Why it matters",
      "Change built on a promised reward that doesn't arrive tends to fall apart. Better reasons hold up: your own values, sleep, time back, and feeling like yourself.",
    ],
    takeaway: "The testosterone claim rests on one small, retracted study that found only a brief peak. Quit for your own reasons, not for a promised surge.",
    sources: [S.jiang2003],
  },
  {
    id: "your-goal",
    topic: "myths",
    title: "Porn, masturbation and your goal",
    teaser: "Why the goal you set matters, and why it's yours to set.",
    minutes: 2,
    body: [
      "Some recovery communities treat masturbation as part of the problem and ask people to quit both at once.",
      "## What the research says",
      "There's no good evidence that masturbation itself harms physical or mental health. Sexual desire is normal, and having it isn't a sign that anything is wrong with you.",
      "## Why the goal matters",
      "The wider the goal, the more ways there are to 'break' it. Each break can set off the 'I already blew it' spiral and the shame that tends to feed the next slip. A clear, specific goal is easier to keep and easier to recover from.",
      "## It's your call",
      "Your values, including faith, are good reasons to set a wider goal if that's what you want. The point is to choose it deliberately, for your own reasons, rather than because a forum said so. Many people start with porn alone and decide the rest later.",
    ],
    takeaway: "Masturbation isn't shown to be harmful. Set a goal you chose for your own reasons, and keep it clear enough to recover from a slip.",
    sources: [S.grubbs2019, S.witkiewitz2004],
  },
  {
    id: "habit-loop",
    topic: "habits",
    title: "Habits run on context",
    teaser: "Why you do it in the same place, at the same time, without deciding to.",
    minutes: 3,
    body: [
      "Wendy Wood studies habits at the University of Southern California. In her research, a large share of what people do each day is repeated in the same place, at roughly the same time, often while thinking about something else.",
      "## How a habit works",
      "Repeat an action in the same context and get a reward, and the context starts to trigger the action directly. After enough repetition, the habit doesn't need your goals anymore. It runs even when you've decided you don't want it. That's why good intentions alone often don't hold.",
      "## What changes habits",
      "The research points to the context, not willpower:",
      "Friction. Small barriers matter: the phone charging in another room, a blocker you have to turn off, no screens in bed.",
      "New contexts. Moves, new routines, and changed schedules break the cues. That's a good time to build a new pattern.",
      "A replacement. Repeating a different response to the same cue gives the cue somewhere else to go.",
    ],
    takeaway: "Habits are triggered by places, times, and moods. Changing the setup beats relying on willpower.",
    tryIt: { skill: "changeScene", label: "Practice changing the scene" },
    sources: [S.wood2016],
  },
  {
    id: "if-then",
    topic: "habits",
    title: "If-then plans: deciding in advance",
    teaser: "One of the most tested tools in behavior change.",
    minutes: 2,
    body: [
      "An if-then plan links a specific situation to a specific action: If I'm in bed and reach for my phone, then I put it on the charger across the room.",
      "## The evidence",
      "Peter Gollwitzer and Paschal Sheeran pooled 94 studies with more than 8,000 people. Making if-then plans had a medium-to-large effect on reaching goals compared with only setting the goal.",
      "## Why it works",
      "The decision is made ahead of time, while you're calm. When the situation arrives, the plan is already linked to it, so you don't have to argue with yourself in the moment.",
      "## Make yours better",
      "Be specific about the situation (when, where, what you're feeling). Pick an action you can do in under a minute. Write it down.",
    ],
    takeaway: "Deciding \"if this, then that\" in advance is one of the best-supported ways to follow through.",
    sources: [S.gollwitzer2006],
  },
  {
    id: "meditation-evidence",
    topic: "mind",
    title: "What meditation can and can't do",
    teaser: "An honest look at the evidence, without the hype.",
    minutes: 2,
    body: [
      "Madhav Goyal and colleagues at Johns Hopkins reviewed 47 trials with about 3,500 people to see what meditation programs do for stress and well-being.",
      "## What they found",
      "Mindfulness programs gave moderate improvements in anxiety, depression, and pain. Evidence for general stress and quality of life was weaker. Meditation wasn't better than other active treatments such as exercise or therapy.",
      "## What this means for you",
      "Meditation is a useful tool, not a cure. Its value for urges is mainly the skill it trains: noticing what's happening in your mind and body without reacting right away. A few minutes counts.",
    ],
    takeaway: "Meditation helps modestly with anxiety and low mood. Its real value here is learning to notice before you react.",
    tryIt: { skill: "bodyScan", label: "Try a short body scan" },
    sources: [S.goyal2014],
  },
  {
    id: "self-compassion",
    topic: "mind",
    title: "Being hard on yourself doesn't help",
    teaser: "What happened when people were kind to themselves after failing.",
    minutes: 2,
    body: [
      "Many people believe being tough on themselves keeps them in line. Juliana Breines and Serena Chen at UC Berkeley tested it.",
      "## The study",
      "Students did poorly on a difficult test. Some were then encouraged to be understanding toward themselves about it; others got a self-esteem boost or nothing. Given the chance to study before a retest, the self-compassion group studied longer than the others.",
      "## Why it works",
      "Harsh self-criticism makes mistakes feel threatening, so people avoid looking at them. Kindness makes it safe to look at what went wrong and try again. Being kind to yourself isn't letting yourself off the hook. It makes improvement easier.",
    ],
    takeaway: "Self-compassion after a setback leads to more effort to improve, not less.",
    tryIt: { skill: "selfCompassion", label: "Practice the self-compassion script" },
    sources: [S.breines2012],
  },
  {
    id: "slow-breathing",
    topic: "mind",
    title: "Why slow breathing calms you down",
    teaser: "What happens in your body when you breathe out slowly.",
    minutes: 2,
    body: [
      "A systematic review by Andrea Zaccaro and colleagues looked at studies of slow breathing: well below the usual 12 to 20 breaths a minute, often around six.",
      "## What they found",
      "Slow breathing was linked to more activity in the calming (parasympathetic) side of the nervous system and greater heart rate variability, along with feeling more relaxed and alert and less anxious. The authors note that the studies are small and more research is needed.",
      "## How to use it",
      "Box breathing (four seconds in, hold, out, hold) works out to under four breaths a minute. It's simple enough to do mid-urge, and counting gives your mind something to hold onto.",
      "## Cyclic sighing",
      "A 2023 trial compared four daily 5-minute practices over a month. Cyclic sighing (a breath in, a short second breath in, then a long slow breath out) raised positive mood more than mindfulness meditation did, and lowered breathing rate. It's one early study, and a later attempt to repeat it didn't find the same mood effect, so treat it as promising. Breathe in the app offers both patterns: use whichever you'll actually do.",
    ],
    takeaway: "Slow breathing shifts the body toward calm. The evidence is early but consistent. Five minutes a day is a reasonable dose.",
    tryIt: { skill: "boxBreathing", label: "Practice slow breathing" },
    sources: [S.zaccaro2018, S.balban2023],
  },
];

/** Coping skills in Explore: why each works, in plain words. Practice runs the same exercises the Urge button uses. */
export const COPING: { id: SkillId; why: string; when: string; source?: Source }[] = [
  { id: "boxBreathing", why: "Slow breathing shifts the body toward its calming system, and counting gives your mind something to hold.", when: "When you feel wound up or restless.", source: S.zaccaro2018 },
  { id: "move", why: "Getting up and moving breaks the scene and burns off restlessness. Short bursts of exercise lower cravings in research on quitting other habits.", when: "When you're alone, in bed, or stuck in place." },
  { id: "delay", why: "Urges come with a feeling of now. Waiting 10 minutes before deciding anything breaks that, and gives you time to change the situation.", when: "When the urge feels too strong to sit with." },
  { id: "changeScene", why: "Habits are triggered by places and situations. Leaving the place removes the cue.", when: "When you're in the spot where it usually happens.", source: S.wood2016 },
  { id: "reachOut", why: "Talking to someone interrupts the habit and lowers stress, one of the main craving triggers.", when: "Late at night, or when you feel alone with it.", source: S.sinha2008 },
  { id: "thoughtCheck", why: "Thoughts like \"just once\" or \"I already blew it\" make a slip more likely. Spotting them takes away some of their pull.", when: "When you notice yourself bargaining.", source: S.witkiewitz2004 },
  { id: "selfCompassion", why: "Kindness after a setback leads to more effort to improve, not less.", when: "After a slip or a rough day.", source: S.breines2012 },
  { id: "bodyScan", why: "A short scan trains noticing what's happening in your body before you react.", when: "When stress builds up, or before sleep.", source: S.goyal2014 },
];

export interface Media {
  kind: "video" | "podcast" | "study";
  title: string;
  /** Speaker and channel, or the citation for a study. */
  who: string;
  /** Running time, where it could be confirmed. Studies have none. */
  minutes?: number;
  why: string;
  /** What to keep in mind: limits of the evidence, or where the source overstates. */
  note?: string;
  href: string;
}

const pmc = (id: string) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${id}/`;

/**
 * Talks, episodes and free full-text studies. Every link was checked to exist (YouTube oEmbed,
 * the page itself, or an index where the site blocks automated checks), and every speaker is
 * the researcher behind the work or a recognized expert in it. Notes flag where a source says
 * more than its evidence supports.
 */
export const MEDIA: Media[] = [
  // Videos
  {
    kind: "video",
    title: "Dopamine jackpot! The science of pleasure",
    who: "Robert Sapolsky, Stanford neuroscientist · FORA.tv",
    minutes: 5,
    why: "A short, funny explanation of why dopamine tracks anticipation, and why \"maybe\" is so powerful.",
    href: "https://www.youtube.com/watch?v=axrywDP9Ii0",
  },
  {
    kind: "video",
    title: "The difference between a \"like\" and a \"want\"",
    who: "Kent Berridge, University of Michigan neuroscientist · Neurocracy",
    minutes: 16,
    why: "The researcher who discovered the wanting and liking split explains it himself, in plain words.",
    href: "https://www.youtube.com/watch?v=RZIUCuTTEjs",
  },
  {
    kind: "video",
    title: "Delight, desire, and dread: generators in the brain",
    who: "Kent Berridge · Cornell University lecture",
    minutes: 79,
    why: "The full lecture version, for when you want the depth: the experiments behind wanting vs liking and what they mean for addiction.",
    note: "A university lecture. Some parts are technical.",
    href: "https://www.youtube.com/watch?v=hrf8FlVoR_I",
  },
  {
    kind: "video",
    title: "Why do our brains get addicted?",
    who: "Nora Volkow, director of the US National Institute on Drug Abuse · TEDMED",
    minutes: 16,
    why: "Brain imaging of how dopamine and the brain's self-control areas change with addiction, using overeating as the example.",
    note: "About drugs and food rather than porn. She presents addiction as a brain disease; that's the mainstream view in addiction medicine, though some researchers see it as a form of learning instead.",
    href: "https://www.youtube.com/watch?v=Mnd2-al4LCU",
  },
  {
    kind: "video",
    title: "The secret habits that control your life",
    who: "Wendy Wood, USC psychologist · Big Think",
    minutes: 6,
    why: "How habits run on cues and context, and why changing your surroundings beats willpower.",
    href: "https://www.youtube.com/watch?v=Ywec1MbeQDk",
  },
  {
    kind: "video",
    title: "How to harness your inner voice",
    who: "Ethan Kross, University of Michigan psychologist · TED",
    minutes: 13,
    why: "Talking to yourself by name, like a friend would, calms the spiral of negative self-talk. Useful after a slip.",
    href: "https://www.youtube.com/watch?v=xb0nLpdWttA",
  },
  {
    kind: "video",
    title: "Chatter",
    who: "Ethan Kross · Talks at Google",
    minutes: 38,
    why: "The longer version: the research on self-distancing and other tools for getting unstuck from your own thoughts.",
    href: "https://www.youtube.com/watch?v=jezPMP_ODZk",
  },
  {
    kind: "video",
    title: "The space between self-esteem and self-compassion",
    who: "Kristin Neff, psychologist · TEDx",
    minutes: 19,
    why: "Why self-compassion holds up after failure when self-esteem doesn't.",
    href: "https://www.youtube.com/watch?v=IvtZBUSplr4",
  },
  {
    kind: "video",
    title: "The three components of self-compassion",
    who: "Kristin Neff · Greater Good Science Center, UC Berkeley",
    minutes: 6,
    why: "A short, practical breakdown: kindness, common humanity, and mindfulness.",
    href: "https://www.youtube.com/watch?v=11U0h0DPu7k",
  },

  // Podcasts
  {
    kind: "podcast",
    title: "Men who use the least porn have the most porn problems",
    who: "Sex and Psychology Podcast, Justin Lehmiller with psychologist Joshua Grubbs",
    minutes: 28,
    why: "The researcher behind the moral incongruence studies on why feeling addicted and how much you watch don't always line up.",
    note: "The title overstates it: the research finds moral conflict predicts feeling addicted, often more than amount watched. The page carries sponsor ads.",
    href: "https://www.sexandpsychology.com/blog/podcast/episode-186-men-who-use-the-least-porn-have-the-most-porn-problems/",
  },
  {
    kind: "podcast",
    title: "\"Out of control\" sex: compulsive sexual behavior disorder",
    who: "Sex and Psychology Podcast, with Joshua Grubbs",
    why: "What the ICD-11 diagnosis means, how it differs from moral distress, what \"too much\" means, and what treatment looks like.",
    note: "The description says most cases trace back to shame or moral conflict; that's the guest's reading of the research, not a settled figure. The page carries sponsor ads.",
    href: "https://www.sexandpsychology.com/blog/podcast/episode-187-out-of-control-sex-compulsive-sexual-behavior-disorder/",
  },
  {
    kind: "podcast",
    title: "How the science of habits can help us keep our resolutions",
    who: "Speaking of Psychology, American Psychological Association, with Wendy Wood",
    minutes: 34,
    why: "Why habits are hard to break, and the practical changes that help, from the field's leading habit researcher.",
    href: "https://www.apa.org/news/podcasts/speaking-of-psychology/behavioral-habits",
  },
  {
    kind: "podcast",
    title: "Creatures of habit",
    who: "Hidden Brain, with Wendy Wood",
    why: "How habits really work, and why friction and cues matter more than willpower.",
    note: "A few figures in the episode, like how long habits take, come from single studies.",
    href: "https://hiddenbrain.org/podcast/creatures-of-habit/",
  },
  {
    kind: "podcast",
    title: "Befriending your inner voice",
    who: "Hidden Brain, with Ethan Kross",
    minutes: 51,
    why: "How negative self-talk gets stuck in loops, and the research-tested ways to step back from it.",
    note: "Later in the episode some points rest on one or two studies.",
    href: "https://hiddenbrain.org/podcast/you-2-0-befriending-your-inner-voice/",
  },
  {
    kind: "podcast",
    title: "Being kind to yourself",
    who: "Hidden Brain, with Kristin Neff",
    why: "Why harsh self-criticism backfires, and how self-compassion makes it easier to own mistakes.",
    note: "Much self-compassion research is correlational. The experiments support the main point; some broader claims go further than the evidence.",
    href: "https://hiddenbrain.org/podcast/being-kind-to-yourself/",
  },
  {
    kind: "podcast",
    title: "Kristin Neff on the power of self-compassion",
    who: "Greater Good Science Center, UC Berkeley",
    minutes: 24,
    why: "A shorter conversation on the same research, with the three parts of self-compassion explained.",
    note: "Recorded in 2012. Links to health behaviors are presented more firmly than the research then showed.",
    href: "https://greatergood.berkeley.edu/podcasts/item/kristin_neff_on_the_power_of_self_compassion",
  },

  // Studies, free to read in full
  {
    kind: "study",
    title: "Can pornography be addictive? An fMRI study of men seeking treatment",
    who: "Gola et al. (2017), Neuropsychopharmacology",
    why: "28 men seeking help for porn use and 24 without problems were scanned. The groups differed in how the brain's reward area reacted to cues that signaled an erotic picture was coming, not to the pictures themselves. Wanting, not liking.",
    note: "Small, men only, one point in time: it shows a link, not a cause.",
    href: pmc("5561346"),
  },
  {
    kind: "study",
    title: "Liking, wanting, and the incentive-sensitization theory of addiction",
    who: "Berridge & Robinson (2016), American Psychologist",
    why: "The researchers' own review of two decades of work on wanting vs liking. Readable for a scientific paper.",
    href: pmc("5171207"),
  },
  {
    kind: "study",
    title: "Compulsive sexual behaviour disorder in the ICD-11",
    who: "Kraus et al. (2018), World Psychiatry",
    why: "Two pages: the official definition, what counts and what doesn't, and why it's classed as an impulse control disorder.",
    href: pmc("5775124"),
  },
  {
    kind: "study",
    title: "Meditation programs for psychological stress and well-being",
    who: "Goyal et al. (2014), JAMA Internal Medicine",
    why: "47 trials pooled: what meditation reliably helps (anxiety, depression, pain) and where the evidence is thin.",
    href: pmc("4142584"),
  },
  {
    kind: "study",
    title: "Dopamine reward prediction error coding",
    who: "Schultz (2016), Dialogues in Clinical Neuroscience",
    why: "Why dopamine fires at the cue rather than the reward, from the researcher who recorded it.",
    note: "Technical in places.",
    href: pmc("4826767"),
  },
  {
    kind: "study",
    title: "Chronic stress, drug use, and vulnerability to addiction",
    who: "Sinha (2008), Annals of the New York Academy of Sciences",
    why: "How stress changes the brain's reward and self-control systems and raises the risk of relapse.",
    note: "About drugs; the stress findings are the relevant part. Technical.",
    href: pmc("2732004"),
  },
  {
    kind: "study",
    title: "How breath-control can change your life",
    who: "Zaccaro et al. (2018), Frontiers in Human Neuroscience",
    why: "A review of what slow breathing does to the nervous system and mood.",
    note: "The studies reviewed are small; the authors say more research is needed.",
    href: pmc("6137615"),
  },
  {
    kind: "study",
    title: "How are habits formed: modelling habit formation in the real world",
    who: "Lally et al. (2010), European Journal of Social Psychology",
    why: "The study that measured it: 18 to 254 days for a new habit to feel automatic, 66 in the middle, and a missed day didn't reset progress.",
    href: S.lally2010.href,
  },
  {
    kind: "study",
    title: "Psychology of habit",
    who: "Wood & Rünger (2016), Annual Review of Psychology",
    why: "The big-picture review of how habits form, why they outlast intentions, and what changes them.",
    href: S.wood2016.href,
  },
  {
    kind: "study",
    title: "Implementation intentions and goal achievement: a meta-analysis",
    who: "Gollwitzer & Sheeran (2006), Advances in Experimental Social Psychology",
    why: "94 studies showing that if-then plans help people follow through.",
    note: "Long. Free copy from the University of Konstanz.",
    href: "https://kops.uni-konstanz.de/bitstreams/d4f710b4-a505-49ef-a831-5b8d7675100b/download",
  },
  {
    kind: "study",
    title: "A multilab preregistered replication of the ego-depletion effect",
    who: "Hagger et al. (2016), Perspectives on Psychological Science",
    why: "23 labs, over 2,000 people: the \"willpower runs out\" effect came out close to zero.",
    href: S.hagger2016.href,
  },
];

export const MEDIA_KINDS: { id: Media["kind"]; label: string }[] = [
  { id: "video", label: "Watch" },
  { id: "podcast", label: "Listen" },
  { id: "study", label: "Read the studies" },
];

export const readById = (id: string) => READS.find((r) => r.id === id);
