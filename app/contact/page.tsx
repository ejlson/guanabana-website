import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { btn, Roll, Seed } from "@/components/Buttons";
import s from "@/components/ContactPage.module.css";
import { DeliverooMark } from "@/components/DeliverooMark";
import { OpenToday } from "@/components/OpenToday";
import { PartyForm } from "@/components/PartyForm";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DELIVEROO, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact us",
  description: `Get in touch with Guanabana, ${SITE.address.street}, ${SITE.address.locality} ${SITE.address.postcode}: book a table, call ${SITE.phone.display}, plan a party, or find our opening hours and directions.`,
  alternates: { canonical: "/contact" },
};

/* The "Visit · get in touch, party form, hours and map (D)" board on the design canvas:
   the title with a leaf sprig; an arched photo of the room beside the ways to reach us;
   the party enquiry card on the salmon palm-frond print; then the address, the week's hours
   with today marked, and a drawn map of Kentish Town Road. */

type Leaf = { name: string; style: CSSProperties };
const leaf = (name: string, left: string, bottom: string, width: string, rot: number): Leaf => ({
  name,
  style: { left, bottom, width, transform: `rotate(${rot}deg)` },
});

const TITLE_LEAVES = [
  leaf("salmon", "0%", "0%", "28%", -14),
  leaf("heliconia-orange", "18%", "2%", "34%", 8),
  leaf("banana-split-plum", "42%", "24%", "58%", 58),
];

/* Standing on the photo's bottom edge, as on the board: three on the left (the orange
   one over the corner), three on the right (the split plum frond over the corner). */
const ARCH_LEAVES = [
  leaf("heliconia-orange", "-9%", "0", "21%", -8),
  leaf("sage", "8%", "0", "8%", 8),
  leaf("salmon", "13%", "0", "19%", 22),
  leaf("plum", "58%", "0", "13%", -6),
  leaf("banana-orange", "71%", "0", "10%", 14),
  leaf("banana-split-plum", "79%", "0", "26%", 38),
];

function Leaves({ leaves, className }: { leaves: Leaf[]; className: string }) {
  return (
    <span className={className} aria-hidden="true">
      {leaves.map((l, i) => (
        <img key={i} className={s.leaf} src={`/brand/leaf-${l.name}.svg`} alt="" style={l.style} />
      ))}
    </span>
  );
}

const WAYS = [
  {
    label: "Call the restaurant",
    href: `tel:${SITE.phone.tel}`,
    value: SITE.phone.display,
    note: "The quickest way for a table today or a question about allergies.",
  },
  {
    label: "Parties & groups",
    href: `mailto:${SITE.email.bookings}`,
    value: SITE.email.bookings,
    note: "Birthdays, office parties, the Christmas set menu, or the whole room.",
  },
  {
    label: "Everything else",
    href: `mailto:${SITE.email.info}`,
    value: SITE.email.info,
    note: "Press, suppliers and kind words.",
  },
  {
    label: "Instagram",
    href: SITE.instagram.url,
    value: SITE.instagram.handle,
    note: "Specials and news, usually here first.",
  },
  {
    label: "Delivery",
    href: DELIVEROO.url,
    value: `Order on ${DELIVEROO.name}`,
    icon: true,
    note: "The full menu, delivered across north London.",
  },
];

/** The drawn map: Kentish Town Road running down the middle, a few side streets, the pin.
    A picture, not a real map: the Google Maps link beside it is the real thing. */
function MapArt() {
  return (
    <svg className={s.mapArt} viewBox="0 0 240 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <rect width="240" height="240" fill="var(--map-ground)" />
      <rect x="14" y="84" width="58" height="46" rx="8" fill="var(--map-park)" />
      <rect x="164" y="0" width="34" height="30" rx="6" fill="var(--map-park)" />
      <g stroke="var(--map-road)" strokeLinecap="round" fill="none">
        <path d="M108 -10 112 250" strokeWidth="14" />
        <path d="M-10 54 250 38" strokeWidth="8" />
        <path d="M-10 160 250 172" strokeWidth="8" />
        <path d="M60 -10 40 250" strokeWidth="5" />
        <path d="M172 46 196 250" strokeWidth="5" />
        <path d="M112 112 250 100" strokeWidth="5" />
      </g>
      <text className={s.mapRoad} transform="translate(124 6) rotate(90)">
        Kentish Town Road
      </text>
      <path
        d="M128 138c0-5 3.6-9 8-9s8 4 8 9c0 6-8 14-8 14s-8-8-8-14Z"
        fill="var(--brand-orange)"
        stroke="var(--ink-deep)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export default function ContactPage() {
  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/contact" />
      <main id="main" className={s.main}>
        <div className={s.head}>
          <h1 className={s.title}>
            Get in touch
            <Leaves leaves={TITLE_LEAVES} className={s.titleSprig} />
          </h1>
          <p className={s.sub}>Book a table, plan a party or just say hello.</p>
        </div>

        <div className={s.top}>
          <figure className={s.archWrap}>
            <div className={s.arch}>
              <img
                src="/gallery/room-warm-tables.webp"
                alt="Wooden tables under warm lights, ready for service"
                width={853}
                height={1280}
                fetchPriority="high"
              />
            </div>
            <Leaves leaves={ARCH_LEAVES} className={s.archLeaves} />
          </figure>

          <section className={s.ways} aria-labelledby="h-ways">
            <h2 id="h-ways" className={s.kicker}>
              Ways to reach us
            </h2>
            <ul className={s.rows}>
              <li className={s.row}>
                <h3 className={s.rowLabel}>Book a table</h3>
                <div>
                  <a className={btn.seedSm} href={SITE.bookPage}>
                    <Roll>Reservations</Roll>
                    <Seed />
                  </a>
                </div>
              </li>
              {WAYS.map((w) => (
                <li key={w.label} className={s.row}>
                  <h3 className={s.rowLabel}>{w.label}</h3>
                  <div>
                    <a className={"icon" in w ? `${s.rowValue} ${s.rowValueIcon}` : s.rowValue} href={w.href}>
                      {"icon" in w && <DeliverooMark size={22} className={s.rowIcon} />}
                      {w.value}
                    </a>
                    <p className={s.rowNote}>{w.note}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className={s.party} aria-labelledby="h-party">
          <div className={s.card}>
            <img className={s.cardSeal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" width={58} height={57} />
            <p className={s.kicker}>Parties &amp; events</p>
            <h2 id="h-party" className={s.partyTitle}>
              Planning a party<span className={s.q}>?</span>
            </h2>
            <p className={s.partyLede}>
              Tell us a little about it. Sending opens an email to {SITE.email.bookings} with it all filled in.
            </p>
            <PartyForm />
          </div>
        </section>

        <div className={s.find}>
          <section aria-labelledby="h-find">
            <h2 id="h-find" className={s.kicker}>
              Find us
            </h2>
            <address className={s.address}>
              {SITE.address.street.replace(/Rd$/, "Road")}
              <br />
              {SITE.address.locality} {SITE.address.postcode}
            </address>
            <a className={s.textLink} href={SITE.mapsUrl}>
              Get directions <Seed />
            </a>
            <ul className={s.stations}>
              {SITE.stations.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="h-hours">
            <h2 id="h-hours" className={s.kicker}>
              Opening hours
            </h2>
            <OpenToday />
          </section>

          <div className={s.map}>
            <MapArt />
            <span className={s.pinTag} aria-hidden="true">
              Guanabana · 85
            </span>
            <a className={s.mapLink} href={SITE.mapsUrl}>
              Open in Google Maps <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
