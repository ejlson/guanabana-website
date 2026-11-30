import type { CSSProperties } from "react";
import type { HeroPlant } from "@/lib/heroPlants";
import s from "./Plant.module.css";

/** One painted plant on a 1440 x 900 leaf stage, placed exactly as on the canvas.
    The home hero and the footer's jungle band both draw their plants with this. */
export function Plant({ plant: p }: { plant: HeroPlant }) {
  const box: CSSProperties = {
    left: `${p.left}%`,
    top: `${p.top}%`,
    width: `${p.size}%`,
    zIndex: p.z,
    transformOrigin: p.origin,
    transform: p.rotate,
  };
  const img: CSSProperties = {
    transformOrigin: p.imgOrigin,
    transform: p.imgTransform,
    maskImage: p.imgMask,
    WebkitMaskImage: p.imgMask,
  };
  return (
    <div className={s.plant} style={box}>
      <img src={p.src} alt="" width={p.width} height={p.height} decoding="async" style={img} />
    </div>
  );
}
