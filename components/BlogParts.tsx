import type { CSSProperties } from "react";
import { SITE } from "@/lib/site";
import s from "./BlogPage.module.css";
import { btn, Roll } from "./Buttons";

type LeafName = "banana-orange" | "banana-split-plum" | "heliconia-orange" | "salmon";

/** A decorative brand leaf standing on the bottom of its parent, rotated about the base of its stem.
    x and w are in board pixels, scaled by the parent's --s. */
export function Leaf({ name, x, w, rot }: { name: LeafName; x: number; w: number; rot: number }) {
  const style = { "--x": x, "--w": w, "--rot": `${rot}deg` } as CSSProperties;
  return <img className={s.leaf} src={`/brand/leaf-${name}.svg`} alt="" aria-hidden="true" style={style} />;
}

/** The leaf sprig beside the page title. */
export function Sprig() {
  return (
    <span className={s.sprig} aria-hidden="true">
      <Leaf name="salmon" x={12} w={36} rot={-34} />
      <Leaf name="heliconia-orange" x={26} w={48} rot={-6} />
      <Leaf name="banana-split-plum" x={56} w={56} rot={20} />
    </span>
  );
}

/** The green band that sends readers to Instagram, with two leaves on its corner. */
export function InstagramBand() {
  return (
    <div className={s.bandWrap}>
      <span className={s.bandLeaves} aria-hidden="true">
        <Leaf name="banana-orange" x={0} w={40} rot={-20} />
        <Leaf name="banana-split-plum" x={30} w={54} rot={18} />
      </span>
      <div className={s.band}>
        <img className={s.seal} src="/brand/guanabana-g-boxed-cream.svg" alt="" aria-hidden="true" width={60} height={59} />
        <p className={s.bandText}>Most of our news lands on Instagram first: specials, live music nights and the odd famous guest.</p>
        <a className={btn.flesh} href={SITE.instagram.url}>
          <Roll>{SITE.instagram.handle}</Roll>
        </a>
      </div>
    </div>
  );
}
