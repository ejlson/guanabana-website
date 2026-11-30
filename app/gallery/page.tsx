import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { btn, Roll, Seed } from "@/components/Buttons";
import s from "@/components/GalleryPage.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { CHAPTERS, CTA_LEFT, CTA_PHONE, CTA_RIGHT, TITLE_LEAVES, type Chapter, type LeafSpec } from "@/components/GalleryChapters";
import type { Photo } from "@/lib/gallery";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos from Guanabana in Kentish Town: oak smoked jerk chicken, the Island Roast, fresh juices and mocktails, and the dining room.",
  alternates: { canonical: "/gallery" },
};

/* The "Gallery D" boards on the design canvas (1440 and 390 wide): three
   chapters (the food, the drinks, the room), each a large photo, a short line and
   four arched photos, split by vine strips around the G seal. No lightbox. */

/** A cluster of brand leaves standing on a common baseline. Sizes scale with `--s` in the CSS. */
function Sprig({ leaves, className, lazy }: { leaves: LeafSpec[]; className: string; lazy?: boolean }) {
  return (
    <span className={`${s.sprig} ${className}`} aria-hidden="true">
      {leaves.map(([name, x, w, rot], i) => (
        <img
          key={i}
          className={s.leaf}
          src={`/brand/leaf-${name}.svg`}
          alt=""
          loading={lazy ? "lazy" : undefined}
          style={{ "--x": x, "--w": w, "--rot": `${rot}deg` } as CSSProperties}
        />
      ))}
    </span>
  );
}

function Img({ p, className, eager }: { p: Photo; className: string; eager?: boolean }) {
  return (
    <img
      className={className}
      src={p.src}
      alt={p.alt}
      width={p.width}
      height={p.height}
      loading={eager ? undefined : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
    />
  );
}

function Divider() {
  return (
    <div className={s.divider} aria-hidden="true">
      <span className={s.vine} />
      <img className={s.seal} src="/brand/guanabana-g-boxed-cream.svg" alt="" width={58} height={57} />
      <span className={`${s.vine} ${s.vineFlip}`} />
    </div>
  );
}

function ChapterSection({ chapter, n }: { chapter: Chapter; n: number }) {
  return (
    <section className={s.chapter} aria-labelledby={`h-${chapter.id}`}>
      <div className={`${s.lead} ${chapter.flip ? s.leadFlip : ""}`}>
        <div className={s.words}>
          <Sprig leaves={chapter.leaves} className={s.chapterSprig} />
          <p className={s.kick}>Chapter {n}</p>
          <h2 id={`h-${chapter.id}`} className={s.chapterTitle}>
            {chapter.title}
          </h2>
          <p className={s.text}>{chapter.text}</p>
        </div>
        <Img p={chapter.lead} className={s.leadPhoto} eager={n === 1} />
      </div>
      <ul className={`${s.tiles} ${chapter.flip ? s.tilesFlip : ""}`}>
        {chapter.tiles.map((t) => (
          // The print and seal tiles are decoration: hidden whole, so they are not read as empty items.
          <li key={typeof t === "string" ? t : t.src} className={s.tile} aria-hidden={typeof t === "string" || undefined}>
            {t === "print" ? (
              <span className={`${s.arch} ${s.print}`} aria-hidden="true" />
            ) : t === "seal" ? (
              <span className={`${s.arch} ${s.sealTile}`} aria-hidden="true">
                <img src="/brand/guanabana-g-boxed-cream.svg" alt="" width={96} height={95} />
              </span>
            ) : (
              <Img p={t} className={s.arch} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function GalleryPage() {
  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/gallery" />
      <main id="main" className={s.main}>
        <div className={s.head}>
          <div className={s.titleRow}>
            <h1 className={s.title}>Gallery</h1>
            <Sprig leaves={TITLE_LEAVES} className={s.titleSprig} />
          </div>
          <span className={`${s.arch} ${s.print} ${s.headArch}`} aria-hidden="true" />
        </div>

        {CHAPTERS.map((c, i) => (
          <div key={c.id}>
            {i > 0 && <Divider />}
            <ChapterSection chapter={c} n={i + 1} />
          </div>
        ))}

        <div className={s.cta}>
          <Sprig leaves={CTA_LEFT} className={s.ctaSide} lazy />
          <div className={s.ctaButtons}>
            <a className={btn.seed} href={SITE.bookingUrl}>
              <Roll>Book a table</Roll>
              <Seed />
            </a>
            <a className={`${btn.flesh} ${s.inkRing}`} href={SITE.instagram.url}>
              <Roll>More on Instagram</Roll>
            </a>
          </div>
          <Sprig leaves={CTA_RIGHT} className={s.ctaSide} lazy />
          <Sprig leaves={CTA_PHONE} className={s.ctaPhone} lazy />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
