import snapshot from "./posts.snapshot.json";

/* The blog: posts from the group's Sanity CMS tagged "guanabana"
   (lib/posts.snapshot.json, written by scripts/pull-cms.mjs), plus the four
   posts from the old Squarespace blog, kept here until they move into the CMS.
   Old Squarespace URLs redirect to these slugs (public/_redirects). */

export type Span = { text: string; bold?: boolean; italic?: boolean; href?: string };
export type Block =
  | { t: "p"; spans: Span[] }
  | { t: "h2"; text: string }
  | { t: "ul" | "ol"; items: Span[][] }
  | { t: "quote"; text: string; cite?: string }
  | { t: "img"; src: string; width: number; height: number; alt: string; caption?: string };

export type Post = {
  source: "cms" | "archive";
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

const t = (text: string): Span[] => [{ text }];
const p = (text: string): Block => ({ t: "p", spans: t(text) });

export const ARCHIVE: Post[] = [
  {
    source: "archive",
    kind: "ours",
    slug: "christmas-the-guanabana-way",
    title: "Celebrate Christmas the Guanabana way",
    date: "2025-10-20",
    summary: "A Caribbean Christmas on Kentish Town Road: jerk smoke, island music and a festive set menu for family, friends and office parties.",
    author: "The Maginhawa Group",
    category: "Christmas",
    image: { src: "/blog/christmas-2025.webp", width: 1500, height: 2666, alt: "Guests celebrating under the skylight in the dining room" },
    body: [
      p("When the air turns crisp and London starts to sparkle, there's one place where Christmas feels a little warmer, the food a little bolder, and the party never really stops: Guanabana."),
      p("Tucked along Kentish Town Road, our halal-friendly Caribbean and Latin restaurant has been bringing tropical comfort to London since 2007. Every December the room becomes a festive escape, with jerk smoke in the air and island music lifting the mood."),
      p("This year, celebrate Christmas Caribbean-style with a feast that brings family, friends and workmates together under one roof."),
      { t: "p", spans: [{ text: "See the " }, { text: "Island Christmas set menu", href: "/christmas" }, { text: " and how to book." }] },
    ],
  },
  {
    source: "archive",
    kind: "ours",
    slug: "ramadan-at-guanabana",
    title: "Ramadan at Guanabana",
    date: "2024-03-11",
    summary: "The Island Roast served every day of Ramadan, mocktails made for iftar, a donation from every plate, and a quiet space to pray.",
    author: "The Maginhawa Group",
    category: "Ramadan",
    image: { src: "/blog/ramadan-2024.webp", width: 1500, height: 843, alt: "Guanabana's Ramadan Roast poster with watermelon illustrations" },
    body: [
      p("Ramadan is a month of fasting from dawn to sunset, reflection and charity. Each day begins with suhoor before dawn and ends with iftar after sunset, and the month closes with the celebration of Eid ul-Fitr."),
      p("In the spirit of the month, we served our Ramadan Roast (the Island Roast) every day, with oak-smoked jerk chicken, jerk gravy and slow-roasted beef. It's the roast The Infatuation, Hot Dinners and TopJaw have all written about."),
      p("Alongside it we made mocktails for iftar: the Guana-Colada, the Barbados Spritz and the Mojito Mocktailo. For every plate and mocktail sold, we donated to Friends of Al-Aqsa and the World Food Programme."),
      { t: "h2", text: "A space for prayer" },
      p("During Ramadan we keep a dedicated prayer space for guests. Ask any of the team and we'll show you to it."),
    ],
  },
  {
    source: "archive",
    kind: "ours",
    slug: "mothers-day-at-guanabana",
    title: "Celebrating Mother's Day at Guanabana",
    date: "2024-02-22",
    summary: "An Island Roast for Mother's Day 2024, with a chocolate caramel tart on the house for every mum, baked by our sister bakery.",
    author: "The Maginhawa Group",
    category: "Events",
    image: { src: "/blog/mothers-day-2024.webp", width: 1500, height: 843, alt: "Illustrated Mother's Day poster of a mother with her three children" },
    body: [
      p("On Sunday 10 March 2024 we set the day aside to celebrate the women who raised us."),
      { t: "h2", text: "A feast from the heart" },
      p("Our Caribbean Island Roast led the menu, with a choice of oak-smoked jerk chicken or our jerk chicken alfredo."),
      { t: "h2", text: "Something sweet" },
      p("Every mum dining with us that day got a chocolate caramel tart on the house: silky chocolate ganache and caramel in a shortbread crust with crème fraîche, baked by our sister company Panadera Bakery."),
      { t: "h2", text: "Celebrating at home" },
      p("For anyone celebrating at home, our menu was also on Deliveroo and Uber Eats."),
    ],
  },
  {
    source: "archive",
    kind: "ours",
    slug: "the-island-roast",
    title: "The Island Roast, as featured by The Infatuation and Hot Dinners",
    date: "2023-12-12",
    summary: "Our Caribbean roast dinner: oak-smoked jerk chicken, slow-roasted beef and jerk gravy, all halal, and loved by The Infatuation and Hot Dinners.",
    author: "The Maginhawa Group",
    category: "Kitchen",
    image: { src: "/blog/island-roast-dinner.webp", width: 1500, height: 1200, alt: "The Island Roast: sliced beef, Yorkshire pudding, plantain and jerk gravy" },
    body: [
      p("Our Island Roast puts the flavours of the Caribbean into a London roast dinner. The Infatuation and Hot Dinners both picked it out."),
      { t: "h2", text: "What's on the plate" },
      {
        t: "ul",
        items: [
          [{ text: "Oak-smoked jerk chicken. ", bold: true }, { text: "The oak smoke gives a deep, smoky edge to the jerk marinade." }],
          [{ text: "Jerk gravy. ", bold: true }, { text: "Our signature jerk seasoning runs through the whole plate." }],
          [{ text: "Roast beef. ", bold: true }, { text: "Seasoned and slow-roasted until tender." }],
        ],
      },
      { t: "h2", text: "A halal roast for everyone" },
      p("All our meat is halal, so everyone at the table can share the same roast."),
      { t: "p", spans: [{ text: "The Island Roast is served on Saturdays and Sundays. " }, { text: "See the menu", href: "/menu#island-roast" }, { text: "." }] },
    ],
  },
];

export const POSTS: Post[] = [...(snapshot.posts as Post[]), ...ARCHIVE].sort((a, b) => b.date.localeCompare(a.date));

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
