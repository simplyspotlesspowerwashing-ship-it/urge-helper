import { PublicEffects } from "./effects";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PublicEffects />
      {children}
    </>
  );
}
