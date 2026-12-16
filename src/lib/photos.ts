/**
 * The public-domain photo set (National Park Service) used by the landing reel and the
 * calm exercises. Files: public/try/{key}-{1280,1920,2560}.webp; sources in public/try/CREDITS.md.
 */
import { withBase } from "./base";
import { CALM_PHOTOS } from "./photos-calm";

export type Photo = { key: string; credit: string };

export const IDLE_PHOTO: Photo = {
  key: "night",
  credit: "Northern lights, Glacier National Park · National Park Service",
};

/** The reel photos (the idle photo is kept apart: it's the landing section's own). */
export const PHOTOS: readonly Photo[] = [
  {
    key: "wake",
    credit: "Sunrise on Yellowstone Lake · National Park Service",
  },
  {
    key: "people",
    credit: "Madison River, Yellowstone · National Park Service",
  },
  {
    key: "proud",
    credit: "Morning light on Grand Teton · National Park Service",
  },
  {
    key: "summit",
    credit: "The Grand Teton at sunrise · National Park Service",
  },
  {
    key: "mcdonald-fog",
    credit: "Morning fog on Lake McDonald, Glacier · National Park Service",
  },
  {
    key: "mcdonald-reflect",
    credit:
      "Morning reflections, Lake McDonald, Glacier · National Park Service",
  },
  {
    key: "mcdonald-mist",
    credit: "Morning mist over Lake McDonald, Glacier · National Park Service",
  },
  {
    key: "delicate-arch",
    credit: "Sunrise from Delicate Arch, Arches · National Park Service",
  },
  {
    key: "matterhorn",
    credit: "Little Matterhorn at sunset, Glacier · National Park Service",
  },
  {
    key: "apgar",
    credit: "Sunset over the Apgar Mountains, Glacier · National Park Service",
  },
  {
    key: "oxbow-spring",
    credit: "Oxbow Bend in spring, Grand Teton · National Park Service",
  },
  {
    key: "oxbow-glow",
    credit: "First light at Oxbow Bend, Grand Teton · National Park Service",
  },
  {
    key: "swiftcurrent",
    credit: "Sunset at Swiftcurrent Lake, Glacier · National Park Service",
  },
  {
    key: "many-glacier",
    credit: "Sunrise in Many Glacier, Glacier · National Park Service",
  },
  {
    key: "terrace-tree",
    credit: "Sunrise near Terrace Spring, Yellowstone · National Park Service",
  },
  {
    key: "geyser-dawn",
    credit:
      "Sunrise in Upper Geyser Basin, Yellowstone · National Park Service",
  },
  {
    key: "gardner-sky",
    credit:
      "Sunrise over the Gardner River, Yellowstone · National Park Service",
  },
  {
    key: "lower-falls",
    credit:
      "Morning light on the Lower Falls, Yellowstone · National Park Service",
  },
  {
    key: "jackson-creek",
    credit: "Jackson Creek, Glacier · National Park Service",
  },
  {
    key: "tangled-creek",
    credit:
      "Foggy sunrise at Tangled Creek, Yellowstone · National Park Service",
  },
  {
    key: "teton-clouds",
    credit: "Clouds over the Tetons, Grand Teton · National Park Service",
  },
  {
    key: "hayden-valley",
    credit: "Sunrise over Hayden Valley, Yellowstone · National Park Service",
  },
];

export const ALL_PHOTOS: readonly Photo[] = [IDLE_PHOTO, ...PHOTOS];

/**
 * "Stay with me" runs for as long as it's open: a new photo every 15 seconds, so the full set is
 * one shuffled pass (about 30 minutes at 120 photos), then the same order repeats.
 */
export const STAY_PHOTOS: readonly Photo[] = [...ALL_PHOTOS, ...CALM_PHOTOS];

/** The calm set (keys "c-…", public/calm) comes in 1280 and 1920 only: it sits darkened behind text. */
const isCalm = (key: string) => key.startsWith("c-");
export const photoSrc = (key: string, w: 1280 | 1920 | 2560 = 1920) =>
  isCalm(key) ? withBase(`/calm/${key.slice(2)}-${Math.min(w, 1920)}.webp`) : withBase(`/try/${key}-${w}.webp`);
export const photoSrcSet = (key: string) =>
  isCalm(key)
    ? `${photoSrc(key, 1280)} 1280w, ${photoSrc(key, 1920)} 1920w`
    : `${photoSrc(key, 1280)} 1280w, ${photoSrc(key, 1920)} 1920w, ${photoSrc(key, 2560)} 2560w`;
/** For a photo that covers the screen: on portrait screens it's cropped from a 3:2 frame. */
export const PHOTO_SIZES = "(max-aspect-ratio: 3/2) 150vh, 100vw";

export function shuffled<T>(
  list: readonly T[],
  rand: () => number = Math.random,
): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
