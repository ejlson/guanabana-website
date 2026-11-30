/* The footer's flower bed: whole painted botanical plates (the canvas's "E10 plates"),
   in the same painted brand palette as the home hero. Unlike the hero's paintings, these
   are whole plants with clean edges, so nothing looks cut off or faded on the plain plum.
   Each plant stands on the footer's foot; left / size are percentages of the band width. */

export type FooterPlant = {
  src: string;
  /** What the plant is; the images are decorative, so this is for maintainers. */
  kind: string;
  /** Intrinsic pixel size, so the browser can reserve space. */
  width: number;
  height: number;
  /** Left edge and width as a percentage of the band width. */
  left: number;
  size: number;
  /** How much of the plant's own height sits below the footer's foot (its stem). */
  sink: number;
  z: number;
  flip?: boolean;
};

export const FOOTER_PLANTS: readonly FooterPlant[] = [
  { src: "/footer/fan-palm-sage.webp", kind: "Fan palm", width: 1000, height: 912, left: -7, size: 27, sink: 8, z: 2 },
  { src: "/footer/bird-of-paradise.webp", kind: "Bird of paradise", width: 1000, height: 782, left: 13, size: 19, sink: 6, z: 5 },
  { src: "/footer/hibiscus-bush.webp", kind: "Hibiscus bush", width: 892, height: 613, left: 26, size: 19, sink: 4, z: 6 },
  { src: "/footer/heliconia-orange.webp", kind: "Heliconia", width: 891, height: 1510, left: 42, size: 10, sink: 4, z: 3 },
  { src: "/footer/cycad.webp", kind: "Cycad", width: 1000, height: 573, left: 46, size: 24, sink: 6, z: 4 },
  { src: "/footer/heliconia-pink.webp", kind: "Heliconia", width: 886, height: 1491, left: 64, size: 10, sink: 4, z: 3, flip: true },
  { src: "/footer/orchid.webp", kind: "Orchid", width: 864, height: 1556, left: 70, size: 13, sink: 4, z: 5 },
  { src: "/footer/fan-palm-green.webp", kind: "Fan palm", width: 1000, height: 912, left: 79, size: 28, sink: 8, z: 2, flip: true },
];
