import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InstagramBand } from "@/components/BlogParts";
import s from "@/components/BlogPage.module.css";
import { btn, Roll, Seed } from "@/components/Buttons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { type Block, type Span, findPost, formatDate, isPoster, nextPost, PAGED_POSTS, postCategory, readMinutes } from "@/lib/blog";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return PAGED_POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = findPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE.name,
      locale: "en_GB",
      url: `/blog/${post.slug}`,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      images: [{ url: post.image.src, width: post.image.width, height: post.image.height, alt: post.image.alt }],
    },
  };
}

function Spans({ spans }: { spans: Span[] }) {
  return spans.map((sp, i) => {
    let el: React.ReactNode = sp.text;
    if (sp.bold) el = <strong>{el}</strong>;
    if (sp.italic) el = <em>{el}</em>;
    if (sp.href) el = <a href={sp.href}>{el}</a>;
    return <span key={i}>{el}</span>;
  });
}

function Body({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    switch (b.t) {
      case "p":
        return (
          <p key={i}>
            <Spans spans={b.spans} />
          </p>
        );
      case "h2":
        return <h2 key={i}>{b.text}</h2>;
      case "ul":
      case "ol": {
        const List = b.t;
        return (
          <List key={i}>
            {b.items.map((item, j) => (
              <li key={j}>
                <Spans spans={item} />
              </li>
            ))}
          </List>
        );
      }
      case "quote":
        return (
          <blockquote key={i}>
            <p>{b.text}</p>
            {b.cite && <cite>{b.cite}</cite>}
          </blockquote>
        );
      case "img":
        return (
          <figure key={i}>
            <img src={b.src} alt={b.alt} width={b.width} height={b.height} loading="lazy" decoding="async" />
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        );
    }
  });
}

export default async function PostPage({ params }: Props) {
  const post = findPost((await params).slug);
  if (!post) notFound();
  const next = nextPost(post.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    image: `${SITE.url}${post.image.src}`,
    url: `${SITE.url}/blog/${post.slug}`,
    author: { "@type": "Organization", name: post.author ?? SITE.group.name },
    publisher: { "@type": "Organization", name: SITE.group.name, url: SITE.group.url },
  };

  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/blog" />
      <main id="main" className={s.main}>
        <article className={s.post}>
          <a className={s.back} href="/blog">
            <span aria-hidden="true">←</span> All stories
          </a>
          <p className={s.kick}>{postCategory(post)}</p>
          <h1 className={s.postTitle}>{post.title}</h1>
          <p className={s.meta}>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.author && ` · ${post.author}`}
            {` · ${readMinutes(post.body)} min read`}
          </p>
          <figure className={`${s.postHero} ${isPoster(post) ? s.postHeroPoster : s.postHeroPhoto}`}>
            <img src={post.image.src} alt={post.image.alt} width={post.image.width} height={post.image.height} decoding="async" />
            {post.image.credit && <figcaption>{post.image.credit}</figcaption>}
          </figure>
          <div className={s.prose}>
            <Body blocks={post.body} />
          </div>
        </article>
        {next && (
          <section className={s.next} aria-labelledby="h-next">
            <div className={s.rule}>
              <h2 id="h-next" className={s.ruleTitle}>
                Next story
              </h2>
              <span className={s.vine} aria-hidden="true" />
            </div>
            <a className={s.nextLink} href={`/blog/${next.slug}`}>
              <span className={`${s.frame} ${s.arch}`} aria-hidden="true">
                <img
                  className={isPoster(next) ? s.poster : s.photo}
                  src={next.image.src}
                  alt=""
                  width={next.image.width}
                  height={next.image.height}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className={s.nextText}>
                <span className={s.kick}>
                  {postCategory(next)} · {formatDate(next.date)}
                </span>
                <span className={s.nextTitle}>{next.title}</span>
              </span>
            </a>
          </section>
        )}
        <InstagramBand />
      </main>
      <SiteFooter />
      <div className={s.bookBar}>
        <p className={s.bookBarText}>Hungry yet?</p>
        <a className={btn.seed} href={SITE.bookingUrl}>
          <Roll>Book a table</Roll>
          <Seed />
        </a>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
