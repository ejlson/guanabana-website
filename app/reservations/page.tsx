import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { btn, Roll, Seed } from "@/components/Buttons";
import s from "@/components/ReservationsPage.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ALLERGY_PDF, AT_A_GLANCE, BOOKING_TERMS, RESERVATION_HOURS } from "@/lib/reservations";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reservations",
  description: `Book a table at Guanabana, ${SITE.address.street}, ${SITE.address.locality} ${SITE.address.postcode}, on OpenTable or by phone on ${SITE.phone.display}. Opening hours, allergen information and our booking terms: table times, late arrivals, cancellations, groups and children.`,
  alternates: { canonical: "/reservations" },
};

/* The reservations page: everything from the old site's bookings page, laid out as a
   booking slip. The title and the OpenTable button beside a ticket of opening hours; the
   travel and allergen notices; the numbers that matter as stamps on a plum band; then the
   terms as a numbered sheet with a contents rail that stays in view; and a closing card. */

type Leaf = { name: string; style: CSSProperties };
const leaf = (name: string, left: string, bottom: string, width: string, rot: number): Leaf => ({
  name,
  style: { left, bottom, width, transform: `rotate(${rot}deg)` },
});

const TITLE_LEAVES = [
  leaf("sage", "4%", "0%", "18%", -18),
  leaf("banana-orange", "16%", "4%", "30%", 10),
  leaf("plum", "42%", "10%", "28%", 30),
];

const pad = (n: number) => String(n).padStart(2, "0");

export default function ReservationsPage() {
  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/reservations" />
      <main id="main" className={s.main}>
        <div className={s.top}>
          <div className={s.intro}>
            <h1 className={s.title}>
              Reservations
              <span className={s.titleSprig} aria-hidden="true">
                {TITLE_LEAVES.map((l, i) => (
                  <img key={i} className={s.leaf} src={`/brand/leaf-${l.name}.svg`} alt="" style={l.style} />
                ))}
              </span>
            </h1>
            <p className={s.lede}>
              Tables are booked on OpenTable. Please read our <a href="#terms">booking terms</a> first: by confirming a
              reservation you agree to them.
            </p>
            <div className={s.bookRow}>
              <a className={btn.seed} href={SITE.bookingUrl} aria-label="Book a table on OpenTable">
                <Roll>Book a table</Roll>
                <Seed />
              </a>
              <p className={s.orCall}>
                or call <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
              </p>
            </div>
            <dl className={s.contactList}>
              <div>
                <dt>Bookings</dt>
                <dd>
                  <a href={`mailto:${SITE.email.bookings}`}>{SITE.email.bookings}</a>
                </dd>
              </div>
              <div>
                <dt>Telephone</dt>
                <dd>
                  <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
                </dd>
              </div>
              <div>
                <dt>Everything else</dt>
                <dd>
                  <a href={`mailto:${SITE.email.info}`}>{SITE.email.info}</a>
                </dd>
              </div>
            </dl>
          </div>

          <section className={s.ticket} aria-labelledby="h-hours">
            <img className={s.ticketSeal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" width={58} height={57} />
            <h2 id="h-hours" className={s.ticketTitle}>
              Opening hours
            </h2>
            <dl className={s.hours}>
              {RESERVATION_HOURS.map((h) => (
                <div key={h.days} className={s.hoursRow}>
                  <dt>{h.days}</dt>
                  <dd>
                    {h.hours}
                    {"note" in h && <span className={s.hoursNote}> ({h.note})</span>}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={s.ticketFoot}>
              {SITE.address.street}, {SITE.address.postcode}
            </p>
          </section>
        </div>

        <div className={s.notices}>
          <section className={s.notice} aria-labelledby="h-travel">
            <h2 id="h-travel" className={s.noticeTitle}>
              Plan your journey
            </h2>
            <p>
              Camden is a busy area. TfL always announces weekend engineering works in advance, so please plan your journey
              early and don&rsquo;t arrive late for your booking.
            </p>
            <a className={s.textLink} href={SITE.mapsUrl}>
              Get directions <Seed />
            </a>
          </section>

          <section className={`${s.notice} ${s.allergen}`} aria-labelledby="h-allergen">
            <h2 id="h-allergen" className={s.noticeTitle}>
              Allergen disclaimer
            </h2>
            <p className={s.allergenLead}>We cannot accommodate guests with severe allergies.</p>
            <p>
              Our kitchen is small, so traces of allergens may be present in our dishes and we can&rsquo;t guarantee any
              dish is 100% allergen free. We apologise for any inconvenience and thank you for understanding.
            </p>
            <a className={s.textLink} href={ALLERGY_PDF}>
              Allergy information (PDF) <Seed />
            </a>
          </section>
        </div>

        <section className={s.glance} aria-labelledby="h-glance">
          <h2 id="h-glance" className={s.glanceTitle}>
            At a glance
          </h2>
          <ul className={s.stamps}>
            {AT_A_GLANCE.map((g) => (
              <li key={g.big} className={s.stamp}>
                <span className={s.stampBig}>{g.big}</span>
                <span className={s.stampSmall}>{g.small}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="terms" className={s.terms} aria-labelledby="h-terms">
          <div className={s.termsHead}>
            <h2 id="h-terms" className={s.termsTitle}>
              Booking terms &amp; conditions
            </h2>
            <p className={s.termsLede}>
              Please read these before you book. By confirming a reservation you agree to them; they are non-negotiable and
              cancellation charges may apply.
            </p>
          </div>

          <nav className={s.contents} aria-label="Booking terms">
            <ol>
              {BOOKING_TERMS.map((t, i) => (
                <li key={t.id}>
                  <a href={`#${t.id}`}>
                    <span className={s.contentsNum}>{pad(i + 1)}</span>
                    {t.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <ol className={s.sheet}>
            {BOOKING_TERMS.map((t, i) => (
              <li key={t.id} id={t.id} className={s.term}>
                <span className={s.termNum} aria-hidden="true">
                  {pad(i + 1)}
                </span>
                <div>
                  <h3 id={`h-${t.id}`} className={s.termTitle}>
                    {t.title}
                  </h3>
                  <ul className={s.points}>
                    {t.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.close} aria-labelledby="h-questions">
          <div className={s.card}>
            <h2 id="h-questions" className={s.closeTitle}>
              Any questions<span className={s.q}>?</span>
            </h2>
            <p className={s.closeLede}>Please get in touch before you confirm your reservation.</p>
            <p className={s.closeContact}>
              <a href={`mailto:${SITE.email.bookings}`}>{SITE.email.bookings}</a>
              <br />
              <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
            </p>
            <a className={btn.seed} href={SITE.bookingUrl} aria-label="Book a table on OpenTable">
              <Roll>Book a table</Roll>
              <Seed />
            </a>
            <p className={s.welcome}>We look forward to welcoming you.</p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
