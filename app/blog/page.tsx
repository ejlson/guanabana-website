import type { Metadata } from "next";
import { InstagramBand, Sprig } from "@/components/BlogParts";
import s from "@/components/BlogPage.module.css";
import { BlogStories } from "@/components/BlogStories";
import { btn, Roll, Seed } from "@/components/Buttons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { POSTS } from "@/lib/blog";
import { SITE } from "@/lib/site";

const description =
  "News from Guanabana in Kentish Town: seasonal menus, the halal Island Roast, Ramadan and Christmas at the restaurant, and the people who drop in.";

export const metadata: Metadata = {
  title: "Blog",
  description,
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    siteName: SITE.name,
    locale: "en_GB",
    url: "/blog",
    title: "Blog · Guanabana",
    description,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Guanabana, halal Caribbean and Latin American kitchen" }],
  },
};

/* The "Blog B" boards on the design canvas: the latest story large beside its
   photo, then the rest as arched cards, then a band pointing to Instagram. */

export default function BlogPage() {
  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/blog" />
      <main id="main" className={s.main}>
        <BlogStories
          posts={POSTS}
          intro={
            <div>
              <div className={s.titleRow}>
                <h1 className={s.title}>Blog</h1>
                <Sprig />
              </div>
              <div className={s.ledeRow}>
                <p className={s.lede}>Seasonal menus, the Island Roast and the people who drop in.</p>
                <a className={`${btn.seed} ${s.book}`} href={SITE.bookingUrl}>
                  <Roll>Book a table</Roll>
                  <Seed />
                </a>
              </div>
            </div>
          }
        />
        <InstagramBand />
      </main>
      <SiteFooter />
    </div>
  );
}
