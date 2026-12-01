import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { btn, Roll } from "@/components/Buttons";
import { DeliverooMark } from "@/components/DeliverooMark";
import { MenuTabs } from "@/components/MenuTabs";
import s from "@/components/MenuPage.module.css";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DELIVEROO } from "@/lib/site";
import { DIET_LABEL, DRINKS, FAVOURITES, FOOD, MENU_NOTES, type MenuSection, PARTY, favouritePrice, menuPrice } from "@/lib/menu";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "The Guanabana menu: oak smoked jerk chicken, the weekend Island Roast, platters, cocktails and fresh juices. All our meat is halal.",
  alternates: { canonical: "/menu" },
};

/* The "Menu E" board on the design canvas: house favourites first, then the
   full menu as a three-column sheet, with the brand leaves, vine strips and G seal. */

type LeafName = "banana-orange" | "banana-split-plum" | "heliconia-orange" | "plum" | "sage" | "salmon";

/** A decorative brand leaf, rotated about the base of its stem. Position comes from the caller's class. */
function Leaf({ name, className, w, rot }: { name: LeafName; className: string; w: number; rot: number }) {
  const style = { "--w": `${w}px`, "--rot": `${rot}deg` } as CSSProperties;
  return <img className={`${s.leaf} ${className}`} src={`/brand/leaf-${name}.svg`} alt="" aria-hidden="true" style={style} />;
}

function Diet({ diet }: { diet?: ("v" | "ve")[] }) {
  if (!diet?.length) return null;
  return (
    <span className={s.diet}>
      {diet.map((d, i) => (
        <span key={d}>
          {i > 0 && "/"}
          <abbr title={DIET_LABEL[d]}>{d.toUpperCase()}</abbr>
        </span>
      ))}
    </span>
  );
}

function Section({ section }: { section: MenuSection }) {
  return (
    <section className={s.section} id={section.id} aria-labelledby={`h-${section.id}`}>
      <h3 id={`h-${section.id}`} className={s.sectionTitle}>
        {section.title}
      </h3>
      {section.kicker && <p className={s.kicker}>{section.kicker}</p>}
      {section.intro && <p className={s.intro}>{section.intro}</p>}
      <ul className={s.dishes}>
        {section.dishes.map((d) => (
          <li key={d.name} className={s.dish}>
            <span className={s.dishName}>
              {d.name}
              <Diet diet={d.diet} />
            </span>
            {d.price !== "" && <span className={s.price}>{menuPrice(d.price)}</span>}
            {d.description && <p className={s.desc}>{d.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "from 25.0" shows "from" small, so the name keeps its line. */
function FavPrice({ text }: { text: string }) {
  const from = text.startsWith("from ");
  return (
    <span className={s.favPrice}>
      {from && <span className={s.favFrom}>from</span>}
      {from ? text.slice(5) : text}
    </span>
  );
}

function Divider({ id, children }: { id: string; children: string }) {
  return (
    <div className={s.divider}>
      <span className={s.vine} aria-hidden="true" />
      <h2 id={id} className={s.dividerTitle}>
        {children}
      </h2>
      <span className={`${s.vine} ${s.vineFlip}`} aria-hidden="true" />
    </div>
  );
}

const food = (
  <>
    <section className={s.favs} aria-labelledby="h-favourites">
      <div className={s.favsHead}>
        <h2 id="h-favourites" className={s.favsTitle}>
          House favourites
        </h2>
        <span className={s.vine} aria-hidden="true" />
      </div>
      <div className={s.favsStage}>
        <Leaf name="sage" className={s.favLeafL1} w={96} rot={-28} />
        <Leaf name="plum" className={s.favLeafL2} w={90} rot={-14} />
        <Leaf name="banana-orange" className={s.favLeafR1} w={80} rot={26} />
        <Leaf name="heliconia-orange" className={s.favLeafR2} w={104} rot={16} />
        <ul className={s.favList} data-lenis-prevent-horizontal>
          {FAVOURITES.map((f) => (
            <li key={f.title}>
              <a className={s.fav} href={`#${f.section}`}>
                <span className={s.favFrame}>
                  <img src={f.image} alt={f.alt} width={f.width} height={f.height} decoding="async" />
                </span>
                <span className={s.favName}>
                  <span>{f.title}</span>
                  <FavPrice text={favouritePrice(f)} />
                </span>
                <span className={s.favNote}>{f.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>

    <Divider id="h-full-menu">The full menu</Divider>
    <div className={s.columns}>
      {FOOD.map((sec) => (
        <Section key={sec.id} section={sec} />
      ))}
    </div>

    <div className={s.bannerWrap}>
      <Leaf name="banana-orange" className={s.bannerLeaf1} w={64} rot={-32} />
      <Leaf name="banana-split-plum" className={s.bannerLeaf2} w={70} rot={18} />
      <div className={s.banner}>
        <p className={s.bannerTitle}>Thirsty?</p>
        <p className={s.bannerText}>Rum punch, sorrel highballs, fresh juices and a short list of wines.</p>
        <a className={btn.flesh} href="#drinks">
          <Roll>See the drinks</Roll>
        </a>
        <span className={s.bannerPrint} aria-hidden="true" />
      </div>
    </div>
  </>
);

const drinks = (
  <>
    <Divider id="h-drinks-menu">The drinks menu</Divider>
    <div className={s.columns}>
      {DRINKS.map((sec) => (
        <Section key={sec.id} section={sec} />
      ))}
    </div>
  </>
);

const party = (
  <>
    <Divider id="h-party-menu">Party set menu</Divider>
    <div className={s.partyIntro}>
      <p className={s.partyPrice}>Three courses · £{PARTY.price} per person</p>
      <p className={s.partyTerms}>{PARTY.terms.join(" ")}</p>
    </div>
    <div className={s.columns}>
      {PARTY.courses.map((sec) => (
        <Section key={sec.id} section={sec} />
      ))}
    </div>
  </>
);

export default function MenuPage() {
  return (
    <div className={`${s.page} ${btn.onLight}`}>
      <SiteHeader current="/menu" />
      <main id="main" className={s.main}>
        <MenuTabs
          label="Menus"
          intro={
            <div className={s.titleBlock}>
              <h1 className={s.title}>Menu</h1>
              <span className={s.sprig} aria-hidden="true">
                <Leaf name="banana-split-plum" className={s.sprigA} w={120} rot={30} />
                <Leaf name="heliconia-orange" className={s.sprigB} w={92} rot={-4} />
                <Leaf name="sage" className={s.sprigC} w={60} rot={56} />
                <Leaf name="salmon" className={s.sprigD} w={72} rot={-42} />
              </span>
              <p className={s.key}>All meat halal · V vegetarian · VE vegan · Prices in pounds</p>
              <a className={s.order} href={DELIVEROO.url}>
                <DeliverooMark size={20} />
                Order for delivery on {DELIVEROO.name}
              </a>
            </div>
          }
          panels={[
            { id: "food", label: "Food", content: food },
            { id: "drinks", label: "Drinks", content: drinks },
            { id: "party", label: "Party", content: party },
          ]}
        />

        <div className={s.notes}>
          <img className={s.seal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" width={64} height={63} />
          <p>{MENU_NOTES.join(" ")}</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
