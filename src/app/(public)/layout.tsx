import { UrgeButton } from "@/components/shell";
import { PublicEffects } from "./effects";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicEffects />
      {children}
      <UrgeButton aboveTabs={false} />
    </>
  );
}
