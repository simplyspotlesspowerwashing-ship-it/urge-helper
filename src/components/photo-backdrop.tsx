"use client";
/**
 * A full-bleed photograph behind a calm exercise (Breathe, the Urge tool's picture step and win
 * screen): the public-domain set in src/lib/photos.ts, darkened so light text stays readable.
 * Picks a fresh random order on each mount (client-only, so the server render has no photo and
 * it fades in). With `every`, cross-fades to the next photo on that many seconds; drift is off
 * with reduced motion. Put it inside an `isolate` element (the page's main), or the layout's
 * background paints over it.
 */
import { useEffect, useState } from "react";
import { useClientValue } from "@/lib/hooks";
import {
  ALL_PHOTOS,
  PHOTO_SIZES,
  photoSrc,
  photoSrcSet,
  shuffled,
  type Photo,
} from "@/lib/photos";

export function PhotoBackdrop({
  every,
  photos = ALL_PHOTOS,
  dim = "strong",
}: {
  every?: number;
  photos?: readonly Photo[];
  dim?: "strong" | "soft";
}) {
  const [order, setOrder] = useState<Photo[] | null>(null);
  const [i, setI] = useState(0);
  const still = useClientValue(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    true,
  );
  useEffect(() => {
    // Random, so only on the client; a frame later keeps the server render and first paint equal.
    const id = requestAnimationFrame(() => setOrder(shuffled(photos)));
    return () => cancelAnimationFrame(id);
  }, [photos]);
  useEffect(() => {
    if (!every || !order || order.length < 2) return;
    const t = setInterval(() => setI((n) => n + 1), every * 1000);
    return () => clearInterval(t);
  }, [every, order]);
  if (!order) return null;
  const shown = i % order.length;
  // Mount only the current photo and the one fading out, so a long session doesn't load every photo.
  const prev = (shown - 1 + order.length) % order.length;
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-black"
      aria-hidden
      data-photo-backdrop={order[shown].key}
    >
      {order.map((p, k) =>
        k === shown || (i > 0 && k === prev) ? (
          <div
            key={`${p.key}-${k === shown ? i : i - 1}`}
            className="anim-fade absolute inset-0 transition-opacity duration-[2000ms] ease-out"
            style={{ opacity: k === shown ? 1 : 0 }}
          >
            <img
              src={photoSrc(p.key)}
              srcSet={photoSrcSet(p.key)}
              sizes={PHOTO_SIZES}
              alt=""
              decoding="async"
              className={`h-full w-full object-cover ${still ? "" : k % 2 ? "reel-drift-b" : "reel-drift-a"}`}
              style={
                still
                  ? undefined
                  : { animationDuration: `${every ? every + 2 : 40}s` }
              }
            />
          </div>
        ) : null,
      )}
      <div
        className={`absolute inset-0 ${dim === "strong" ? "bg-[#0b1118]/70" : "bg-[#0b1118]/50"}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40" />
    </div>
  );
}

/** A rounded photo band at the top of a calm practice on a light screen. One random photo per mount. */
export function PhotoBand({ className = "" }: { className?: string }) {
  const [p, setP] = useState<Photo | null>(null);
  const still = useClientValue(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    true,
  );
  useEffect(() => {
    const id = requestAnimationFrame(() => setP(shuffled(ALL_PHOTOS)[0]));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <div
      className={`relative h-40 overflow-hidden rounded-[var(--radius-card)] bg-[#0b1118] ${className}`}
      aria-hidden
      data-photo-band={p?.key}
    >
      {p && (
        <img
          src={photoSrc(p.key, 1280)}
          srcSet={photoSrcSet(p.key)}
          sizes="(min-width: 36rem) 36rem, 100vw"
          alt=""
          decoding="async"
          className={`anim-fade h-full w-full object-cover ${still ? "" : "reel-drift-a"}`}
          style={still ? undefined : { animationDuration: "40s" }}
        />
      )}
    </div>
  );
}
