import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { DRINKS, FAVOURITES, FOOD, MENU_NOTES, type MenuSection, PARTY, favouritePrice, findDish, menuPrice } from "@/lib/menu";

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
    for (const panel of ["food", "drinks", "party"]) expect(ids).not.toContain(panel);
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
