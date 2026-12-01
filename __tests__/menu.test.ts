import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DRINKS, FAVOURITES, FOOD, MENU_NOTES, type MenuSection, PARTY, anchor, favouritePrice, findDish, menuPrice, sitePrice } from "@/lib/menu";

const ALL: MenuSection[] = [...FOOD, ...DRINKS, ...PARTY.courses];

describe("menuPrice", () => {
  it("prints whole pounds with one decimal place", () => {
    expect(menuPrice(25)).toBe("25.0");
    expect(menuPrice(4)).toBe("4.0");
    expect(menuPrice(0)).toBe("0.0");
  });

  it("keeps halves as the restaurant prints them", () => {
    expect(menuPrice(29.5)).toBe("29.5");
    expect(menuPrice(7.5)).toBe("7.5");
  });

  it("passes text prices through untouched", () => {
    expect(menuPrice("15.0 / 7.0")).toBe("15.0 / 7.0");
    expect(menuPrice("+£5")).toBe("+£5");
    expect(menuPrice("")).toBe("");
  });
});

describe("anchor", () => {
  it("turns a heading into a lower-case, hyphenated anchor", () => {
    expect(anchor("Island Roast")).toBe("island-roast");
    expect(anchor("Starters")).toBe("starters");
    expect(anchor("Or the Island Roast")).toBe("or-the-island-roast");
  });

  it("spells out & and strips accents and punctuation", () => {
    expect(anchor("Rice & Peas")).toBe("rice-and-peas");
    expect(anchor("Piña colada")).toBe("pina-colada");
    expect(anchor("Côtes du Marmandais")).toBe("cotes-du-marmandais");
    expect(anchor("Myers's dark rum!")).toBe("myers-s-dark-rum");
  });

  it("trims leading and trailing separators and collapses runs", () => {
    expect(anchor("  -- Soft   drinks --  ")).toBe("soft-drinks");
    expect(anchor("&")).toBe("and");
    expect(anchor("!!!")).toBe("");
  });
});

describe("sitePrice", () => {
  it("turns a plain CMS price into a number of pounds", () => {
    expect(sitePrice("25", false)).toBe(25);
    expect(sitePrice("29.5", false)).toBe(29.5);
  });

  it("keeps two-decimal prices as written, so they are not rounded", () => {
    expect(sitePrice("8.50", false)).toBe("8.50");
    expect(sitePrice("8.75", false)).toBe("8.75");
  });

  it("keeps split and other text prices as written", () => {
    expect(sitePrice("15.0 / 7.0", false)).toBe("15.0 / 7.0");
    expect(sitePrice("7 / 55", false)).toBe("7 / 55");
    expect(sitePrice("—", false)).toBe("—");
    expect(sitePrice("12 pp", false)).toBe("12 pp");
    expect(sitePrice(undefined, false)).toBe("");
  });

  it("prints set menu supplements in pounds, and nothing for an included dish", () => {
    expect(sitePrice("+5", true)).toBe("+£5");
    expect(sitePrice("+2.50", true)).toBe("+£2.50");
    expect(sitePrice(undefined, true)).toBe("");
    expect(sitePrice("", true)).toBe("");
  });
});

describe("findDish", () => {
  it("finds a dish by section and name across food and drinks", () => {
    expect(findDish("mains", "Jerk chicken")?.price).toBe(25);
    expect(findDish("cocktails", "Hennessy sour")?.price).toBe(12);
  });

  it("returns undefined for an unknown section or dish", () => {
    expect(findDish("nope", "Jerk chicken")).toBeUndefined();
    expect(findDish("mains", "Nope")).toBeUndefined();
    // Party courses are not searched: their prices are supplements.
    expect(findDish("party-main", "Lamb shank curry")).toBeUndefined();
  });
});

describe("favouritePrice", () => {
  const fav = (title: string) => {
    const f = FAVOURITES.find((x) => x.title === title);
    if (!f) throw new Error(`no favourite ${title}`);
    return f;
  };

  it("shows the dish price for a named favourite", () => {
    expect(favouritePrice(fav("Jerk chicken"))).toBe("25.0");
    expect(favouritePrice(fav("Cactus fries"))).toBe("9.0");
    expect(favouritePrice(fav("Pan-fried sea bass"))).toBe("23.0");
    expect(favouritePrice(fav("Big Ting platter"))).toBe("90.0");
  });

  it("shows 'from' the cheapest dish for the Island Roast", () => {
    expect(favouritePrice(fav("Island Roast"))).toBe("from 25.0");
  });

  it("returns an empty string when the dish or section is missing", () => {
    const base = FAVOURITES[0];
    expect(favouritePrice({ ...base, name: "Not on the menu" })).toBe("");
    expect(favouritePrice({ ...base, section: "nope", name: undefined })).toBe("");
  });

  it("ignores text prices when working out 'from'", () => {
    // Every drinks section is outside FOOD, so a section-only favourite there has no price.
    expect(favouritePrice({ ...FAVOURITES[1], section: "mocktails" })).toBe("");
  });

  it("gives every favourite a price", () => {
    for (const f of FAVOURITES) expect(favouritePrice(f), f.title).not.toBe("");
  });
});

