import {
  $,
  $$,
  clamp,
  isDesktop,
  onResize,
  onScroll,
  prefersReduced,
} from "./core.js";

/* How-it-works cards: each sticks centred in the viewport, scales 0.75 → 1
   as it arrives, and is pushed back down by the next card. A card "goes
   live" (its signal ping starts) once it reaches ≥ 0.98 scale. */
export function initStickyCards() {
  const list = $("[data-sticky-cards]");
  if (!list) return;
  const cards = $$("[data-card]", list);
  let tops = [];

  const layout = () => {
    const vh = window.innerHeight;
    const active = isDesktop() && !prefersReduced();
    list.classList.toggle("is-sticky", active);
    tops = cards.map((card) => {
      const h = card.firstElementChild.offsetHeight;
      const top = Math.max(96, (vh - h) / 2);
      card.style.top = active ? `${top}px` : "";
      return top;
    });
  };

  layout();
  onResize(layout);
  window.addEventListener("load", layout);

  onScroll(() => {
    const vh = window.innerHeight;
    if (!isDesktop() || prefersReduced()) {
      cards.forEach((c) => {
        c.firstElementChild.style.transform = "";
        c.classList.add("is-live");
      });
      return;
    }
    const enter = cards.map((c, i) =>
      clamp((vh - c.getBoundingClientRect().top) / (vh - tops[i])),
    );
    cards.forEach((card, i) => {
      const p = 0.75 + 0.25 * enter[i];
      const shrink = i < cards.length - 1 ? 1 - 0.25 * enter[i + 1] : 1;
      const scale = Math.min(p, shrink);
      const inner = card.firstElementChild;
      inner.style.transform = `scale(${scale.toFixed(4)})`;
      if (scale >= 0.98) card.classList.add("is-live");
    });
  });
}
