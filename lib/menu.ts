import cms from "./cms.json";
import snapshot from "./menu.snapshot.json";

/* The menus, from the Maginhawa Group's shared Sanity CMS (Studio: Menus ->
   Guanabana). `npm run pull-cms` (scripts/pull-cms.mjs) fetches the three
   published menu documents into lib/menu.snapshot.json; this file turns that
   snapshot into the shapes app/menu/page.tsx has always used.

   What stays here, in code: the menu notes (halal, allergens, service charge)
   and the house favourites with their photos. Prices are in pounds. */

export type Diet = "v" | "ve";
export type Dish = {
  name: string;
  /** A number of pounds, or text for split prices such as "15.0 / 7.0". */
  price: number | string;
  description?: string;
  diet?: Diet[];
};
export type MenuSection = {
  id: string;
  title: string;
  /** One line under the heading: when it's served, or how it's priced. */
  kicker?: string;
  intro?: string;
  dishes: Dish[];
};

export const DIET_LABEL: Record<Diet, string> = { v: "Vegetarian", ve: "Vegan" };

type CmsItem = { name: string; price?: string; description?: string; dietary?: string[] };
type CmsSection = { title: string; subtitle?: string; priceLabel?: string; intro?: string; items: CmsItem[] };
type CmsMenu = { id: string; title: string; setPrice?: string; terms?: string[]; sections: CmsSection[] };

const MENUS = snapshot.menus as CmsMenu[];
const PARTY_ID = cms.menus.party;

function cmsMenu(id: string): CmsMenu {
  const m = MENUS.find((x) => x.id === id);
  if (!m) throw new Error(`lib/menu.ts: ${id} is not in lib/menu.snapshot.json. Run npm run pull-cms.`);
  return m;
}

/** A heading as a link anchor: "Island Roast" -> "island-roast". */
export function anchor(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** The CMS price as the page prints it: "25" -> 25 (shown "25.0"); "+5" on the set menu -> "+£5";
 *  two decimals ("8.75") and split prices as written, so nothing is rounded. */
export function sitePrice(price: string | undefined, setMenu: boolean): number | string {
  if (setMenu) return price ? `+£${price.replace(/^\+/, "")}` : "";
  if (price && /^\d+(?:\.\d)?$/.test(price)) return Number(price);
  return price ?? "";
}

/* Anchors must be unique across every tab and not clash with the tab panels'
   own ids, or a deep link would open the wrong one. A repeat gets "-2". */
const taken = new Set(["food", "drinks", "party", "favourites"]);
function uniqueId(base: string): string {
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

function sections(id: string): MenuSection[] {
  const setMenu = id === PARTY_ID;
  return cmsMenu(id).sections.map((s) => {
    const kicker = [s.subtitle, s.priceLabel].filter(Boolean).join(" · ");
    return {
      id: uniqueId(`${setMenu ? "party-" : ""}${anchor(s.title) || "section"}`),
      title: s.title,
      ...(kicker ? { kicker } : {}),
      ...(s.intro ? { intro: s.intro } : {}),
      dishes: s.items.map((i) => ({
        name: i.name,
        price: sitePrice(i.price, setMenu),
        ...(i.description ? { description: i.description } : {}),
        ...(i.dietary?.length ? { diet: i.dietary.filter((d): d is Diet => d === "v" || d === "ve") } : {}),
      })),
    };
  });
}

const [FOOD_ID, DRINKS_ID] = cms.menus.ids;

export const FOOD: MenuSection[] = sections(FOOD_ID);
export const DRINKS: MenuSection[] = sections(DRINKS_ID);

/** The party set menu: three courses, a choice of one at each. Prices are supplements. */
export const PARTY = {
  price: Number(cmsMenu(PARTY_ID).setPrice),
  terms: cmsMenu(PARTY_ID).terms ?? [],
  courses: sections(PARTY_ID),
};

export const MENU_NOTES = [
  "All our meat is halal.",
  "Our oak smoked jerk chicken can look pink from the natural smoking process. It's cooked through to a safe temperature.",
  "Our food may contain or come into contact with allergens. Please tell us about any allergies or dietary needs.",
  "A discretionary 12.5% service charge is added to your bill.",
] as const;

/** Menu prices are printed the way the restaurant prints them: 25.0, 29.5, "15.0 / 7.0". */
export function menuPrice(price: number | string): string {
  return typeof price === "number" ? price.toFixed(1) : price;
}

export function findDish(sectionId: string, name: string): Dish | undefined {
  return [...FOOD, ...DRINKS].find((s) => s.id === sectionId)?.dishes.find((d) => d.name === name);
}

export type Favourite = { section: string; name?: string; title: string; note: string; image: string; width: number; height: number; alt: string };

/** The house favourites at the top of the food menu: a dish (or the cheapest in a section) and its photo.
 *  Each points at a food section's anchor and a dish's name as they are in the CMS. */
const FAVOURITE_CARDS: Favourite[] = [
  { section: "mains", name: "Jerk chicken", title: "Jerk chicken", note: "Oak smoked, honey BBQ or spicy jerk", image: "/gallery/jerk-chicken.webp", width: 1500, height: 1500, alt: "Two plates of oak smoked jerk chicken with rice & peas and salad" },
  { section: "island-roast", title: "Island Roast", note: "Saturday & Sunday", image: "/gallery/island-roast.webp", width: 1500, height: 1500, alt: "Island Roast with sliced beef, roast potatoes and carrots" },
  { section: "starters", name: "Cactus fries", title: "Cactus fries", note: "With sour cream and chives", image: "/gallery/cactus-fries.webp", width: 1500, height: 2250, alt: "Cactus fries on a long plate with a pot of sour cream" },
  { section: "mains", name: "Pan-fried sea bass", title: "Pan-fried sea bass", note: "Feta mash, coconut herb sauce", image: "/gallery/sea-bass.webp", width: 1500, height: 1000, alt: "Pan-fried sea bass on feta mash with coconut herb sauce" },
  { section: "platters", name: "Big Ting platter", title: "Big Ting platter", note: "For four, weekdays", image: "/gallery/jerk-platter.webp", width: 1024, height: 1280, alt: "A sharing platter of jerk chicken, rice, salad and sides" },
];

/** The favourites whose section and dish are still on the menu: renaming or
 *  removing a dish in the CMS drops its card rather than showing it without a price. */
export const FAVOURITES: Favourite[] = FAVOURITE_CARDS.filter((f) =>
  f.name ? Boolean(findDish(f.section, f.name)) : FOOD.some((s) => s.id === f.section),
);

/** The price shown on a favourite card: the dish's price, or "from" the cheapest dish in its section. */
export function favouritePrice(f: Favourite): string {
  if (f.name) {
    const d = findDish(f.section, f.name);
    return d ? menuPrice(d.price) : "";
  }
  const nums = (FOOD.find((s) => s.id === f.section)?.dishes ?? []).map((d) => d.price).filter((p): p is number => typeof p === "number");
  return nums.length ? `from ${menuPrice(Math.min(...nums))}` : "";
}
