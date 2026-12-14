"use client";
import { usePathname } from "next/navigation";
import { AppProvider, UrgeButton } from "@/components/shell";

export function QuietChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const urge = pathname.startsWith("/urge") || pathname.startsWith("/breathe");
  return (
    <div className="mood-quiet min-h-dvh">
      <AppProvider quiet>
        {children}
        {!urge && <UrgeButton aboveTabs={false} />}
      </AppProvider>
    </div>
  );
}
