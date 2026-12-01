/* Every fact the site states about the restaurant, in one place.
   Source: guanabanarestaurant.com and the printed menu, November 2026.
   ⚠️ The old site's home page and bookings page disagreed on hours; these are
   the home page's. Confirm with the restaurant before launch. */

export const SITE = {
  name: "Guanabana",
  url: "https://www.guanabanarestaurant.com",
  description:
    "Halal-certified Caribbean and Latin American restaurant on Kentish Town Road, London. Home of the Island Roast since 2007.",
  since: 2007,
  address: {
    street: "85 Kentish Town Rd",
    locality: "London",
    postcode: "NW1 8NY",
    country: "GB",
  },
  phone: { display: "020 7485 1166", tel: "+442074851166" },
  email: { info: "info@guanabanarestaurant.com", bookings: "bookings@guanabanarestaurant.com" },
  /** Where every "Book a table" button goes: the reservations page, so guests see the
      booking terms first. Only that page links on to OpenTable (bookingUrl). */
  bookPage: "/reservations",
  /** OpenTable. Linked from the reservations page only. */
  bookingUrl:
    "https://www.opentable.co.uk/guanabana-reservations-london?restref=79453&lang=en-GB&ot_source=Restaurant%20website",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Guanabana+85+Kentish+Town+Rd+London+NW1+8NY",
  instagram: { handle: "@guanabana_restaurant", url: "https://www.instagram.com/guanabana_restaurant/" },
  delivery: [
    { name: "Deliveroo", url: "https://deliveroo.co.uk/menu/London/camden-road/guanabana-restaurant/" },
    { name: "Uber Eats", url: "https://www.ubereats.com/gb/store/guanabana/lm9KM2A3W4GbrS5P9baV2w" },
  ],
  group: { name: "The Maginhawa Group", url: "https://www.maginhawagroup.co.uk" },
  stations: [
    "Camden Town (Northern line), 5 minutes' walk",
    "Kentish Town (Northern line)",
    "Camden Road (Overground)",
  ],
} as const;

/** Guanabana on Deliveroo: linked, with the kangaroo (components/DeliverooMark), from the footer, menu page, contact page and phone dock. */
export const DELIVEROO = SITE.delivery[0];

/** 0 = Monday … 6 = Sunday. Times are 24-hour "HH:MM", London time. */
export type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;
export type Hours = { open: string; close: string } | null;

export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

export const HOURS: Record<Day, Hours> = {
  0: null,
  1: { open: "17:00", close: "21:30" },
  2: { open: "17:00", close: "21:30" },
  3: { open: "17:00", close: "21:30" },
  4: { open: "17:00", close: "22:00" },
  5: { open: "12:30", close: "22:00" },
  6: { open: "12:30", close: "21:00" },
};

export const GROUP_TERMS = [
  "Groups of 7 or more have a minimum spend of £30 a head (before service).",
  "Groups of 10 or more pay a £30 a head deposit to hold the table.",
  "Cancellations and no-shows are charged £25 a head.",
  "Bringing a cake is welcome; there's a £20 cake fee.",
  "A discretionary 12.5% service charge is added to every bill.",
] as const;

/** The header links either side of the wordmark, as on the design canvas. */
export const NAV_LEFT = [
  { href: "/menu", label: "Menu" },
  { href: "/christmas", label: "Christmas" },
  { href: "/blog", label: "Blog" },
] as const;
export const NAV_RIGHT = [
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact us" },
] as const;

export const NAV = [
  { href: "/menu", label: "Menu" },
  { href: "/christmas", label: "Christmas" },
  { href: "/blog", label: "Blog" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact us" },
] as const;
