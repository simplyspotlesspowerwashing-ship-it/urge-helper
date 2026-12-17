/**
 * Privacy policy and terms. Written from what the code does (src/server/*, src/lib/events.ts):
 * change this file whenever a feature starts sending or keeping something new.
 */
export const CONTACT = "urgehelper@gmail.com";
export const UPDATED = "December 17, 2026";

export interface LegalSection {
  h: string;
  p?: string[];
  list?: string[];
}

export const PRIVACY: { title: string; intro: string; sections: LegalSection[] } = {
  title: "Privacy policy",
  intro:
    "Urge Helper is built so that what you write stays with you. Most of the app works entirely on your device. This page lists every case where something leaves it, what is kept, and how to remove it.",
  sections: [
    {
      h: "What stays on your device",
      p: [
        "Your plan, check-ins, lessons, written answers, journal, slips, progress and settings are saved in your browser's storage on your device. We can't see them.",
        "If you clear your browser's data or lose your phone, this copy is gone unless you have a backup. You can make a backup file any time in Settings › Data.",
      ],
    },
    {
      h: "When something leaves your device",
      p: ["Only when you turn on one of these features:"],
      list: [
        "Account (optional, Google sign-in): we keep your Google email address, the account ID Google gives us, and an encrypted backup of the data listed above, so you can move it to a new phone. The backup is encrypted where it's stored. Our server holds the key to read it, so we could read it if we had to; we don't look at it.",
        "Accountability partner (optional): we keep your partner's name and email, the name you gave them, your goal in your own words, your time zone, and day-level facts for the last 21 days (which days you checked in, how many urges you got through, and rough nights only if you chose to share them). Never anything you wrote in the app. Your partner gets emails only after they accept.",
        "Reminders (optional): your browser's push address, your upcoming reminder times and your time zone, so reminders arrive on time.",
        "Feedback (optional): the note you write, the kind you picked, the page you sent it from and, only if you add it, your email address.",
        "Usage counts (optional, off until you turn it on in Settings): a fixed list of event names with grouped values, such as \"finished a session\". No ID, no text you wrote, no exact times.",
      ],
    },
    {
      h: "What we never do",
      list: [
        "We don't sell your data or share it for advertising.",
        "We don't use advertising trackers or cookies for tracking.",
        "We don't read your backup or your journal.",
      ],
    },
    {
      h: "Services we use",
      p: ["These companies process data for us only to run the features above:"],
      list: [
        "Vercel: hosts the app. Like any web host, it handles your IP address and keeps short-lived request logs.",
        "Upstash: stores the account, partner, reminder and feedback records described above.",
        "Resend: sends partner emails, and feedback notes to our own inbox.",
        "Google: confirms who you are when you sign in. We receive your email address and account ID, nothing else.",
        "Your browser's push service (Apple, Google or Mozilla): delivers reminders.",
      ],
    },
    {
      h: "Short-lived data",
      p: [
        "To stop abuse, the server counts requests per IP address for up to an hour (for example, how many feedback notes or partner invites were sent). These counters expire on their own. A sign-in stays active for up to 180 days unless you sign out.",
      ],
    },
    {
      h: "How long we keep things, and how to remove them",
      list: [
        "Account and backup: until you delete them. Delete account, on the Account page, removes both from our server straight away. The copy on your device stays.",
        "Partner: ending it in the app stops all emails, and your partner is told. To have the record erased from our server too, email us.",
        "Reminders: turning them off removes your push address.",
        "Feedback: we keep the most recent 2,000 notes. Email us to delete yours.",
        "Everything on your device: Settings › Data › Delete everything.",
      ],
    },
    {
      h: "Your rights",
      p: [
        `You can ask what we hold about you, ask for a copy, or ask us to correct or delete it. Email ${CONTACT} and we'll answer within 30 days. Depending on where you live (for example the EU, UK or California), the law gives you these rights; we offer them to everyone.`,
      ],
    },
    {
      h: "Age",
      p: ["Urge Helper is meant for adults. If you are under 18, please don't use the account, partner or feedback features. If you think a child has given us information, email us and we'll delete it."],
    },
    {
      h: "Security",
      p: [
        "Connections are encrypted (HTTPS). Backups are encrypted at rest, and sign-in tokens are stored only as hashes. No system is perfectly secure; if we learn of a breach that affects you, we'll tell you.",
      ],
    },
    {
      h: "Changes",
      p: ["If this policy changes, we'll update the date at the top and say what changed in the app."],
    },
    {
      h: "Contact",
      p: [`Questions or requests: ${CONTACT}`],
    },
  ],
};

export const TERMS: { title: string; intro: string; sections: LegalSection[] } = {
  title: "Terms of use",
  intro: "By using Urge Helper, you agree to these terms. They're written to be read.",
  sections: [
    {
      h: "What Urge Helper is",
      p: [
        "A self-help program for people who want to quit or cut back on porn. It teaches skills drawn from published research and gives you tools to practice them.",
        "It is not therapy, medical care or a medical device. It doesn't diagnose or treat any condition, and it isn't a substitute for a licensed professional. Lessons are based on the research cited on the Science page and have not been reviewed by a clinician.",
      ],
    },
    {
      h: "In a crisis",
      p: [
        "Urge Helper can't respond to emergencies. If you might hurt yourself or someone else, call your local emergency number now. In the US, call or text 988. The Help page lists more places to turn.",
      ],
    },
    {
      h: "Beta",
      p: [
        "Urge Helper is in beta. Features may change, break or be removed. Keep a backup of anything that matters to you (Settings › Data).",
        "Some features may require payment in the future. If that happens, we'll say so clearly in the app before anything is charged; nothing you've already done will be taken away without notice.",
      ],
    },
    {
      h: "Who can use it",
      p: ["You must be 18 or older."],
    },
    {
      h: "Your part",
      list: [
        "Use it for yourself, lawfully.",
        "Only invite an accountability partner who knows you and would want to hear from you. Don't use the partner feature to send email to people who haven't agreed to it.",
        "Don't try to break, overload or get into parts of the service that aren't yours.",
        "Keep your Google account secure; anyone who can sign in to it can see your backup.",
      ],
    },
    {
      h: "Your content",
      p: [
        "What you write is yours. We don't claim any rights to it. We store it on our server only for the features you turn on, as described in the privacy policy, and only to run them.",
        "If you send feedback, we may use your ideas to improve the app without owing you anything for them.",
      ],
    },
    {
      h: "Our content",
      p: ["The app, its lessons, text and design belong to us or to their stated sources. Photos are public domain or used under their licenses. You may use the app for your own personal use; please don't copy or resell its content."],
    },
    {
      h: "No guarantees",
      p: [
        "We work to make Urge Helper helpful and reliable, but we provide it as it is, without promises that it will work for you, be available at all times, or be free of errors. Results differ from person to person.",
      ],
    },
    {
      h: "Limits on our responsibility",
      p: [
        "To the extent the law allows, we aren't liable for indirect or consequential losses, or for loss of data, arising from your use of the app. Nothing in these terms limits responsibility that the law doesn't allow us to limit.",
      ],
    },
    {
      h: "Ending",
      p: ["You can stop using Urge Helper and delete your data at any time (Settings › Data, and Delete account on the Account page). We may suspend access for anyone who misuses the service, for example by using the partner feature to harass people."],
    },
    {
      h: "Changes",
      p: ["We may update these terms. If a change matters, we'll tell you in the app. Using the app after a change means you accept it."],
    },
    {
      h: "Contact",
      p: [`${CONTACT}`],
    },
  ],
};
