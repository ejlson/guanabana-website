import snapshot from "./posts.snapshot.json";

/* The blog: posts from the group's Sanity CMS tagged "guanabana"
   (lib/posts.snapshot.json, written by scripts/pull-cms.mjs). The four posts
   from the old Squarespace blog moved into the CMS on 1 Dec 2026 under the
   same slugs; old Squarespace URLs redirect to them (public/_redirects). */

export type Span = { text: string; bold?: boolean; italic?: boolean; href?: string };
export type Block =
  | { t: "p"; spans: Span[] }
  | { t: "h2"; text: string }
  | { t: "ul" | "ol"; items: Span[][] }
  | { t: "quote"; text: string; cite?: string }
  | { t: "img"; src: string; width: number; height: number; alt: string; caption?: string };

export type Post = {
  source: "cms";
  /** ours: a page here. press/link: the card opens `url`. */
  kind: "ours" | "press" | "link";
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
  author?: string;
  category?: string;
  outlet?: string;
  url?: string;
  image: { src: string; width: number; height: number; alt: string; credit?: string };
  body: Block[];
};

export const POSTS: Post[] = [...(snapshot.posts as Post[])].sort((a, b) => b.date.localeCompare(a.date));

/** Posts with a page on this site. */
export const PAGED_POSTS = POSTS.filter((post) => post.kind === "ours");

export const findPost = (slug: string) => PAGED_POSTS.find((post) => post.slug === slug);

/** Where a card links: our page, or the original article or video. */
export const postHref = (post: Post) => (post.kind === "ours" ? `/blog/${post.slug}` : post.url ?? "/blog");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "1 Feb 2025". Spelt out by hand: Intl's short months differ between Node and browsers ("Sept"/"Sep"). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const host = (url?: string) => {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
};
const VIDEO_HOSTS: Record<string, string> = { "tiktok.com": "TikTok", "youtube.com": "YouTube", "youtu.be": "YouTube" };

/** Whether the post points at a video (TikTok, YouTube) rather than a page. */
export const isVideo = (post: Post) => post.kind !== "ours" && Boolean(VIDEO_HOSTS[host(post.url)]);

/** The label a post is filed under: its category, or "Video" for a link to a video. */
export function postCategory(post: Post): string {
  if (post.category) return post.category;
  if (isVideo(post)) return "Video";
  return post.kind === "press" ? "Press" : "News";
}

/** The card's call to action, and whether it leaves the site. */
export function postCta(post: Post): { label: string; external: boolean } {
  if (post.kind === "ours" || !post.url) return { label: "Read the story", external: false };
  const video = VIDEO_HOSTS[host(post.url)];
  if (video) return { label: `Watch on ${video}`, external: true };
  return { label: post.outlet ? `Read in ${post.outlet}` : "Read the article", external: true };
}

/** Posters (much wider than tall) are shown whole on a leaf ground; photos fill their frame. */
export const isPoster = (post: Post) => post.image.width / post.image.height > 1.5;

/** Minutes to read a post's body at 200 words a minute, at least one. */
export function readMinutes(blocks: Block[]): number {
  const text = blocks
    .map((b) => {
      switch (b.t) {
        case "p":
          return b.spans.map((sp) => sp.text).join("");
        case "h2":
        case "quote":
          return b.text;
        case "ul":
        case "ol":
          return b.items.map((item) => item.map((sp) => sp.text).join("")).join(" ");
        case "img":
          return b.caption ?? "";
      }
    })
    .join(" ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/** The story after this one in the list (older), wrapping to the newest; none when it is the only one. */
export function nextPost(slug: string): Post | undefined {
  const i = PAGED_POSTS.findIndex((post) => post.slug === slug);
  if (i < 0 || PAGED_POSTS.length < 2) return undefined;
  return PAGED_POSTS[(i + 1) % PAGED_POSTS.length];
}
