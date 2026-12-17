"use client";
/** Old entry point. There's no age question any more: go straight to onboarding. */
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Start() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/app/onboarding");
  }, [router]);
  return null;
}
