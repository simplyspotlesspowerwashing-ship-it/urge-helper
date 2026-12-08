/**
 * Module 3 Session 1 checklist. SPEC.md safety note: link to the official Apple, Google,
 * and Microsoft help pages instead of copying steps that go out of date.
 * Links checked December 2026.
 */
export interface DeviceStep {
  id: string;
  label: string;
  optional?: boolean;
}

export const DEVICE_STEPS: DeviceStep[] = [
  { id: "filter", label: "Turn on the built-in content filter or screen time limits" },
  { id: "history", label: "Clear saved sites and history" },
  { id: "accounts", label: "Log out of accounts that lead you there" },
  { id: "dns", label: "A DNS-level filter", optional: true },
  { id: "passcode", label: "Give someone else the passcode", optional: true },
];

export const DEVICE_GUIDES: { platform: string; links: { label: string; href: string }[] }[] = [
  {
    platform: "iPhone",
    links: [
      { label: "Apple: Use Screen Time on iPhone or iPad", href: "https://support.apple.com/en-us/108806" },
      { label: "Apple: Content & Privacy Restrictions", href: "https://support.apple.com/en-us/105121" },
    ],
  },
  {
    platform: "Android",
    links: [
      { label: "Google: Digital Wellbeing on Android", href: "https://support.google.com/android/answer/9346420" },
      { label: "Google: SafeSearch", href: "https://support.google.com/websearch/answer/510" },
    ],
  },
  {
    platform: "Computer",
    links: [
      { label: "Microsoft: Family Safety on Windows", href: "https://support.microsoft.com/en-us/account-billing/getting-started-with-microsoft-family-safety-b6280c9d-38d7-82ff-0e4f-a6cb7e659344" },
      { label: "Apple: Screen Time content settings on Mac", href: "https://support.apple.com/guide/mac-help/change-content-privacy-settings-screen-time-mchlad1c54b0/mac" },
      { label: "Google: SafeSearch in any browser", href: "https://support.google.com/websearch/answer/510" },
    ],
  },
];
