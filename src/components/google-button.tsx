"use client";
/**
 * Google's own "Continue with Google" button (Google Identity Services). Google requires its button
 * to be rendered by its script, so this loads https://accounts.google.com/gsi/client once and
 * hands the ID token it returns to onCredential.
 */
import { useEffect, useRef, useState } from "react";
import { googleClientId } from "@/lib/account";

type Gsi = {
  accounts: {
    id: {
      initialize(o: { client_id: string; callback: (r: { credential: string }) => void; auto_select?: boolean; cancel_on_tap_outside?: boolean; ux_mode?: "popup" | "redirect"; itp_support?: boolean }): void;
      renderButton(el: HTMLElement, o: Record<string, unknown>): void;
    };
  };
};

let script: Promise<Gsi> | null = null;
function loadGsi(): Promise<Gsi> {
  const w = window as unknown as { google?: Gsi };
  if (w.google?.accounts?.id) return Promise.resolve(w.google);
  script ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.onload = () => (w.google?.accounts?.id ? resolve(w.google) : reject(new Error("gsi")));
    s.onerror = () => {
      script = null;
      reject(new Error("gsi"));
    };
    document.head.appendChild(s);
  });
  return script;
}

export function GoogleButton({ onCredential, disabled }: { onCredential: (credential: string) => void; disabled?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const cb = useRef(onCredential);
  const [state, setState] = useState<"loading" | "ready" | "off" | "error">("loading");

  useEffect(() => {
    cb.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    let live = true;
    (async () => {
      let id: string | null;
      try {
        id = await googleClientId();
      } catch {
        if (live) setState("error");
        return;
      }
      if (!id) {
        if (live) setState("off");
        return;
      }
      try {
        const g = await loadGsi();
        if (!live || !box.current) return;
        g.accounts.id.initialize({ client_id: id, callback: (r) => cb.current(r.credential), cancel_on_tap_outside: true, ux_mode: "popup", itp_support: true });
        g.accounts.id.renderButton(box.current, { type: "standard", theme: "outline", size: "large", text: "continue_with", shape: "pill", logo_alignment: "center", width: Math.min(400, box.current.offsetWidth || 320) });
        setState("ready");
      } catch {
        if (live) setState("error");
      }
    })();
    return () => {
      live = false;
    };
  }, []);

  return (
    <div data-google-button={state}>
      <div ref={box} className={`flex min-h-12 justify-center ${disabled ? "pointer-events-none opacity-50" : ""}`} aria-busy={state === "loading"} />
      {state === "off" && <p className="text-center text-[0.9375rem] text-muted">Google sign-in isn&rsquo;t switched on yet. Your progress is safe on this device.</p>}
      {state === "error" && <p className="text-center text-[0.9375rem] text-muted">Couldn&rsquo;t load Google sign-in. Check your connection and open this page again.</p>}
    </div>
  );
}
