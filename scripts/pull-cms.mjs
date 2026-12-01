/* Pull Guanabana's blog posts and menus from the Maginhawa Group's shared
 * Sanity CMS.
 *
 * Asks for every published post tagged "guanabana", downloads each photo
 * into public/cms/ (named by Sanity's content hash), turns each post's text
 * into the simple block list lib/blog.ts renders, and writes
 * lib/posts.snapshot.json.
 *
 * Also fetches the three published menus (cms.menus.ids: Food, Drinks, the
 * Party set menu) into lib/menu.snapshot.json, which lib/menu.ts turns into
 * the shapes the menu page uses. Every one must be there and well formed.
 *
 * The snapshots and photos are committed, so `next dev`, the tests and an
 * offline build work without Sanity.
 *
 * Every post and menu is checked before anything on disk changes; a bad one
 * stops the pull with a message naming it. Only Sanity's image host for this project is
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
const MENU_SNAPSHOT = path.join(ROOT, cms.menus.snapshot);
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
    _type == "figure" => { alt, caption, asset->{ _id, url, "w": metadata.dimensions.width, "h": metadata.dimensions.height } }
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
export async function blocks(body = []) {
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
      out.push({ t: "quote", text: b.text, ...(b.who ? { cite: b.who } : {}) });
    } else if (b._type === "figure" && b.asset) {
      const img = await localImage(b.asset);
      out.push({ t: "img", ...img, alt: b.alt ?? "", ...(b.caption ? { caption: b.caption } : {}) });
    }
  }
  return out;
}

/* ---------- Menus ---------- */

const MARKS = new Set(["v", "ve"]);
/* The Studio's price rule (schemaTypes/menu.ts): "8.50", "7 / 55", "—" for a
   pour not sold, " pp" for a price per person. */
const PRICE = /^(?:\d{1,3}(?:\.\d{1,2})?|—)(?: \/ (?:\d{1,3}(?:\.\d{1,2})?|—))*(?: pp)?$/;
const SUPPLEMENT = /^\+\d{1,3}(?:\.\d{1,2})?$/;
const isText = (v) => typeof v === "string" && v.trim() !== "";
const optText = (v) => v == null || typeof v === "string";
/** Drop the nulls GROQ gives for fields an editor left empty, and empty strings. */
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null && v !== ""));

/** Everything lib/menu.ts relies on, checked before anything on disk changes. */
export function checkMenu(m) {
  const where = `pull-cms: menu "${m?.id}"`;
  const party = m.id === cms.menus.party;
  if (m.restaurant !== cms.restaurant) throw new Error(`${where} belongs to ${JSON.stringify(m.restaurant)}, not ${cms.restaurant}`);
  if (!isText(m.title)) throw new Error(`${where} has no title`);
  if (party) {
    if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(m.setPrice ?? "")) throw new Error(`${where} has no price per person`);
    if (m.terms != null && !(Array.isArray(m.terms) && m.terms.every(optText))) throw new Error(`${where}: terms are not lines of text`);
  }
  if (!Array.isArray(m.sections) || m.sections.length === 0) throw new Error(`${where} has no sections`);
  m.sections.forEach((s, si) => {
    const at = `${where}, section ${si + 1} (${JSON.stringify(s?.title)})`;
    if (!isText(s?.title)) throw new Error(`${at} has no heading`);
    for (const f of ["subtitle", "intro", "priceLabel"]) if (!optText(s[f])) throw new Error(`${at}: ${f} is not text`);
    if (!Array.isArray(s.items)) throw new Error(`${at} has no dishes`);
    s.items.forEach((i, ii) => {
      const it = `${at}, dish ${ii + 1} (${JSON.stringify(i?.name)})`;
      if (!isText(i?.name)) throw new Error(`${it} has no name`);
      for (const f of ["price", "description"]) if (!optText(i[f])) throw new Error(`${it}: ${f} is not text`);
      if (i.hide != null && typeof i.hide !== "boolean") throw new Error(`${it}: hide is not true/false`);
      if (party ? i.price && !SUPPLEMENT.test(i.price) : !PRICE.test(i.price ?? "")) throw new Error(`${it} has price ${JSON.stringify(i.price)}`);
      if (i.dietary != null && !(Array.isArray(i.dietary) && i.dietary.every((d) => MARKS.has(d))))
        throw new Error(`${it} has marks ${JSON.stringify(i.dietary)}; this site prints V and VE only`);
    });
  });
  /* A menu with every dish hidden would be an empty tab. */
  if (!m.sections.some((s) => s.items.some((i) => !i.hide))) throw new Error(`${where}: every dish is hidden. Show at least one.`);
}

