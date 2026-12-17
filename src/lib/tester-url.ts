import { setTester } from "./actions";

/**
 * ?tester=1 on /app/me or /app/settings turns tester mode on (every level opens), but only on a
 * local build (localhost), where the tests run. The live site ignores it, so nobody can skip the
 * one-a-day course by editing the address. ?tester=0 turns it off anywhere.
 */
export function applyTesterParam(): void {
  const v = new URLSearchParams(location.search).get("tester");
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  if (v === "0" || (v === "1" && local)) void setTester(v === "1");
}
