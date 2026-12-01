import type { Metadata, Viewport } from "next";
import { Gloock, Lilita_One, Source_Sans_3 } from "next/font/google";
import { BookingButtonMotion } from "@/components/BookingButtonMotion";
import { IntroLoader } from "@/components/IntroLoader";
import { PageTransition } from "@/components/PageTransition";
import { SmoothScroll } from "@/components/SmoothScroll";
import { restaurantJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import "./globals.css";

/* Web fonts from the design system: Gloock (wordmark, italic accents), Lilita One
   (poster lettering), Source Sans 3 (text). next/font self-hosts them at build time. */
const display = Gloock({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-display", display: "swap" });
const poster = Lilita_One({ weight: "400", subsets: ["latin", "latin-ext"], variable: "--font-poster", display: "swap" });
const text = Source_Sans_3({ subsets: ["latin", "latin-ext"], variable: "--font-text", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "Guanabana · Halal Caribbean restaurant in Kentish Town", template: "%s · Guanabana" },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: "Guanabana",
    locale: "en_GB",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Guanabana, halal Caribbean and Latin American kitchen" }],
  },
  icons: { icon: "/brand/guanabana-g-boxed-cream.svg" },
};

export const viewport: Viewport = {
  themeColor: "#1f1a18",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" suppressHydrationWarning className={`${display.variable} ${poster.variable} ${text.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <IntroLoader />
        <PageTransition>{children}</PageTransition>
        <SmoothScroll />
        <BookingButtonMotion />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantJsonLd()).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
