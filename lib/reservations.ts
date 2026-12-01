/* Everything on the old site's bookings page (guanabanarestaurant.com/bookings, December 2026),
   for the /reservations page. The terms are the restaurant's own; keep the facts as they are.
   ⚠️ Two things here disagree with the rest of the site:
   - These hours are the bookings page's; lib/site.ts HOURS holds the home page's (later closing,
     no bank holiday Monday). Confirm with the restaurant which is right.
   - The bookings page calls the 12.5% service charge non-discretionary; GROUP_TERMS in
     lib/site.ts calls it discretionary. Confirm. */

/** The opening hours as the bookings page lists them. */
export const RESERVATION_HOURS = [
  { days: "Tue – Thu", hours: "17:00 – 21:00" },
  { days: "Friday", hours: "17:00 – 22:00" },
  { days: "Saturday", hours: "12:30 – 22:00" },
  { days: "Sunday", hours: "12:30 – 20:00", note: "last orders" },
  { days: "Bank holiday Monday", hours: "17:00 – 21:00" },
] as const;

/** The allergen chart (Alert65 summary, reviewed 17 Feb 2024), copied from the old site's
    /s/Guanabana-Dishes.pdf, which redirects here. ⚠️ Replace it when the chart is next reviewed. */
export const ALLERGY_PDF = "/guanabana-allergens.pdf";

/** The numbers people most need, as stamps above the terms. */
export const AT_A_GLANCE = [
  { big: "1½ hrs", small: "tables for 1–4" },
  { big: "2 hrs", small: "tables for 5 or more" },
  { big: "6 max", small: "on a Sunday" },
  { big: "15 min", small: "then the table is released" },
  { big: "£25", small: "a head, late cancellation or no-show" },
] as const;

export type Term = { id: string; title: string; points: readonly string[] };

/** The booking terms and conditions, in the bookings page's order. */
export const BOOKING_TERMS: readonly Term[] = [
  {
    id: "good-to-know",
    title: "Before you book",
    points: [
      "Guanabana is no longer BYOB, and alcohol brought in is not permitted.",
      "Because demand is high, Sunday bookings are for up to 6 people.",
      "Separate bookings can't be joined together or seated next to each other.",
    ],
  },
  {
    id: "time-limits",
    title: "Table time limits",
    points: [
      "At busy times we keep to seating times so we can give as many guests a table as possible.",
      "Parties of 1 to 4 have the table for 1 hour 30 minutes.",
      "Parties of 5 or more have the table for 2 hours.",
      "Please be considerate of other diners and keep noise to a reasonable level.",
    ],
  },
  {
    id: "arriving-late",
    title: "Arriving late",
    points: [
      "Arriving late shortens your time at the table, and you may feel rushed.",
      "Tables must be vacated at the scheduled time. We are fully booked on busy days, so we can't give extra time.",
      "If you are 15 minutes late, the table is given to walk-in guests and cancellation charges still apply.",
    ],
  },
  {
    id: "changes",
    title: "Booking changes",
    points: [
      "When we are fully booked, the time or date of a booking can't be changed.",
      "Changes need at least 6 hours' notice.",
      "If you can't come and don't tell us, the booking is cancelled and charges apply.",
    ],
  },
  {
    id: "seating",
    title: "Seating requests",
    points: [
      "Tables in the back dining area go first to guests who book well ahead.",
      "The back area usually books out 3 to 4 weeks in advance.",
    ],
  },
  {
    id: "cancellations",
    title: "Cancellations & no-shows",
    points: [
      "Cancelling with less than 24 hours' notice, or not showing up, is charged at £25 a person.",
      "This charge is non-disputable, and it also applies if you cancel on the day you made the booking.",
    ],
  },
  {
    id: "minimum-spend",
    title: "Minimum spend for 7 or more",
    points: [
      "Bookings of 7 or more have a minimum spend of £30 a person, before the 12.5% service charge.",
      "The service charge is non-discretionary and can't be taken off the bill.",
    ],
  },
  {
    id: "group-size",
    title: "Changes in group size",
    points: ["If fewer people come and you haven't told us, £25 for each missing guest is added to the final bill."],
  },
  {
    id: "cakes",
    title: "Cakes & celebrations",
    points: [
      "You're welcome to bring a cake; there's a £20 cake fee.",
      "For fire safety, sparklers and fountain candles aren't allowed.",
    ],
  },
  {
    id: "children",
    title: "Children & family bookings",
    points: [
      "Every child needs a seat in the booking.",
      "Pushchairs can't stay at the table; please fold them so we can store them.",
      "We have no baby-changing facilities and no children's menu, and we can't adapt dishes for children.",
      "All our chicken is spicy, the BBQ sauce included.",
      "For their safety, children need to stay seated.",
      "The restaurant may not suit young babies or children.",
    ],
  },
  {
    id: "payments",
    title: "Payments",
    points: [
      "We take card, American Express included, and cash.",
      "Please bring the exact amount if paying cash: we don't have change.",
    ],
  },
  {
    id: "conduct",
    title: "Customer conduct",
    points: ["Guests who are aggressive or threatening will be refused service and asked to leave straight away."],
  },
] as const;
