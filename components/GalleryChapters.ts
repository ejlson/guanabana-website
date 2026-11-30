import { GALLERY, type Photo } from "@/lib/gallery";

/* What the gallery page shows, as laid out on the "Gallery F" boards (full-width bento):
   each chapter's tiles in order, and the brand leaves in each sprig. Each tile's `area`
   names its place in the grid, set in GalleryPage.module.css. */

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

/** The shapes the brand uses for pictures. */
export type Shape = "arch" | "cornerRight" | "cornerLeft" | "segment" | "soft";

export type Tile = { area: string } & (
  | { kind: "words"; tone: "cream" | "plum" | "leaf"; leaves: LeafSpec[] }
  | { kind: "photo"; photo: Photo; shape: Shape }
  /** The booking stamp on the palm-frond print. */
  | { kind: "stamp" }
  /** The G seal on salmon: decoration only. */
  | { kind: "seal" }
  | { kind: "instagram" }
  | { kind: "book" }
);

export type Chapter = { id: string; title: string; text: string; tiles: Tile[] };

export const CHAPTERS: Chapter[] = [
  {
    id: "food",
    title: "The food",
    text: "Jerk smoked over oak, plantain, and a roast that brings Saturday and Sunday together.",
    tiles: [
      {
        area: "a1",
        kind: "words",
        tone: "cream",
        leaves: [
          ["banana-orange", 34, 50, -20],
          ["heliconia-orange", 72, 58, -4],
          ["banana-split-plum", 114, 66, 20],
          ["salmon", 154, 40, 40],
        ],
      },
      { area: "a2", kind: "photo", photo: photo("jerk-chicken-2"), shape: "cornerRight" },
      { area: "a3", kind: "photo", photo: photo("cactus-fries"), shape: "arch" },
      { area: "a4", kind: "stamp" },
      { area: "a5", kind: "photo", photo: photo("sea-bass"), shape: "soft" },
      { area: "a6", kind: "photo", photo: photo("jerk-platter"), shape: "segment" },
      { area: "a7", kind: "photo", photo: photo("vegetable-trio-served"), shape: "soft" },
    ],
  },
  {
    id: "drinks",
    title: "The drinks",
    text: "Rum punch, sorrel, mocktails for every table and juices pressed fresh.",
    tiles: [
      {
        area: "b1",
        kind: "words",
        tone: "plum",
        leaves: [
          ["salmon", 34, 48, -22],
          ["sage", 74, 46, -4],
          ["heliconia-orange", 114, 54, 18],
          ["banana-orange", 154, 40, 38],
        ],
      },
      { area: "b2", kind: "photo", photo: photo("summer-coolers"), shape: "cornerLeft" },
      { area: "b3", kind: "photo", photo: photo("mocktail"), shape: "arch" },
      { area: "b4", kind: "photo", photo: photo("fresh-juices"), shape: "arch" },
      { area: "b5", kind: "seal" },
      { area: "b6", kind: "instagram" },
    ],
  },
  {
    id: "room",
    title: "The room",
    text: "Brick walls, warm light, painted birds and a skylight overhead.",
    tiles: [
      {
        area: "c1",
        kind: "words",
        tone: "leaf",
        leaves: [
          ["banana-split-plum", 30, 60, -18],
          ["salmon", 78, 44, -6],
          ["banana-orange", 112, 48, 16],
          ["heliconia-orange", 150, 42, 36],
        ],
      },
      { area: "c2", kind: "photo", photo: photo("dining-room-1"), shape: "cornerRight" },
      { area: "c3", kind: "photo", photo: photo("room-banquette"), shape: "arch" },
      { area: "c4", kind: "photo", photo: photo("painting-red-bird"), shape: "arch" },
      { area: "c5", kind: "photo", photo: photo("room-brick-wall"), shape: "soft" },
      { area: "c6", kind: "photo", photo: photo("room-warm-tables"), shape: "segment" },
      { area: "c7", kind: "book" },
    ],
  },
];

/** The sprig beside the page title, at phone size; CSS scales it up on wider screens. */
export const TITLE_LEAVES: LeafSpec[] = [
  ["salmon", 28, 30, -30],
  ["heliconia-orange", 46, 40, -6],
  ["banana-split-plum", 72, 46, 18],
];
