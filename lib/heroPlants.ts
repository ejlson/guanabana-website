/* The painted leaf frame around the home page hero, exported from the
   "Home · desktop" board on the design canvas (1440 x 900 artboard).
   left / top / size are percentages of that 1440 x 900 stage, so the frame
   scales as one piece. Each plant is a painted botanical image in the brand
   colours (see public/hero/). Order matters only for ties in z. */

export type HeroPlant = {
  src: string;
  /** What the plant is; the images are decorative, so this is for maintainers. */
  kind: string;
  /** Intrinsic pixel size of the image, so the browser can reserve space. */
  width: number;
  height: number;
  /** Position and width as a percentage of the stage width / height. */
  left: number;
  top: number;
  size: number;
  z: number;
  /** transform-origin and rotation of the wrapper, as authored on the canvas. */
  origin?: string;
  rotate?: string;
  /** transform-origin and transform of the image itself (flips, tilts). */
  imgOrigin?: string;
  imgTransform?: string;
  /** Mask on the image, for a cut photo edge that only comes into view on extreme screens. */
  imgMask?: string;
};

export const HERO_STAGE = { width: 1440, height: 900 } as const;

export const HERO_PLANTS: readonly HeroPlant[] = [
  { src: "/hero/palm-frond-green.webp", kind: "Palm frond", width: 928, height: 1432, left: -21.806, top: -8.111, size: 44.444, z: 2, origin: "60.0% 100.0%", imgOrigin: "60.0% 100.0%", imgTransform: "translateY(-50%) scaleY(-1) translateY(50%) rotate(8deg) scaleX(1)", imgMask: "linear-gradient(to right, transparent, #000 10%)" },
  { src: "/hero/palm-frond-sage.webp", kind: "Palm frond", width: 893, height: 1256, left: -24.028, top: 14.111, size: 38.889, z: 3, origin: "102.9% 100.0%", rotate: "rotate(-20deg)", imgOrigin: "0 0", imgTransform: "translateX(95.7%) scaleX(-1) translateX(-95.7%) translate(88.5%, 100%) rotate(-18deg) scaleX(-1) translate(-88.5%, -100%)" },
  { src: "/hero/parlour-palm.webp", kind: "Parlour palm", width: 1000, height: 1499, left: 5.278, top: 41.667, size: 25.0, z: 4, origin: "45.5% 100.0%", imgOrigin: "45.5% 100.0%", imgTransform: "rotate(-16deg) scaleX(1)" },
  { src: "/hero/monstera-plum.webp", kind: "Monstera", width: 941, height: 988, left: -2.778, top: 43.333, size: 34.722, z: 6, origin: "36.0% 100.0%", imgOrigin: "36.0% 100.0%", imgTransform: "rotate(-14deg) scaleX(-1)" },
  { src: "/hero/strelitzia.webp", kind: "Strelitzia leaves", width: 710, height: 1560, left: 11.458, top: 35.778, size: 18.75, z: 5, origin: "50.0% 100.0%", imgOrigin: "50.0% 100.0%", imgTransform: "rotate(-14deg) scaleX(1)" },
  { src: "/hero/palm-frond-green-soft.webp", kind: "Palm frond", width: 928, height: 1432, left: 77.361, top: -8.111, size: 44.444, z: 2, origin: "40.0% 100.0%", imgOrigin: "40.0% 100.0%", imgTransform: "rotate(8deg) scaleX(1)" },
  { src: "/hero/palm-frond-sage.webp", kind: "Palm frond", width: 893, height: 1256, left: 80.972, top: 14.111, size: 38.889, z: 3, origin: "11.5% 100.0%", imgOrigin: "11.5% 100.0%", imgTransform: "rotate(18deg) scaleX(1)" },
  { src: "/hero/fan-palm.webp", kind: "Fan palm", width: 1000, height: 912, left: 68.056, top: 51.222, size: 36.111, z: 4, origin: "50.0% 100.0%", imgOrigin: "50.0% 100.0%", imgTransform: "rotate(0deg) scaleX(1)" },
  { src: "/hero/monstera-plum.webp", kind: "Monstera", width: 941, height: 988, left: 68.056, top: 43.333, size: 34.722, z: 6, origin: "64.0% 100.0%", imgOrigin: "64.0% 100.0%", imgTransform: "rotate(14deg) scaleX(1)" },
  { src: "/hero/strelitzia.webp", kind: "Strelitzia leaves", width: 710, height: 1560, left: 69.792, top: 35.778, size: 18.75, z: 5, origin: "50.0% 100.0%", imgOrigin: "50.0% 100.0%", imgTransform: "rotate(14deg) scaleX(-1)" },
  { src: "/hero/fan-palm.webp", kind: "Fan palm", width: 1000, height: 912, left: -0.694, top: 55.222, size: 33.333, z: 7, origin: "50.0% 100.0%", imgOrigin: "50.0% 100.0%", imgTransform: "rotate(0deg) scaleX(-1)" },
  { src: "/hero/anthurium-orange.webp", kind: "Anthurium", width: 392, height: 588, left: 58.542, top: 73.333, size: 11.806, z: 9, origin: "98.0% 100.0%", imgOrigin: "98.0% 100.0%", imgTransform: "rotate(6deg) scaleX(-1)" },
  { src: "/hero/monstera-orange.webp", kind: "Monstera", width: 1000, height: 982, left: 40.0, top: 69.0, size: 25.0, z: 7, origin: "40.0% 100.0%", imgOrigin: "40.0% 100.0%", imgTransform: "rotate(0deg) scaleX(1)" },
  { src: "/hero/heliconia-orange.webp", kind: "Heliconia", width: 776, height: 884, left: -0.694, top: 63.667, size: 20.833, z: 8, origin: "40.0% 100.0%", imgOrigin: "40.0% 100.0%", imgTransform: "rotate(-6deg) scaleX(1)" },
  { src: "/hero/anthurium-orange.webp", kind: "Anthurium", width: 392, height: 588, left: 30.278, top: 70.0, size: 13.194, z: 9, origin: "2.0% 100.0%", imgOrigin: "2.0% 100.0%", imgTransform: "rotate(-4deg) scaleX(1)" },
  { src: "/hero/heliconia-orange.webp", kind: "Heliconia", width: 776, height: 884, left: 22.917, top: 76.667, size: 14.583, z: 8, origin: "40.0% 100.0%", imgOrigin: "40.0% 100.0%", imgTransform: "rotate(-4deg) scaleX(-1)" },
  { src: "/hero/hibiscus-bush.webp", kind: "Hibiscus bush", width: 892, height: 613, left: 24.375, top: 82.444, size: 19.444, z: 8, origin: "46.0% 100.0%", imgOrigin: "46.0% 100.0%", imgTransform: "rotate(0deg) scaleX(1)" },
  { src: "/hero/hibiscus-salmon.webp", kind: "Hibiscus", width: 866, height: 867, left: 23.681, top: 73.889, size: 20.833, z: 9, origin: "73.0% 100.0%", imgOrigin: "73.0% 100.0%", imgTransform: "rotate(0deg) scaleX(-1)" },
  { src: "/hero/heliconia-salmon.webp", kind: "Heliconia", width: 1000, height: 667, left: 53.472, top: 74.667, size: 26.389, z: 8, origin: "50.0% 100.0%", imgOrigin: "50.0% 100.0%", imgTransform: "rotate(0deg) scaleX(1)" },
  { src: "/hero/bird-of-paradise.webp", kind: "Bird of paradise", width: 960, height: 1017, left: 75.694, top: 57.889, size: 27.778, z: 8, origin: "40.0% 100.0%", imgOrigin: "40.0% 100.0%", imgTransform: "rotate(0deg) scaleX(1)" },
  { src: "/hero/hibiscus-salmon-open.webp", kind: "Hibiscus", width: 668, height: 527, left: 60.208, top: 54.556, size: 18.75, z: 9, origin: "50% 100%", rotate: "rotate(-173deg)", imgOrigin: undefined, imgTransform: "rotate(-6deg) scaleX(1)" },
];


/* The footer has its own flower bed of whole botanical plates: see lib/footerPlants.ts. */
