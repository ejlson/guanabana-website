# Guanabana website — spec

The new website for Guanabana, the Maginhawa Group's halal Caribbean and Latin American restaurant at 85 Kentish Town Road, London NW1 8NY (since 2007). It replaces the Squarespace site at guanabanarestaurant.com.

Design system: Guanabana Design System. Graphics: Guanabana Website Graphics.

## Decisions (agreed 26 Nov 2026)

| Topic | Decision |
| --- | --- |
| Stack | Next.js (App Router, TypeScript, CSS Modules), same family as the Bintang and group sites |
| Hosting | Cloudflare, like the other Maginhawa sites. The site is fully static (`output: "export"` into `out/`), served as static assets by a Worker (`wrangler.jsonc`) |
| Blog | Posts from the group's Sanity CMS (`xts9qlfm` / `production`) tagged `guanabana`, pulled at build time into a committed snapshot, the same way Bintang does it |
| Old blog posts | The four Squarespace posts are kept as a local archive so nothing is lost; old URLs redirect to the new ones. They can move into Sanity later |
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

## Out of scope

Online ordering (links out to Deliveroo and Uber Eats), a contact form with a backend, writing to Sanity, deploying.
