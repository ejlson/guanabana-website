import type { Metadata } from "next";
import { btn, Roll, Seed } from "@/components/Buttons";
import s from "@/components/ChristmasPage.module.css";
import m from "@/components/MenuPage.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CHRISTMAS } from "@/lib/christmas";
import { GROUP_TERMS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Christmas",
  description: `The Island Christmas set menu at Guanabana: ${CHRISTMAS.price} a head with a welcome drink. Starters, jerk-seasoned roasts with all the trimmings, island mains and desserts, all halal. Pre-order only.`,
  alternates: { canonical: "/christmas" },
};

/* The "Christmas H" board on the design canvas: the top of the page is wrapped
   like a present in the palm-frond print, with a plum ribbon, a cream bow and a gift tag.
   The set menu below uses the menu page's own sheet (vine divider, ruled columns). */

/** "Vegan" in lib/christmas.ts shows as VE, as on the menu page. */
const DIET_SHORT: Record<string, string> = { Vegan: "VE", Vegetarian: "V" };

type Dish = { name: string; description?: string; diet?: string };
type Course = { title: string; intro?: string; dishes: readonly Dish[] };

function Course({ course }: { course: Course }) {
  const id = `xmas-${course.title.toLowerCase()}`;
  return (
    <section className={m.section} id={id} aria-labelledby={`h-${id}`}>
      <h3 id={`h-${id}`} className={m.sectionTitle}>
        {course.title}
      </h3>
      {course.intro && <p className={m.intro}>{course.intro}</p>}
      <ul className={m.dishes}>
        {course.dishes.map((d) => (
          <li key={d.name} className={m.dish}>
            <span className={m.dishName}>
              {d.name}
              {d.diet && (
                <span className={m.diet}>
                  <abbr title={d.diet}>{DIET_SHORT[d.diet] ?? d.diet}</abbr>
                </span>
              )}
            </span>
            {d.description && <p className={m.desc}>{d.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The cream bow where the ribbons cross. */
function Bow({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 80" aria-hidden="true" focusable="false">
      <g fill="var(--brand-cream)" stroke="var(--ink-deep)" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M50 34C36 8 6 4 6 22s28 22 44 12Z" />
        <path d="M50 34C64 8 94 4 94 22s-28 22-44 12Z" />
        <path d="M46 38 30 76l12-4 6 8 4-42ZM54 38l16 38-12-4-6 8-4-42Z" />
        <rect x="41" y="26" width="18" height="16" rx="5" />
      </g>
    </svg>
  );
}

const included = CHRISTMAS.included.charAt(0).toLowerCase() + CHRISTMAS.included.slice(1);
/** The small print under the page: the notes, less the pre-order one, which the How to book panel says in its own words. */
const smallPrint = CHRISTMAS.notes.filter((n) => !n.startsWith("Pre-order")).join(" ");

export default function ChristmasPage() {
  return (
    <div className={`${m.page} ${btn.onLight}`}>
      <SiteHeader current="/christmas" />
      <main id="main">
        <div className={s.wrap}>
          <span className={s.ribbonH} aria-hidden="true" />
          <span className={s.ribbonV} aria-hidden="true" />
          <Bow className={s.bow} />
          <div className={s.tag}>
            <span className={s.hole} aria-hidden="true" />
            <p className={s.to}>To: you and yours · From: Guanabana</p>
            <h1 className={s.title}>
              Island Christmas <span className={s.titleSub}>set menu</span>
            </h1>
            <p className={s.price}>
              <b>{CHRISTMAS.price}</b> <span>a head · {included}</span>
            </p>
            <div className={s.actions}>
              <a className={btn.seed} href={SITE.bookingUrl}>
                <Roll>Book a table</Roll>
                <Seed />
              </a>
              <a className={s.link} href="#set-menu">
                Unwrap the menu
              </a>
            </div>
          </div>
        </div>

        <div className={m.main}>
          <p className={s.lede}>
            Starters, jerk-seasoned roasts with all the trimmings, island mains and desserts, all halal. For family, friends
            and office parties. Pre-order only.
          </p>

          <section id="set-menu" className={s.setMenu} aria-labelledby="h-set-menu">
            <div className={m.divider}>
              <span className={m.vine} aria-hidden="true" />
              <h2 id="h-set-menu" className={m.dividerTitle}>
                The set menu
              </h2>
              <span className={`${m.vine} ${m.vineFlip}`} aria-hidden="true" />
            </div>
            <p className={s.menuKey}>
              {CHRISTMAS.price} a head · {included} · all food halal · VE vegan
            </p>
            <div className={m.columns}>
              {CHRISTMAS.courses.map((c) => (
                <Course key={c.title} course={c} />
              ))}
            </div>
          </section>

          <section className={s.book} aria-labelledby="h-book">
            <div>
              <p className={s.label}>Pre-order only</p>
              <h2 id="h-book" className={s.bookTitle}>
                How to book
              </h2>
              <ol className={s.steps}>
                <li>Tell us your group size, date and dietary needs.</li>
                <li>We&rsquo;ll do the rest.</li>
              </ol>
              <p className={s.contactLead}>Email or call the restaurant</p>
              <p className={s.contact}>
                <a className={s.email} href={`mailto:${SITE.email.bookings}`}>{SITE.email.bookings}</a>
                <br />
                <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
              </p>
              <div className={s.bookActions}>
                <a className={btn.seed} href={SITE.bookingUrl}>
                  <Roll>Book a table</Roll>
                  <Seed />
                </a>
                <a className={`${btn.flesh} ${s.clear}`} href={`mailto:${SITE.email.bookings}`}>
                  <Roll>Email us</Roll>
                </a>
              </div>
            </div>
            <div>
              <p className={s.label}>Groups</p>
              <h2 className={s.termsTitle}>Good to know</h2>
              <ul className={s.terms}>
                {GROUP_TERMS.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </section>

          <div className={m.notes}>
            <img className={m.seal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" width={64} height={63} />
            <p>{smallPrint}</p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
