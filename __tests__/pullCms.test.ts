import { afterEach, describe, expect, it, vi } from "vitest";
import cms from "@/lib/cms.json";

/* scripts/pull-cms.mjs has a main guard, so importing it runs no pull. Its
   one write (a photo into public/cms.partial/) is stubbed out here. */
vi.mock("node:fs/promises", async (importOriginal) => {
  const real = await importOriginal<typeof import("node:fs/promises")>();
  return { ...real, default: { ...real, writeFile: vi.fn(async () => undefined) } };
});

// @ts-expect-error -- a plain JS build script with no type declarations
const { blocks, checkMenu, shapeMenu } = await import("../scripts/pull-cms.mjs");

const FOOD_ID = cms.menus.ids[0];
const PARTY_ID = cms.menus.party;

type Item = Record<string, unknown>;
const dish = (over: Item = {}): Item => ({ name: "Jerk chicken", price: "25", ...over });
const menu = (over: Item = {}, items: Item[] = [dish()]): Item => ({
  id: FOOD_ID,
  restaurant: "guanabana",
  title: "Food",
  sections: [{ title: "Mains", items }],
  ...over,
});
const party = (over: Item = {}, items: Item[] = [dish({ price: null })]): Item =>
  menu({ id: PARTY_ID, title: "Party set menu", setPrice: "52", ...over }, items);

describe("checkMenu", () => {
  it("accepts a well formed menu", () => {
    expect(() => checkMenu(menu())).not.toThrow();
    expect(() => checkMenu(party())).not.toThrow();
  });

  it("refuses another restaurant's menu", () => {
    expect(() => checkMenu(menu({ restaurant: "maginhawa" }))).toThrow(/belongs to "maginhawa"/);
    expect(() => checkMenu(menu({ restaurant: undefined }))).toThrow(/belongs to/);
  });

  it("refuses a menu with no title, no sections, or a section with no heading or dishes", () => {
    expect(() => checkMenu(menu({ title: "  " }))).toThrow(/no title/);
    expect(() => checkMenu(menu({ sections: [] }))).toThrow(/no sections/);
    expect(() => checkMenu(menu({ sections: null }))).toThrow(/no sections/);
    expect(() => checkMenu(menu({ sections: [{ title: "", items: [dish()] }] }))).toThrow(/no heading/);
    expect(() => checkMenu(menu({ sections: [{ title: "Mains", items: null }] }))).toThrow(/no dishes/);
    expect(() => checkMenu(menu({ sections: [{ title: "Mains", subtitle: 3, items: [dish()] }] }))).toThrow(/subtitle is not text/);
  });

  it("accepts the Studio's price formats on the food and drinks menus", () => {
    for (const price of ["8", "8.5", "8.50", "7 / 55", "7.0 / 20.0 / 35.0", "—", "— / 40", "12 pp", "7 / 55 pp"])
      expect(() => checkMenu(menu({}, [dish({ price })])), price).not.toThrow();
  });

  it("refuses a missing or malformed price on the food and drinks menus", () => {
    for (const price of [undefined, null, "", "£8", "8.505", "1000", "7/55", "+5", "8 pp extra", "free"])
      expect(() => checkMenu(menu({}, [dish({ price })])), String(price)).toThrow(/has price/);
  });

  it("names the menu, section and dish in the message", () => {
    expect(() => checkMenu(menu({}, [dish({ name: "Wings", price: "lots" })]))).toThrow(
      `pull-cms: menu "${FOOD_ID}", section 1 ("Mains"), dish 1 ("Wings") has price "lots"`,
    );
  });

  it("needs a numeric price per person on the party menu", () => {
    for (const setPrice of ["52", "52.5", "52.50"]) expect(() => checkMenu(party({ setPrice })), setPrice).not.toThrow();
    for (const setPrice of [undefined, null, "", "£52", "52 pp", "fifty"])
      expect(() => checkMenu(party({ setPrice })), String(setPrice)).toThrow(/no price per person/);
  });

  it("allows party terms only as lines of text", () => {
    expect(() => checkMenu(party({ terms: ["For 10 guests and over."] }))).not.toThrow();
    expect(() => checkMenu(party({ terms: null }))).not.toThrow();
    expect(() => checkMenu(party({ terms: "For 10 guests" }))).toThrow(/terms/);
    // A blank line the Studio let through is dropped, not a build failure.
    expect(() => checkMenu(party({ terms: ["ok", ""] }))).not.toThrow();
    expect(shapeMenu(party({ terms: ["ok", "  ", null] })).terms).toEqual(["ok"]);
    expect(() => checkMenu(party({ terms: [3] }))).toThrow(/terms/);
  });

  it("only takes empty prices or supplements on the party menu", () => {
    for (const price of [undefined, null, "", "+5", "+2.50"]) expect(() => checkMenu(party({}, [dish({ price })])), String(price)).not.toThrow();
    for (const price of ["5", "25", "+£5", "+5 pp", "7 / 55"]) expect(() => checkMenu(party({}, [dish({ price })])), price).toThrow(/has price/);
  });

  it("does not need a set price on the other menus", () => {
    expect(() => checkMenu(menu({ setPrice: undefined }))).not.toThrow();
  });

  it("takes only V and VE marks", () => {
    expect(() => checkMenu(menu({}, [dish({ dietary: ["v", "ve"] })]))).not.toThrow();
    expect(() => checkMenu(menu({}, [dish({ dietary: [] })]))).not.toThrow();
    expect(() => checkMenu(menu({}, [dish({ dietary: null })]))).not.toThrow();
    expect(() => checkMenu(menu({}, [dish({ dietary: ["gf"] })]))).toThrow(/V and VE only/);
    expect(() => checkMenu(menu({}, [dish({ dietary: "v" })]))).toThrow(/V and VE only/);
  });

  it("refuses a dish with no name, or non-text fields", () => {
    expect(() => checkMenu(menu({}, [dish({ name: " " })]))).toThrow(/no name/);
    expect(() => checkMenu(menu({}, [dish({ description: 3 })]))).toThrow(/description is not text/);
    expect(() => checkMenu(menu({}, [dish({ price: 25 })]))).toThrow(/price is not text/);
    expect(() => checkMenu(menu({}, [dish({ hide: "yes" })]))).toThrow(/hide is not true\/false/);
  });

  it("refuses a menu with every dish hidden", () => {
    const hidden = { sections: [{ title: "A", items: [dish({ hide: true })] }, { title: "B", items: [] }] };
    expect(() => checkMenu(menu(hidden))).toThrow(/every dish is hidden/);
    expect(() => checkMenu(menu({}, [dish({ hide: true }), dish({ name: "Wings", hide: false })]))).not.toThrow();
  });
});

