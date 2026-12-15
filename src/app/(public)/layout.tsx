import { UrgeButton } from "@/components/shell";
import { AftershockCheck } from "@/components/session/aftershock-check";
import { PublicEffects } from "./effects";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicEffects />
      {children}
      <UrgeButton aboveTabs={false} />
      <AftershockCheck />
    </>
  );
}
