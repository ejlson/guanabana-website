import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { restaurantJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

// next/font only works under the Next compiler; stand in for it here.
vi.mock("next/font/google", () => {
  const font = (name: string) => () => ({ variable: `font-${name}`, className: name, style: {} });
  return { Gloock: font("gloock"), Lilita_One: font("lilita"), Source_Sans_3: font("source") };
});

const { default: RootLayout, metadata } = await import("@/app/layout");
const HomePage = (await import("@/app/page")).default;

function renderLayout() {
  const html = renderToStaticMarkup(
    <RootLayout>
      <HomePage />
    </RootLayout>,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

describe("Root layout", () => {
  it("sets the document language to British English and applies the font variables", () => {
    const doc = renderLayout();
    expect(doc.documentElement.getAttribute("lang")).toBe("en-GB");
    expect(doc.documentElement.className.split(" ")).toEqual(["font-gloock", "font-lilita", "font-source"]);
  });

  it("puts a skip link first in the body, pointing at an element that exists", () => {
    const doc = renderLayout();
    const first = doc.body.firstElementChild as HTMLAnchorElement;
    expect(first.tagName).toBe("A");
    expect(first.textContent).toBe("Skip to content");
    expect(first.getAttribute("href")).toBe("#main");
    expect(doc.querySelectorAll("#main")).toHaveLength(1);
    expect(doc.getElementById("main")?.tagName).toBe("MAIN");
  });

  it("renders the first-visit loader once, hidden from assistive tech, right after the skip link", () => {
    const doc = renderLayout();
    const loaders = doc.querySelectorAll("#intro-loader");
    expect(loaders).toHaveLength(1);
    expect(loaders[0].getAttribute("aria-hidden")).toBe("true");
    // The loader's decision script sits between the skip link and the overlay, and nothing in it is focusable.
    const skip = doc.body.firstElementChild!;
    expect(skip.nextElementSibling?.tagName).toBe("SCRIPT");
    expect(skip.nextElementSibling?.nextElementSibling).toBe(loaders[0]);
    expect(loaders[0].querySelectorAll("a, button, input, [tabindex]")).toHaveLength(0);
  });

  it("does not set data-intro on <html> in the server markup (only the inline script may)", () => {
    const doc = renderLayout();
    expect(doc.documentElement.hasAttribute("data-intro")).toBe(false);
  });

  it("embeds the restaurant JSON-LD, escaped so it cannot close the script tag", () => {
    const doc = renderLayout();
    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    const raw = scripts[0].textContent ?? "";
    expect(raw).not.toContain("<");
    expect(JSON.parse(raw)).toEqual(restaurantJsonLd());
  });

  it("builds metadata from SITE", () => {
    expect(metadata.metadataBase?.toString()).toBe(`${SITE.url}/`);
    expect(metadata.description).toBe(SITE.description);
    expect(metadata.title).toMatchObject({ template: "%s · Guanabana" });
  });
});