describe("shapeMenu", () => {
  it("checks the menu first", () => {
    expect(() => shapeMenu(menu({ restaurant: "other" }))).toThrow(/belongs to/);
  });

  it("keeps the fields lib/menu.ts uses and drops the rest", () => {
    const shaped = shapeMenu(
      party({ terms: ["For 10 guests and over."], _rev: "x", extra: 1 }, [
        dish({ price: "+5", description: "Plantain.", dietary: ["ve"], hide: false, _key: "k" }),
      ]),
    );
    expect(shaped).toEqual({
      id: PARTY_ID,
      title: "Party set menu",
      setPrice: "52",
      terms: ["For 10 guests and over."],
      sections: [{ title: "Mains", items: [{ name: "Jerk chicken", price: "+5", description: "Plantain.", dietary: ["ve"] }] }],
    });
  });

  it("drops GROQ nulls, empty strings and empty lists", () => {
    const shaped = shapeMenu(
      party({ terms: [] }, [dish({ price: null, description: "", dietary: [] })]),
    );
    expect(shaped).toEqual({ id: PARTY_ID, title: "Party set menu", setPrice: "52", sections: [{ title: "Mains", items: [{ name: "Jerk chicken" }] }] });
    const food = shapeMenu(menu({ setPrice: null, terms: null, sections: [{ title: "Mains", subtitle: null, priceLabel: "", intro: null, items: [dish()] }] }));
    expect(food).toEqual({ id: FOOD_ID, title: "Food", sections: [{ title: "Mains", items: [{ name: "Jerk chicken", price: "25" }] }] });
  });

  it("keeps a section's subtitle, price label and intro", () => {
    const s = { title: "Rum", subtitle: "Weekends", priceLabel: "25ml / 50ml", intro: "From Jamaica.", items: [dish({ price: "4 / 6" })] };
    expect(shapeMenu(menu({ sections: [s] })).sections).toEqual([s]);
  });

  it("drops hidden dishes, and sections left with none, keeping the order", () => {
    const shaped = shapeMenu(
      menu({
        sections: [
          { title: "Starters", items: [dish({ name: "Wings" }), dish({ name: "Ribs", hide: true }), dish({ name: "Fries" })] },
          { title: "Specials", items: [dish({ name: "Goat", hide: true })] },
          { title: "Empty", items: [] },
          { title: "Desserts", items: [dish({ name: "Pudding" })] },
        ],
      }),
    );
    expect(shaped.sections.map((s: { title: string }) => s.title)).toEqual(["Starters", "Desserts"]);
    expect(shaped.sections[0].items.map((i: { name: string }) => i.name)).toEqual(["Wings", "Fries"]);
  });

  it("does not change the document it was given", () => {
    const doc = menu({}, [dish({ hide: true }), dish({ name: "Wings" })]);
    const before = structuredClone(doc);
    shapeMenu(doc);
    expect(doc).toEqual(before);
  });
});

describe("blocks (post bodies)", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("credits a pull quote from its who field", async () => {
    expect(await blocks([{ _type: "pullQuote", text: "Best roast in London.", who: "The Infatuation" }])).toEqual([
      { t: "quote", text: "Best roast in London.", cite: "The Infatuation" },
    ]);
    expect(await blocks([{ _type: "pullQuote", text: "Unattributed." }])).toEqual([{ t: "quote", text: "Unattributed." }]);
  });

  it("no longer reads an attribution field", async () => {
    expect(await blocks([{ _type: "pullQuote", text: "Q", attribution: "Old field" }])).toEqual([{ t: "quote", text: "Q" }]);
  });

  it("turns a figure into a local photo, and ignores the old image type", async () => {
    const fetch = vi.fn(async () => new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "image/webp" } }));
    vi.stubGlobal("fetch", fetch);
    const hash = "a".repeat(40);
    const asset = {
      _id: `image-${hash}-3200x2000-jpg`,
      url: `https://cdn.sanity.io/images/${cms.project}/${cms.dataset}/${hash}-3200x2000.jpg`,
      w: 3200,
      h: 2000,
    };
    const out = await blocks([
      { _type: "image", asset, alt: "Old type" },
      { _type: "figure", asset, alt: "The roast", caption: "Sunday" },
      { _type: "figure", alt: "No asset" },
    ]);
    expect(out).toEqual([{ t: "img", src: `${cms.imagePath}/${hash}.webp`, width: 1600, height: 1000, alt: "The roast", caption: "Sunday" }]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
