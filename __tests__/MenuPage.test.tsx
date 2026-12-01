import { existsSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import MenuPage, { metadata } from "@/app/menu/page";
import { DIET_LABEL, DRINKS, FAVOURITES, FOOD, MENU_NOTES, PARTY, favouritePrice } from "@/lib/menu";
import { SITE } from "@/lib/site";

beforeEach(() => {
  Element.prototype.scrollIntoView = () => {};
  history.replaceState(null, "", "/menu");
});
afterEach(() => history.replaceState(null, "", "/"));

const panel = (id: string) => document.getElementById(`panel-${id}`)!;

describe("Menu page", () => {
  it("is titled Menu with a canonical URL", () => {
    expect(metadata.title).toBe("Menu");
    expect(metadata.alternates?.canonical).toBe("/menu");
    expect(String(metadata.description)).toMatch(/halal/i);
  });

  it("has a banner, one main with the skip-link id, a footer and one h1", () => {
    render(<MenuPage />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(mains[0]).toHaveAttribute("id", "main");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Menu");
    // Hidden panels' headings must not add another h1.
    expect(document.querySelectorAll("h1")).toHaveLength(1);
  });

  it("marks Menu as the current page and links Book a table to OpenTable", () => {
    render(<MenuPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Menu" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Book a table" })).toHaveAttribute("href", SITE.bookPage);
  });

  it("has Food, Drinks and Party tabs with Food open", () => {
    render(<MenuPage />);
    expect(screen.getAllByRole("tab").map((t) => t.textContent)).toEqual(["Food", "Drinks", "Party"]);
    expect(screen.getByRole("tab", { name: "Food" })).toHaveAttribute("aria-selected", "true");
    expect(panel("drinks")).toHaveAttribute("hidden");
    expect(panel("party")).toHaveAttribute("hidden");
  });

  it("lists every food, drink and party dish in its panel", () => {
    render(<MenuPage />);
    const check = (id: string, sections: { id: string; title: string; dishes: { name: string }[] }[]) => {
      for (const s of sections) {
        const el = panel(id).querySelector(`section#${s.id}`);
        expect(el, s.id).not.toBeNull();
        expect(within(el as HTMLElement).getByRole("heading", { level: 3, hidden: true })).toHaveTextContent(s.title);
        const names = [...el!.querySelectorAll("li")].map((li) => li.firstElementChild?.firstChild?.textContent);
        expect(names, s.id).toEqual(s.dishes.map((d) => d.name));
      }
    };
    check("food", FOOD);
    check("drinks", DRINKS);
    check("party", PARTY.courses);
  });

  it("prints prices the restaurant's way, and none for included party dishes", () => {
    render(<MenuPage />);
    const dish = (sectionId: string, name: string) =>
      [...document.querySelectorAll(`section#${sectionId} li`)].find((li) => li.firstElementChild?.firstChild?.textContent === name)!;
    expect(dish("mains", "Jerk chicken")).toHaveTextContent("25.0");
    expect(dish("mains", "Oxtail butter bean stew")).toHaveTextContent("29.5");
    expect(dish("mocktails", "Lychee mojito")).toHaveTextContent("15.0 / 7.0");
    expect(dish("party-main", "Lamb shank curry")).toHaveTextContent("+£5");
    // An included party dish has only its name and description.
    expect(dish("party-starter", "Corn ribs").children).toHaveLength(2);
  });

  it("marks diets with an expanded abbreviation", () => {
    render(<MenuPage />);
    const abbrs = [...document.querySelectorAll("abbr")];
    const expected = [...FOOD, ...DRINKS, ...PARTY.courses].flatMap((s) => s.dishes.flatMap((d) => d.diet ?? []));
    expect(abbrs).toHaveLength(expected.length);
    abbrs.forEach((a, i) => {
      expect(a).toHaveAttribute("title", DIET_LABEL[expected[i]]);
      expect(a.textContent).toBe(expected[i].toUpperCase());
    });
    const cactus = [...document.querySelectorAll("section#starters li")].find((li) => li.textContent?.startsWith("Cactus fries"))!;
    expect(cactus.querySelectorAll("abbr")).toHaveLength(2);
    expect(cactus).toHaveTextContent("V/VE");
  });

  it("shows the party price and terms", () => {
    render(<MenuPage />);
    expect(panel("party")).toHaveTextContent(`£${PARTY.price} per person`);
    for (const t of PARTY.terms) expect(panel("party")).toHaveTextContent(t);
  });

  it("shows a house favourite card for each favourite, linking to its section", () => {
    render(<MenuPage />);
    const favs = screen.getByRole("region", { name: "House favourites" });
    const links = within(favs).getAllByRole("link");
    expect(links).toHaveLength(FAVOURITES.length);
    FAVOURITES.forEach((f, i) => {
      expect(links[i]).toHaveAttribute("href", `#${f.section}`);
      expect(document.getElementById(f.section)).not.toBeNull();
      expect(within(links[i]).getByRole("img", { name: f.alt })).toHaveAttribute("src", f.image);
      expect(links[i]).toHaveTextContent(f.title);
      expect(links[i]).toHaveTextContent(favouritePrice(f).replace(/^from /, ""));
      expect(links[i]).toHaveTextContent(f.note);
    });
    const roast = links[FAVOURITES.findIndex((f) => f.title === "Island Roast")];
    expect(roast).toHaveTextContent(/from\s*25\.0/);
  });

  it("opens the drinks tab from the See the drinks link", () => {
    render(<MenuPage />);
    const link = screen.getByRole("link", { name: "See the drinks" });
    expect(link).toHaveAttribute("href", "#drinks");
    // jsdom doesn't navigate on anchor clicks, so do what the browser would: set the hash, fire hashchange.
    act(() => {
      history.replaceState(null, "", link.getAttribute("href"));
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(screen.getByRole("tab", { name: "Drinks" })).toHaveAttribute("aria-selected", "true");
    expect(panel("drinks")).not.toHaveAttribute("hidden");
  });

  it("opens the food panel at #island-roast when linked from elsewhere", () => {
    history.replaceState(null, "", "/menu#island-roast");
    render(<MenuPage />);
    expect(screen.getByRole("tab", { name: "Food" })).toHaveAttribute("aria-selected", "true");
  });

  it("opens the party panel from a link to a party course", () => {
    history.replaceState(null, "", "/menu#party-or-the-island-roast");
    render(<MenuPage />);
    expect(screen.getByRole("tab", { name: "Party" })).toHaveAttribute("aria-selected", "true");
  });

  it("has no duplicate ids", () => {
    const { container } = render(<MenuPage />);
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  });

  it("shows the menu notes", () => {
    render(<MenuPage />);
    for (const n of MENU_NOTES) expect(screen.getByRole("main")).toHaveTextContent(n);
  });

  it("hides the decorative leaves and seal from assistive tech, and their files exist", () => {
    const { container } = render(<MenuPage />);
    const deco = [...container.querySelectorAll<HTMLImageElement>('img[src^="/brand/"]')].filter((i) => !i.closest("header, footer"));
    expect(deco.length).toBeGreaterThan(0);
    for (const img of deco) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.getAttribute("aria-hidden") === "true" || img.closest('[aria-hidden="true"]')).toBeTruthy();
    }
    const srcs = new Set([...container.querySelectorAll("img")].map((i) => i.getAttribute("src")!));
    for (const src of srcs) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
  });
});
