import type { ReactNode } from "react";
import { formatDate, isPoster, isVideo, type Post, postCategory, postCta, postHref } from "@/lib/blog";
import { btn, Roll, Seed } from "./Buttons";
import s from "./BlogPage.module.css";

/** A second button beside the lead story, for categories with a page of their own. */
const CATEGORY_LINK: Record<string, { href: string; label: string }> = {
  Christmas: { href: "/christmas", label: "Christmas menu" },
};

function Cta({ post }: { post: Post }) {
  const { label, external } = postCta(post);
  return (
    <a className={s.textLink} href={postHref(post)}>
      <span>
        {label}
        <span className="visually-hidden">: {post.title}</span>
      </span>
      {external ? <span aria-hidden="true">↗</span> : <Seed />}
    </a>
  );
}

/** The picture repeats the call to action's link, so it is skipped by keyboard and screen readers.
    The lead's picture carries a "Latest" badge on phones; a video's carries a play badge. */
function Picture({ post, className, latest }: { post: Post; className: string; latest?: boolean }) {
  return (
    <a className={`${s.frame} ${className}`} href={postHref(post)} tabIndex={-1} aria-hidden="true">
      <img
        className={isPoster(post) ? s.poster : s.photo}
        src={post.image.src}
        alt=""
        width={post.image.width}
        height={post.image.height}
        decoding="async"
      />
      {latest && <span className={s.badge}>Latest</span>}
      {isVideo(post) && (
        <span className={s.play}>
          <svg width="14" height="14" viewBox="0 0 14 14">
            <path d="M3 1.5v11l9-5.5z" fill="currentColor" />
          </svg>
        </span>
      )}
    </a>
  );
}

const meta = (post: Post) => [formatDate(post.date), post.author].filter(Boolean).join(" · ");

/** The page intro, the latest story large, then the rest as cards (rows on phones). */
export function BlogStories({ posts, intro }: { posts: Post[]; intro: ReactNode }) {
  const [lead, ...rest] = posts;
  const extra = lead && CATEGORY_LINK[postCategory(lead)];

  return (
    <>
      <div className={s.head}>{intro}</div>

      {lead && (
        <article className={s.lead} aria-labelledby={`story-${lead.slug}`}>
          <Picture post={lead} className={s.leadFrame} latest />
          <div>
            <p className={s.kick}>
              <span className={s.latestWord}>Latest · </span>
              {postCategory(lead)}
            </p>
            <h2 id={`story-${lead.slug}`} className={s.leadTitle}>
              {lead.title}
            </h2>
            <p className={s.leadSummary}>{lead.summary}</p>
            <p className={s.meta}>{meta(lead)}</p>
            <div className={s.actions}>
              <Cta post={lead} />
              {extra && (
                <a className={`${btn.flesh} ${s.fleshInk}`} href={extra.href}>
                  <Roll>{extra.label}</Roll>
                </a>
              )}
            </div>
          </div>
        </article>
      )}

      {rest.length > 0 && (
        <section aria-labelledby="h-more">
          <div className={s.rule}>
            <h2 id="h-more" className={s.ruleTitle}>
              More stories
            </h2>
            <span className={s.vine} aria-hidden="true" />
          </div>
          <div className={s.cards}>
            {rest.map((post) => (
              <article key={post.slug} className={s.card} aria-labelledby={`story-${post.slug}`}>
                <Picture post={post} className={s.arch} />
                <div className={s.cardText}>
                  <p className={s.cardKick}>
                    <span className={s.kick}>{postCategory(post)}</span>
                    <span className={s.meta}>· {formatDate(post.date)}</span>
                  </p>
                  <h3 id={`story-${post.slug}`} className={s.cardTitle}>
                    {post.title}
                  </h3>
                  <p className={s.cardSummary}>{post.summary}</p>
                  <Cta post={post} />
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
