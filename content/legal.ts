/**
 * Privacy policy and terms, for the GitHub Pages build (no server, no sign-in). Written from what
 * the code does (src/app/app/(app)/feedback, src/lib/events.ts, src/lib/analytics.ts, the partner ByHand view):
 * change this file whenever a feature starts sending or keeping something new.
 */
export const CONTACT = "urgehelper@gmail.com";
/**
 * Where the GitHub Pages build sends feedback (FormSubmit emails it to CONTACT). The first note
 * triggers a one-time activation email; after activating, FormSubmit offers a random alias to
 * use here instead of the address.
 */
export const CONTACT_FORM = `https://formsubmit.co/ajax/${CONTACT}`;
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
      p: ["There are no accounts and no sign-in. Apart from visit counts, something leaves your device only when you choose it:"],
      list: [
        "Feedback: when you send a note from Send feedback, the note, the kind you picked, the page you sent it from and, only if you add it, your email address are sent to our inbox. Nothing else from the app goes with it.",
        "Accountability partner: the weekly update is a message you send yourself, through your own messaging or email app. It contains counts only (days you showed up, urges you got through, rough nights only if you turn that on). We don't send it and don't see it.",
        "Visit counts (automatic): which pages of the site are opened, with the browser, device type, country and linking site that come with any visit, and the label of the link you came from (such as ?utm_source=tiktok). Counted without cookies and without an ID that follows you. Nothing you write and nothing after the # in a link is sent. If your browser sends Do Not Track, nothing is counted.",
        "Usage counts (only if you say yes, during setup or in Settings): a fixed list of event names with grouped values, such as \"finished a session\", and the label of the link you first came from. No ID, no text you wrote, no exact times. Settings › Data › See exactly what is counted lists them all.",
      ],
    },
    {
      h: "What we never do",
      list: [
        "We don't sell your data or share it for advertising.",
        "We don't use advertising trackers or cookies for tracking.",
        "We don't have a copy of your plan, journal or progress. They're only on your device.",
      ],
    },
    {
      h: "Services we use",
      list: [
        "GitHub Pages: hosts the app. Like any web host, it handles your IP address and may keep short-lived server logs.",
        "FormSubmit: delivers feedback notes to our email inbox (Gmail). Their own privacy terms cover what they keep.",
        "Umami (cloud.umami.is): counts visits and, if you said yes, usage counts. It doesn't use cookies; Umami states that it doesn't store IP addresses.",
      ],
    },
    {
      h: "How long we keep things, and how to remove them",
      list: [
        "Everything on your device stays until you remove it: Settings › Data › Delete everything. Uninstalling the app or clearing your browser's data also removes it.",
        "Feedback notes stay in our inbox. Email us and we'll delete yours.",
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
      p: ["Urge Helper is meant for adults. If you think a child has sent us information, email us and we'll delete it."],
    },
    {
      h: "Security",
      p: [
        "Connections are encrypted (HTTPS). Your data is stored only in your browser on your device, so anyone who can open your phone and this app can see it. The Privacy settings can hide the app's name and icon on your home screen.",
      ],
    },
    {
      h: "Changes",
      p: ["If we add anything that sends data, such as accounts or scheduled reminders, we'll update this policy before it's switched on, change the date at the top, and say what changed in the app."],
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
        "Only send partner updates to someone who knows you and has agreed to get them.",
        "Don't try to break, overload or get into parts of the service that aren't yours.",
      ],
    },
    {
      h: "Your content",
      p: [
        "What you write is yours. We don't claim any rights to it. It stays on your device; we don't have a copy.",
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
      p: ["You can stop using Urge Helper and delete your data at any time (Settings › Data › Delete everything)."],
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
