# Urge Helper Product Plan

Dec 8, 2026 · @Daniel

## How to use this doc with Claude Code

This doc is the full build spec. The prompt below tells Claude Code to treat it as the source of truth.

1. Export this doc as Markdown (Export menu at the top).
2. Create a new empty folder for the project, add a `docs` folder, and save the export as `docs/SPEC.md`.
3. Open Claude Code in that folder and paste the prompt from the "Claude Code build prompt" section below.
4. Claude Code plans first and stops after each milestone. Review each one before saying "continue."
5. Visual design references aren't included yet. When you have them, save screenshots in `docs/design/` and tell Claude Code: "Read docs/design/ and do the restyle pass described in SPEC.md."

If you change this doc later, export again and overwrite `docs/SPEC.md` so Claude Code always works from the latest version.

## Context: how we got here

**Version 1 failed.** The original urgehelper.com was a "help me now" panic sequence. About 130 people viewed it, 14 clicked the first button, and all of them left within a minute. It also didn't reliably work for Daniel himself. Conclusion: an in-the-moment sequence alone is the wrong core. Research agrees: in-the-moment interventions don't yet have solid evidence of working on their own.

**What competitors showed.**

- QUITTR proves people will pay. Its flow: quiz, then a scary "dependency score," a pledge, an 80%-off offer with a countdown, and a 3-day trial. Its panic button turns on the front camera. It has an AI coach, a blocker, a forum, and referrals. It shows 38.3K ratings averaging 4.7, but its 1,287 written reviews average 1.9, with most complaints about the hard-sell funnel and billing.
- NoFap.io is free, needs no account, and offers 4 tools (4-7-8 breathing, reasons, quotes, a 5-minute "Ride the Wave" timer). It has 50 ratings. It's essentially a breathing-tool app, and breathing-tool apps have the worst long-term retention in real-world data.
- No public evidence or user feedback shows that panic buttons themselves work.

**Decisions Daniel made.**

- Rebuild completely: a 180, not a reskin. It starts as a website (installable web app), not a native app.
- Follow the science and trace what therapy actually does, rather than inventing a sequence.
- The course length is set at signup from the user's answers, and the course adapts as the user progresses ("grows when you grow").
- The urge tool is a review of skills already practiced in the course, to retrain habits, not motivational filler.
- After the course comes a maintenance phase with check-ins and proven exercises like mindfulness.
- Draw on the best behavioral addiction research overall (porn, gambling, smoking, substances), not one study. Watch for weak spots: the strongest program lost 89% of users, and one ACT trial was mostly men from one church.
- Pricing is undecided. Public copy makes no promise that it is free (December 2026).
- The physical NFC token is the revenue product ("our meal ticket"), but it's not in the web app's first build.
- No community posts for now.
- Privacy first: no account, data stays on the device.
- It must not look or read like it was made by AI (see the build prompt).

**What the rest of this doc contains.** The science foundation, product architecture, brand rules, every page, onboarding and plan rules, the full course (all 6 modules, every session, written out), the daily loop, the urge review tool, the slip protocol, maintenance and boosters, the skills library, every setting, notifications, safety and privacy, the token (later), the business model and metrics, the build plan, open questions, and sources.

## Claude Code build prompt

Copy everything in the box below into Claude Code.

```text
You are building Urge Helper (urgehelper.com): a free, private, installable web app
that helps adults quit or cut back on porn through a science-based, adaptive course.

SOURCE OF TRUTH
- Read docs/SPEC.md completely before writing any code. It is the full product spec.
- Every feature, rule, setting, notification, and all course text come from SPEC.md.
  Do not invent features, copy, statistics, testimonials, or user counts.
- Course content (every module, session, exercise, reflection question, booster) must
  be moved from SPEC.md into content files word for word. Do not rewrite or "improve" it.
- If something in the spec is unclear or conflicts, stop and ask me. Don't guess.

SCOPE FOR THIS BUILD (v1)
In: landing page, science page, age gate, 8-screen onboarding with plan generation,
Today, morning and evening check-ins, the full course for all three tracks
(Light, Standard, Intensive) with adaptive rules, the urge review tool, the slip
protocol, the skills library with practice modes, Progress, My plan, Learn library,
Help and safety, Settings (every toggle in the spec), maintenance phase and boosters,
notifications (web push after home-screen install), data export and delete.
Out: accounts, any server-side user data (two narrow exceptions in SPEC.md: the
reminder push service and opt-in anonymous event counts), the NFC token and store, the native app,
community features, payments, AI chat. Leave clean extension points for the token
route (/app/t/[code]) but don't build it.

STACK
Next.js (App Router) + TypeScript (strict), Tailwind CSS with design tokens from the
Brand section, PWA (installable, works fully offline), IndexedDB via Dexie for all
user data on the device, course content as typed JSON or MDX files in /content,
Vitest for logic, Playwright for key flows, deploy target Vercel. Ask before adding
any other dependency. No analytics except privacy-friendly anonymous page counts,
and no third-party trackers, pixels, or fonts loaded from trackers.

LOGIC THAT MUST BE EXACT (write unit tests for each)
- Plan generation from intake (track, module weights, reordering, daily time).
- Course calendar for each track, including practice weeks, apply days, weekly
  reviews, pause and resume.
- Adaptive rules (lapse-triggered reviews and slowdowns, early finish, re-entry,
  reminder retiming, skill ordering, value-conflict lessons, faith content).
- Counters: practice streak (slips don't break it), total clean days (never resets),
  current run (shown small, never red).
- Urge review: step order, branches, escalation, per-skill success rates, exit taps.
- Maintenance warning signs and return offers.
- Every rule in "Exact data rules" (app day, clean/unknown days, run, streak,
  urge trend, skill score and exploration, insight thresholds, active-day window).
- Every fix in "Fixes found in review" (push service, storage persistence and
  install flow, discreet-mode timing, partner link, 4 a.m. day boundary).
- The anonymous event list exactly as specified: nothing else is ever sent, and
  nothing is sent before the user opts in. Local experiment assignment and a
  static flags file.
- Notification limits (max 3 a day, quiet hours, max 2 re-entry messages in a row).

ENGAGEMENT AND AESTHETICS (required)
- Build every rule in the "Design and engagement research" section of SPEC.md:
  progress that starts with the plan checked off, next-finish-line labels, designed
  end screens, module title cards, varied exercise formats, guided audio, meaningful
  motion, personal insight cards, the weekly card, and rotating content.
- Respect its "lines we don't cross" list exactly. No random rewards, loss threats,
  countdowns, or feeds, even if they would raise engagement.
- Landing page: under 1.5 s load on 4G, under 120 words above the fold, a real app
  screenshot, one Start button that goes straight into intake.
- Build the "Experience direction" section of SPEC.md: two moods (bright course
  world, quiet hard moments), the Voyage path, Milo as a Rive character, the
  celebration table, the component feel, and every image slot. Use geometric
  stand-ins in the palette until real art is added; keep the performance budgets.

DESIGN STATUS
Final visual references are not ready. Build a small design system first: tokens
(colors, type, spacing, radius, motion from the Brand section) and a set of
primitives (button, card, input, slider, tag picker, progress, sheet, screen
layout). Every screen must use only these, so a later restyle pass changes the look
in one place. When I add screenshots to docs/design/, you will do that restyle pass.

IT MUST NOT LOOK OR READ LIKE AI MADE IT. Hard rules:
Visual
- No purple, indigo, or blue-to-purple gradients. No gradients on text. No glow,
  glassmorphism, blurred blobs, or floating orbs.
- No generic hero (big centered headline, subtitle, two buttons, gradient behind).
- No three-column "feature cards with an icon on top" grid. No icon in every card.
- No emoji used as icons or decoration. No sparkle or magic-wand icons anywhere.
- No stock photos, no AI-generated images, no 3D illustrations.
- Don't use component-library defaults as-is (default shadcn look, default shadows,
  default rounded-everything). Use the spec's radii; the only "shadow" is the pressable bottom edge on buttons and tiles.
- Vary layout by purpose: the urge review is full-screen and nearly empty; lessons
  read like a well-set article; Progress uses plain, honest charts.
- Real typography: the rounded display face for headings, buttons and numbers, Inter for
  everything else, 17px body, 1.6 line height, comfortable line lengths
  (about 60-75 characters), proper hierarchy instead of bold everywhere.
- Every state designed: empty, loading, error, first-day (no data yet), offline.
Copy
- Use the spec's voice rules: short sentences, second person, plain words, calm.
- Never use: journey, empower, unlock your potential, transform, seamless, elevate,
  game-changer, dive in, "Let's get started!", "You've got this!" (except the one
  line the spec specifies), or exclamation marks in general.
- No filler microcopy ("Oops! Something went wrong"). Say what happened and what to do.
- No placeholder text or lorem ipsum anywhere, ever.
- No fake numbers, fake testimonials, fake ratings, or "join thousands of users."

SAFETY AND PRIVACY (non-negotiable)
- 18+ age gate; under-18 sees a supportive message and teen resources, no access.
- Never show explicit words on the home screen, notifications, or tab titles.
- Discreet mode on by default ("Helper" name, neutral icon).
- Crisis resources (988 in the US) where the spec says, and the distress rules exactly.
- All user data stays on the device. Export and permanent delete must work.
- The partner summary shares counts only, never lapses, triggers, or text.

QUALITY BAR
- Mobile first, one-thumb reachable, 48px minimum touch targets.
- WCAG 2.1 AA contrast in dark and light themes; full keyboard and screen-reader
  support; respect reduce-motion.
- The urge review must open in under 1 second from any screen, offline, with no login.
- Lighthouse 90+ on performance, accessibility, best practices, and PWA.

HOW TO WORK
1. First, read SPEC.md and reply with: your build plan by milestone, the data model
   (Dexie tables and fields), the route list, and any questions. Wait for my OK.
2. Build in this order, and stop after each milestone with a short summary and how
   to test it:
   M1 Project setup, design tokens and primitives, storage layer, PWA shell.
   M2 Landing, science page, age gate, onboarding and plan generation.
   M3 Today, check-ins, counters, course engine and calendar, content files for
      all modules and boosters.
   M4 Urge review tool and slip protocol.
   M5 Skills library, Progress, My plan, Learn library, Help.
   M6 Settings, notifications, maintenance phase, export and delete.
   M7 Polish: every state, accessibility, offline tests, Playwright flows.
3. Keep commits small with clear messages. Don't refactor unrelated code.
4. If you notice a gap or risk in the spec, flag it. Don't silently work around it.
```

## Summary

Urge Helper becomes a free, private web program that helps adults quit or cut back on porn by following what therapy does: measure, build motivation, map the pattern, change the environment, practice skills while calm, and keep the gains. The old "help me now" sequence is replaced by a personalized course plus a 60–90 second review tool for urges. Revenue comes later from a physical token, not subscriptions.

**Design principles**

1. **Science first.** Every feature maps to a method with published evidence, and the plan says how strong that evidence is.
2. **Built against dropout.** The best-tested online program lost 89% of participants. Every screen is short, and progress is visible from week 1.
3. **The work happens while calm.** Urges are hard to change in the moment. Skills are practiced beforehand so they're automatic later.
4. **No shame.** Slips are information, not failure. Total clean days never reset.
5. **Private by default.** No account required, data stays on the device, and nothing explicit appears on screen.
6. **Neutral on values.** The program works for religious and non-religious users, with optional faith content.
7. **Honest.** No fake urgency, no fear-based scores, no promises that "most users quit."

## Science foundation

