import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Post } from "@/lib/blog";

/* The archive posts only use p, h2, ul, links and bold, so this file adds one
   post that uses every other kind of block and checks the page renders it. */

const FIXTURE: Post = {
  source: "cms",
  kind: "ours",
  slug: "every-block",
  title: "Every block",
  date: "2026-01-02",
  summary: "A post with every kind of block.",
  image: { src: "/blog/ramadan-2024.webp", width: 1500, height: 843, alt: "Poster", credit: "Photo: The Team" },
  body: [
    { t: "p", spans: [{ text: "Plain, " }, { text: "slanted", italic: true }, { text: " and " }, { text: "both", bold: true, italic: true }, { text: " and " }, { text: "a link", italic: true, href: "/menu" }] },
    { t: "ol", items: [[{ text: "First" }], [{ text: "Second" }]] },
    { t: "quote", text: "Best roast in London.", cite: "The Infatuation" },
    { t: "quote", text: "Unattributed praise." },
    { t: "img", src: "/blog/island-roast-dinner.webp", width: 1500, height: 1200, alt: "The roast", caption: "Sunday's roast" },
    { t: "img", src: "/blog/christmas-2025.webp", width: 1500, height: 2666, alt: "The room" },
  ],
};

vi.mock("@/lib/blog", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/blog")>();
  const PAGED_POSTS = [FIXTURE, ...real.PAGED_POSTS];
  return { ...real, PAGED_POSTS, findPost: (slug: string) => PAGED_POSTS.find((p) => p.slug === slug) };
});

const { default: PostPage, generateMetadata } = await import("@/app/blog/[slug]/page");

const renderFixture = async () => render(await PostPage({ params: Promise.resolve({ slug: FIXTURE.slug }) }));

describe("Post body blocks", () => {
  it("renders italic spans, nesting bold and links around them", async () => {
    await renderFixture();
    const article = screen.getByRole("article");
    expect(within(article).getByText("slanted").tagName).toBe("EM");
    const both = within(article).getByText("both");
    expect(both.tagName).toBe("STRONG");
    expect(both.parentElement!.tagName).toBe("EM");
    const link = within(article).getByRole("link", { name: "a link" });
    expect(link).toHaveAttribute("href", "/menu");
    expect(link.querySelector("em")).toHaveTextContent("a link");
  });

  it("renders an ordered list", async () => {
    const { container } = await renderFixture();
    const ol = container.querySelector("article ol")!;
    expect(ol).toBeTruthy();
    expect(within(ol as HTMLElement).getAllByRole("listitem").map((li) => li.textContent)).toEqual(["First", "Second"]);
  });

  it("renders quotes, citing the source only when there is one", async () => {
    const { container } = await renderFixture();
    const quotes = [...container.querySelectorAll("article blockquote")];
    expect(quotes).toHaveLength(2);
    expect(quotes[0].querySelector("p")).toHaveTextContent("Best roast in London.");
    expect(quotes[0].querySelector("cite")).toHaveTextContent("The Infatuation");
    expect(quotes[1].querySelector("p")).toHaveTextContent("Unattributed praise.");
    expect(quotes[1].querySelector("cite")).toBeNull();
  });

  it("renders images lazily, with a caption only when there is one", async () => {
    const { container } = await renderFixture();
    const withCaption = container.querySelector('article img[src="/blog/island-roast-dinner.webp"]')!;
    expect(withCaption).toHaveAttribute("alt", "The roast");
    expect(withCaption).toHaveAttribute("loading", "lazy");
    expect(withCaption).toHaveAttribute("width", "1500");
    expect(withCaption).toHaveAttribute("height", "1200");
    expect(withCaption.closest("figure")!.querySelector("figcaption")).toHaveTextContent("Sunday's roast");
    const bare = container.querySelector('article img[src="/blog/christmas-2025.webp"]')!;
    expect(bare).toHaveAttribute("alt", "The room");
    expect(bare.closest("figure")!.querySelector("figcaption")).toBeNull();
  });

  it("credits the hero picture, files an uncategorised post under News, and falls back to the group as author", async () => {
    const { container } = await renderFixture();
    const hero = container.querySelector(`article img[src="${FIXTURE.image.src}"]`)!;
    expect(hero.closest("figure")!.querySelector("figcaption")).toHaveTextContent("Photo: The Team");
    expect(screen.getByRole("article")).toHaveTextContent("News");
    const ld = JSON.parse(container.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld.author.name).toBeTruthy();
    expect(ld.url).toMatch(/\/blog\/every-block$/);
  });

  it("gives the post Open Graph article metadata", async () => {
    const meta = await generateMetadata({ params: Promise.resolve({ slug: FIXTURE.slug }) });
    expect(meta.openGraph).toMatchObject({ type: "article", publishedTime: FIXTURE.date, images: [{ url: FIXTURE.image.src, alt: FIXTURE.image.alt }] });
  });

  it("is a 404 for an unknown slug", async () => {
    await expect(PostPage({ params: Promise.resolve({ slug: "nope" }) })).rejects.toThrow();
  });
});
