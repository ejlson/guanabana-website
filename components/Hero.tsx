import { HERO_PLANTS } from "@/lib/heroPlants";
import { NAV_LEFT, NAV_RIGHT, SITE } from "@/lib/site";
import { AutoHideHeader } from "./AutoHideHeader";
import { btn, Roll, Seed } from "./Buttons";
import { MobileDock } from "./MobileDock";
import { Plant } from "./Plant";
import s from "./Hero.module.css";

/* Links either side of the wordmark, shared with the other pages' header. */
export const HERO_NAV_LEFT = NAV_LEFT;
export const HERO_NAV_RIGHT = NAV_RIGHT;

/** The whole home hero. The header sits outside <main> so the skip link jumps past
    the navigation and the header is exposed as the page banner. It is fixed to the
    top of the window (sliding away on scroll down), so it also sits outside the hero's
    stacking context. */
export function Hero() {
  return (
    <>
      <AutoHideHeader className={s.header}>
        <nav className={s.nav} aria-label="Main">
          <ul className={s.navList}>
            {HERO_NAV_LEFT.map((l) => (
              <li key={l.href}>
                <a className={s.navLink} href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a className={s.brand} href="/" aria-label="Guanabana home">
            <img
              src="/brand/guanabana-wordmark-boxed-outline-cream.svg"
              alt=""
              width={346}
              height={71}
            />
          </a>
          <ul className={`${s.navList} ${s.navListEnd}`}>
            {HERO_NAV_RIGHT.map((l) => (
              <li key={l.href}>
                <a className={s.navLink} href={l.href}>
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <a className={btn.seedSm} href={SITE.bookingUrl}>
                <Roll>Book a table</Roll>
                <Seed />
              </a>
            </li>
          </ul>
        </nav>
      </AutoHideHeader>
      {/* Phone navigation; beside the header because the header slides with a transform. */}
      <MobileDock current="/" />

      <div className={s.hero}>
        <main id="main" className={s.layers}>
          <section className={s.layers} aria-labelledby="hero-title">
            {/* Stand-in for the oak-smoker video loop until the restaurant supplies footage. */}
            <img
              className={s.film}
              src="/hero/grill.webp"
              alt="A steak searing over open flames on the grill"
              width={1500}
              height={2666}
              fetchPriority="high"
            />
            <div className={s.wash} aria-hidden="true" />

            <div
              className={s.stage}
              aria-hidden="true"
              data-testid="hero-stage"
            >
              {HERO_PLANTS.map((p, i) => (
                <Plant key={`${p.src}-${i}`} plant={p} />
              ))}
            </div>

            <div className={s.copy}>
              <h1 id="hero-title" className={s.title}>
                Island comfort food
              </h1>
              <p className={s.tagline}>
                halal, smoked over oak on Kentish Town Road since {SITE.since}
              </p>
              <div className={s.actions}>
                <a className={btn.seed} href={SITE.bookingUrl}>
                  <Roll>Book a table</Roll>
                  <Seed />
                </a>
                <a className={btn.flesh} href="/menu">
                  <Roll>See the menu</Roll>
                </a>
              </div>
            </div>
          </section>
        </main>
      </div>
    </>
  );
}
