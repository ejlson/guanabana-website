import { NAV_LEFT, NAV_RIGHT, SITE } from "@/lib/site";
import { AutoHideHeader } from "./AutoHideHeader";
import { btn, Roll, Seed } from "./Buttons";
import { MobileDock } from "./MobileDock";
import s from "./SiteHeader.module.css";

/** The header on cream pages: links either side of the boxed ink wordmark, Book a table on the right.
    `current` is the path of the page being shown, so its link is marked as the current page.
    It sticks to the top of the window, slides away on scroll down and back on scroll up.
    Below 1060px the links give way to the wordmark alone and MobileDock takes over the
    navigation from the bottom of the screen. The dock sits beside the header, not in it:
    the header slides with a transform, which would carry a fixed child along. */
export function SiteHeader({ current }: { current?: string }) {
  const link = (l: { href: string; label: string }) => (
    <li key={l.href}>
      <a
        className={s.link}
        href={l.href}
        aria-current={l.href === current ? "page" : undefined}
      >
        {l.label}
      </a>
    </li>
  );
  return (
    <>
      <AutoHideHeader className={s.header}>
        <nav className={s.nav} aria-label="Main">
          <ul className={s.list}>{NAV_LEFT.map(link)}</ul>
          <a className={s.brand} href="/" aria-label="Guanabana home">
            <img
              src="/brand/guanabana-wordmark-boxed-outline.svg"
              alt=""
              width={346}
              height={71}
            />
          </a>
          <ul className={`${s.list} ${s.listEnd}`}>
            {NAV_RIGHT.map(link)}
            <li className={s.book}>
              <a className={btn.seedSm} href={SITE.bookingUrl}>
                <Roll>Book a table</Roll>
                <Seed />
              </a>
            </li>
          </ul>
        </nav>
      </AutoHideHeader>
      <MobileDock current={current} />
    </>
  );
}
