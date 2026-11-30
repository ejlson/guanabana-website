/* Pull Guanabana's blog posts from the Maginhawa Group's shared Sanity CMS.
 *
 * Asks for every published post tagged "guanabana", downloads each photo
 * into public/cms/ (named by Sanity's content hash), turns each post's text
 * into the simple block list lib/blog.ts renders, and writes
 * lib/posts.snapshot.json. The snapshot and photos are committed, so `next
 * dev`, the tests and an offline build work without Sanity.
 *
 * Every post is checked before anything on disk changes; a bad post stops the
 * pull with a message naming it. Only Sanity's image host for this project is
 * fetched, redirects are refused, and files are capped at MAX_BYTES.
 *
 *   npm run pull-cms
 *   SKIP_CMS_PULL=1 npm run build    build from the committed snapshot
 */
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import cms from "../lib/cms.json" with { type: "json" };

const ROOT = path.resolve(import.meta.dirname, "..");
const IMAGE_DIR = path.join(ROOT, cms.imageDir);
const WORK_DIR = `${IMAGE_DIR}.partial`;
const SNAPSHOT = path.join(ROOT, cms.snapshot);
const CDN = `https://cdn.sanity.io/images/${cms.project}/${cms.dataset}/`;
const MAX_BYTES = 15 * 1024 * 1024;
const TYPES = { "image/webp": "webp", "image/jpeg": "jpg" };
const WIDTH = 1600;

const QUERY = `*[_type == "post" && $restaurant in restaurants && defined(slug.current)] | order(date desc) {
  kind, title, "slug": slug.current, date, summary, author, category, url,
  "outlet": outlet->name,
  image { alt, caption, credit, asset->{ _id, url, "w": metadata.dimensions.width, "h": metadata.dimensions.height } },
  body[] {
    ...,
    _type == "image" => { alt, caption, asset->{ _id, url, "w": metadata.dimensions.width, "h": metadata.dimensions.height } }
  }
}`;

async function query(groq, params = {}) {
  const url = new URL(`https://${cms.project}.api.sanity.io/v${cms.apiVersion}/data/query/${cms.dataset}`);
  url.searchParams.set("query", groq);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(`$${k}`, JSON.stringify(v));
  url.searchParams.set("perspective", "published");
  const res = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`Sanity query failed (${res.status}): ${await res.text()}`);
  return (await res.json()).result;
}

/** "image-374db48…-1600x1067-jpg" -> "374db48…". Anything else is refused. */
export function hashOf(asset) {
  const m = /^image-([a-f0-9]{20,64})-\d+x\d+-[a-z]+$/.exec(asset?._id ?? "");
  if (!m) throw new Error(`pull-cms: unexpected image id ${JSON.stringify(asset?._id)}`);
  if (!asset.url?.startsWith(CDN)) throw new Error(`pull-cms: image not on ${CDN}: ${asset.url}`);
  return m[1];
}

const images = new Map();
async function localImage(asset) {
  if (images.has(asset._id)) return images.get(asset._id);
  const hash = hashOf(asset);
  const w = Math.min(WIDTH, asset.w);
  const url = `${asset.url}?${new URLSearchParams({ w: String(w), fm: "webp", q: "80" })}`;
  const res = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(60_000) });
  if (!res.ok) throw new Error(`pull-cms: ${res.status} for ${url}`);
  const ext = TYPES[(res.headers.get("content-type") ?? "").split(";")[0]];
  if (!ext) throw new Error(`pull-cms: ${url} is ${res.headers.get("content-type")}, not WebP/JPEG`);
  const body = Buffer.from(await res.arrayBuffer());
  if (body.length > MAX_BYTES) throw new Error(`pull-cms: ${url} is ${body.length} bytes`);
  const file = `${hash}.${ext}`;
  await fs.writeFile(path.join(WORK_DIR, file), body);
  const image = { src: `${cms.imagePath}/${file}`, width: w, height: Math.round((asset.h * w) / asset.w) };
  images.set(asset._id, image);
  return image;
}

