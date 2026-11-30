import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { btn, Roll, Seed } from "@/components/Buttons";
import { CHAPTERS, TITLE_LEAVES, type Chapter, type LeafSpec, type Tile } from "@/components/GalleryChapters";
import s from "@/components/GalleryPage.module.css";
import { GalleryStamp } from "@/components/GalleryStamp";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos from Guanabana in Kentish Town: oak smoked jerk chicken, the Island Roast, fresh juices and mocktails, and the dining room.",
  alternates: { canonical: "/gallery" },
};

/* The "Gallery F" boards on the design canvas: the full width of the window,
   each chapter (the food, the drinks, the room) a bento grid of photos and brand tiles
   in the brand's picture shapes, split by vine strips around the G seal.
   All the motion is CSS: no JavaScript, and none of it when less motion is asked for. */

/** A cluster of brand leaves standing on a common baseline. Sizes scale with `--s` in the CSS. */
function Sprig({ leaves, className }: { leaves: LeafSpec[]; className: string }) {
  return (
    <span className={`${s.sprig} ${className}`} aria-hidden="true">
      {leaves.map(([name, x, w, rot], i) => (
        <img
          key={i}
          className={s.leaf}
          src={`/brand/leaf-${name}.svg`}
          alt=""
          style={{ "--x": x, "--w": w, "--rot": `${rot}deg` } as CSSProperties}
        />
      ))}
    </span>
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

const TONE = { cream: s.toneCream, plum: s.tonePlum, leaf: s.toneLeaf } as const;

function TileView({ tile, chapter, n, first }: { tile: Tile; chapter: Chapter; n: number; first: boolean }) {
  const area = s[tile.area];
  switch (tile.kind) {
    case "words":
      return (
        <div className={`${s.tile} ${s.words} ${TONE[tile.tone]} ${area}`}>
          <Sprig leaves={tile.leaves} className={s.wordsSprig} />
          <div>
            <p className={s.kick}>Chapter {n}</p>
            <h2 id={`h-${chapter.id}`} className={s.chapterTitle}>
              {chapter.title}
            </h2>
            <p className={s.text}>{chapter.text}</p>
          </div>
        </div>
      );
    case "photo": {
      const p = tile.photo;
      return (
        <figure className={`${s.tile} ${s.photo} ${s[tile.shape]} ${area}`}>
          <img
            src={p.src}
            alt={p.alt}
            width={p.width}
            height={p.height}
            loading={first ? undefined : "lazy"}
            fetchPriority={first ? "high" : undefined}
            decoding="async"
          />
        </figure>
      );
    }
    case "stamp":
      return (
        <div className={`${s.tile} ${s.print} ${area}`}>
          <GalleryStamp href={SITE.bookingUrl} ringId={`stamp-ring-${chapter.id}`} />
        </div>
      );
    case "seal":
      return (
        <div className={`${s.tile} ${s.sealTile} ${area}`} aria-hidden="true">
          <img src="/brand/guanabana-g-boxed-cream.svg" alt="" width={84} height={83} />
        </div>
      );
    case "instagram":
      return (
        <div className={`${s.tile} ${s.note} ${s.toneLeaf} ${area}`}>
          <p className={s.noteTitle}>More pours on Instagram</p>
          <a className={btn.flesh} href={SITE.instagram.url}>
            <Roll>{SITE.instagram.handle}</Roll>
          </a>
        </div>
      );
    case "book":
      return (
        <div className={`${s.tile} ${s.note} ${s.toneCream} ${area}`}>
          <p className={s.noteTitle}>Come and see it for yourself</p>
          <a className={btn.seed} href={SITE.bookingUrl}>
            <Roll>Book a table</Roll>
            <Seed />
          </a>
        </div>
      );
  }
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
          <p className={s.intro}>
            Plates off the grill, drinks from the bar and the room they&rsquo;re served in, at 85 Kentish Town Road.
          </p>
        </div>

        {CHAPTERS.map((c, i) => (
          <div key={c.id}>
            {i > 0 && <Divider />}
            <section className={s.bento} aria-labelledby={`h-${c.id}`}>
              {c.tiles.map((t, j) => (
                <TileView key={t.area} tile={t} chapter={c} n={i + 1} first={i === 0 && j === 1} />
              ))}
            </section>
          </div>
        ))}
      </main>
      <SiteFooter />
    </div>
  );
}
