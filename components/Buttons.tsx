import b from "./Buttons.module.css";

/** Class names for the shared buttons: `btn.seed` books, `btn.flesh` is secondary. */
export const btn = {
  seed: b.seedBtn,
  seedSm: `${b.seedBtn} ${b.seedBtnSm}`,
  flesh: b.fleshBtn,
  /** Put on a cream-page wrapper so focus rings show in plum instead of cream. */
  onLight: b.onLight,
};

/** Text that rolls up to a second copy of itself on hover. The copy is hidden from screen readers. */
export function Roll({ children }: { children: string }) {
  return (
    <span className={b.roll}>
      <span className={b.rollInner}>
        <span>{children}</span>
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}

/** The soursop seed that ends the booking buttons. */
export function Seed() {
  return (
    <svg className={b.seed} width="12" height="18" viewBox="0 0 12 18" aria-hidden="true" focusable="false">
      <path d="M6 0C9.5 4 12 8.5 12 12.2A6 6 0 0 1 0 12.2C0 8.5 2.5 4 6 0Z" fill="currentColor" />
    </svg>
  );
}
