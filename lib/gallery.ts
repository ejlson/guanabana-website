/* The restaurant's own photos, imported from the old site's gallery
   (November 2026) and renamed after what each one shows. */

export type Photo = { src: string; alt: string; width: number; height: number };

const p = (file: string, width: number, height: number, alt: string): Photo => ({
  src: `/gallery/${file}.webp`,
  width,
  height,
  alt,
});

export const GALLERY: Photo[] = [
  p("jerk-chicken", 1500, 1500, "Two plates of oak-smoked jerk chicken with rice & peas and salad"),
  p("dining-room-1", 1500, 1000, "The dining room with green walls hung with bright paintings"),
  p("island-roast", 1500, 1500, "The Island Roast: sliced beef, Yorkshire pudding, plantain and jerk gravy"),
  p("cactus-fries", 1500, 2250, "Cactus fries on a long plate with a pot of sour cream"),
  p("summer-coolers", 1500, 1500, "Three summer coolers garnished with orange, lime and strawberry"),
  p("jerk-platter", 1024, 1280, "A jerk platter with rice & peas, plantain, salad and dips"),
  p("room-brick-wall", 853, 1280, "A painting on a warm-lit brick wall with trailing plants"),
  p("sea-bass", 1500, 1000, "Pan-fried sea bass on feta mash with coconut herb sauce"),
  p("triple-carne-burger", 1500, 1500, "A triple-meat burger with cheese and lettuce in a brioche bun"),
  p("vegetable-trio", 1280, 697, "Carlita's vegetable trio: black beans, chickpeas, callaloo, plantain and rice"),
  p("fresh-juices", 1500, 1500, "Four freshly squeezed juices in green, orange, yellow and red"),
  p("room-banquette", 853, 1280, "Candlelit tables along a long banquette in the evening"),
  p("jerk-chicken-2", 1500, 1000, "Jerk chicken with fried plantain and rice"),
  p("smoked-beef", 1500, 1500, "Smoked beef sliced open on the grill"),
  p("mocktail", 1500, 1500, "A layered fruit mocktail with a spiced sugar rim"),
  p("painting-red-bird", 1500, 1874, "A painting of a red bird from the dining room walls"),
  p("halal-steak", 1500, 1500, "A halal steak being cut, with fries and a frozen drink"),
  p("bbq-chicken", 828, 1019, "Honey BBQ chicken topped with pea shoots"),
  p("dining-room-2", 1500, 1000, "Teal chairs and colourful artwork in the dining room"),
  p("steak-on-grill", 1500, 2666, "A steak searing over open flames"),
  p("vegetable-trio-served", 1500, 1588, "The vegetable trio being served beside a glass being poured"),
  p("room-warm-tables", 853, 1280, "Wooden tables under warm lights, ready for service"),
  p("beef-steak", 1500, 1000, "Steak with rice and green beans"),
  p("steak", 1500, 1733, "Steak and fries with a peppercorn sauce"),
  p("butchers-block-steak", 1500, 2250, "A steak piled with fries"),
  p("raw-steaks", 1152, 2048, "Raw marbled steaks before cooking"),
];
