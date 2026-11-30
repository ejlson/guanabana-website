import s from "./GalleryPage.module.css";

/* The "stamp" from the design system's buttons: the cut fruit, its ring of words turning.
   The design system keeps it for one special booking link per page. */

const STAR =
  "70.0,4.0 76.1,12.3 83.7,5.4 87.9,14.8 96.8,9.7 99.0,19.8 108.8,16.6 108.8,26.9 119.0,25.8 116.9,35.9 127.2,37.0 123.0,46.4 132.8,49.6 126.7,57.9 135.6,63.1 128.0,70.0 135.6,76.9 126.7,82.1 132.8,90.4 123.0,93.6 127.2,103.0 116.9,104.1 119.0,114.2 108.8,113.1 108.8,123.4 99.0,120.2 96.8,130.3 87.9,125.2 83.7,134.6 76.1,127.7 70.0,136.0 63.9,127.7 56.3,134.6 52.1,125.2 43.2,130.3 41.0,120.2 31.2,123.4 31.2,113.1 21.0,114.2 23.1,104.1 12.8,103.0 17.0,93.6 7.2,90.4 13.3,82.1 4.4,76.9 12.0,70.0 4.4,63.1 13.3,57.9 7.2,49.6 17.0,46.4 12.8,37.0 23.1,35.9 21.0,25.8 31.2,26.9 31.2,16.6 41.0,19.8 43.2,9.7 52.1,14.8 56.3,5.4 63.9,12.3";

const SEED = "c2 2.4 3.4 5 3.4 7.2a3.4 3.4 0 0 1-6.8 0c0-2.2 1.4-4.8 3.4-7.2z";

/** `ringId` must be unique on the page: the ring's words follow the path with that id. */
export function GalleryStamp({ href, ringId }: { href: string; ringId: string }) {
  return (
    <a className={s.stamp} href={href} aria-label="Book a table">
      <svg viewBox="0 0 150 150" aria-hidden="true" focusable="false">
        <g transform="translate(5 5)">
          <polygon points={STAR} fill="#e27227" stroke="#1f1a18" strokeWidth="1.5" strokeLinejoin="round" />
        </g>
        <circle cx="75" cy="75" r="58" fill="#faebcc" />
        <g className={s.stampRing}>
          <path id={ringId} d="M75,75 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" fill="none" />
          <text style={{ fontFamily: "var(--font-poster), sans-serif" }} fontSize="12.5" letterSpacing="1.5" fill="#673248">
            <textPath href={`#${ringId}`} textLength="280" lengthAdjust="spacing">
              BOOK A TABLE · KENTISH TOWN ·{" "}
            </textPath>
          </text>
        </g>
        <text x="75" y="80" textAnchor="middle" style={{ fontFamily: "var(--font-display), Georgia, serif" }} fontStyle="italic" fontSize="27" fill="#1f1a18">
          Book
        </text>
        <g fill="#1f1a18">
          <path d={`M62 92${SEED}`} />
          <path d={`M75 94${SEED}`} />
          <path d={`M88 92${SEED}`} />
        </g>
      </svg>
    </a>
  );
}
