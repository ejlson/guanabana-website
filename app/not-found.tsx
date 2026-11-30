import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import s from "./not-found.module.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/* Until the menu, blog, gallery and contact pages are built, their links land here. */
export default function NotFound() {
  return (
    <main id="main" className={s.page}>
      <p className={s.eyebrow}>Page not found</p>
      <h1 className={s.title}>This page is still on the stove</h1>
      <p className={s.lead}>
        We&rsquo;re building the new website a page at a time. Call us on{" "}
        <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a> or book a table online.
      </p>
      <p className={s.links}>
        <a href="/">Go to the home page</a>
        <a href={SITE.bookingUrl}>Book a table</a>
      </p>
    </main>
  );
}
