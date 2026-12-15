/**
 * The public-domain photo set (National Park Service, NASA) used by the landing reel and the
 * calm exercises. Files: public/try/{key}-{1280,1920,2560}.webp; sources in public/try/CREDITS.md.
 */
import { withBase } from "./base";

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
    key: "earth",
    credit: "Sunrise over the Atlantic from the Space Station · NASA",
  },
  {
    key: "summit",
    credit: "The Grand Teton at sunrise · National Park Service",
  },
  {
    key: "earthset",
    credit: "Earth setting behind the Moon, Artemis II · NASA",
  },
];

export const ALL_PHOTOS: readonly Photo[] = [IDLE_PHOTO, ...PHOTOS];

export const photoSrc = (key: string, w: 1280 | 1920 | 2560 = 1920) =>
  withBase(`/try/${key}-${w}.webp`);
export const photoSrcSet = (key: string) =>
  `${photoSrc(key, 1280)} 1280w, ${photoSrc(key, 1920)} 1920w, ${photoSrc(key, 2560)} 2560w`;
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
