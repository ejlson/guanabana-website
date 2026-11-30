import { DAY_NAMES, HOURS, SITE, type Day } from "./site";

/** schema.org Restaurant for every page. No coordinates: none were supplied. */
export function restaurantJsonLd() {
  const openingHoursSpecification = (Object.entries(HOURS) as [string, (typeof HOURS)[Day]][])
    .filter(([, h]) => h)
    .map(([d, h]) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: `https://schema.org/${DAY_NAMES[Number(d) as Day]}`,
      opens: `${h!.open}:00`,
      closes: `${h!.close}:00`,
    }));
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: SITE.name,
    url: SITE.url,
    description: SITE.description,
    image: `${SITE.url}/og.png`,
    telephone: SITE.phone.tel,
    email: SITE.email.info,
    servesCuisine: ["Caribbean", "Latin American"],
    priceRange: "££",
    acceptsReservations: SITE.bookingUrl,
    menu: `${SITE.url}/menu`,
    foundingDate: String(SITE.since),
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.locality,
      postalCode: SITE.address.postcode,
      addressCountry: SITE.address.country,
    },
    openingHoursSpecification,
    sameAs: [SITE.instagram.url],
    parentOrganization: { "@type": "Organization", name: SITE.group.name, url: SITE.group.url },
  };
}
