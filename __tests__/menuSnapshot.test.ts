import { describe, expect, it, vi } from "vitest";

/* lib/menu.ts over a made-up snapshot: clashing headings, a dish and a
   section the favourites point at gone from the CMS. */
vi.mock("@/lib/menu.snapshot.json", () => {
  const dish = (name: string, price?: string) => ({ name, ...(price ? { price } : {}) });
  return {
    default: {
      menus: [
        {
          id: "menu-guanabana-food",
          title: "Food",
          sections: [
            { title: "Mains", items: [dish("Jerk chicken", "25"), dish("Pan-fried sea bass", "23")] },
            { title: "Starters", items: [dish("Wings", "16")] },
            { title: "Food", items: [dish("Bread", "3")] },
            { title: "Mains!", items: [dish("Goat curry", "28")] },
            { title: "Favourites", items: [dish("Plantain", "7")] },
            { title: "Platters", items: [dish("Big Ting platter", "90")] },
          ],
        },
        {
          id: "menu-guanabana-drinks",
          title: "Drinks",
          sections: [
            { title: "Drinks", items: [dish("Water", "5")] },
            { title: "Mains", items: [dish("Rum", "4 / 6")] },
            { title: "Party", items: [dish("Punch", "8")] },
          ],
        },
        {
          id: "menu-guanabana-party",
          title: "Party set menu",
          setPrice: "52",
          sections: [
            { title: "Main", subtitle: "Choose one", priceLabel: "Included", items: [dish("Lamb shank curry", "+5"), dish("Jerk chicken")] },
            { title: "Main", items: [dish("Sea bass")] },
            { title: "Starter", items: [dish("Cake")] },
          ],
        },
      ],
    },
  };
});

const { DRINKS, FAVOURITES, FOOD, PARTY } = await import("@/lib/menu");
const ids = (xs: { id: string }[]) => xs.map((s) => s.id);

describe("menu section ids from the CMS", () => {
  it("never reuse a tab panel's id", () => {
    expect(ids(FOOD)).toEqual(["mains", "starters", "food-2", "mains-2", "favourites-2", "platters"]);
    expect(ids(DRINKS)).toEqual(["drinks-2", "mains-3", "party-2"]);
  });

  it("are unique across every tab, party ones prefixed", () => {
    expect(ids(PARTY.courses)).toEqual(["party-main", "party-main-2", "party-starter"]);
    const all = ids([...FOOD, ...DRINKS, ...PARTY.courses]);
    expect(new Set(all).size).toBe(all.length);
  });

  it("join a subtitle and price label into the kicker, and print supplements", () => {
    const main = PARTY.courses[0];
    expect(main.kicker).toBe("Choose one · Included");
    expect(main.dishes.map((d) => d.price)).toEqual(["+£5", ""]);
    expect(PARTY.courses[1].kicker).toBeUndefined();
    expect(PARTY.price).toBe(52);
    expect(PARTY.terms).toEqual([]);
  });
});

describe("FAVOURITES", () => {
  it("drops a favourite whose dish or section is no longer on the menu", () => {
    // Cactus fries (starters) and the Island Roast section are gone; the rest remain.
    expect(FAVOURITES.map((f) => f.title)).toEqual(["Jerk chicken", "Pan-fried sea bass", "Big Ting platter"]);
  });
});
