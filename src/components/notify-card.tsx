"use client";
import { useState } from "react";
import { Button, Card } from "./ui";
import { enableNotifications, pushConfigured, pushSupported } from "@/lib/push";

const MESSAGES: Record<string, string> = {
  denied: "Notifications are blocked for this app. You can allow them in your phone's settings, then try again.",
  unsupported: "This browser can't receive reminders. On iPhone, they work once the app is saved to your home screen.",
  unconfigured: "Reminders aren't set up on this site yet. Check-ins still work when you open the app.",
  error: "Reminders couldn't be turned on. Check your connection and try again.",
};

export function NotificationCard() {
  const [msg, setMsg] = useState<string | null>(null);
  if (!pushSupported() || !pushConfigured()) return null;
  return (
    <Card className="mb-4">
      <p className="font-semibold">Turn on reminders?</p>
      <p className="text-[0.9375rem] text-muted">Up to 3 a day, never between 23:00 and 7:00 except your risky-window heads-up. The wording never says what this app is for.</p>
      <Button
        small
        className="mt-3"
        onClick={async () => {
          const r = await enableNotifications();
          setMsg(r === "on" ? null : MESSAGES[r]);
        }}
      >
        Turn on reminders
      </Button>
      {msg && (
        <p role="status" className="mt-2 text-[0.9375rem]">
          {msg}
        </p>
      )}
    </Card>
  );
}