/** One checked menu, as plain JSON for lib/menu.ts. */
export function shapeMenu(m) {
  checkMenu(m);
  return clean({
    id: m.id,
    title: m.title,
    setPrice: m.setPrice,
    terms: m.terms?.map((t) => t?.trim()).filter(Boolean).length ? m.terms.map((t) => t?.trim()).filter(Boolean) : undefined,
    /* A dish ticked "Hide for now" never reaches the snapshot: it is
       committed and the menu ships in the page's HTML. A section left with no
       dishes goes too. */
    sections: m.sections
      .map((s) => ({ ...s, items: s.items.filter((i) => !i.hide) }))
      .filter((s) => s.items.length > 0)
      .map((s) =>
        clean({
          title: s.title,
          subtitle: s.subtitle,
          priceLabel: s.priceLabel,
          intro: s.intro,
          items: s.items.map((i) =>
            clean({ name: i.name, price: i.price, description: i.description, dietary: i.dietary?.length ? i.dietary : undefined }),
          ),
        }),
      ),
  });
}

/** The menus, in cms.menus.ids order. */
async function pullMenus() {
  const { ids } = cms.menus;
  const docs = await query(cms.menus.query, { ids });
  if (!Array.isArray(docs)) throw new Error("pull-cms: the menu query did not return a list.");
  const missing = ids.filter((id) => !docs.some((d) => d?.id === id));
  if (missing.length) throw new Error(`pull-cms: menus missing from the CMS (or not published): ${missing.join(", ")}`);
  return ids.map((id) => shapeMenu(docs.find((d) => d.id === id)));
}

/* ---------- Pull ---------- */

async function pull() {
  // Menus first: a bad or missing menu stops the pull before anything on disk changes.
  const menus = await pullMenus();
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
  // Write the new snapshots beside the old ones first, so the swap below is quick renames.
  await fs.writeFile(`${SNAPSHOT}.partial`, JSON.stringify({ pulledAt: new Date().toISOString(), posts: out }, null, 2) + "\n");
  await fs.writeFile(`${MENU_SNAPSHOT}.partial`, JSON.stringify({ menus }, null, 2) + "\n");
  await fs.rm(IMAGE_DIR, { recursive: true, force: true });
  await fs.rename(WORK_DIR, IMAGE_DIR);
  await fs.rename(`${SNAPSHOT}.partial`, SNAPSHOT);
  await fs.rename(`${MENU_SNAPSHOT}.partial`, MENU_SNAPSHOT);
  console.log(`pull-cms: ${out.length} post(s), ${images.size} photo(s).`);
  const dishes = menus.reduce((n, m) => n + m.sections.reduce((k, s) => k + s.items.length, 0), 0);
  console.log(`pull-cms: ${menus.length} menus, ${dishes} dishes -> ${cms.menus.snapshot}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.env.SKIP_CMS_PULL === "1") {
    console.log("pull-cms: SKIP_CMS_PULL=1, using the committed snapshot.");
  } else {
    pull()
      .catch((err) => {
        console.error(err.message);
        process.exitCode = 1;
      })
      .finally(async () => {
        // A failed pull leaves the last good set alone and nothing half-written.
        await fs.rm(WORK_DIR, { recursive: true, force: true });
        await fs.rm(`${SNAPSHOT}.partial`, { force: true });
        await fs.rm(`${MENU_SNAPSHOT}.partial`, { force: true });
      });
  }
}
