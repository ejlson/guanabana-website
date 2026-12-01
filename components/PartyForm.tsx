"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/lib/site";
import s from "./ContactPage.module.css";

/** Builds the enquiry email from what was typed in the party form. */
export function partyMailto(f: { name: string; email: string; date: string; guests: string; notes: string }): string {
  const subject = ["Party enquiry", f.date, f.guests && `${f.guests} guests`].filter(Boolean).join(" · ");
  const body = [
    `Name: ${f.name}`,
    `Email: ${f.email}`,
    `Date: ${f.date || "not sure yet"}`,
    `Guests: ${f.guests || "not sure yet"}`,
    "",
    f.notes,
  ].join("\n");
  return `mailto:${SITE.email.bookings}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.trim())}`;
}

/** The party enquiry form. The site has no server (it's static), so sending opens the
    visitor's email app with the enquiry written out to the bookings address. */
export function PartyForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    window.location.href = partyMailto({
      name: get("name"),
      email: get("email"),
      date: get("date"),
      guests: get("guests"),
      notes: get("notes"),
    });
    setSent(true);
  }

  return (
    <form className={s.form} onSubmit={onSubmit}>
      <div className={s.field}>
        <label htmlFor="pf-name">Your name</label>
        <input id="pf-name" name="name" autoComplete="name" placeholder="Full name" required />
      </div>
      <div className={s.field}>
        <label htmlFor="pf-email">Email</label>
        <input id="pf-email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
      </div>
      <div className={s.field}>
        <label htmlFor="pf-date">Date</label>
        <input id="pf-date" name="date" placeholder="e.g. Saturday 13 December" />
      </div>
      <div className={s.field}>
        <label htmlFor="pf-guests">How many guests</label>
        <input id="pf-guests" name="guests" inputMode="numeric" placeholder="e.g. 14" />
      </div>
      <div className={`${s.field} ${s.fieldWide}`}>
        <label htmlFor="pf-notes">Anything we should know</label>
        <textarea id="pf-notes" name="notes" rows={3} placeholder="The occasion, dietary needs, set menu or à la carte" />
      </div>
      <div className={s.formFoot}>
        <button type="submit" className={s.send} data-ink-pour>
          <span>Send enquiry</span>
        </button>
        <p className={s.orCall}>
          Or call <a href={`tel:${SITE.phone.tel}`}>{SITE.phone.display}</a>
        </p>
      </div>
      <p className={s.sent} role="status">
        {sent && (
          <>
            Your email app should open with the enquiry ready to send. Nothing happened? Email{" "}
            <a href={`mailto:${SITE.email.bookings}`}>{SITE.email.bookings}</a>.
          </>
        )}
      </p>
    </form>
  );
}