const KINDS = new Set(["ours", "press", "link"]);
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Everything lib/blog.ts relies on, checked before anything on disk changes. */
export function check(p) {
  const where = `pull-cms: "${p?.slug}"`;
  if (!SLUG.test(p?.slug ?? "")) throw new Error(`pull-cms: bad slug ${JSON.stringify(p?.slug)}`);
  if (!DATE.test(p.date ?? "")) throw new Error(`${where} has no YYYY-MM-DD date`);
  if (!p.title?.trim()) throw new Error(`${where} has no title`);
  if (!p.summary?.trim()) throw new Error(`${where} has no summary`);
  if (!KINDS.has(p.kind)) throw new Error(`${where} has unknown kind ${JSON.stringify(p.kind)}`);
  if (p.kind !== "ours" && !p.url?.startsWith("https://")) throw new Error(`${where} has no https link`);
  hashOf(p.image?.asset);
}

/** Sanity's spans and marks → [{ text, bold?, italic?, href? }]. */
export function spans(block) {
  const links = Object.fromEntries((block.markDefs ?? []).filter((d) => d._type === "link").map((d) => [d._key, d.href]));
  return (block.children ?? [])
    .filter((c) => c._type === "span" && c.text)
    .map((c) => {
      const marks = c.marks ?? [];
      const href = marks.map((m) => links[m]).find(Boolean);
      return {
        text: c.text,
        ...(marks.includes("strong") ? { bold: true } : {}),
        ...(marks.includes("em") ? { italic: true } : {}),
        ...(href ? { href } : {}),
      };
    });
}

/** Portable Text → the block list lib/blog.ts renders. Unknown blocks are dropped. */
async function blocks(body = []) {
  const out = [];
  for (const b of body) {
    if (b._type === "block" && b.listItem) {
      const t = b.listItem === "number" ? "ol" : "ul";
      const last = out[out.length - 1];
      if (last?.t === t) last.items.push(spans(b));
      else out.push({ t, items: [spans(b)] });
    } else if (b._type === "block") {
      if (b.style === "h2") out.push({ t: "h2", text: spans(b).map((s) => s.text).join("") });
      else out.push({ t: "p", spans: spans(b) });
    } else if (b._type === "pullQuote" && b.text) {
      out.push({ t: "quote", text: b.text, ...(b.attribution ? { cite: b.attribution } : {}) });
    } else if (b._type === "image" && b.asset) {
      const img = await localImage(b.asset);
      out.push({ t: "img", ...img, alt: b.alt ?? "", ...(b.caption ? { caption: b.caption } : {}) });
    }
  }
  return out;
}

async function pull() {
  const posts = await query(QUERY, { restaurant: cms.restaurant });
  if (!Array.isArray(posts) || posts.length === 0) throw new Error("pull-cms: the CMS returned no posts; keeping the last snapshot.");
  posts.forEach(check);
  await fs.rm(WORK_DIR, { recursive: true, force: true });
  await fs.mkdir(WORK_DIR, { recursive: true });
  const out = [];
  for (const p of posts) {
    const img = await localImage(p.image.asset);
    out.push({
      source: "cms",
      kind: p.kind,
      slug: p.slug,
      title: p.title.trim(),
      date: p.date,
      summary: p.summary.trim(),
      ...(p.author ? { author: p.author } : {}),
      ...(p.category ? { category: p.category } : {}),
      ...(p.outlet ? { outlet: p.outlet } : {}),
      ...(p.url ? { url: p.url } : {}),
      image: { ...img, alt: p.image.alt ?? "", ...(p.image.credit ? { credit: p.image.credit } : {}) },
      body: p.kind === "link" ? [] : await blocks(p.body),
    });
  }
  await fs.rm(IMAGE_DIR, { recursive: true, force: true });
  await fs.rename(WORK_DIR, IMAGE_DIR);
  await fs.writeFile(SNAPSHOT, JSON.stringify({ pulledAt: new Date().toISOString(), posts: out }, null, 2) + "\n");
  console.log(`pull-cms: ${out.length} post(s), ${images.size} photo(s).`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.env.SKIP_CMS_PULL === "1") {
    console.log("pull-cms: SKIP_CMS_PULL=1, using the committed snapshot.");
  } else {
    pull().catch((err) => {
      console.error(err.message);
      process.exit(1);
    });
  }
}
