import { GALLERY, type Photo } from "@/lib/gallery";

/* What the gallery page shows, as laid out on the "Gallery D" boards: the photos
   in each chapter, and the brand leaves in each sprig. */

export type LeafName = "banana-orange" | "banana-split-plum" | "heliconia-orange" | "plum" | "sage" | "salmon";
/** A leaf in a sprig: name, left edge and width in px at full size, and rotation about the stem. */
export type LeafSpec = [name: LeafName, x: number, w: number, rot: number];

const byFile = new Map(GALLERY.map((p) => [p.src.replace(/^\/gallery\/|\.webp$/g, ""), p]));

/** A photo from lib/gallery.ts by its file name. Fails the build if the file is missing. */
export function photo(file: string): Photo {
  const p = byFile.get(file);
  if (!p) throw new Error(`No gallery photo called "${file}"`);
  return p;
}

export type Tile = Photo | "print" | "seal";

export type Chapter = {
  id: string;
  title: string;
  text: string;
  lead: Photo;
  tiles: Tile[];
  leaves: LeafSpec[];
  /** On wide screens: the large photo on the left, the words on the right, the arches right to left. */
  flip?: boolean;
};

export const CHAPTERS: Chapter[] = [
  {
    id: "food",
    title: "The food",
    text: "Jerk smoked over oak, plantain, and a roast that brings Saturday and Sunday together.",
    lead: photo("jerk-chicken-2"),
    tiles: [photo("cactus-fries"), photo("sea-bass"), photo("jerk-platter"), photo("vegetable-trio-served")],
    leaves: [
      ["banana-orange", 30, 96, -28],
      ["heliconia-orange", 110, 110, -6],
      ["banana-split-plum", 190, 120, 22],
      ["salmon", 250, 72, 48],
    ],
  },
  {
    id: "drinks",
    title: "The drinks",
    text: "Rum punch, sorrel, mocktails for every table and juices pressed fresh.",
    lead: photo("summer-coolers"),
    // Photos first; on wide screens the row runs right to left, as on the 1440 board.
    tiles: [photo("mocktail"), photo("fresh-juices"), "print", "seal"],
    flip: true,
    leaves: [
      ["plum", 40, 90, -30],
      ["sage", 120, 84, -4],
      ["heliconia-orange", 190, 100, 20],
      ["banana-orange", 260, 70, 44],
    ],
  },
  {
    id: "room",
    title: "The room",
    text: "Brick walls, warm light, painted birds and a skylight overhead.",
    lead: photo("dining-room-1"),
    tiles: [photo("room-banquette"), photo("painting-red-bird"), photo("room-brick-wall"), photo("room-warm-tables")],
    leaves: [
      ["banana-split-plum", 20, 120, -26],
      ["salmon", 120, 80, -6],
      ["sage", 180, 90, 18],
      ["plum", 250, 76, 42],
    ],
  },
];

export const TITLE_LEAVES: LeafSpec[] = [
  ["salmon", 6, 36, -34],
  ["heliconia-orange", 26, 48, -6],
  ["banana-split-plum", 56, 56, 20],
];

export const CTA_LEFT: LeafSpec[] = [
  ["sage", 20, 80, -34],
  ["plum", 80, 70, -10],
  ["salmon", 130, 60, 18],
];

export const CTA_RIGHT: LeafSpec[] = [
  ["heliconia-orange", 20, 64, -16],
  ["banana-orange", 80, 58, 8],
  ["banana-split-plum", 110, 80, 30],
];

export const CTA_PHONE: LeafSpec[] = [
  ["sage", 6, 34, -30],
  ["plum", 34, 32, -12],
  ["salmon", 62, 30, 4],
  ["heliconia-orange", 88, 34, 16],
  ["banana-split-plum", 112, 46, 32],
];
