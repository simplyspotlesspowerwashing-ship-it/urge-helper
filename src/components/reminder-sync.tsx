"use client";
import { useEffect } from "react";
import { appDay, addDays, diffDays } from "@/lib/appday";
import { buildSchedule } from "@/lib/notify";
import { buddyReminderText } from "@/lib/buddy";
import { syncReminders } from "@/lib/push";
import { CLEAN_MILESTONES } from "@/lib/counters";
import { morningOn, rescoreDue } from "@/lib/maintenance";
import type { AppData } from "@/lib/hooks";

/** Recomputes the reminder schedule from on-device data whenever it could have changed. */
export function ReminderSync({ app }: { app: AppData }) {
  const { raw, d, now } = app;
  const s = raw.settings;
  const lastActive = [...d.activeDays].sort().at(-1) ?? null;
  const daysSinceActive = lastActive ? diffDays(lastActive, d.today) : 0;
  const grad = d.course?.graduatedDay ?? null;
  const nextClean = CLEAN_MILESTONES.find((m) => m > d.totalClean);
  const key = [
    s.notifications,
    s.morningTime,
    s.eveningTime,
    s.riskyReminder,
    s.riskyStart,
    s.wording,
    s.discreet,
    s.maintenanceFrequency,
    s.milestoneNotifications,
    s.buddy,
    s.buddyName,
    d.today,
    !!d.morningToday,
    !!d.eveningToday,
    d.canStart,
    daysSinceActive,
    d.totalClean,
    d.streak,
    d.activeDays.has(d.today),
    raw.scores.length,
  ].join("|");

  useEffect(() => {
    if (!s.notifications) return;
    const lastScore = raw.scores.filter((x) => x.kind !== "intake").at(-1)?.day ?? null;
    const list = buildSchedule({
      now,
      enabled: true,
      morningTime: s.morningTime,
      eveningTime: s.eveningTime,
      risky: s.riskyReminder ? { start: s.riskyStart } : null,
      morningOn: (day) => morningOn(day, grad, s.maintenanceFrequency),
      morningDone: () => !!d.morningToday,
      eveningDone: () => !!d.eveningToday,
      sessionDueToday: d.canStart && !d.paused,
      sessionMinutes: s.dailyMinutes,
      morningDoneAt: d.morningToday ? new Date(d.morningToday.at) : null,
      daysSinceActive,
      // A clean-days milestone can only land tomorrow evening at the earliest (after tomorrow's check-in).
      upcomingMilestone:
        s.milestoneNotifications && nextClean && nextClean === d.totalClean + 1 ? { day: addDays(appDay(now), 1), value: nextClean } : null,
      rescoreDue: grad ? rescoreDue(lastScore, grad, d.today) : null,
    });
    const withText = s.buddy ? buddyReminderText(list, { today: d.today, streak: d.streak, activeToday: d.activeDays.has(d.today) }) : list;
    void syncReminders(withText, {
      wording: s.wording,
      valueWord: raw.meta.valueCard ?? "",
      discreet: s.discreet,
      sessionMinutes: s.dailyMinutes,
      buddy: s.buddy ? s.buddyName.trim() || "Tide" : null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}
