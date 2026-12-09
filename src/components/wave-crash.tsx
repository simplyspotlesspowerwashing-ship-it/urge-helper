/**
 * A wave that rolls up over the screen and washes off the top, once, when the urge tool opens.
 * Pure CSS; it never blocks taps. With reduced motion it ends instantly in its off-screen state.
 */
export function WaveCrash() {
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      <div className="anim-wave-crash absolute inset-x-[-10%] top-0 h-[150vh]">
        <svg className="block h-[90px] w-full" viewBox="0 0 1200 90" preserveAspectRatio="none">
          <path d="M0 90 V52 C140 10 260 4 380 34 C470 56 540 30 600 18 C700 0 820 8 920 40 C1010 66 1100 36 1200 22 V90 Z" fill="#7fd0c3" />
          <path d="M0 90 V64 C160 30 280 28 400 52 C500 72 580 46 660 36 C780 22 880 34 980 58 C1060 76 1130 56 1200 46 V90 Z" fill="#2f9a8b" />
        </svg>
        <div className="h-[calc(100%-150px)] w-full" style={{ background: "linear-gradient(180deg, #2f9a8b 0%, #1f7d72 30%, #0c3b37 100%)" }} />
        {/* Trailing edge: the back of the wave, so it leaves with a curve rather than a straight cut. */}
        <svg className="block h-[60px] w-full" viewBox="0 0 1200 60" preserveAspectRatio="none">
          <path d="M0 0 H1200 V18 C1080 52 960 56 840 30 C720 6 600 12 480 38 C360 62 220 56 0 24 Z" fill="#0c3b37" />
        </svg>
        <span className="anim-foam absolute top-[18px] left-[22%] h-3 w-3 rounded-full bg-white/80" />
        <span className="anim-foam absolute top-[6px] left-[48%] h-2 w-2 rounded-full bg-white/70 [animation-delay:60ms]" />
        <span className="anim-foam absolute top-[26px] left-[71%] h-2.5 w-2.5 rounded-full bg-white/75 [animation-delay:120ms]" />
      </div>
    </div>
  );
}
