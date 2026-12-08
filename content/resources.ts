/** Help and safety resources. Reviewed links only; check them before launch. */
export interface Resource {
  name: string;
  detail: string;
  href: string;
  action?: string;
}

export const CRISIS_US: Resource[] = [
  { name: "988 Suicide & Crisis Lifeline", detail: "Call or text 988, any time, in the US.", href: "tel:988", action: "Call 988" },
  { name: "988 by text", detail: "Text 988 if talking is hard right now.", href: "sms:988", action: "Text 988" },
  { name: "Crisis Text Line", detail: "Text HOME to 741741 in the US.", href: "sms:741741?&body=HOME", action: "Text HOME" },
];

export const CRISIS_WORLD: Resource = {
  name: "Find a helpline",
  detail: "Free, confidential helplines in other countries.",
  href: "https://findahelpline.com/",
  action: "Open findahelpline.com",
};

export const EMERGENCY_LINE = "If you might act on thoughts of harming yourself, call your local emergency number now.";

export const THERAPY_DIRECTORIES: Resource[] = [
  {
    name: "Psychology Today therapist directory",
    detail: "Filter by your area and by the issue \"Sex Addiction\" to find people who treat compulsive sexual behavior.",
    href: "https://www.psychologytoday.com/us/therapists/sex-addiction",
    action: "Open directory",
  },
];

export const TEEN_RESOURCES: Resource[] = [
  { name: "Teen Line", detail: "Teens talking with trained teens, by text, call, or email.", href: "https://www.teenline.org/", action: "Open teenline.org" },
  { name: "988 Suicide & Crisis Lifeline", detail: "Call or text 988 in the US. It's for any age.", href: "tel:988", action: "Call 988" },
  { name: "Find a helpline", detail: "Helplines for young people in other countries.", href: "https://findahelpline.com/", action: "Open findahelpline.com" },
];
