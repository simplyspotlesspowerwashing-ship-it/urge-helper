"use client";
import { usePathname } from "next/navigation";
import { AppProvider, TabBar, UrgeButton } from "@/components/shell";
import { AftershockCheck } from "@/components/session/aftershock-check";
import { SlipCheck } from "@/components/session/slip-check";

/** Screens in the bright course world get the Foam background in light mode. */
const COURSE_WORLD = ["/app/today", "/app/course", "/app/progress", "/app/session", "/app/learn", "/app/booster"];
const NO_TABS = ["/app/onboarding", "/app/session", "/app/checkin", "/app/rescore", "/app/booster", "/app/catchup"];

export function AppChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const world = COURSE_WORLD.some((p) => pathname.startsWith(p));
  const tabs = !NO_TABS.some((p) => pathname.startsWith(p));
  return (
    <div className={`min-h-dvh ${world ? "bg-course" : "bg-bg"}`}>
      <AppProvider>
        {children}
        {tabs && <TabBar />}
        <UrgeButton aboveTabs={tabs} />
        <SlipCheck />
        <AftershockCheck />
      </AppProvider>
    </div>
  );
}
