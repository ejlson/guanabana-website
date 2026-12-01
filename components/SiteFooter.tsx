import type { CSSProperties } from "react";
import { FOOTER_PLANTS } from "@/lib/footerPlants";
import { hoursRows } from "@/lib/hours";
import { DELIVEROO, NAV_LEFT, NAV_RIGHT, SITE } from "@/lib/site";
import { btn, Roll, Seed } from "./Buttons";
import s from "./SiteFooter.module.css";

/** The site footer ("Footer J" on the design canvas): plum, with the wordmark and
    booking, where to find us, the opening hours and the page links, ending in a painted
    flower bed of whole botanical plates (lib/footerPlants.ts). */
export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.inner}>
        <div className={s.brand}>
          <img className={s.word} src="/brand/guanabana-wordmark-cream.svg" alt="Guanabana" width={340} height={52} />
          <p className={s.blurb}>Oak smoked jerk, the weekend Island Roast and rum punch by the jug, on Kentish Town Road.</p>
          <a className={btn.seed} href={SITE.bookPage}>
            <Roll>Book a table</Roll>
            <Seed />
          </a>
        </div>

        <div>
          <h2 className={s.label}>Find us</h2>
          <p className={s.text}>
            {SITE.address.street}, {SITE.address.locality} {SITE.address.postcode}
            <br />
            <a className={s.phone} href={`tel:${SITE.phone.tel}`}>
              {SITE.phone.display}
            </a>
            <br />
            <a href={`mailto:${SITE.email.info}`}>{SITE.email.info}</a>
            <br />
            <a href={SITE.instagram.url}>{SITE.instagram.handle}</a>
            <br />
            <a className={s.order} href={DELIVEROO.url}>
              <img src={DELIVEROO.icon} alt="" aria-hidden="true" width={20} height={20} />
              Order on {DELIVEROO.name}
            </a>
          </p>
        </div>

        <div>
          <h2 className={s.label}>Opening hours</h2>
          <dl className={s.hours}>
            {hoursRows().map((r) => (
              <div key={r.days} className={s.hoursRow}>
                <dt>{r.days}</dt>
                <dd>{r.hours}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className={s.base}>
        <p className={s.small}>
          © {SITE.name} · Part of <a href={SITE.group.url}>{SITE.group.name}</a>
        </p>
        <nav aria-label="Footer">
          <ul className={s.links}>
            {[...NAV_LEFT, ...NAV_RIGHT].map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <a className={s.small} href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>

      <div className={s.band} aria-hidden="true" data-testid="footer-band">
        <div className={s.stage}>
          {FOOTER_PLANTS.map((p, i) => {
            const style: CSSProperties = {
              left: `${p.left}%`,
              width: `${p.size}%`,
              zIndex: p.z,
              transform: `translateY(${p.sink}%)${p.flip ? " scaleX(-1)" : ""}`,
            };
            return (
              <img
                key={`${p.src}-${i}`}
                className={s.plant}
                src={p.src}
                alt=""
                width={p.width}
                height={p.height}
                loading="lazy"
                decoding="async"
                style={style}
              />
            );
          })}
        </div>
      </div>
    </footer>
  );
}
