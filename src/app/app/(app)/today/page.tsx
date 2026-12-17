"use client";
/** Old home. Lessons now live in Learn (/app/course) and check-ins in Me; keep links working. */
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryParam } from "@/lib/hooks";

export default function TodayRedirect() {
  const router = useRouter();
  const welcome = useQueryParam("welcome");
  useEffect(() => {
    router.replace(welcome === "1" ? "/app/course?welcome=1" : "/app/course");
  }, [router, welcome]);
  return null;
}
