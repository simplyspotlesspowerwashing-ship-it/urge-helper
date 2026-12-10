/** Landing closing band: the hero's painting again, in its dawn colours. Decorative. */
import { withBase } from "@/lib/base";

export function DawnBand() {
  return (
    <div className="absolute inset-0" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
      <img
        src={withBase("/hero/dawn-day-1280.webp")}
        srcSet={`${withBase("/hero/dawn-day-1280.webp")} 1280w, ${withBase("/hero/dawn-day-2560.webp")} 2560w`}
        sizes="(max-aspect-ratio: 1/1) 210vw, 100vw"
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ objectPosition: "51% 62%" }}
        draggable={false}
      />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,14,28,0.72) 0%, rgba(8,14,28,0.45) 45%, rgba(8,14,28,0.05) 80%)" }} />
    </div>
  );
}