describe("menu data", () => {
  it("has unique section ids, and none clash with the tab panel ids", () => {
    const ids = ALL.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const panel of ["food", "drinks", "party", "favourites"]) expect(ids).not.toContain(panel);
  });

  it("builds section ids from the CMS headings, party ones prefixed", () => {
    expect(FOOD.map((s) => s.id)).toEqual(["starters", "mains", "island-roast", "platters", "sides", "desserts"]);
    expect(DRINKS.map((s) => s.id)).toEqual(["cocktails", "mocktails", "fresh-juices", "soft-drinks", "rum", "spirits", "beer", "wine"]);
    expect(PARTY.courses.map((s) => s.id)).toEqual(["party-starter", "party-main", "party-or-the-island-roast", "party-dessert"]);
    for (const s of ALL) expect(s.id, s.title).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("gives every dish a price the page can print", () => {
    for (const s of [...FOOD, ...DRINKS])
      for (const d of s.dishes) expect(typeof d.price === "number" || /^\d+\.\d \/ /.test(d.price), `${s.id}: ${d.name}`).toBe(true);
    for (const c of PARTY.courses) for (const d of c.dishes) expect(d.price, `${c.id}: ${d.name}`).toMatch(/^(?:\+£\d+(?:\.\d+)?)?$/);
  });

  it("still has the menu as it was printed before the move to the CMS", () => {
    expect(FOOD.flatMap((s) => s.dishes)).toHaveLength(35);
    expect(DRINKS.flatMap((s) => s.dishes)).toHaveLength(44);
    expect(PARTY.courses.flatMap((s) => s.dishes)).toHaveLength(19);
    expect(findDish("mains", "Oxtail butter bean stew")?.price).toBe(29.5);
    expect(findDish("island-roast", "Jerk boneless roast")?.price).toBe(29);
    expect(findDish("desserts", "Mango crumble")).toEqual({ name: "Mango crumble", price: 8.5, description: "With ice cream or custard.", diet: ["v"] });
    expect(findDish("starters", "Cactus fries")?.diet).toEqual(["v", "ve"]);
    expect(findDish("mocktails", "Lychee mojito")?.price).toBe("15.0 / 7.0");
    expect(findDish("wine", "Rosé, Henri Nordoc")?.price).toBe("7.0 / 20.0 / 32.0");
    expect(findDish("wine", "Pecorino, Jasci & Marchesani")?.price).toBe(45);
    expect(findDish("sides", "Plantain")).toEqual({ name: "Plantain", price: 7 });
  });

  it("joins a section's subtitle and price label into its kicker", () => {
    const kicker = (id: string) => ALL.find((s) => s.id === id)?.kicker;
    expect(kicker("island-roast")).toBe("Saturday & Sunday");
    expect(kicker("platters")).toBe("Weekdays only");
    expect(kicker("mocktails")).toBe("Jug / glass");
    expect(kicker("rum")).toBe("25ml / 50ml");
    expect(kicker("wine")).toBe("Glass / carafe / bottle");
    expect(kicker("party-or-the-island-roast")).toBe("Saturday & Sunday only");
    expect(kicker("starters")).toBeUndefined();
    expect(ALL.find((s) => s.id === "island-roast")?.intro).toMatch(/^Oak smoked in our signature jerk marinade/);
  });

  it("has the party price, terms and supplements", () => {
    expect(PARTY.price).toBe(52);
    expect(PARTY.terms).toEqual([
      "For 10 guests and over.",
      "£30 deposit per person to book.",
      "Cake charge £20.",
      "Unlimited soft drinks: one jug of Coke, Zero, Sprite or Fanta between four.",
    ]);
    const course = (id: string) => PARTY.courses.find((c) => c.id === id)!;
    expect(course("party-main").dishes.find((d) => d.name === "Lamb shank curry")?.price).toBe("+£5");
    expect(course("party-or-the-island-roast").dishes.map((d) => [d.name, d.price])).toEqual([
      ["Half jerk chicken", "+£2"],
      ["Roast beef", "+£1"],
      ["Sea bass roast", ""],
      ["Portobello mushroom", ""],
    ]);
  });

  it("keeps every favourite on the live menu", () => {
    expect(FAVOURITES.map((f) => f.title)).toEqual(["Jerk chicken", "Island Roast", "Cactus fries", "Pan-fried sea bass", "Big Ting platter"]);
  });

  it("has unique dish names within each section (they are React keys)", () => {
    for (const s of ALL) {
      const names = s.dishes.map((d) => d.name);
      expect(new Set(names).size, s.id).toBe(names.length);
    }
  });

  it("points every favourite at a real section and dish", () => {
    for (const f of FAVOURITES) {
      expect(FOOD.some((s) => s.id === f.section), f.title).toBe(true);
      if (f.name) expect(findDish(f.section, f.name), f.title).toBeDefined();
    }
  });

  it("has a photo in public/ for every favourite", () => {
    for (const f of FAVOURITES) {
      expect(f.image.startsWith("/"), f.image).toBe(true);
      expect(existsSync(join(process.cwd(), "public", f.image)), f.image).toBe(true);
      expect(f.alt.length, f.title).toBeGreaterThan(0);
    }
  });

  it("states that all meat is halal", () => {
    expect(MENU_NOTES).toContain("All our meat is halal.");
  });
});
