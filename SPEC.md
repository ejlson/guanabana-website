# Guanabana website — spec

The new website for Guanabana, the Maginhawa Group's halal Caribbean and Latin American restaurant at 85 Kentish Town Road, London NW1 8NY (since 2007). It replaces the Squarespace site at guanabanarestaurant.com.

Design system: Guanabana Design System. Graphics: Guanabana Website Graphics.

## Decisions (agreed 26 Nov 2026)

| Topic | Decision |
| --- | --- |
| Stack | Next.js (App Router, TypeScript, CSS Modules), same family as the Bintang and group sites |
| Hosting | Cloudflare, like the other Maginhawa sites. The site is fully static (`output: "export"` into `out/`), served as static assets by a Worker (`wrangler.jsonc`) |
| Blog | Posts from the group's Sanity CMS (`xts9qlfm` / `production`) tagged `guanabana`, pulled at build time into a committed snapshot, the same way Bintang does it |
| Old blog posts | The four Squarespace posts moved into Sanity on 1 Dec 2026 as `ours` posts tagged `guanabana` (hidden from the group website). Old URLs redirect to the same slugs |
| Menus | Food, Drinks and the Party set menu live in Sanity as three fixed `menu` documents (`menu-guanabana-food`, `-drinks`, `-party`), pulled at build time into `lib/menu.snapshot.json` like Bintang. Decided 1 Dec 2026. See "Menus in the CMS" below |
| Content | Imported from the current site and the August 2026 printed menu; placeholder images where there is no photo |
| Christmas | A banner on the home page, not a pop-up. Dismissible, links to `/christmas`, hides itself after 26 December |
| Book a table | A primary button in the header on every page, plus booking sections on Home and Contact. Every one goes to `/reservations` (no nav tab of its own), so guests see the booking terms first; only that page links to OpenTable (restref 79453). Decided 1 Dec 2026 |

## Pages

- `/` Home: hero (open-now status, address, phone, Book a table), Christmas banner (seasonal), Island Roast band, menu highlights, about strip (since 2007, halal, part of the Maginhawa Group), latest blog posts, gallery strip, visit block.
- `/menu` Full menu as HTML from the printed menu: Starters, Mains, Island Roast (Sat & Sun), Platters (weekdays), Sides, Desserts, Mocktails, Fresh juices, Soft drinks. Prices in £, dietary marks as words, halal and allergen notes, service charge note.
- `/christmas` The Christmas set menu: how to book (email, phone), group terms, T&Cs.
- `/blog` and `/blog/[slug]` Sanity posts plus the archive. Posts that link elsewhere (kind `link` or `press`) open the original.
- `/gallery` The restaurant's photos from the current gallery, in a responsive grid with real alt text.
- `/reservations` Everything from the old bookings page: Book on OpenTable, phone and emails, the bookings page's opening hours, travel note, allergen disclaimer and allergy PDF, and the full booking terms (table times, late arrival, changes, seating, cancellations, minimum spend, group size, cakes, children, payments, conduct). `/bookings` redirects here.
- `/contact` Address, map link, getting here, opening hours, phone, emails, group-booking terms, Book a table, delivery links.
- `404`.

## Facts used (from guanabanarestaurant.com and the printed menu, Nov 2026)

- Phone 020 7485 1166; info@guanabanarestaurant.com; bookings@guanabanarestaurant.com; Instagram @guanabana_restaurant.
- Hours (home page version): Mon closed; Tue–Thu 17:00–21:30; Fri 17:00–22:00; Sat 12:30–22:00; Sun 12:30–21:00. **The bookings page lists different times; confirm with the restaurant.** One source in `lib/site.ts`.
- Island Roast: Saturday & Sunday. Platters and the Mandem burger: weekdays only.
- Group bookings: 7+ minimum spend £30/head, 10+ £30/head deposit, £25/head cancellation or no-show charge, £20 cake fee, 12.5% discretionary service charge.
- BYOB: the printed menu still lists BYOB charges, but the site announces the end of BYOB from 19 November. The new site does not mention BYOB. **Confirm.**

## Quality bar

- Design system tokens only; WCAG 2.2 AA contrast; 44px targets; visible focus; reduced motion respected.
- Mobile first; no horizontal scroll at 320px.
- `Restaurant` JSON-LD with hours, menu, address, geo-less (no coordinates invented); `Event`-free until real dates exist.
- Done = `npm run typecheck`, `npm test` and `npm run build` pass, and every page has been viewed in a browser at desktop and phone widths.

## Menus in the CMS (1 Dec 2026)

Editors change Guanabana's menus in the group Studio (`studio-maginhawa-group`, Menus → Guanabana). The website is still fully static: `npm run build` pulls the menus with the blog and fails loudly if a menu is missing or malformed.

| In Sanity (content) | Stays in code (`lib/menu.ts`) |
| --- | --- |
| Sections in order: heading, the small line under it (`subtitle`, e.g. "Saturday & Sunday", or `priceLabel`, e.g. "Jug / glass"), intro | Tab names and order, the menu notes (halal, allergens, service charge), the key line |
| Dishes: name, price, description, V / VE, "Hide for now" | House favourites (photo, title, note), pointing at a section and dish by name. A favourite whose dish is renamed or removed is left out |
| Party: price per person and its terms lines; supplements written "+5", blank where included | Layout, leaves, colours |

- Prices are stored as the Studio prints them ("25", "29.5", "15.0 / 7.0") and the site shows them as before ("25.0").
- A section's anchor is its heading made into an address (`#island-roast`, `#fresh-juices`); party sections are prefixed `party-`.
- Hidden dishes never reach the snapshot.
- Studio rules for Guanabana: only V and VE marks; a price is required except on the party menu, where it may be blank or a "+5" supplement.

Getting it live, in order (nobody writes to Sanity but the owner):
1. Studio: deploy the schema change (`npm run deploy` in the studio).
2. Studio: `npx sanity exec migration/import-guanabana.mjs --with-user-token` (dry run), then with `IMPORT=1`. It creates the three menus and the four archive posts with their photos (hidden from the group website, since their links are relative to this site), and refuses to overwrite a menu already there or a post it did not create.
3. Here: `npm run pull-cms`, check `/menu` and `/blog`, commit the snapshots and `public/cms/`.

Done 1 Dec 2026: schema deployed, menus and posts imported and pulled; the local archive and its photos are gone (`public/blog/christmas-2025.webp` stays for the Christmas promo).

Not covered: Guanabana deploys by hand (`npm run deploy`), so a menu edit goes live on the next deploy. Automatic rebuilds need a Cloudflare deploy hook set as `HOOK_GUANABANA` on the webhook relay.

## Out of scope

Online ordering (links out to Deliveroo and Uber Eats), a contact form with a backend, deploying. Writing to Sanity is done by the owner, never by the website.
