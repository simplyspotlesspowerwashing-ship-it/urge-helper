/**
 * Everything an accountability partner can ever read. Facts only: whether the user showed up,
 * and, only if they turn it on, that they had a rough night. Never what they wrote, never the
 * app's purpose. The goal is named in the user's own words ("my phone-at-night goal"), so the
 * partner doesn't need to know the topic. Messages are written to invite a kind word, not a
 * lecture: research on shame and guilt (Tangney) finds that being judged as a person makes
 * people hide, while attention to a specific action helps them repair it.
 */

/** Ready-made ways to name the goal. The user can write their own. */
export const GOAL_NAMES = ["my phone-at-night goal", "my screen-time goal", "my evening routine", "a habit I'm working on", "my no-porn goal"] as const;

export interface PartnerVars {
  user: string;
  partner: string;
  goal: string;
}

export interface Mail {
  subject: string;
  /** Plain-text paragraphs. Links are added by the server. */
  body: string[];
}

export const INVITE = (v: PartnerVars): Mail => ({
  subject: `${v.user} asked you to be their accountability partner`,
  body: [
    `Hi ${v.partner},`,
    `${v.user} is working on ${v.goal} and asked if you'd be their accountability partner.`,
    `Here's all it involves: a short note once a week saying how many days they checked in, and a heads-up if they go quiet for a day. You won't see anything they write, and you don't need to install anything.`,
    `If you get a heads-up, a short message is plenty, like "thinking of you, how's it going?" No need to ask for details or give advice.`,
  ],
});

export const WEEKLY = (v: PartnerVars, f: { days: number; urges: number; slips: number | null }): Mail => {
  const lines = [`This week ${v.user} checked in on ${f.days} of 7 days for ${v.goal}.`];
  if (f.urges > 0) lines.push(`They worked through ${f.urges === 1 ? "one hard moment" : `${f.urges} hard moments`} with their plan.`);
  if (f.slips !== null) lines.push(f.slips === 0 ? "No rough nights reported." : `They were honest about ${f.slips === 1 ? "one rough night" : `${f.slips} rough nights`} and kept going. Honesty like that is the hard part.`);
  lines.push(f.days >= 5 ? `A quick "proud of you for sticking with it" goes a long way.` : `A short "how's it going?" this week would help. Showing up matters more than a perfect week.`);
  return { subject: `${v.user}: this week`, body: [`Hi ${v.partner},`, ...lines] };
};

export const SILENCE = (v: PartnerVars, f: { since: string }): Mail => ({
  subject: `${v.user}: haven't heard from them`,
  body: [`Hi ${v.partner},`, `${v.user} hasn't checked in on ${v.goal} since ${f.since}. That can just mean a busy day.`, `A short message like "thinking of you, how's it going?" helps more than you'd think.`],
});

export const SLIP = (v: PartnerVars): Mail => ({
  subject: `${v.user}: a message today would help`,
  body: [`Hi ${v.partner},`, `${v.user} had a rough night with ${v.goal}, told the truth about it, and is back on track today.`, `A kind message today would help. No need to ask for details.`],
});

export const REWARD = (v: PartnerVars, f: { what: string }): Mail => ({
  subject: `${v.user} reached a goal`,
  body: [`Hi ${v.partner},`, `${v.user} reached a goal they set for ${v.goal}, and earned the reward they picked: ${f.what}.`, `Worth a congratulations.`],
});

export const ENDED = (v: PartnerVars): Mail => ({
  subject: `${v.user} stopped these notes`,
  body: [`Hi ${v.partner},`, `${v.user} has stopped the accountability notes for ${v.goal}. You won't get any more. Thanks for being there for them.`],
});

/** Added to the end of every email. */
export const FOOTER = (v: PartnerVars) => `You're getting this because ${v.user} added you as their accountability partner. You can stop these emails any time:`;

/** Pages the partner sees after tapping a link in an email. */
export const RESPOND_PAGES = {
  accept: (v: PartnerVars) => ({ title: "Thanks for saying yes", body: `You're ${v.user}'s accountability partner now. Expect a short note once a week. That's it.` }),
  decline: (v: PartnerVars) => ({ title: "No problem", body: `You won't get any notes. ${v.user} will see that you said no thanks, nothing more.` }),
  stop: (v: PartnerVars) => ({ title: "Stopped", body: `You won't get any more notes about ${v.user}. They'll see that the notes stopped.` }),
  invalid: () => ({ title: "This link doesn't work anymore", body: "It may have expired or been replaced. You don't need to do anything." }),
};
