import { ChristmasPromo } from "@/components/ChristmasPromo";
import { Hero } from "@/components/Hero";

/* The home page is the painted-jungle hero and nothing else for now
   (the "Home · desktop" board on the design canvas). Hero renders
   the page header and the <main id="main"> landmark itself. The Christmas
   pop-up shows only in season (lib/christmasPromo.ts). */
export default function HomePage() {
  return (
    <>
      <Hero />
      <ChristmasPromo />
    </>
  );
}
