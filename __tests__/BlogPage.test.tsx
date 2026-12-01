import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import BlogPage, { metadata } from "@/app/blog/page";
import PostPage, { generateMetadata, generateStaticParams } from "@/app/blog/[slug]/page";
import { BlogStories } from "@/components/BlogStories";
import { ARCHIVE, PAGED_POSTS, POSTS, type Post, formatDate, isPoster, isVideo, nextPost, postCategory, postCta, postHref, readMinutes } from "@/lib/blog";
import { SITE } from "@/lib/site";

const post = (over: Partial<Post>): Post => ({ ...ARCHIVE[0], category: undefined, ...over });

describe("blog helpers", () => {
  it("gives every post its own slug", () => {
    const slugs = POSTS.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("formats dates the same everywhere, with three-letter months", () => {
    expect(formatDate("2025-02-01")).toBe("1 Feb 2025");
    expect(formatDate("2024-09-30")).toBe("30 Sep 2024");
    expect(formatDate("2023-12-12")).toBe("12 Dec 2023");
  });

  it("files a post under its category, a video link under Video, and the rest under Press or News", () => {
    expect(postCategory(post({ category: "Kitchen" }))).toBe("Kitchen");
    expect(postCategory(post({ kind: "link", url: "https://www.tiktok.com/@x/video/1" }))).toBe("Video");
    expect(postCategory(post({ kind: "link", url: "https://youtu.be/abc" }))).toBe("Video");
    expect(postCategory(post({ kind: "press", url: "https://www.theinfatuation.com/x" }))).toBe("Press");
    expect(postCategory(post({ kind: "link", url: "not a url" }))).toBe("News");
  });

  it("words the call to action by where it goes", () => {
    expect(postCta(post({}))).toEqual({ label: "Read the story", external: false });
    expect(postCta(post({ kind: "link", url: "https://www.tiktok.com/@x/video/1" }))).toEqual({ label: "Watch on TikTok", external: true });
    expect(postCta(post({ kind: "press", url: "https://hot-dinners.com/x", outlet: "Hot Dinners" }))).toEqual({ label: "Read in Hot Dinners", external: true });
    expect(postCta(post({ kind: "press", url: "https://example.com/x" }))).toEqual({ label: "Read the article", external: true });
  });

  it("knows a video link by its host, whatever its category", () => {
    expect(isVideo(post({ kind: "link", url: "https://www.tiktok.com/@x/video/1", category: "Kitchen" }))).toBe(true);
    expect(isVideo(post({ kind: "ours", category: "Video" }))).toBe(false);
    expect(isVideo(post({ kind: "press", url: "https://example.com/x" }))).toBe(false);
  });

  it("treats wide images as posters and the rest as photos", () => {
    expect(isPoster(post({ image: { src: "/x", width: 1500, height: 843, alt: "" } }))).toBe(true);
    expect(isPoster(post({ image: { src: "/x", width: 1500, height: 1200, alt: "" } }))).toBe(false);
    expect(isPoster(post({ image: { src: "/x", width: 1500, height: 1000, alt: "" } }))).toBe(false);
  });

  it("files a link without a category under News, and an uncategorised page of ours under News even if it has a video url", () => {
    expect(postCategory(post({ kind: "link", url: "https://example.com/x" }))).toBe("News");
    expect(postCategory(post({ kind: "link", url: undefined }))).toBe("News");
    expect(postCategory(post({ kind: "ours", url: "https://www.youtube.com/watch?v=1" }))).toBe("News");
    expect(postCategory(post({ kind: "press", url: "https://www.youtube.com/watch?v=1" }))).toBe("Video");
    expect(postCategory(post({ kind: "link", url: "https://www.youtube.com/watch?v=1", category: "Events" }))).toBe("Events");
  });

  it("stays on the site when a link or press post has no url", () => {
    expect(postCta(post({ kind: "link", url: undefined }))).toEqual({ label: "Read the story", external: false });
    expect(postCta(post({ kind: "link", url: "https://youtube.com/watch?v=1" }))).toEqual({ label: "Watch on YouTube", external: true });
  });

  it("links our posts to their page and others to their url, or back to the blog when there is none", () => {
    expect(postHref(post({ slug: "abc" }))).toBe("/blog/abc");
    expect(postHref(post({ kind: "ours", slug: "abc", url: "https://example.com" }))).toBe("/blog/abc");
    expect(postHref(post({ kind: "press", url: "https://example.com/a" }))).toBe("https://example.com/a");
    expect(postHref(post({ kind: "link", url: undefined }))).toBe("/blog");
  });
});

describe("read time and next story", () => {
  it("counts a body at 200 words a minute, never under one minute", () => {
    expect(readMinutes([])).toBe(1);
    const words = (n: number) => Array.from({ length: n }, () => "word").join(" ");
    expect(readMinutes([{ t: "p", spans: [{ text: words(400) }] }])).toBe(2);
    expect(readMinutes([{ t: "h2", text: words(300) }, { t: "ul", items: [[{ text: words(300) }]] }])).toBe(3);
  });

  it("steps to the next older story and wraps to the newest", () => {
    expect(nextPost(PAGED_POSTS[0].slug)).toBe(PAGED_POSTS[1]);
    expect(nextPost(PAGED_POSTS.at(-1)!.slug)).toBe(PAGED_POSTS[0]);
    expect(nextPost("nope")).toBeUndefined();
  });
});

describe("Blog page", () => {
  it("is titled Blog with a canonical URL", () => {
    expect(metadata.title).toBe("Blog");
    expect(metadata.alternates?.canonical).toBe("/blog");
  });

  it("has one banner, one main with the skip-link id, a footer and one h1", () => {
    render(<BlogPage />);
    expect(screen.getAllByRole("banner")).toHaveLength(1);
    expect(screen.getAllByRole("contentinfo")).toHaveLength(1);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Blog");
  });

  it("marks Blog as the current page", () => {
    render(<BlogPage />);
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Blog" })).toHaveAttribute("aria-current", "page");
  });

  it("leads with the newest post, then lists every other post as a card", () => {
    render(<BlogPage />);
    const [first, ...rest] = POSTS;
    const lead = screen.getByRole("heading", { level: 2, name: first.title }).closest("article")!;
    expect(lead).toHaveTextContent(`Latest · ${postCategory(first)}`);
    expect(lead).toHaveTextContent(formatDate(first.date));
    const more = screen.getByRole("region", { name: "More stories" });
    const titles = within(more).getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(rest.map((p) => p.title));
  });

  it("links each story to its page, or to the video or article it points at", () => {
    render(<BlogPage />);
    for (const p of POSTS) {
      const card = screen.getByRole("heading", { name: p.title }).closest("article")!;
      const { label } = postCta(p);
      const link = within(card).getByRole("link", { name: `${label}: ${p.title}` });
      expect(link).toHaveAttribute("href", postHref(p));
    }
    const keith = POSTS.find((p) => p.slug === "keith-lee-visits-guanabana");
    if (keith) expect(screen.getByRole("link", { name: `Watch on TikTok: ${keith.title}` })).toHaveAttribute("href", keith.url);
  });

  it("keeps the picture links out of the tab order and away from screen readers", () => {
    const { container } = render(<BlogPage />);
    const pics = [...container.querySelectorAll("article a > img")].map((i) => i.parentElement!);
    expect(pics).toHaveLength(POSTS.length);
    for (const a of pics) {
      expect(a).toHaveAttribute("tabindex", "-1");
      expect(a).toHaveAttribute("aria-hidden", "true");
    }
  });

  it("has no category filter", () => {
    render(<BlogPage />);
    expect(screen.queryByRole("group", { name: "Show stories about" })).toBeNull();
    expect(within(screen.getByRole("main")).queryAllByRole("button")).toHaveLength(0);
  });

  it("offers the Christmas menu beside a Christmas lead story only", () => {
    render(<BlogPage />);
    const lead = screen.getAllByRole("article")[0];
    const christmas = within(lead).queryByRole("link", { name: "Christmas menu" });
    if (postCategory(POSTS[0]) === "Christmas") expect(christmas).toHaveAttribute("href", "/christmas");
    else expect(christmas).toBeNull();
  });

  it("links to Instagram and to OpenTable", () => {
    render(<BlogPage />);
    expect(within(screen.getByRole("main")).getByRole("link", { name: SITE.instagram.handle })).toHaveAttribute("href", SITE.instagram.url);
    const book = screen.getAllByRole("link", { name: "Book a table" });
    expect(book.length).toBeGreaterThan(0);
    for (const b of book) expect(b).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("has no duplicate ids, hides its decoration, and every image it uses exists", () => {
    const { container } = render(<BlogPage />);
    const ids = [...container.querySelectorAll("[id]")].map((e) => e.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const deco = [...container.querySelectorAll<HTMLImageElement>('img[src^="/brand/"]')].filter((i) => !i.closest("header, footer"));
    expect(deco.length).toBeGreaterThan(0);
    for (const img of deco) {
      expect(img).toHaveAttribute("alt", "");
      expect(img.closest('[aria-hidden="true"]')).toBeTruthy();
    }
    const srcs = new Set([...container.querySelectorAll("img")].map((i) => i.getAttribute("src")!));
    for (const src of srcs) expect(existsSync(join(process.cwd(), "public", src)), src).toBe(true);
  });
});

describe("Post pages", () => {
  it("are generated for every post with a page here", () => {
    expect(generateStaticParams()).toEqual(PAGED_POSTS.map((p) => ({ slug: p.slug })));
    expect(PAGED_POSTS.every((p) => p.kind === "ours")).toBe(true);
  });

  it("have the post's title, summary and canonical URL in their metadata", async () => {
    const p = PAGED_POSTS[0];
    const meta = await generateMetadata({ params: Promise.resolve({ slug: p.slug }) });
    expect(meta.title).toBe(p.title);
    expect(meta.description).toBe(p.summary);
    expect(meta.alternates?.canonical).toBe(`/blog/${p.slug}`);
    expect(await generateMetadata({ params: Promise.resolve({ slug: "nope" }) })).toEqual({});
  });

  it.each(PAGED_POSTS.map((p) => [p.slug, p] as const))("%s shows its title, date, picture and body", async (_, p) => {
    render(await PostPage({ params: Promise.resolve({ slug: p.slug }) }));
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(p.title);
    expect(screen.getByRole("main")).toHaveAttribute("id", "main");
    expect(screen.getByRole("navigation", { name: "Main" }).querySelector('[aria-current="page"]')).toHaveAttribute("href", "/blog");
    expect(document.querySelector("time")).toHaveAttribute("datetime", p.date);
    expect(screen.getByRole("link", { name: /All stories/ })).toHaveAttribute("href", "/blog");
    expect(document.querySelector(`img[src="${p.image.src}"]`)).toHaveAttribute("alt", p.image.alt);
    expect(existsSync(join(process.cwd(), "public", p.image.src))).toBe(true);
    for (const b of p.body) {
      if (b.t === "h2") expect(screen.getByRole("heading", { level: 2, name: b.text })).toBeInTheDocument();
      if (b.t === "p") expect(screen.getByRole("article")).toHaveTextContent(b.spans.map((s) => s.text).join(""));
    }
    const ld = JSON.parse(document.querySelector('script[type="application/ld+json"]')!.textContent!);
    expect(ld).toMatchObject({ "@type": "BlogPosting", headline: p.title, datePublished: p.date });
  });

  it("show the read time, link to the next story and offer a booking", async () => {
    const p = PAGED_POSTS[0];
    render(await PostPage({ params: Promise.resolve({ slug: p.slug }) }));
    expect(screen.getByRole("article")).toHaveTextContent(`${readMinutes(p.body)} min read`);
    const next = nextPost(p.slug)!;
    const region = screen.getByRole("region", { name: "Next story" });
    expect(within(region).getByRole("link")).toHaveAttribute("href", `/blog/${next.slug}`);
    expect(within(region).getByRole("link")).toHaveTextContent(next.title);
    const book = screen.getAllByRole("link", { name: "Book a table" });
    expect(book.length).toBeGreaterThan(0);
    for (const b of book) expect(b).toHaveAttribute("href", SITE.bookingUrl);
  });

  it("renders links, bold text and lists from the body", async () => {
    const roast = PAGED_POSTS.find((p) => p.slug === "the-island-roast")!;
    render(await PostPage({ params: Promise.resolve({ slug: roast.slug }) }));
    expect(screen.getByRole("link", { name: "See the menu" })).toHaveAttribute("href", "/menu#island-roast");
    const list = within(screen.getByRole("article")).getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(list.querySelector("strong")).toHaveTextContent("Oak-smoked jerk chicken.");
  });
});

describe("BlogStories", () => {
  const story = (slug: string, over: Partial<Post> = {}) => post({ slug, title: `Story ${slug}`, ...over });

  it("shows the lead story only, with no More stories, when there is one post", () => {
    render(<BlogStories posts={[story("a", { category: "Kitchen" })]} intro={null} />);
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(screen.queryByRole("region", { name: "More stories" })).toBeNull();
  });

  it("renders only the intro when there are no posts", () => {
    render(<BlogStories posts={[]} intro={<p>Intro</p>} />);
    expect(screen.getByText("Intro")).toBeInTheDocument();
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("links video and press stories to where they point", () => {
    const posts = [
      story("a", { kind: "link", url: "https://www.tiktok.com/@x/video/1" }),
      story("b", { category: "Kitchen" }),
      story("c", { kind: "press", url: "https://example.com/c", outlet: "The Paper" }),
    ];
    render(<BlogStories posts={posts} intro={null} />);
    const lead = screen.getByRole("heading", { level: 2, name: "Story a" }).closest("article")!;
    expect(lead).toHaveTextContent("Latest · Video");
    const cta = within(lead).getByRole("link", { name: "Watch on TikTok: Story a" });
    expect(cta).toHaveAttribute("href", "https://www.tiktok.com/@x/video/1");
    expect(cta).toHaveTextContent("↗");
    expect(within(screen.getByRole("region", { name: "More stories" })).getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Story b", "Story c"]);
    expect(screen.getByRole("link", { name: "Read in The Paper: Story c" })).toHaveAttribute("href", "https://example.com/c");
  });

  it("puts a Latest badge on the lead picture and a play badge on videos only", () => {
    const { container } = render(
      <BlogStories posts={[story("a", { category: "Kitchen" }), story("b", { kind: "link", url: "https://www.tiktok.com/@x/video/1" })]} intro={null} />,
    );
    const pics = [...container.querySelectorAll("article a[aria-hidden]")];
    expect(pics[0]).toHaveTextContent("Latest");
    expect(pics[0].querySelector("svg")).toBeNull();
    expect(pics[1]).not.toHaveTextContent("Latest");
    expect(pics[1].querySelector("svg")).not.toBeNull();
  });

  it("files an uncategorised link post under News and links it back to the blog when it has no url", () => {
    render(<BlogStories posts={[story("lead", { category: "Kitchen" }), story("x", { kind: "link", url: undefined })]} intro={null} />);
    const card = screen.getByRole("heading", { level: 3, name: "Story x" }).closest("article")!;
    expect(card).toHaveTextContent("News");
    expect(within(card).getByRole("link", { name: "Read the story: Story x" })).toHaveAttribute("href", "/blog");
    expect(card.querySelector("a[aria-hidden]")).toHaveAttribute("href", "/blog");
  });

  it("shows the author beside the lead story's date when there is one", () => {
    render(<BlogStories posts={[story("a", { author: "Chef" }), story("b", { author: undefined })]} intro={null} />);
    const lead = screen.getAllByRole("article")[0];
    expect(lead).toHaveTextContent(`${formatDate(ARCHIVE[0].date)} · Chef`);
  });

  it("offers the Christmas menu only when the lead story is about Christmas", () => {
    render(<BlogStories posts={[story("a", { category: "Kitchen" }), story("b", { category: "Christmas" })]} intro={null} />);
    expect(screen.queryByRole("link", { name: "Christmas menu" })).toBeNull();
  });

  it("puts the Christmas menu beside a Christmas lead story", () => {
    render(<BlogStories posts={[story("b", { category: "Christmas" }), story("a", { category: "Kitchen" })]} intro={null} />);
    expect(screen.getByRole("link", { name: "Christmas menu" })).toHaveAttribute("href", "/christmas");
  });
});