The core is the structure of the best-tested online program for problematic porn use ([Hands-off](https://researchnow.flinders.edu.au/en/publications/hands-off-feasibility-and-preliminary-results-of-a-two-armed-rand/)): six modules built on motivational interviewing, CBT, and mindfulness, which cut problematic use sharply (d = 1.32) but lost 89% of users. Everything else is added either to fix dropout or because it has strong evidence in related addictions.

| Method | Evidence | Where it lives |
| --- | --- | --- |
| CBT: chain analysis, thought work | Strongest for problematic porn use and gambling ([meta-analysis](https://pubmed.ncbi.nlm.nih.gov/40126561/), [gambling](https://pmc.ncbi.nlm.nih.gov/articles/PMC8997228)) | Course modules 2 and 5, slip protocol |
| Motivational interviewing | Part of the tested Hands-off program | Intake, module 1 |
| Changing the situation | Standard relapse prevention: leave the place, put distance between you and the device, start something else | Module 4, urge session, daily practice |
| ACT: values and acceptance | Small trials, promising ([trial](https://pubmed.ncbi.nlm.nih.gov/27157029/)) | Module 1, values cards |
| Environment and cue control | Standard relapse prevention; paired with self-exclusion in gambling trials ([trial](https://clinicaltrials.gov/study/NCT06099522)) | Module 3 |
| If-then plans | Medium-to-large effect across 94 studies ([review](https://www.socmot.uni-konstanz.de/sites/default/files/Gollwitzer_Oettingen_11_Planning_Goal_Striving.pdf)) | Modules 3–4, review tool |
| Exercise for cravings | Strong for cravings when quitting cigarettes ([meta-analysis](https://pubmed.ncbi.nlm.nih.gov/22861822/)); applied by analogy | First step of the review tool |
| Self-compassion after slips | People with a strong "I already blew it" reaction relapse faster ([Marlatt](https://time.com/archive/6933047/why-falling-off-the-wagon-isnt-fatal)) | Slip protocol, streak design |
| Guidance and feedback | Guided programs had 12% higher completion ([meta-analysis](https://www.cambridge.org/core/journals/psychological-medicine/article/impact-of-guidance-on-intervention-adherence-in-computerised-interventions-for-mental-health-problems-a-metaanalysis/02990B48E8FEB565569640C54BF8E9F1)) | Automated feedback, optional partner |
| Continuing care | Supported, small effects ([review](https://pubmed.ncbi.nlm.nih.gov/33500871/)) | Maintenance phase |
| Moral incongruence | Value conflict inflates feelings of addiction ([APA](https://www.apa.org/news/press/releases/2020/02/religious-moral-porn-addiction)) | Intake profiling, shame-reduction content |
| Abstinence vs reduction goals | Both being tested in a trial ([PornLoS](https://real.mtak.hu/210288/1/2006-article-p854.pdf)) | Goal choice at intake |

**Not used:** in-the-moment "panic" interventions as the core, because their effectiveness is unproven ([review](https://www.pubmed.gov/34514668/)), and rewards for abstinence, because abstinence can't be verified. Practice is rewarded instead.

## Product architecture

A user moves through four phases in order. The review tool and slip protocol are available in every phase after intake.

1. **Intake (about 8 minutes, once).** A validated questionnaire, goals, risk map, and values. Output: a personal plan with a track length, pace, and module weights.
2. **Course (4, 6, or 10 weeks).** One short session a day plus morning and evening check-ins. Adapts to the user's logs.
3. **Maintenance (ongoing).** Light daily practice, a weekly check-in, a monthly re-score. Warning signs send the user back to the relevant module.
4. **Return path.** Any time the data shows things getting worse, the app offers a targeted module rather than starting over.

**Always available:** the urge review tool (60–90 seconds), the slip protocol, the skills library, and safety resources.

**Core loop, every day:** morning check-in, then the day's session, then logging urges if they happen, then the evening check-in. Total time on a normal day is about 12 minutes or less.

## Brand and visual system

The brand feels like a calm, private coach: warm, steady, never preachy, never hype. The app follows the device's light or dark setting. The course world is bright and playful; urge mode and the slip protocol are always dark and quiet (see Experience direction).

**Name:** Urge Helper (urgehelper.com). In discreet mode the home screen icon and browser tab read "Helper" with a neutral leaf icon.

**Voice rules**

- Short sentences, second person, plain words. "Stand up. Leave the room."
- Never shaming: say "slip," not "failure"; "urge," not "weakness."
- No hype, no fake urgency, no countdown timers on offers.
- Two tone options in settings: Gentle (default) and Direct.
- Never explicit. The word "porn" appears only in intake and lessons, never on the home screen or notifications.

**Colors**

| Role | Dark mode | Light mode | Use |
| --- | --- | --- | --- |
| Background | #0F1720 Night | #F6F4EF Paper | Page |
| Surface | #17222D Deep | #FFFFFF White | Cards |
| Text primary | #E8EEF2 | #1C2630 | Body |
| Text muted | #8A99A6 | #5C6B78 | Labels, hints |
| Primary: Tide | #3FB8A5 | #1F8A7A | Buttons, progress, the wave |
| Accent: Dawn | #E8B86B | #B9832F | Milestones, wins |
| Urge: Ember | #E07A5F | #B9523A | Urge button and review tool only |
| Calm: Mist | #7FA7C9 | #4A7598 | Mindfulness screens |

Rules: one primary action per screen in Tide; Ember is reserved for the urge button so it's instantly findable; never red for slips.

**Type:** a rounded bold display face for headings, buttons, and big numbers (Nunito ExtraBold or Baloo 2, picked in the design pass) and Inter for reading text, all free on Google Fonts. Body 17px, line height 1.6. Urge mode text at 28px or larger, one line at a time.

**Shape and space:** 16px corner radius on cards, 12px on buttons; 8px spacing grid; minimum touch target 48px; everything reachable with one thumb.

**Milo:** the mascot appears in onboarding, check-ins, lessons, and milestones. He is absent from urge mode to keep it minimal. Style: simple flat illustration, a small set of poses (welcome, thinking, celebrating, resting). Commission one illustrator for a consistent set of about 12 poses.

**Motion:** slow and calming. The breathing circle follows a slow cycle: 4 seconds in, 6 seconds out. All motion respects the device's reduce-motion setting.

**Icons:** Tabler outline icons, one stroke weight throughout.

## Design and engagement research

The course keeps people for the right reasons. This section keeps it from feeling boring. Each rule comes from a study or company data, labeled by how strong the evidence is. One line we don't cross: no tricks that work the way the habit itself works (random rewards, fake urgency, guilt, endless feeds).

Evidence labels: **Strong** = peer-reviewed and replicated. **Moderate** = peer-reviewed, single study or lab setting. **Industry** = company-reported data, not peer-reviewed, different product category.

| Finding | Evidence | Rule for Urge Helper |
| --- | --- | --- |
| People judge a site's visual appeal in about 50 milliseconds, and the judgment holds after longer viewing (Lindgaard 2006) | Strong | The landing page and Today must look right before anyone reads a word: one focal point, little clutter, strong type |
| Simple and familiar designs are rated most beautiful; unfamiliar layouts are rated uglier even when simple (Tuch 2012) | Moderate | Use familiar app patterns (bottom tabs, cards, sheets). Make it distinctive through type, color, illustration, and copy, not strange layouts |
| "Design look" was the most-mentioned factor in judging credibility, in 46% of comments (Stanford, 2,684 people) | Moderate (2002) | Visual polish is part of whether people trust the science. The landing and Science pages get the most design care |
| Better-looking interfaces are seen as easier to use (Kurosu 1995; Tractinsky r = 0.59); beauty excuses small problems, not big ones (NN/g) | Strong | Polish matters, but test usability separately, because good looks hide problems in testing |
| People read about 20–28% of the words on a page (Nielsen) | Moderate | Landing copy under 120 words above the fold. Lessons are chunked: a heading, short paragraphs, one key line set apart, the exercise visible without scrolling far |
| Mobile bounce probability rises 32% as load time goes from 1 to 3 seconds (Google) | Industry | Landing loads in under 1.5 seconds on 4G. No video backgrounds, few images, self-hosted fonts |
| A loyalty card with 2 free stamps on a 10-stamp card: 34% finished vs 19% with an empty 8-stamp card (Nunes and Drèze 2006) | Strong | Count onboarding as real progress: the course map starts with "Your plan" already checked off. It is real work, so this stays honest |
| People speed up as they near a reward; coffee-card buyers bought about 20% faster near the end (Kivetz 2006) | Strong | Always show the next close finish line: "2 sessions to finish Module 2," "3 days to your 14-day practice mark" |
| People value things they built themselves more (IKEA effect, Norton 2012) | Strong | The user's own words are the star: reasons, values, if-then plans, and their plan page are shown as theirs, in their words, with their name for each chain |
| Experiences are remembered by their peak and their end (Kahneman 1993) | Strong | Design every session's last screen and the urge review's win screen as deliberate high points. Never end on a form |
| Letting people use the product before signing up raised daily users about 20% (Duolingo) | Industry | "Start" goes straight into the first intake question. No account. Optional: a 60-second try on the landing page |
| 7-day-streak users were 2.4x more likely to return the next day; a milestone animation raised day-7 retention 1.7% (Duolingo) | Industry | Practice streak (never abstinence) with small milestone animations at 3, 7, 14, 30, 60, 100 days. Pausing protects it. Never a "you'll lose your streak" threat |
| Duolingo's coach mascot raised day-14 retention 7.2%, though some staff found it annoying (Duolingo) | Industry | Milo appears briefly at key moments and can be hidden (already in Settings). Never in urge mode |
| More frequent content updates predicted better adherence (Kelders 2012, 83 programs) | Moderate | Rotate content: daily line from the user's own reasons, a skill of the day, monthly boosters, and notification wording from a pool with no repeats within 14 days |

**What keeps it from feeling boring (build list)**

- **Chapters, not lists.** Each module has its own title card and illustration scene, like a chapter in a book, so moving to a new module feels like arriving somewhere new.
- **Varied exercise formats.** Card sorts, sliders, tap-to-build chains, short writing, timers, and guided audio. No two sessions in a row use the same format.
- **Guided audio.** Recorded voice for the urge session, body scan, and box breathing, with the option of text only.
- **Motion with meaning.** The wave fills as a check-in completes, a check mark draws itself when a session ends, a dawn-colored rise marks milestones. Short (under 600 ms), calm, and off with reduce-motion.
- **Personal insights.** After 2 weeks of data, a weekly card shows a real pattern from the user's own logs (for example, urges were weaker on days with 7+ hours of sleep). Only shown when the data supports it, and worded as a pattern, not a fact.
- **Your week card.** A clean weekly summary styled like a postcard. The user can save it as an image; it never contains explicit words.
- **Small feedback.** Tap states, light haptics where the device supports them, and optional soft sounds (off by default).

**Landing page and marketing rules**

- Above the fold: one-line promise, one real screenshot of the app, one Start button, one line on the science, one line on privacy. Nothing else.
- Show the real product, not abstract art, so it looks familiar and honest.
- No fake social proof. Once real outcomes exist, show real aggregate numbers with the sample size.
- One clear Start button repeated at the bottom; no pop-ups, no email capture.
- Measure with anonymous counts only: landing to intake start, intake finished, day-7 return. Test one change at a time.

**Lines we don't cross (even if they'd raise engagement)**

- No random or surprise rewards, loot, or spin mechanics. Unpredictable rewards are a core driver of compulsive use, so they don't belong in an addiction product.
- No loss threats ("Don't lose your streak"), countdowns, or guilt notifications.
- No infinite feeds or autoplay.
- No more than 3 notifications a day (already set).

## Experience direction: the Duolingo feel

Goal: Urge Helper should feel like a game you want to open, not a medical app. We borrow Duolingo's principles, not its look: no owl, no Duolingo green, no Feather font, no copied characters or screens.

**Two moods, on purpose**

- **The course world** (Today, Course, Progress, lessons, check-ins): bright, playful, rewarding. Characters, illustrated scenes, celebrations, sound if turned on.
- **Hard moments** (urge review, slip protocol, Help): dark, quiet, no characters, no celebration effects. Switching into this mood should feel like stepping into a safe, calm room.

**What we borrow and why**

| Duolingo principle | What it does | Our version |
| --- | --- | --- |
| One path instead of a menu of lessons | No decisions about what to do next; progress is visible as a line you move along | The Voyage path on the Course tab (below) |
| Illustrations built from a few rounded shapes | Fast to make, clear at small sizes, friendly, consistent | Our own world built from rounded rectangles, circles, and rounded triangles; no sharp points |
| Characters that react | The app feels alive and responds to what you do | Milo reacts to sessions, check-ins, and milestones (never in hard moments) |
| Celebrations at milestones | Milestone animations measurably raised retention | Designed celebration moments, listed below |
| Chunky, pressable buttons and big tap targets | Every tap feels physical and satisfying | Component specs below |

Known criticism of Duolingo's single path: it removed choice, and some users disliked that. So our Learn library and Skills library stay fully open for anyone who wants to choose freely.

**What we don't borrow:** no guilt-tripping mascot, no leaderboards or leagues (comparison and competition), no hearts or lives that punish mistakes, no gems or in-app currency (Reframe was criticized for coins that gate content), no paid streak repairs.

### The world: a voyage from night to dawn

The theme ties together the brand's existing pieces (Tide, Dawn, the wave). The course is a voyage along a coast, starting at night and ending at dawn. Each module is a place.

| Module | Place | Idea |
| --- | --- | --- |
| 1. Why change | The Lighthouse | Your reasons light the way |
| 2. Map your pattern | The Chart Room | Mapping the currents that pull you |
| 3. Change your environment | The Harbor | Securing the boat before the storm |
| 4. Skills while calm | The Breakwater | Getting out of rough water fast |
| 5. Thoughts that lead back | The Fog Bank | Seeing clearly through fog |
| 6. Your long-term plan | Open Water at Dawn | Setting your own course |
| Maintenance | The Coastline | Regular check-ins along a coast you know |

**Milo, redesigned for this world:** a small sea otter (otters float calmly on their backs). Built from the same rounded shapes. Personality: steady, warm, a little funny, never disappointed in you. About 12 poses: hello wave, idle float, blink, thinking, reading, small cheer, big cheer, resting, pointing, paddling, holding a lantern. Milo never looks sad or let down at the user, because guilt is what this program is built to avoid.

### The Voyage path (Course tab)

- A vertical, gently winding path. Scrolling up moves from night toward dawn: the background is an illustrated sky in flat color bands, not a CSS gradient.
- Node types: session (round buoy), apply day (small flag), weekly review (mini lighthouse), Intensive practice week (shells), module start (the place's island card).
- Node states: done (Dawn gold, filled), current (gently bobbing, Milo floating beside it), upcoming (outlined, still tappable to preview the title).
- Tapping the current node opens today's session. Tapping a done node reopens it in the Learn library.
- Above the path: a sticky header with the next finish line ("2 sessions to the Harbor").
- The first node, "Your plan," is already gold when the user arrives.

### Hero images and illustrated scenes

All art is original, flat, built from rounded shapes, made by a person (not AI-generated, not stock).

| Image | Where | Description |
| --- | --- | --- |
| Landing hero | Top of the landing page | A deep tide-teal band: short headline, one line of detail, one Get started button, a note that it runs in the browser and can be added to the home screen. Beside it (below it on phones), three phone frames showing real light-mode screens: the Learn path in front, the Me dashboard and the urge tool fanned behind. No numbers, badges or store buttons until real ones exist |
| Module title cards (6) | Module start, Course path, Learn library | Each place from the table above, wide format, with Milo doing something that fits (holding a lantern, reading a chart, tying the boat, sheltering behind the breakwater, walking through fog, steering at dawn) |
| Milestone scenes (5) | 7, 30, 90, 180, 365 practice days or clean days | Same coast getting brighter: first buoy, lighthouse lit, harbor at sunrise, open water, full dawn. These also become the designs for the physical milestone tokens later |
| Graduation scene | End of Module 6 | Full dawn, Milo standing on the boat's bow |
| Empty states (about 6) | First day, no logs yet, offline, nothing to show | Small Milo vignettes with one helpful line each |
| Check-in moments (2) | Morning and evening check-ins | Small sunrise and sunset scenes at the top of each sheet |

The urge review and slip protocol use no illustrations at all, only the wave line and text.

### Celebration moments (functional, not just decoration)

Every celebration is short, skippable with a tap, and tells the user something real.

| Moment | What happens | Length |
| --- | --- | --- |
| Check-in done | The wave fills the card; one line confirms it | Under 1 second |
| Session done | A check mark draws itself, Milo does a small cheer, the path node turns gold, and the next finish line appears | 1.5–2.5 seconds |
| Module done | A summary of what the user built in this module, then the next place's title card slides up | 3–4 seconds |
| Practice streak milestone (3, 7, 14, 30, 60, 100) | The streak number counts up; Milo's big cheer | 2–3 seconds |
| Clean-days milestone (7, 30, 90, 180, 365) | The milestone scene appears full-screen with the number | 3–4 seconds, tap to close |
| Urge ridden out | Calm only: the wave settles flat, a soft Dawn glow, "That's a win. Logged." No confetti, no character | 1.5 seconds |

### Component feel

- **Buttons:** 56px tall, 16px radius, bold rounded label, with a 4px darker bottom edge that compresses when pressed, so taps feel physical. One primary button per screen.
- **Answer tiles:** big tappable cards with the same pressable edge; selected tiles fill with Tide and show a check.
- **Session progress bar:** thick and rounded at the top of every session, filling with a small highlight sweep.
- **Today header:** three stats with custom icons: practice streak (a wave), total clean days (a sun), module progress (a buoy).
- **Tab bar:** custom filled, rounded icons that bounce slightly when tapped. Tabler outline icons stay for small UI icons elsewhere.
- **Sound:** a small set of soft sounds (tap, done, milestone), off by default so the app stays discreet. Haptics on where the device supports them.
- **Type:** a rounded bold display face for headings, buttons, and big numbers (candidates: Nunito ExtraBold or Baloo 2, picked in the design pass), Inter for reading text.
- **Color additions:** Foam #E6F4F1 as the light-mode course background, and Sun #F2C14E for celebration highlights only. Everything else uses the existing palette.

### Production plan

- **Tools:** Figma for illustrations (vector), Rive for Milo and the celebration animations (its state machines blend reactions live, the way Duolingo's characters work), SVG for static scenes.
- **Who makes the art:** either commission one illustrator-animator for Milo, the landing hero, and the 6 module scenes (get 2–3 quotes from portfolios that show this flat, rounded style), or draw the scenes yourself in Figma using the three-shape rules, and only commission Milo's animation.
- **While art is in progress:** Claude Code builds every image slot with simple geometric stand-ins in the final palette, so swapping in real art changes nothing in the layout.
- **Performance budget:** each scene SVG under 60 KB, each Rive file under 150 KB, everything lazy-loaded except the landing hero. The urge review loads no art and no animation libraries.
- **Accessibility and privacy:** every scene has alt text; reduce-motion replaces all animation with still frames; nothing in any image reveals what the app is for, so discreet mode stays discreet.

### Standing out: a dumb-phone thread (proposal, not decided)

Why consider it: almost every wellness app looks the same (soft gradients, pastel blobs, stock calm). A retro dumb-phone touch would make Urge Helper instantly recognizable, and it carries the message of the product: step away from the endless smartphone. It also ties into the physical token and the analog trend.

| Option | What it looks like | Verdict |
| --- | --- | --- |
| A. Accents only | The Today counters look like a small LCD display (segmented digits on a gray-green panel); pixel-style icons in the Today header; the PIN lock uses an old-school number keypad | Safe; adds personality without changing the feel |
| B. Urge mode as a dumb phone (recommended if we go this way) | The hard-moments screens become a monochrome LCD: gray-green or amber-on-black panel, one line of large pixel-style text at a time, chunky physical-looking buttons, the wave drawn as a simple pixel line. Everything else stays the bright Duolingo-style world | Strongest fit: urge mode is already meant to be a calm, simple room with nothing to scroll, and this makes that feel literal. It also gives the app a signature screen people remember |
| C. Whole app retro | Pixel fonts and LCD panels everywhere | Not recommended: clashes with the bright course world and makes lessons harder to read |

Rules if B is chosen:

- Pixel-style type only for big numbers and single short lines (28px or larger). Reading text stays in Inter.
- Contrast must still meet WCAG AA.
- No fake phone frame or skeuomorphic plastic; just the screen's look (panel color, segmented digits, crisp pixel edges).
- The LCD look appears in two places only: urge mode and the Today counters, so it reads as a deliberate signature, not a theme.
- Decide after seeing a quick mockup of the urge review in both styles side by side.

## Pages

The app has five main tabs on a bottom bar (Today, Course, Tools, Progress, Me) plus a persistent Ember urge button bottom-right on every screen except urge mode itself.

| Page | Purpose | Key elements |
| --- | --- | --- |
| Landing (public) | Explain and earn trust | One-line promise, "How it works" in 3 steps, the science summary with links, privacy promise, 18+ notice, Start button. No fake testimonials or user counts |
| Age gate | Confirm 18+ | Birth year picker; under 18 sees a supportive message and teen resources, no access |
| Onboarding (8 screens) | Intake and plan | See Onboarding section |
| Today (home) | The day at a glance | Greeting, today's check-in card, today's session card, today's if-then plan, practice streak, total clean days, urge button |
| Morning check-in | Start the day | Mood, sleep, risk level, plan for the day |
| Session | Daily course content | 5–10 minute lesson plus one exercise, ends with a one-line reflection |
| Evening check-in | Close the day | Lapse yes/no, urges, strongest urge, triggers, one win |
| Urge review | 60–90 second support | See Urge review tool section |
| Slip protocol | Respond to a lapse | See Slip protocol section |
| Course map | See the whole plan | Weeks and modules, completed and upcoming, current position |
| Tools | Skills library | All skills, each with a practice mode |
| Progress | Proof it's working | Urge strength trend, lapses per week, practice days, monthly score, risky-time heatmap, which skills work best |
| My plan | The user's own material | Values, reasons, if-then plans, risk map, escalation choice; all editable |
| Me / Settings | Control | All toggles in the Settings section, data export and delete |
| Help and safety | Get more help | Crisis lines, therapist directories, what the app can't do |
| Learn library | Re-read lessons | Every lesson unlocked so far, searchable |
| Science page (public) | Transparency | Every method, its evidence, and links to papers |

## Onboarding and intake

Eight screens, about 8 minutes, one question per screen where possible. A progress bar shows how far along the user is. Every screen has a "Why we ask" link.

1. **Welcome.** Milo introduces the program in two sentences and states the privacy promise: no account needed, data stays on this device.
2. **Measure.** The six-question Problematic Pornography Consumption Scale ([PPCS-6](https://researchprofiles.herts.ac.uk/en/publications/problematic-pornography-use-across-countries-genders-and-sexual-o/)), validated in 26 languages. Confirm the authors' permission and scoring rules before launch.
3. **Your pattern.** Frequency over the last month; how long the pattern has lasted; past quit attempts (none, 1–2, 3+); longest past streak.
4. **Values check.** Two statements rated 1–5: "Using porn goes against my values or beliefs" and "I feel unable to control how much I use." These are simple screening items, not a validated scale. They separate a value-conflict profile from a loss-of-control profile.
5. **Your goal.** Quit entirely (default) or cut back to a limit the user sets. Both are respected.
6. **Risk map.** Tap all that apply: times of day, places (bedroom, bathroom, alone at home), moods (bored, stressed, lonely, angry, tired), devices, and situations (after an argument, late at night, after drinking).
7. **Your why.** Up to three reasons in the user's own words, plus one value card from a list (health, relationships, focus, faith, self-respect, family, goals).
8. **Your plan.** The generated plan, explained in plain words: track length, daily time, focus areas, reminder times. The user can adjust pace before starting.

**How the plan is built**

| Input | Rule |
| --- | --- |
| PPCS-6 below the published at-risk cut-off | Light track, 4 weeks |
| At or above the cut-off | Standard track, 6 weeks |
| Above the cut-off plus 3+ failed attempts or a pattern over 2 years | Intensive track, 10 weeks with repeated practice weeks |
| High value conflict, low loss of control | Extra weight on values, shame, and self-compassion lessons |
| High loss of control | Extra weight on environment and urge skills |
| Both high | Both sets, at the Intensive pace |
| Mostly night and bedroom risks | Environment module moves to week 2 |
| Mostly stress or mood triggers | Extra coping-skills sessions in week 4 |
| Daily time: 5, 10 or 20 minutes (asked on the plan screen) | 5 is the core day only; 10 adds one practice block after the exercise; 20 adds three |

The app shows a non-judgmental summary, never a scary "dependency score." If answers suggest severe distress, it shows the Help page before starting.

## The course

> **Current build (supersedes the tables below where they differ).** Every unit is written as full daily program days in `content/program/` (unit1.ts to unit6.ts). Unit 1 is 14 days (two weeks); Units 2 to 6 are one 7-day week each, 49 days in all, one a day. Each day: mixed lesson cards (reading, guess-first, true or false, flip cards, a number from the research), one recall question, an exercise (the course exercise kinds below), a real-world mission with a follow-up the next day, and a reflection. Day 7 of every week is a review and opens the weekly chest. Day 1 is the long one (8 to 10 cards) because many people only ever see the first days. Standard and Light tracks share this calendar; Intensive adds the practice weeks after Units 2 to 5. Apply and review units are replaced by the review days. Guilt, shame and values is a full day of Unit 5 for everyone, so the value-conflict extra session is no longer added. Practice blocks (10 and 20 minute plans) follow each unit's topic. Recall is spaced: it draws on every earlier day, brings back the lesson from 1 day before and lessons from 3, 7, 21 or 60 days before, and the last question answered wrong comes back first. From the calm-state research review: Unit 4 Day 4 teaches willingness (making room for an urge while acting on the plan; ACT, the skill behind the app-delivered ACT result); Unit 6 Day 3 covers sexual desire, masturbation, choosing your own goal, intimacy and when unwanted sexual thoughts may be OCD; Unit 2 Day 1 corrects "dopamine detox"; Unit 6 Day 7 lists when to add a professional. Replacements for the jobs the habit did sit in Unit 3 (Day 5); the fresh-start finding moved into Unit 6 Day 5. When a day is done or locked, the user is offered reads from Explore that fit the unit ("Want to keep learning today?"). The text in the module sections below is the original 5-session design and is kept for reference and for extraction of module titles.

Six modules, adapted to each user. The Standard track runs one module per week; Light compresses to four weeks; Intensive stretches to ten with practice weeks between modules. Each daily session is a 3–5 minute lesson plus a 2–5 minute exercise, and ends with one reflection question.

| Module | Goal | Sessions (Standard track) | Exercise built in |
| --- | --- | --- | --- |
| 1. Why change | Build the user's own motivation | What porn gives you and costs you; your values; the gap between them; your future self; commitment | Pros and cons grid; values ranking; letter to future self |
| 2. Map your pattern | See the chain from trigger to act | How habits form; triggers; the chain; HALT; your top three chains | Chain analysis of a recent urge; risky-time review from logs |
| 3. Change your environment | Remove cues before urges start | Device setup; room rules; time rules; apps and feeds; planning for travel and alone time | Guided device setup checklist; first if-then plans |
| 4. Skills while calm | Make coping automatic | Change the situation; delay and distract; movement; calling someone; practice day | Daily exit-plan rehearsal; if-then rehearsal |
| 5. Thoughts that lead back | Catch relapse thinking | "Just once"; "I already blew it"; shame and self-talk; stress and reward; practice day | Thought record; self-compassion exercise |
| 6. Your long-term plan | Keep the gains | Warning signs; lifestyle balance (sleep, exercise, connection); your relapse prevention plan; graduation | Written relapse prevention plan; maintenance setup |

**Adaptive rules**

- **Two or more lapses in one week:** the next session becomes a review of the relevant module (usually 2, 3, or 4), and the pace slows by one week.
- **Seven days without a lapse and urge strength trending down:** the user may finish a module early.
- **Three missed days:** a re-entry screen with a 2-minute catch-up, never a guilt message. The course pauses rather than marking days missed.
- **Urges cluster at one time of day:** that time becomes the default reminder and the focus of the next environment session.
- **A skill works repeatedly in the review tool:** it moves to the front of the user's review order.
- **Value-conflict profile:** extra lessons on shame, self-compassion, and values in modules 1 and 5.
- **Faith content on:** optional faith-based reflections appear at the end of sessions; never required.

**Content standard:** each lesson cites its source on the Science page, uses one example, and stays under 400 words. Lessons are reviewed by a licensed therapist before launch (see Open questions).

## Course calendar by track

Every module has the same weekly shape on the Standard track. The Light and Intensive tracks reuse the same sessions, compressed or stretched.

**Standard track (6 weeks, 42 days):** one module per week.

| Day of module | What happens | Time |
| --- | --- | --- |
| Days 1–5 | Sessions 1–5: lesson, exercise, one reflection question | 5–10 min |
| Day 6 | Apply day: one small real-world task from the module, confirmed with one tap that evening | 2 min |
| Day 7 | Weekly review (Module 6: graduation instead) | 3 min |

**Weekly review (same every week):** the app shows the week's numbers first (check-ins done, urge count and average strength, lapses, the skill that worked best). Then three questions, each answered with taps or one line: What helped most this week? What got in the way? What's one change for next week? The answer to the last question becomes a reminder on the next Monday's Today page.

**Light track (4 weeks, 28 days):** no apply days, and weekly reviews fold into the next module's first session.

| Days | Content |
| --- | --- |
| 1–4 | Module 1: sessions 1+2 merged, then 3, 4, 5 |
| 5–9 | Module 2: sessions 1–5 |
| 10–14 | Module 3: sessions 1–5 |
| 15–19 | Module 4: sessions 1–5 |
| 20–23 | Module 5: sessions 1+2 merged, then 3, 4, 5 |
| 24–27 | Module 6: sessions 1+2 merged, then 3, 4, 5 |
| 28 | Graduation |

**Intensive track (10 weeks, 70 days):** the Standard weeks for Modules 1–6, plus a practice week after Modules 2, 3, 4, and 5.

| Week | Content |
| --- | --- |
| 1 | Module 1 |
| 2 | Module 2 |
| 3 | Practice week A: chains |
| 4 | Module 3 |
| 5 | Practice week B: environment |
| 6 | Module 4 |
| 7 | Practice week C: skills |
| 8 | Module 5 |
| 9 | Practice week D: thoughts |
| 10 | Module 6 and graduation |

**Practice weeks (Intensive only):** each day is a 5-minute session. Days 1–5: repeat the module's core exercise on a new urge or day from the logs (a new chain analysis, a new if-then plan, a new exit plan, or a new thought record). Day 6: the module's apply task again. Day 7: weekly review. The goal is repetition, because skills become automatic only after being practiced many times while calm.

**Reordering rule:** if intake shows mostly night and bedroom risks, Module 3 swaps places with Module 2, so environment changes start in week 2.

**Pause rule:** pausing the course freezes the calendar. Resuming starts with a 2-minute catch-up, not the missed sessions.

## Module 1: Why change

Method: motivational interviewing and ACT values work. Goal: the user builds their own reasons, in their own words. The app never argues or lectures. What the user writes here feeds the "Your why" step of the urge review.

**Session 1: What it does for you**

Lesson: This habit isn't random. It does jobs for you. For most people those jobs are things like relief from stress, a break from boredom, company when lonely, help falling asleep, or a quick reward after a hard day. Those are real needs. The problem isn't that you have them. The problem is that one habit is handling too many of them, and it costs more than it gives. Today, you're not trying to stop anything. You're just being honest about what the habit does for you. You can't replace something until you know what it's doing.

Exercise: tap every job it does for you (stress relief, boredom, loneliness, sleep, reward, escape, curiosity, habit with no clear reason, other). Then pick the top 3. Last: "When boredom is the job, what will you do instead?" Pick from a list of things to do away from the screen (no food) and add your own; at least 2. Saved as `boredPicks`, editable on the Plan page ("When I'm bored"), and listed first under "I'm bored" on Stay with me.

Reflection: "Which of these jobs would be hardest to give up?"

Saved: top 3 functions (used in Module 4 to suggest replacement skills).

**Session 2: What it costs you**

Lesson: Now look at the other side. Costs are often quiet: lost sleep, lost hours, trouble focusing, feeling flat afterward, hiding things from people you're close to, or expectations that don't match real life. Some costs show up right away. Others build slowly. Again, no judgment. You're making a fair list, the way you'd weigh any big decision.

Exercise: a four-box grid. Good things about keeping the habit. Bad things about keeping it. Good things about changing. Hard things about changing. One or more items per box, tap or type.

Reflection: "Looking at all four boxes, what stands out?"

Saved: the grid (shown again in Session 5 and on the My plan page).

**Session 3: What matters to you**

Lesson: Values are what you want your life to be about: the kind of person you want to be, not a rule someone handed you. They're different from goals. A goal gets finished; a value is a direction. When people change for their own values, the change tends to last longer than when they change out of fear or pressure.

Exercise: a card sort. 15 value cards (health, close relationships, family, focus, honesty, self-respect, faith or spirituality, learning, adventure, fitness, creativity, being dependable, freedom, career, community). Pick 5, then rank the top 3.

Reflection: "Why is your number one value at the top?"

Saved: ranked values (shown in the urge review and on Today).

**Session 4: The gap**

Lesson: Put your values next to the habit. Where does it pull you away from what you care about? Some people feel the habit conflicts with their beliefs. Others mostly feel they can't control it. Many feel both. Research shows the value-conflict feeling alone can make the habit feel bigger and more shameful than it is. Either way, the gap isn't proof that you're broken. It's the distance between where you are and where you want to be, and distances can be closed.

Exercise: finish one sentence: "I want to be someone who \_\_\_, and this habit gets in the way by \_\_\_."

Reflection: "How would your week look different if that gap closed?"

Saved: the gap sentence (rotates into the urge review's "Your why" step).

**Session 5: Your future self and your commitment**

Lesson: Picture yourself a year from now, having made this change. Not perfect, just further along. What's different about your days, your sleep, your relationships, how you feel about yourself? People are more likely to follow through when the future feels concrete. Then, a quick check: how confident are you, from 0 to 10, that you can make this change? Whatever number you pick, notice why it isn't lower. That reason is a strength you already have.

Exercise: a short letter to yourself one year from now (3–5 sentences, guided prompts), then the 0–10 confidence scale with "Why not lower?" and "What would move it up one point?"

Reflection: "What's one thing you're committing to this week?"

Saved: the letter (opened again at graduation and at 1 year), confidence score (tracked monthly).

**Apply day:** read your reasons once at your risky time today. Confirm with one tap.

**Faith reflection (if on):** "Which of your values comes from your faith, and how does this change honor it?"

## Module 2: Map your pattern

Method: CBT behavior analysis. Goal: the user can see the steps from trigger to act, and knows which steps are easiest to break. Uses the first week's check-in logs.

**Session 1: How habits form**

Lesson: Habits run on a loop: a cue, a routine, and a reward. Repeat the loop enough and your brain starts acting on the cue before you've decided anything. That's why an urge can show up out of nowhere when you're in bed with your phone at night. Your brain has learned to predict a reward in that spot. An urge is a learned prediction, not an order. Loops that were learned can be weakened and replaced. This week you'll find yours.

Exercise: build one loop from a recent day. Pick the cue (time, place, feeling), the routine (what you did), and the reward (what you got from it).

Reflection: "Was the reward what you expected?"

Saved: one loop (seeds Session 5).

**Session 2: Your triggers**

Lesson: Triggers come from outside and inside. Outside: places, times, devices, being alone, certain apps or content. Inside: moods, tiredness, physical tension, and thoughts like "I deserve a break." Most urges have more than one trigger stacked together, like being tired, alone, and on your phone after midnight. Knowing your stack lets you act before the urge builds.

Exercise: the app shows triggers from your risk map and last week's logs, sorted by how often they appeared. Confirm, remove, or add, then rank your top 5.

Reflection: "Which trigger surprised you?"

Saved: ranked triggers (updates the risk map and reminder times).

**Session 3: The chain**

Lesson: A lapse is rarely one decision. It's a chain: a trigger, then a thought, a feeling, an urge, then a few small choices that seem harmless ("I'll just check one thing," opening a certain app, staying in bed with the phone), then the act, then what comes after. The early links are the easiest to break. By the last link, the urge is at its strongest. That's why this program works on the early links.

Exercise: chain analysis of your most recent strong urge or lapse. A step-by-step builder: what was happening, what you thought, what you felt, the small choices, what happened, how you felt after. Then mark the earliest link where you could have stepped off.

Reflection: "What would stepping off at that link have looked like?"

Saved: the chain (reused in the slip protocol and Session 5).

**Session 4: HALT**

Lesson: Four states make almost any urge stronger: Hungry, Angry, Lonely, Tired. Many people add Bored and Stressed. These states lower your ability to pause and think, so the habit's autopilot takes over. A quick HALT check takes five seconds, and often the real fix is food, sleep, a conversation, or a walk, not willpower.

Exercise: a HALT scan right now (tap any that apply). From today, the evening check-in includes HALT tags.

Reflection: "Which HALT state shows up most before your urges?"

Saved: HALT tags turned on in check-ins.

**Session 5: Your top three chains**

Lesson: Most people have only a few patterns that cause most of their lapses. The app has looked at your logs and chain analysis and suggests your top three. Give each a short name you'll recognize, like "Late-night scroll" or "Stressed after work." Naming a pattern makes it easier to spot while it's happening.

Exercise: confirm or edit 3 suggested chains, name each, and mark its weakest link.

Reflection: "Which chain will you watch for first?"

Saved: 3 named chains with weak links (drive Module 3 suggestions and the review tool's plan step).

**Apply day:** when an urge shows up today, notice the earliest link you can spot. Log it in the evening check-in.

**Faith reflection (if on):** "Many traditions talk about guarding the moments before temptation. Where are those moments for you?"

Source notes: chain analysis and functional analysis (CBT); HALT is a long-standing recovery tool rather than a tested intervention, so it's taught as a self-check.

## Module 3: Change your environment

Method: cue control and implementation intentions (if-then plans). Goal: remove the easiest paths before urges start, and have a written plan for the risky situations that remain. The first sessions are mostly doing, not reading.

**Session 1: Set up your devices**

Lesson: Willpower is weakest exactly when you need it, so the smart move is to make the easy path harder ahead of time. Even a short pause and an easy way to back out reduce how often people open the apps they're trying to avoid, as studies of the one sec app show. The goal isn't a perfect block. Blocks can be bypassed. The goal is enough friction that autopilot doesn't win.

Exercise: a guided checklist with step-by-step instructions for iPhone, Android, and computer. Turn on the built-in content filter or screen time limits. Clear saved sites and history. Log out of accounts that lead you there. Optional: a DNS-level filter. Optional: give someone else the passcode. Each item is checked off or skipped.

Reflection: "Which step felt hardest, and why?"

Saved: checklist status (the app reminds once about skipped items, then stops).

**Session 2: Room rules**

Lesson: Places carry habits. If most urges happen in bed or in the bathroom with your phone, the room itself has become a cue. Simple rules break the link: the phone charges outside the bedroom, the laptop stays in a shared room, the door stays open when you're on a device.

Exercise: pick 2 room rules from a list, or write your own.

Reflection: "What will make these rules easier to keep?"

Saved: room rules (shown on My plan and in the risky-window reminder).

**Session 3: Time rules**

Lesson: Your logs show when urges cluster. Most people have a risky window, often late at night or the first hour after waking. A phone curfew and a plan for that window remove the decision before it shows up.

Exercise: set a phone curfew time and confirm your risky window (pre-filled from logs). This sets the risky-window reminder.

Reflection: "What will you do in that window instead?"

Saved: curfew and risky window (sets notification timing).

**Session 4: Apps and feeds**

Lesson: For many people, the path starts somewhere that seems harmless: a social media feed, a video app, or search. These are designed to keep you scrolling, and feeds can drift toward content that triggers you. Clean up the doors that lead there.

Exercise: a feed audit: list the apps that start your chains, then pick an action for each: delete, log out, mute or unfollow accounts, turn off explore pages, or set a time limit.

Reflection: "Which app is the biggest door for you?"

Saved: app actions.

**Session 5: If-then plans**

Lesson: An if-then plan links a situation to an action ahead of time: "If I'm in bed and reach for my phone, then I put it on the dresser and read." Across 94 studies, plans like this had a medium-to-large effect on following through. They work because the decision is already made, so the moment needs no willpower. Good plans are specific: a real situation and one clear action.

Exercise: write 3 if-then plans for your top three chains. The app pre-fills the "if" from each chain's weak link and suggests actions; you edit them. Plans for travel, being home alone, and weekends are offered too.

Reflection: "Read your first plan out loud. Does it sound like something you'd actually do?"

Saved: if-then plans (used in morning check-ins, the urge review's plan step, and the slip protocol).

**Apply day:** follow your room and time rules tonight. Confirm with one tap.

**Faith reflection (if on):** "How can your surroundings support what you believe?"

Safety note for the build: device instructions must be kept current and link to the official Apple, Google, and Microsoft help pages rather than copying steps that go out of date.

## Module 4: Skills while calm

Method: stimulus control (changing the situation), exercise for cravings, stimulus delay, and social support. Goal: practice each skill while calm so it works automatically during a real urge. Each skill learned here joins the urge review rotation after two practices.

**Session 1: Change the situation**

Lesson: Most slips don't come from one strong urge. They come from a situation: alone, late, phone in hand, nothing planned. Change the situation and you take away the easy path. Three moves do most of the work: put distance between you and the device, leave the room you're in, and start something that fills the next hour. You don't have to wait the urge out or argue with it. Moving first is the skill. It's easiest to plan while you're calm, so today you set yours for your riskiest time.

Exercise: pick your riskiest time, then set three things for it: where the phone goes, where you go, and what you do for the next hour. Then walk it once now: put the phone where it goes and stand where you'd go.

Reflection: "Which of the three moves is hardest for you, and what would make it easier?"

Saved: exit plan (saved as an if-then plan, shown in the Urge session's plan step).

**Session 2: Delay and distract**

Lesson: Urges come with a feeling of now. The delay skill breaks that: you don't decide anything for 10 minutes. During those 10 minutes, do something that takes your hands and attention, away from screens. Deciding later, with your hands busy, takes the force out of that feeling of now. Distraction works best when it's planned, so build your list now.

Exercise: build a distraction list of 5 activities that are absorbing, screen-free, and available at your risky times (for example: shower, push-ups, walk, cooking, a call, an instrument, cleaning one thing). Then try the 10-minute timer once.

Reflection: "Which activity on your list is easiest to start at 11 p.m.?"

Saved: distraction list (shown inside the Delay skill).

**Session 3: Move**

Lesson: Short bursts of exercise reduce cravings. Most of that research is on quitting other habits, where even brief exercise clearly lowered cravings. The same idea is applied here. Moving also gets you out of the place where the urge started, which breaks the cue. That's why "stand up, leave the room" is the first step of the urge review.

Exercise: rate your energy 1–10, do 2 minutes of movement right now (squats, a walk, stairs), then rate again.

Reflection: "What changed after 2 minutes?"

Saved: before and after ratings.

**Session 4: Reach out**

Lesson: Hiding feeds the habit. Connection weakens it. You don't have to tell anyone details. A message like "Rough night, can you talk for 5 minutes?" is enough. Pick one person now, while it's easy, so you're not deciding during an urge. You can also add an accountability partner who gets a weekly summary of your practice, never your lapses or details unless you choose.

Exercise: choose one person, save a ready-to-send message template, and optionally set up an accountability partner link.

Reflection: "What makes reaching out hard for you?"

Saved: contact and template (used in the Reach out skill and escalation step).

**Session 5: Practice day**

Lesson: A fire drill isn't for the fire. It's so your body already knows what to do. Today you run the full urge review in practice mode and rehearse your if-then plans. Picturing yourself following a plan, step by step, makes you more likely to follow it later.

Exercise: run the urge review end to end in practice mode (nothing is logged as an urge). Then pick your top 2 if-then plans and picture each one for 30 seconds: the situation, then exactly what you do.

Reflection: "Which step of the review felt most useful?"

Saved: the user's starting skill order for the review tool (automatic mode adjusts it from real outcomes later).

**Apply day:** use one skill today, during a real urge or as practice. Log which one.

**Faith reflection (if on):** "Many traditions practice stillness and prayer. How could a moment of stillness help you before an urge builds?"

## Module 5: Thoughts that lead back

Method: CBT thought work, the relapse prevention model's abstinence violation effect, and self-compassion. Goal: catch the thoughts that give permission to use, and handle slips without spiraling. Users with the value-conflict profile get the extra shame lesson as a sixth session.

**Session 1: "Just once"**

Lesson: Before most lapses, there's a thought that gives permission: "Just once." "I deserve it." "I'll only look for a minute." "It's been a while, I've earned it." "No one will know." These thoughts feel true in the moment because the urge is shaping them. The answer is to play the tape forward: not just the next five minutes, but how you'll feel an hour later and tomorrow morning.

Exercise: pick the permission thoughts you recognize from a list, add your own, and write a one-line answer to each, starting with "Play it forward: ..."

Reflection: "Which permission thought is the most convincing for you?"

Saved: thoughts and answers (become the Thought check skill).

**Session 2: "I already blew it"**

Lesson: After a slip, a second thought often arrives: "I already blew it, so it doesn't matter now." Researchers call this the abstinence violation effect. People who react to a slip with all-or-nothing thinking and harsh self-blame are more likely to go from one slip to a full relapse. A slip is one event. It doesn't erase your progress, and the next choice is a separate choice. That's why your total clean days never reset in this app.

Exercise: write your own answer to "I already blew it." The app suggests examples ("One slip is information, not a verdict"). Your answer appears on the first screen of the slip protocol.

Reflection: "After past slips, what did you usually tell yourself?"

Saved: the user's answer (shown in the slip protocol).

**Session 3: Shame and self-talk**

Lesson: Guilt says "I did something I regret." Shame says "I am bad." Guilt can push you to change. Shame pushes you to hide, and hiding is where the habit grows. Self-compassion isn't letting yourself off the hook. It's talking to yourself the way you'd talk to a friend who's struggling: honest, but on their side. People who treat their setbacks this way tend to recover from them faster.

Exercise: a three-step self-compassion script: "This is hard right now." "Other people struggle with this too." "What do I need right now?" The user practices it once, out loud or in their head, and edits the wording to sound like them.

Reflection: "What would you say to a friend in your position?"

Saved: the user's script (becomes the Self-compassion skill).

**Session 4: Stress and reward**

Lesson: If the habit is your main way to handle stress or reward yourself, taking it away leaves a gap. Gaps get filled, often by the old habit. So plan for both needs: something that lowers stress and something that feels good, every day, that isn't on a screen. This connects back to the jobs you listed in Module 1.

Exercise: the app shows the top 3 jobs from Module 1. For each, choose a replacement (exercise, music, a call, a hobby, cooking, time outside, a game with friends, a good meal). Then pick one daily reward to schedule.

Reflection: "What did you do for fun before this habit took up so much space?"

Saved: replacements and daily reward (shown on Today in the evening).

**Session 5: Practice day**

Lesson: Thought skills need practice like any other skill. Today you do a full thought record on a real past urge, start to finish.

Exercise: a thought record: situation, the thought, how strongly you believed it (0–100), the answer, and how strongly you believe the thought now. Then run the Thought check skill once in practice mode.

Reflection: "Did your belief in the thought change?"

Saved: thought record; Thought check unlocks into the urge review rotation.

**Extra session (value-conflict profile only): Values without shame.** Lesson: when something conflicts with your values or faith, it's natural to feel strongly about it. But heavy shame can make the habit feel bigger and more out of control than it is, and it makes people hide instead of getting support. Your values are the reason you're here, not a reason to punish yourself. Exercise: rewrite one harsh thing you've said to yourself into a values-based sentence ("I'm disgusting" becomes "I care about this because I value \_\_\_, and I'm working on it").

**Apply day:** catch one permission thought today and answer it. Log it in the evening check-in.

**Faith reflection (if on):** "How does your faith describe forgiveness and starting again?"

## Module 6: Your long-term plan

Method: relapse prevention planning and continuing care. Goal: the user leaves the course with a written plan, knows their warning signs, and has maintenance set up. Day 7 is graduation instead of a weekly review.

**Session 1: Warning signs**

Lesson: Relapse usually starts before the lapse. It begins with drift: skipping check-ins, sleeping badly, pulling away from people, keeping secrets, reinstalling an app "just to check," or testing yourself to prove you're fine. Spotting your drift early is much easier than stopping an urge at full strength.

Exercise: pick your 5 personal warning signs from a list built from common ones plus your own logs.

Reflection: "What's the first sign that you're drifting?"

Saved: warning signs (the app watches for the ones it can detect, like missed check-ins and rising urge strength).

**Session 2: Lifestyle balance**

Lesson: A life that's all pressure and no reward pushes people back toward quick escapes. Recovery research calls this lifestyle balance: enough sleep, movement, real connection, and things you want to do, not just things you have to do. You don't need a perfect routine. You need enough of each that the old habit isn't your only break.

Exercise: rate each area 1–5 (sleep, movement, connection, fun, purpose). Pick the lowest one and set one small weekly action for it.

Reflection: "Which area, if it improved, would help everything else?"

Saved: balance ratings and weekly action (rated again in monthly check-ups).

**Session 3: Your relapse prevention plan**

Lesson: Everything you've built over the course goes into one page: your reasons, your top chains, your warning signs, your if-then plans, your best skills, your person to reach out to, your environment rules, and what to do after a slip. This page is your plan. Read it, fix anything that's out of date, and keep it handy.

Exercise: review the auto-generated plan section by section, edit anything, and save. Optional: export it as a file or print it.

Reflection: "Which part of your plan matters most?"

Saved: the plan (on My plan; the maintenance phase links back to it).

**Session 4: Future high-risk times**

Lesson: Some situations are predictably hard: holidays, travel, breakups, exam or work stress, big wins when you feel you've earned a reward, and long stretches alone. Another one is complacency: "I'm fixed, I don't need any of this." Plan for these now, while you're calm.

Exercise: pick 2 upcoming high-risk situations and write an if-then plan for each.

Reflection: "What's the next high-risk time on your calendar?"

Saved: 2 future-situation plans.

**Session 5: Set up maintenance**

Lesson: The course ends, but practice doesn't have to stop. Research supports ongoing light check-ins after treatment. The effects are modest, but staying connected helps people catch problems early and get back on track. Maintenance takes about 2 minutes a week.

Exercise: choose check-in frequency after day 30, booster lesson day, whether to keep the accountability partner, and milestone notifications.

Reflection: "What will keep you showing up once the course is done?"

Saved: maintenance settings.

**Apply day:** read your full plan once and share it with your person if you want to.

**Graduation (day 7):** retake the PPCS-6. The app shows before and after scores, total clean days, practice days, urges ridden out, and the skills that worked best for you. Then the letter from Module 1 Session 5 opens again. No confetti or hype: a calm screen that says what changed, with numbers. Then the user enters maintenance.

**Faith reflection (if on):** "What role will your faith community play in keeping this change?"

## Maintenance booster lessons

One short lesson a month during maintenance (3 minutes or less), each with one small exercise. After month 12 they repeat, with the user's own data filled in.

| Month | Booster | Exercise |
| --- | --- | --- |
| 1 | Your why, revisited | Reread your reasons and values; update one |
| 2 | Exit plan refresh | Set a fresh exit plan for a risky time coming up, then walk it once |
| 3 | New triggers | Has anything changed (job, school, living situation)? Update the risk map |
| 4 | Sleep and urges | Check your sleep logs against urge logs; set one sleep rule |
| 5 | Loneliness and connection | Plan one real-life social thing this month |
| 6 | Six-month review | Compare scores and lapses to month 1; update your plan |
| 7 | Complacency | Answer "I'm fixed, I don't need this anymore" with a play-it-forward line |
| 8 | Relationships and honesty | Decide if there's anyone you want to tell more to |
| 9 | Boredom and building a life | Add one new activity to your weekly balance |
| 10 | Device check | Review filters and limits on any new devices or apps |
| 11 | Values revisited | Repeat the card sort; see what moved |
| 12 | One year | Open the letter you wrote to your future self; write the next one |

If a warning sign triggers a return offer, the booster for that month is replaced by the targeted module review.

## Daily loop

Two check-ins bracket the day. Each takes under 30 seconds and uses taps, not typing. These logs are the "homework" a therapist would review, and they power the adaptive rules and Progress page.

**Morning check-in (30 seconds)**

| Field | Input |
| --- | --- |
| Mood | 5 faces, 1–5 |
| Sleep | Under 6 hours / 6–8 / over 8 |
| Risk today | Low / Medium / High |
| Today's plan | Shows the if-then plan matched to today's risk; one tap to confirm or swap |

**Evening check-in (30 seconds)**

| Field | Input |
| --- | --- |
| Lapse today | No / Yes (Yes opens the slip protocol) |
| Urges today | 0 / 1–2 / 3+ |
| Strongest urge | 1–10 slider, skipped if 0 urges |
| Triggers | Tags from the user's risk map, plus "other" |
| One win | Optional, one line |

**Counters on the Today page**

- **Practice streak:** consecutive days with at least one check-in or session. This is the main streak, and slips don't break it.
- **Total clean days:** all days without a lapse, cumulative. It never resets.
- **Current run:** days since the last lapse, shown smaller and never in red.

This design follows the slip research: a visible reset to zero feeds the "I already blew it" spiral.

## Urge review tool

Ported from the earlier urgehelper.com session (December 2026), without the Milo mascot or chat. It is longer than the old 60–90 second review: about 10–20 minutes, because the risk is the next stretch of time, not one moment, and the user stays busy through it. It opens from the "Having an urge? Help now" button, bottom right on every screen (site and app; hidden inside the session), from the coin, and from onboarding. It never asks for login.

**Path.** Built per session in `src/lib/session-path.ts` from the first rating and the trigger the user picks:

- Rate (0–10 dial). If a commitment is active, the signed promise shows next with "Hold to keep it."
- Step away (change rooms).
- Why: the trigger, then the thoughts the urge brings ("Just this once"...), then what's true about each.
- Strong urge (6 or more): lock it down (blocker or Screen Time), move (pushups, then steady movement, 3 min), the trigger's two strong-urge steps, muscle holds, think it through, what matters, write it out, plan.
- Otherwise: move, the trigger's two steps, think it through, what matters, write it out, lock it down (unless already blocked), plan.
- Trigger steps: stress → breathe, walk; bored → blocks, picture a place; lonely → reach out (text their person, or a scripted tap-reply talk-through if there's no one, with 988 if they mention self-harm), blocks; and so on. Each trigger shows its reason with a citation (`content/session.ts`).

**End.** Rate again. Under 4: "Decide now, not mid-urge," an if-then plan (what I'll do when this ends; next time if X then Y), held to finish. 4 or more: "Still pulling at you?" offers another round (walk + blocks, then picture + dot), up to two; after that it points to a CBT or ACT therapist instead. "I'm OK now" appears from the move step on and asks once ("Quieter isn't gone") before skipping to the plan.

**Leaving.** Close asks why: better, about to give in, not helping, no time. Each answer has a one-tap way to stay and a 3-second hold to quit. The answer is saved as the review's exit tap.

**"I'm about to give in."** On every screen of the session and the minutes after. It pushes the decision back 10 minutes instead of fighting it: a timer, their own reason or promise, lines that question the pleasure the urge promises (wanting isn't liking; how it actually goes), "10 minutes after giving in, how do you usually feel?", a text to their person if set, and quick rounds while the timer runs. At the end: rate it, then back to where they were or another 10 minutes. There is no "give in" button; leaving is still the 3-second hold.

**Resume.** The session saves its place in localStorage (`uh.session.live`, 2 hours, cleared on exit). Leaving to turn on a blocker, a reload, or the Help now button picks up on the same step, with "Start over" offered.

**The minutes after.** After the finish screen, a countdown (20 minutes by default) with a check-in every 5 minutes. "It's coming back" opens a quick round (blocks, breathe, dot, ride it out) while the countdown keeps running.

**Slip check.** On the next visit, 45 minutes to 36 hours after a finished session, a sheet asks: held on, slipped, having an urge now, or not now. A slip "right after" or "within the hour" adds 10 minutes to the minutes after, up to 40. Stored on the device only (`uh.session.*` in localStorage; cleared by Delete everything).

**Sound.** A soft drone and 90 recorded voice lines (`public/voice/`, keyed by a hash of the exact line text; changing a line drops its voice clip). One toggle in the top bar.

**Saved.** Each session saves an urge review (ratings, outcome win/help/left, trigger tag) so Progress and the course see it, plus the device-only session log.

**What it deliberately doesn't do:** no mascot or chat persona, no camera, no explicit language, no ads or upsells.

## Slip protocol

The steps below are the next-day look back (/app/slip). The in-the-moment reset is "I just slipped" (see the hours-after section). A slip is treated as information about the pattern, the way a therapist would treat it, and is built to prevent the "I already blew it" spiral that turns one lapse into a full relapse. No time estimates or "mostly taps" lines: they read as dismissive.

1. **Steady.** "You came back. That's the part that matters." A slip is part of most recoveries and doesn't erase progress. Total clean days shown, unchanged.
2. **What happened.** Typed first: "Tell it start to finish, in your own words" (required). Then optional quick tags for the plan: time, place, mood, HALT, device, what happened right before. A short chain analysis.
3. **What was missing.** Pick one: no plan for this situation; the plan didn't work; didn't use the tools; **nothing was missing, I chose to do it**; something else. An optional typed note. "I chose to do it" says so plainly (a slip is rarely an accident: there's a moment the urge makes its case and you agree; plan for that moment) and asks, typed: what did you tell yourself right before, and what were you hoping it would give you.
4. **Update the plan.** A suggested if-then for exactly this situation, edited and saved. For "I chose to do it" the plan is for the moment of deciding: "If I catch myself thinking '<their thought>', then I tap 'I'm about to give in' and wait 10 minutes before I decide anything." Those slips point the next review to Module 5 (thoughts that lead back).
5. **Back on track.** The practice streak continues. The next session may become a targeted review, following the adaptive rules.

**Tone rules:** no red, no zero counters, no "start over." If the user logs three or more slips in a week, the app adds a gentle note about the Help page and therapy options alongside the review session.

## Maintenance phase

After graduation, the app shifts to light, low-effort continuing care. Research supports continuing care with modest effects, and check-ups mainly help by reconnecting people to treatment when things slip ([EUDA summary](https://www.euda.europa.eu/best-practice/evidence-summaries/continuing-care-improve-treatment-outcomes_en)). So the goal is staying connected cheaply and catching warning signs early.

| Element | Frequency | Content |
| --- | --- | --- |
| Daily practice | Optional, 3 minutes | Movement, box breathing, or a body scan, rotating |
| Morning check-in | Daily for 30 days, then user's choice (daily, 3x a week, weekly) | Same fields as the course |
| Weekly check-in | Weekly | Lapses, strongest urge, stress level, sleep, one win |
| Monthly re-score | Monthly | PPCS-6 again; the trend appears on Progress |
| Booster lesson | Monthly | One short lesson revisiting a key skill or a new topic |
| Milestones | 30, 90, 180, 365 days | Celebration screen; later, a milestone token offer |

**Warning signs that trigger a return offer:**

- A lapse after 14 or more clean days
- Two or more lapses in a month
- Missed check-ins for 10 or more days
- Weekly urge strength rising for 2 weeks in a row
- Monthly score rising back toward the at-risk cut-off

The return offer is a single targeted module (usually environment or skills), not the whole course.

## Skills library

Each skill unlocks when the course teaches it, has a practice mode for calm moments, and joins the urge review rotation once practiced at least twice.

| Skill | What it is | Length | Unlocks | Evidence basis |
| --- | --- | --- | --- | --- |
| Move | Stand up, leave the room, 20 squats or a brisk walk | 20 sec to 5 min | Day 1 | Exercise reduces cravings (research on quitting other habits) |
| Box breathing | 4 seconds in, hold, out, hold | 2 min | Day 1 | Common calming exercise |
| Delay | Commit to waiting 10 minutes before deciding anything | 10 min | Module 4 | Cravings rise and fall over time |
| Values card | Read your own reasons and values | 10 sec | Module 1 | ACT |
| If-then plan | Run the plan written for this situation | 10 sec | Module 3 | Implementation intentions |
| Reach out | Text or call your chosen person | 1 min | Module 4 | Social support |
| Change the scene | Go somewhere public or outside | 5–10 min | Module 3 | Cue control |
| Thought check | Spot "just once" or "I already blew it" and answer it | 1 min | Module 5 | CBT |
| Self-compassion | A short script for after a slip or hard moment | 2 min | Module 5 | Slip research |
| Body scan | Brief mindfulness scan for stress | 3 min | Maintenance | Mindfulness |

The user can favorite skills, hide ones that don't fit them, and see each skill's personal success rate.

## Settings and toggles

Every option a user can change, with its default.

| Group | Setting | Options | Default |
| --- | --- | --- | --- |
| Program | Goal | Quit entirely / Cut back to a limit | Quit entirely |
| Program | Pace | Light 4 wk / Standard 6 wk / Intensive 10 wk | From intake |
| Program | Daily time | 5 min / 10 min / 20 min | 10 min |
| Program | Pause course | On / Off (for travel, illness) | Off |
| Content | Tone | Gentle / Direct | Gentle |
| Content | Faith-based reflections | On / Off | Off |
| Content | Milo | Shown / Hidden | Shown |
| Urge tool | Escalation step | Go outside / Cold shower / Text partner / Wait 10 minutes | Chosen at intake |
| Urge tool | Skill order | Automatic / Manual | Automatic |
| Urge tool | Move step length | 20 sec / 60 sec / Skip | 20 sec |
| Check-ins | Morning time | Any time | 8:00 |
| Check-ins | Evening time | Any time | 21:30 |
| Check-ins | Maintenance frequency | Daily / 3x a week / Weekly | Daily for 30 days, then weekly |
| Reminders | Risky-window reminder | On / Off, time range | On, at the user's riskiest time |
| Reminders | Notification wording | Neutral / Personal | Neutral |
| Privacy | Discreet mode | On / Off (neutral name and icon) | On |
| Privacy | App lock | Off / 4-digit PIN | Off |
| Privacy | Quick hide | On / Off (shake or button jumps to a neutral page) | Off |
| Support | Accountability partner | None / Add one (shares a weekly summary by link, never details) | None |
| Display | Theme | Dark / Light / System | System |
| Display | Text size | Default / Large / Extra large | Default |
| Display | Reduce motion | On / Off | Follows device |
| Data | Export | Download all data as a file | — |
| Data | Delete everything | Permanent, with confirmation | — |
| Data | Share anonymous usage counts | On / Off (asked at the end of onboarding) | The user's choice; nothing sent until they choose |
| Data | Backup reminder | Monthly / Off | Monthly |

## Notifications

Notifications work once the user saves the site to their home screen; the app prompts for this during onboarding. Every message is neutral enough that anyone glancing at the phone learns nothing.

| Notification | When | Example wording (neutral) |
| --- | --- | --- |
| Morning check-in | User's morning time | "Good morning. 30 seconds to set up your day." |
| Today's session | Two hours after check-in if not done | "Today's 3-minute session is ready." |
| Risky window | Start of the user's riskiest time | "Heads up: this is usually a harder time. Your plan is ready." |
| Evening check-in | User's evening time | "How did today go?" |
| Re-entry | After 3 missed days | "Welcome back whenever you're ready. 2 minutes to catch up." |
| Milestone | 7, 30, 90, 180, 365 clean days | "30 days. That's real progress." |
| Monthly re-score | Monthly in maintenance | "Your monthly check-up is ready." |

**Limits:** at most 3 notifications a day, none between 23:00 and 07:00 except the risky-window reminder when the user has set a late window, and never more than 2 re-entry messages in a row.

## Accountability (open)

An automated check-in buddy ("Tide") and a real-person peer partner were both tried in design and dropped: the buddy read as hokey, and the peer partner was ruled out. Accountability is being redesigned. Me shows five quick actions in one row: Breathe, Journal, My plan, Progress, Lessons.

## Commitment

A written promise to practice, signed with your name or initials, for 2, 4 or 8 weeks (`/app/commit`, offered from the reason card on Me). Writing a plan down and committing to it makes follow-through more likely than an intention kept in your head (implementation intentions; commitment devices).

- **What you can promise:** check in every evening; a lesson on 3, 5 or 7 days a week; open the Urge tool before acting on an urge. Only things the app can see on this device. Never clean days, so keeping a commitment never depends on hiding a slip.
- **Also written:** why (prefilled from your first reason) and what you'll do if you slip, decided ahead (lowers the "I've blown it" spiral).
- **Shown:** the signed promise laid out like a short letter, day N of N, and each week's promised vs done (evenings x/7, lesson days x/target, Urge tool uses). Status per week: on track, behind, kept, not all kept, not started. Today's evening never counts as missed before it happens; lessons fall behind only once the target can't be reached.
- **Me:** while active, the commitment card replaces the reason card and shows this week's counts.
- **Change or end:** signing a new one replaces it from today; ending moves it to `pastCommitments`. When it finishes: "You saw it through", with how many weeks were kept in full.
- **Money stake (not built):** if added, the stake would ride on the same practice promises, never on self-reported abstinence.

## Breathe, Journal and Explore layout

- **Breathe** (Me, first box) opens straight into box breathing, full screen and dark: 3 seconds to settle, then in 4, hold 4, out 4, hold 4, a dot tracing the square while it swells and settles. 1, 3 (default) or 5 minutes. Ending after 30 seconds or more logs a box-breathing practice.
- **Journal** (Me, second box): free text with optional prompts (including "Where I want to be in 10 years") and an optional mood. Entries listed newest first, each deletable. Stored with the rest of the device data, and in the account backup if one is on.
- **Explore** is a list of closed categories in three groups: Practice (coping skills), Learn how it works (one category per topic), and Watch, listen, go deeper (talks, podcasts, studies). Tapping a category opens its items; one is open at a time.

## Urge surfing removed

Urge surfing is gone from the whole product: the Urge session's "Ride it out" step and quick round, the skills library, the course (Module 4, lesson 1 is now "Change the situation"), the daily practice blocks, the month-2 booster, and Explore. Reason: it asks you to watch the urge and its body sensations, which for a sexual urge means attending to arousal itself and keeps the thoughts in play; dwelling on a craving tends to build it (elaborated intrusion theory, Kavanagh et al., 2005). Evidence for urge surfing with porn specifically was one uncontrolled pilot (13 men). User feedback: it brought the thoughts back and preceded slips. What replaces it does not ask the user to attend to the urge at all: change the situation (distance from the device, a different room, the next hour planned), movement, delay with busy hands, and the future-self imagery below. Copy no longer promises that urges peak and fade within a set time.

The landing page's "Try it here" and the Urge tool's imagery step picture a good day 10 years from now, one prompt at a time. Episodic future thinking (vivid, positive, personal) reduced delay discounting in a 2022 meta-analysis of 47 studies, most with positive imagery, and lowered cigarette craving in a preliminary study; it is untested on porn cravings, so copy makes no promise. "I'm about to give in" no longer asks the user to picture the act or weigh how it would feel; its lines point at the device, the room and the next thing to do.

## The hours after an urge, and "I just slipped"

The crisis session is cut to what works when someone is weakest: distance from the device, movement, delay, a reason, a plan. Changes from the evidence review:

- **Out of the crisis session:** "Write it out" (journal) and "Think it through" (play it forward). Writing and reasoning about the urge mid-craving keeps it in play; both stay available in calm practice and in the next-day look back.
- **"I'm about to give in" (10 minutes):** one action, "Walk it off while the timer runs". "Something else" opens a text to the user's person and the quick list. The "how will you feel after" question is gone: it asked the user to picture the act.
- **Breathing is optional.** No trigger path starts with it; it stays in the quick list. Stress now runs hold → blocks → walk.
- **Outcome measure is behaviour.** The before/after urge rating ("a→z") is no longer the headline. The app counts sessions that were still clear 90 minutes later (from the +90 check-in, the bedtime check-in, a slip report, or the next-day question).
- **Course Day 4:** the body-sensation question ("warmth or arousal") is replaced by "What usually comes right before an urge for you?" (situations, not sensations).

**End of a session: lock in the next few hours.** Three short pages: where the phone goes (charging outside the bedroom, another room, blocker on, handed to someone), what the next hour is, and what to do if it comes back. Hold to lock it in. The finish screen shows the plan and the check-in times.

**Check-ins at +30 min, +90 min and bedtime** (bedtime set on the finish screen, default 23:00, at least 2 h after). Each asks one thing: All good / It's pulling again / I slipped. A missed check-in is skipped, not stacked: only the latest due one shows. Check-ins stop after a slip, after bedtime, or 14 hours. They show when the app is open; a device notification fires only while the app is running in the background. Background delivery after the app is closed needs the push server (not in the static preview).

**"Stay with me" (replaces the 20/30-minute countdown).** The screen to leave open after a session. A stopwatch counts up (no countdown, no finish line) over the full-screen photo set, a new photo every 15 seconds in one shuffled order that then repeats. Lines rotate on top every 15 seconds: the user's own reasons, promise and value come up every other line, between short general lines; none promises the urge ends by a set time. Voice check-in every 5 minutes. Buttons: "It's coming back" (re-entry), "I'm bored" (things to do away from the screen, or Stack blocks / Walk it off / Breathe in the app, then back to the same clock), "I'm done". The first goal is 20 minutes (30 after a slip right after a session). "I'm done" before the goal takes three checks: is it boredom (with "Yeah, I'm bored" one tap away), is the phone where the plan says, then the user's own reason and a 3-second hold. After the goal it ends in one tap. No Close button on this screen; the user turns it off. No "text my person" button here by choice.

**Stay with me: what it shows is theirs.** Personal lines come from coursework, in this order: reasons (quoted), the Day 9 gap ("You want to be someone who …. Tonight is part of that."), the first sentence of the Day 12 letter if short, the signed promise, a full sentence for each top value (never a bare word), and the last two if-then plans. "I'm bored" lists their own picks first (Day 2, Plan page, or typed into "Something else", which is saved for next time), then ideas for the time of day: morning 5–11, day 11–17, evening 17–21, night otherwise. No bedtime ideas before evening; no food anywhere.

**Re-entry.** "It's pulling again" (or "It's coming back" from the after screen) opens the Urge tool on a short screen: "It's back. Same plan.", the phone and next-hour lines, and one action (stand up and move). No re-rating, no starting over.

**"I just slipped" (/app/slipped) is separate from the look back (/app/slip).** Right after a slip, the risk is the abstinence violation effect: "I already blew it" turns one lapse into a binge (Marlatt & Gordon 1985; Curry et al. 1987). Self-compassion after a failure increases the motivation to do better (Breines & Chen 2012). The guided reset, one step per screen:

1. Stop here: close it.
2. Get up and change rooms (60-second count).
3. Six short lines, one at a time: one slip is one slip; the next hour decides more than the last one did.
4. What still counts: days, sessions, times still clear, the reason.
5. The next thing (sleep first when it's late).
6. Where the phone goes. Hold to lock it in. That starts the check-ins again.

No questions about what happened. The look back is offered the next day (at least 6 hours later, a later calendar day, within 3 days): "Yesterday was a hard one. Look at what happened", or "Not today". Opening /slip with no prior reset offers "Reset the next hour first".

## Photos in calm exercises

The same public-domain set (src/lib/photos.ts) sits behind the calm moments: Breathe (a new photo every 30 s, darkened), the Urge tool's "picture 10 years from now" step and its 60-second extra (a new photo every 10 s), and the "You got through it" screen. Photos pick a fresh random order each time; with reduced motion they don't drift. Calm practices on the light screens (box breathing, body scan, self-compassion, values card in Explore and Tools) get a rounded photo band above the exercise. Rating, movement, the memory game and the hard-moment screens stay plain: photos are for settling, not for steps that need attention.

No copy promises offline use.

## Safety, privacy and data

**Safety**

- **18+ only.** The age gate blocks under-18 users and shows age-appropriate support resources instead.
- **Not therapy.** The landing page, onboarding, and Help page say clearly that this is a self-help program, not treatment or a medical device.
- **Distress check.** The weekly check-in includes one mood question. Very low answers, or three or more slips in a week, show the Help page with crisis resources such as the 988 Suicide & Crisis Lifeline in the US.
- **Referral path.** The Help page explains when to see a professional and links to therapist directories that let people filter for compulsive sexual behavior specialists.
- **Clinical review.** A licensed therapist reviews all lessons and the slip and distress wording before launch.

**Privacy**

- No account required. All data is stored on the user's device (in the browser's local database).
- No names, emails, or phone numbers collected unless the user adds an accountability partner or buys a token later.
- No ad pixels, no third-party trackers. Only anonymous, opt-in event counts from a fixed list (see Measurement plan): no user ID, no free text, grouped values. The only server data is the reminder service's push address and reminder times.
- The partner summary shares only counts (practice days, check-ins done), never lapses, triggers, or text, unless the user turns that on.
- Export and permanent delete available at any time.

**Data stored per user (on device):** intake answers and scores, plan settings, check-ins, urge logs, review tool outcomes, skill success rates, slip analyses, if-then plans, values and reasons, course progress.

**Known limit:** data stored only on one device is lost if the browser data is cleared. A later version adds optional encrypted backup.

## The token (later phase)

The token is the revenue product, launched once the web program works. It isn't required for the science, so it adds to the program rather than gating it.

**What it does**

- **Daily ritual:** tapping it opens the morning check-in, so the habit is physical.
- **Urge shortcut:** tapping it outside the morning window opens the urge review tool, with a small "check in instead" link.
- **Milestone marker:** like a 12-step chip, it marks earned progress at 30, 90, 180, and 365 days.
- **Future app key:** in the native app phase, tapping it unlocks blocked apps for a short window, pairing the course with self-exclusion the way gambling treatment trials do.

**How it works technically:** each token has an NFC tag (NTAG213) holding a plain URL, `https://<domain>/t?c=<code>` (the query form works on static hosting too). Phones open it in the browser with no app: iPhone XS and later read tags in the background, Android with NFC turned on. The site checks the time of day and whether the user has checked in, and opens the right screen: the morning check-in from 4:00 to 11:59 if it isn't done, otherwise the urge tool with a "Check in instead" link. A device that hasn't set up the program gets the urge tool, which needs no data. The first coin tapped on a set-up device pairs with it (stored on the device, `meta.token`). Built in `src/app/(quiet)/t` and `src/lib/token.ts`.

**Limits of the web version:**
- The domain written into the chips is permanent, so the production domain must be final before tags are programmed. A plain NTAG213 holds about 130 characters of URL, plenty for this.
- On iPhone, a tag opens Safari, not a home-screen install, and the two keep separate data. Someone who installed to the home screen lands in Safari without their plan; the urge tool still works, and the optional account sync carries the rest.
- A plain tag's URL can be copied, so a tap can't be proven physical. If that ever matters (e.g. the app-unlock key), NTAG 424 DNA tags sign each tap and a server checks it.
- A website can't lock other apps. Lock mode needs the native app (or the user's own phone automations).

**Design:** a 38mm matte metal or resin coin, no words or logo that reveal its purpose, a small wave mark on one side, the milestone number on the other. Discreet packaging with no product name on the outside.

**Product line (prices are assumptions to test)**

| Item | When offered | Price to test |
| --- | --- | --- |
| Starter token | After the first week of the course | $25–35 |
| Milestone tokens | 30, 90, 180, 365 days | $15–20 each, or a bundle |
| Gift token | Any time | Same as starter |

**Measure before scaling:** compare course completion and practice streaks between users with and without a token. If token users stay longer, that's both the marketing claim and the proof.

## Business model and success metrics

**Model:** the web program is free, with no subscription and no paywall on any skill. Revenue comes from the physical token (starter plus milestones). A possible later tier is paid human check-ins with a coach, since guidance raises completion. Only add it if free users ask for it.

**Why free core:** dropout is the main threat in this field (89% in the Hands-off app arm). A paywall adds friction at the exact moment people are most likely to quit, and QUITTR's hard-sell funnel is the main driver of its 1.9-star written reviews.

**Funnel math to watch (assumptions to test)**

| Stage | Target to test |
| --- | --- |
| Landing to onboarding start | 15% or more |
| Onboarding finished | 60% of starts |
| Active at day 7 | 40% |
| Module 2 finished | 30% |
| Token offer to purchase | 5–10% of week-1 actives |

At about $30 per starter token, 100 sales means about $3,000 before costs. Unit cost (tag, coin, packaging, shipping) needs a quote before pricing is locked.

**Outcome metrics (does it work?)**

- PPCS-6 score: at signup, end of course, and 3 months later. This is the primary outcome.
- Lapse frequency trend per week, measured on progress, not streak.
- Urge review success: share of sessions ending in "got through it." To be replaced by behavior: no use at +90 minutes, time to next use, re-urge rate.
- Module completion rate, and where people drop.
- D7, D30, and D90 retention.
- Token owners vs non-owners: completion and retention (correlation only, since buyers self-select).

**Kill or change criteria:** if D7 is under 20% after 100 onboarded users, fix onboarding and Module 1 before adding features. If PPCS-6 doesn't drop on average by course end, the content needs rework, not marketing.

## Functional review: fixes and exact data rules

A pass over the whole spec for things that wouldn't work as written, plus exact definitions so every number in the app is computed the same way every time.

### Fixes found in review

| Problem | Why it breaks | Fix |
| --- | --- | --- |
| Timed reminders need a server | Browsers can't schedule a notification for a set time on their own; the API that would have allowed it was dropped and Safari never supported it | A tiny push service stores only: the push address, reminder times, and time zone. No user ID, no logs, no wording. At reminder time it sends an empty "wake" push; the phone writes the notification text from its own on-device data. The address is deleted when notifications are turned off or data is deleted |
| iPhone can erase website data | Safari deletes a website's stored data after 7 days without use; apps added to the home screen are exempt | Onboarding pushes "Add to Home Screen" right after the plan screen. The app requests persistent storage. In the browser (not installed), a banner says data may be erased. A monthly reminder offers a backup file |
| Discreet name can't change after install | The home-screen name and icon are set when the app is installed | Ask about discreet mode in onboarding before the install prompt. Settings explains that switching later means reinstalling |
| Partner summary needs somewhere to live | There's no server holding user data | The summary is shared as an image, or as a link with the counts inside the link itself (after the #), which never reaches any server |
| Haptics don't work everywhere | iPhone browsers don't support web vibration | Haptics are an Android-only extra; nothing depends on them |
| Shake-to-hide needs permission on iPhone | Motion access requires a permission prompt | Quick hide also has a button; shake is optional |
| Late-night use splits across two dates | A midnight urge would count toward the next day | The app's day ends at 4:00 a.m. local time |
| Missed check-ins make counts unclear | A day with no check-in is neither clean nor a lapse | Defined below as "unknown" days |

### Exact data rules

| Number | Rule |
| --- | --- |
| App day | Runs from 4:00 a.m. to 3:59 a.m. local time |
| Clean day | A day the user confirmed "No lapse" in the evening check-in, or backfilled within 3 days |
| Unknown day | No confirmation after 3 days. Shown in gray. Never counted as clean or as a lapse |
| Total clean days | Count of all clean days. Never resets |
| Current run | Consecutive clean days since the last lapse. Unknown days pause it (no add, no reset) |
| Practice streak | Consecutive days with at least one check-in, session, or skill practice. Pause days and unknown days inside a pause don't break it |
| Urge trend | Average strongest-urge rating for the last 7 days vs the 7 days before. Counts as "down" or "up" only with a change of 1.0 point or more and at least 4 logs in each window |
| Skill success | A review session where the second rating is 3 or below, or dropped 3+ points. Skill score = (successes + 1) / (uses + 2). Ranking starts after 3 uses. 1 in 5 reviews uses the second-ranked skill so rankings stay current |
| Personal insight card | Needs 14+ days of logs and 5+ days in each group being compared, and a difference of 1.5+ points (or 30%+ in lapse rate). At most one a week. Worded as a pattern from their own data |
| Module completion | All of the module's sessions done (apply day and weekly review optional) |
| Active on day N | Any check-in, session, or review on app days N−1 to N+1 (used for day 7, 30, 90) |
| Outcome | PPCS-6 at intake, graduation, and monthly in maintenance. "Improved" = a drop of 3+ points |

### Measurement plan (data-driven, still private)

**Two layers:**

- **On the device:** everything the user logs, used only for their own Progress page and the adaptive rules. Never leaves the phone.
- **Anonymous counts (opt-in):** a fixed list of events with no user ID, no free text, no exact times (day level at most), and values grouped into ranges. Asked once at the end of onboarding with two equal buttons; changeable in Settings. Sent to a cookie-free analytics tool with custom events.

**Event list (the only things ever sent)**

| Event | When | Details sent |
| --- | --- | --- |
| landing\_view | Landing page opened | Experiment variant |
| intake\_start / intake\_done | Onboarding starts / ends | Track, goal type (quit or cut back) |
| installed | Added to home screen | — |
| active\_day | Fired once each on app days 1, 2, 3, 7, 14, 30, 60, 90 | Day number (builds a retention curve without any ID) |
| session\_done | A session is finished | Module, session number, one-tap rating (useful / somewhat / not) |
| module\_done | A module is finished | Module number |
| checkin\_done | A check-in is finished | Morning or evening |
| review\_done | Urge review ends | Outcome (win / escalated / left), skill used, drop range |
| slip\_protocol\_done | Slip protocol finished | — |
| outcome | At graduation and month 3 | PPCS-6 change range (improved / same / worse) |

Every event also carries the user's experiment variant, if any.

**What to check every week, and what to do about it**

| Metric | Action rule |
| --- | --- |
| Funnel: landing, intake start, intake done, installed, day 1, day 7, day 30 | Fix the biggest drop first, one change at a time |
| Drop-off by session | Rewrite any session where 15%+ more people stop than at the session before, or rated "useful" by under 60% |
| Urge review win rate by skill | After 50 uses, a skill under 30% wins gets reworked or removed from automatic rotation |
| Outcome | If under half of graduates improve on PPCS-6, rework the course content before any growth push |
| Each engagement feature | Every feature in the design sections has one metric (milestone animations: day 7 activity; the Voyage path: sessions started per active user; personal insight cards: day 30 activity). A feature that doesn't move its metric after a fair test is simplified or cut |

### Experiments

- **How:** the device randomly assigns itself to a variant on first open and stores it. The variant rides along with the anonymous events. Variants are switched on from a small settings file on the site, so tests start and stop without an app update.
- **Be honest about sample size:** to reliably detect day-7 activity going from 40% to 50%, you need about 385 people in each group (standard 5% false-alarm and 80% detection settings). Until traffic reaches that, compare two-week blocks before and after a change and treat results as directional, not proof.
- **Rules:** one test per metric at a time; write down the metric, minimum run length, and decision rule before starting; never test safety, crisis, or slip wording for engagement.

**First experiment queue:** 1) ~~landing page: a 60-second urge-surfing try vs going straight to intake~~ (shipped untested: the try is now a fixed landing section); 2) where the install prompt appears in onboarding; 3) dumb-phone urge mode vs standard (review win rate, return within 7 days); 4) Milo shown vs hidden by default; 5) default daily time of 5 vs 10 minutes.

## Build plan: stack and roadmap

**Stack**

| Layer | Choice | Why |
| --- | --- | --- |
| Framework | Next.js plus TypeScript | One codebase, easy to build with Claude Code |
| Styling | Tailwind with brand tokens | Colors and type from the brand section as variables |
| App shell | PWA (installable, offline) | Home-screen icon, works without signal |
| Storage | IndexedDB via Dexie, on device | Privacy: no account needed, nothing on a server |
| Content | MDX/JSON course files | Edit lessons without touching code |
| Optional sync | Encrypted backup (later) | Only if users ask to switch devices |
| Hosting | Vercel | Free tier is enough at launch |
| Token sales | Stripe Checkout or Shopify | No card handling on our site |
| Analytics | Privacy-first, anonymous counts only (e.g. Plausible) | No behavior data tied to a person |

**Roadmap**

| Phase | Weeks | Done when |
| --- | --- | --- |
| 0. Self-test | 1–2 | You run Module 1 and the urge review on paper or in notes daily |
| 1. Core app | 3–6 | Onboarding, Today, check-ins, urge review, slip protocol work offline |
| 2. Course content | 5–10 | All 6 modules written, reviewed by a licensed therapist |
| 3. Soft launch | 10–12 | 20–50 users, metrics wired, feedback form live |
| 4. Public launch | 12+ | Fixes from soft launch shipped, landing page and content plan |
| 5. Token | After D30 data exists | Supplier quote, prototype tapped by 10 testers |
| 6. Native app and blocker | Later | Screen Time API plus token unlock, only if web retention holds |

**Build order inside Phase 1:** storage layer, then onboarding and plan rules, then the Today tab and check-ins, then the urge review tool, then the slip protocol, then the Progress tab. Each piece is testable alone.

## Open questions and assumptions to test

| Question | Why it matters | How to test |
| --- | --- | --- |
| Can we use the PPCS-6 freely, and with which cut-off? | It's the main outcome measure | Check the authors' terms; email them if unclear |
| Who reviews the course content? | Safety and credibility | Find a licensed therapist (CBT or ACT) for a paid review |
| Does the free web app retain people past week 1? | The whole model depends on it | Soft launch, track D7 and D30 |
| Will anyone buy a token without a subscription habit? | It's the only revenue | Pre-order page or a waitlist before ordering stock |
| Does owning a token raise completion? | It's the marketing claim | Compare owners vs non-owners; later a small randomized giveaway |
| Do the morning and evening check-ins feel like a chore? | Daily loop drives retention | Track skip rates, and ask in-app after week 2 |
| Does the urge review help in the moment? | It replaces the panic button | Post-session rating plus lapse rate within 1 hour |
| How do religious users vs secular users respond? | Moral incongruence changes the right approach | Optional values question at onboarding; compare outcomes |
| Abstinence vs reduction goals | Research supports offering both | Let users pick; compare results |
| Age and safety | Minors and crisis cases | 18+ gate at launch; crisis links in Me tab and slip protocol |

**Biggest risk:** building everything before knowing if people stay past day 7. The soft launch exists to answer that cheaply.

## Daily program (90 days)

The course is being rebuilt as a 90-day daily program: six units of two weeks (14 days) plus a closing week, 91 days, one session a day in 7-day weeks (about 3 minutes: mixed lesson cards, one recall question, an exercise, one real-world mission, a reflection; day 7 of each week is a review), followed by maintenance for the rest of the year. Users who choose 10 or 20 minutes a day get one or three practice blocks after the exercise (see "Practice blocks"). Units written at full depth live in `content/program/` (Unit 1 so far) and replace that unit's five short sessions below; the rest still use the sessions in this spec until they're written.

Engagement and its limits. Each day mixes reading with interactive cards (guess first, true or false, flip cards, a number from the research), because guessing before learning and answering from memory help lessons stick. Practice earns light (10 per session, 5 per right answer, 5 for a mission done); days 7 and 14 of each unit end with a weekly chest (20 to 40 light, varying by week, and a streak shield if you hold fewer than 2); the end screen shows tomorrow's topic; the next session starts by asking about the last mission ("Not yet" costs nothing). Rules: rewards follow practice only, never clean days; nothing is ever taken away; a shield covers a missed day automatically; one session a day; no buying, countdowns, or leaderboards. Settings can start the program over from Day 1; a Tester mode switch (also `/app/me?tester=1`) lifts the one-a-day lock.

Why this length: the porn-specific trials gave far more than short daily cards (Hands-off: six weeks of modules; PornLoS: 24 individual and 6 group sessions), and the longest-running digital programs for other habits run for months (Smoke Free daily missions; Quit Genius, 52 weeks). No porn-specific trial has tested a 90-day app; that length is an inference from those programs and from the continuing-care evidence, not a direct finding.

## Accounts

Optional. Offered once, right after the plan is made (the screen after the last onboarding question: "Save your progress?", with "Not now"), unless the intake pointed to support first or the person is already signed in. Also reachable from Settings › Account, Me › Account, and the first onboarding screen ("I already have an account").

- Sign in with Google only (Google Identity Services button). The server checks the ID token's RS256 signature against Google's published keys (cached per Google's Cache-Control), the audience (`GOOGLE_CLIENT_ID`), the issuer, and expiry and issue time with 60 seconds of leeway. The account is keyed on the token's `sub`; the email is kept only to show which account is signed in.
- The backup is the device's data as JSON, sent over HTTPS and stored encrypted at rest with a server key (AES-256-GCM, `ACCOUNT_DATA_KEY`). This is not end-to-end: the server can decrypt it. The copy says "stored encrypted, used only to restore your progress, never shared or sold", and does not claim we can't read it.
- Sync: on app open, when the app is hidden, and right after each session. Unchanged here and newer on the account: download. Changed here: upload. Changed in both places: the person chooses which copy to keep; nothing is overwritten silently. A device with no plan yet uploads nothing. The reminder schedule each device computes for itself is not synced.
- Signing in: the account has no plan yet, so this device's progress is saved to it; this device has no plan yet, so the account's copy comes onto it; both have different progress, so nothing is overwritten and the Account page asks which to keep. Background sync waits until sign-in has decided (a sign-in left unfinished for 2 minutes signs out).
- Signing out keeps the data on the device and turns off Google's auto-select. Delete everything signs the device out and leaves the backup; Delete my account removes the account record, the email and the backup from the server.
- Without `GOOGLE_CLIENT_ID` the page says Google sign-in isn't switched on yet. Static previews (GitHub Pages, the artifact) have no server: the Account page says so and nothing is sent anywhere.
- Setup: `docs/GOOGLE_SIGNIN.md`.

## Explore

A bottom tab between Learn and Me: an open library, separate from the plan. Nothing in it is required, unlocked by the course, or counted as plan progress. Content lives in `content/explore.ts`.

- Practice coping skills: box breathing, move, delay, change the scene, reach out, thought check, self-compassion, body scan. Each has a page with why it works (with a source where one applies) and when to use it, then the same exercise the Urge button runs. Practice is logged as before. Any of these can be practiced from day 1. Stats, favorites and hiding moved to "Your skills" (`/app/tools`), linked from here. The Me tab no longer lists practice tools; the dashboard's Breathe shortcut opens the box breathing page.
- Learn how it works: short reads (2–3 minutes), in any order, four shown with "Show all", filterable by topic (Your brain; Myths, checked; Habits and change; Mind and calm). Each ends with "The short version", an optional skill to try, and its sources as DOI links. Which reads were opened is kept on the device only (`uh-explore-read`), not in the backup.
- Watch, listen, go deeper: over 6 hours of talks and podcast episodes by the researchers themselves, and free full-text studies with a plain summary, split into Watch / Listen / Read the studies, three shown with "Show all". Each item notes where it says more than its evidence ("Worth knowing"). Opened in a new tab. Speakers must be the researcher behind the work or a recognized expert in it; skipped on purpose: sources that sell a reset or reboot, and guests whose claims are disputed by the field.
- Rules for adding content: every claim traces to a peer-reviewed source listed with the read; every DOI must resolve and every link must be checked to exist; state limits of a study (sample, correlation vs cause) where a claim is often overstated; course copy rules apply (no named course trial, banned words); no sources from self-help "reboot" communities. `src/lib/__tests__/explore.test.ts` checks structure, DOI format and banned words.

## Practice blocks

Asked on the plan screen and changeable in Settings: "How much time can you give most days?" 5, 10 or 20 minutes (default 10). Every day keeps the same core (about 3 to 5 minutes). 10 minutes adds one practice block after the exercise; 20 adds three. Blocks come from `content/program/practice.ts`, scheduled per day so each skill is practiced on spaced days:

| Block | What you do | About | Source |
|---|---|---|---|
| Rehearse your exit | Pick a risky time coming up; set where the phone goes, where you go and what you do next; walk it once (from Day 4, when cravings are taught) | 4 min | Implementation intentions meta-analysis |
| Two minutes of movement | Rate energy, move, rate again | 3 min | Exercise and cravings meta-analysis |
| Recall from earlier days | 3 questions from earlier days: one from yesterday, the rest older | 2 min | Testing and pretesting effects; Spacing effect |
| One new if-then plan | One risky moment, one exact response | 3 min | Implementation intentions meta-analysis |
| Trace one urge | Chain of links before a recent urge, earliest exit point | 5 min | Psychotherapy for problematic pornography use |
| Thought record | One thought, rated, answered, rated again | 5 min | Homework in CBT |
| Values in action | One value, one small act today | 3 min | ACT for problematic pornography viewing |
| Plan something good | One enjoyable activity for tomorrow at a risky time | 3 min | Hands-off RCT (module 3, feeling better without porn) |

Rules: each block earns 5 light when finished; every block can be skipped, and "Skip practice today" goes straight to the mission. The time choice is fixed when a session opens, so changing it mid-day can't move a saved place.

Why this design: the Hands-off modules took 45 to 60 minutes a week and users named "too much reading" and "too many questions and typing tasks" as the weakest parts, with steep dropout. The 2025 meta-analysis found the number of sessions did not predict results. What does go with better results is practice between sessions (Homework in CBT; Home practice in mindfulness programs), both correlational. So more time buys practice, never more reading, and is always optional.

## Sources

- Hands-off RCT (6-week web program with MI, CBT, mindfulness, and wise social-psychological techniques; 264 people; less frequent use, d = 1.65; high dropout): https://pmc.ncbi.nlm.nih.gov/articles/PMC8987418/
- Psychotherapy for problematic pornography use, meta-analysis (20 studies, 2,021 people): https://pubmed.ncbi.nlm.nih.gov/40126561/
- ACT for problematic pornography viewing: https://pubmed.ncbi.nlm.nih.gov/27157029/
- App-delivered ACT for quitting cigarettes (2,415 adults; 28.2% vs 21.1% quit at 12 months against a standard app; acceptance of cravings mediated the effect): https://doi.org/10.1001/jamainternmed.2020.4055
- Wanting and liking (incentive sensitization; dopamine drives wanting more than pleasure): https://doi.org/10.1037/amp0000059
- Mindfulness-based relapse prevention: https://pmc.ncbi.nlm.nih.gov/articles/PMC8533446/
- Exercise and cravings meta-analysis: https://pubmed.ncbi.nlm.nih.gov/22861822/
- Implementation intentions meta-analysis (Gollwitzer and Sheeran, 94 studies)
- Abstinence violation effect (Marlatt relapse prevention model)
- JITAI review: https://pubmed.ncbi.nlm.nih.gov/34514668/
- Continuing care review: https://pubmed.ncbi.nlm.nih.gov/33500871/
- Guidance and completion meta-analysis (Cambridge)
- Moral incongruence (Grubbs; APA release) and 2025 latent profile study: https://pubmed.ncbi.nlm.nih.gov/40126576/
- PPCS-6 validation (26 languages)
- Gambling iCBT plus self-exclusion: https://pmc.ncbi.nlm.nih.gov/articles/PMC8997228/
- Spelpaus self-exclusion trial: https://clinicaltrials.gov/study/NCT06099522
- PornLoS (abstinence vs reduction goals; trial protocol, results pending): https://real.mtak.hu/210288
- Smoke Free daily missions trial (28,112 people; adjusted odds of quitting 1.90 with missions; low follow-up, app originator is an author): https://pubmed.ncbi.nlm.nih.gov/30728950/
- Testing and pretesting effects (retrieval practice; guessing before learning)
- Home practice in mindfulness programs (Parsons et al. 2017; 43 studies, 1,427 people; participants did about 64% of assigned practice, about 30 minutes a day; more practice went with better outcomes, a small association, r = 0.26): https://pubmed.ncbi.nlm.nih.gov/28527330/
- Homework in CBT (Kazantzis et al. 2016; 17 studies, 2,312 clients; doing more between-session practice, and doing it well, went with better outcomes; correlational): https://pubmed.ncbi.nlm.nih.gov/27816086/
- Spacing effect (distributed practice meta-analysis, Cepeda et al. 2006): https://pubmed.ncbi.nlm.nih.gov/16719566/
- Pornography use motivations (Bőthe et al. 2021; 3 samples, about 2,600 people; pleasure, stress reduction, emotional distraction, boredom avoidance and fantasy each linked to problematic use): https://pubmed.ncbi.nlm.nih.gov/32730047/
- Giving advice raises motivation (Eskreis-Winkler, Fishbach and Duckworth 2018; 2,274 people; givers more motivated than receivers, opposite of what people predicted): https://pubmed.ncbi.nlm.nih.gov/30281402/
- Everyday temptations (Hofmann, Baumeister, Förster and Vohs 2012; 205 adults beeped through a week, 7,827 reports; people high in self-control had as many desires but resisted less often, because they met fewer temptations): https://pubmed.ncbi.nlm.nih.gov/22149456/
- Habit formation in daily life (Lally et al. 2010; 96 people; automaticity took a median of 66 days, range 18 to 254; missing one day did not materially set it back): https://doi.org/10.1002/ejsp.674
- Habits in everyday life (Wood, Quinn and Kashy 2002; diary study; roughly 40 percent of daily actions were repeated in the same setting while people thought about something else): https://doi.org/10.1037/0022-3514.83.6.1281
- Changing circumstances disrupt habits (Wood, Tam and Guerrero Witt 2005; students moving to a new university; old habits held only where the setting stayed the same): https://doi.org/10.1037/0022-3514.88.6.918
- Thought suppression (Wegner et al. 1987, the white bear studies; trying not to think of something made it come back more): https://doi.org/10.1037/0022-3514.53.1.5
- Self-compassion and motivation (Breines and Chen 2012; four experiments; self-compassion after a failure led to more effort to improve than a self-esteem boost did): https://pubmed.ncbi.nlm.nih.gov/22645164/
- Pornography abstinence trial (Fernandez et al. 2023; 176 regular users randomly assigned to 7 days without porn or carrying on; no more withdrawal-type symptoms than controls; exploratory craving signal only with very frequent, high-problem use): https://doi.org/10.1007/s10508-022-02519-w
- Cyclic sighing trial (Balban et al. 2023; 5 minutes a day for a month; more gain in positive mood than mindfulness meditation; early and not yet replicated): https://doi.org/10.1016/j.xcrm.2022.100895

All prices, funnel targets, and retention numbers in this plan are assumptions to test, not findings.
