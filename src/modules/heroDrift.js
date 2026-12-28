import { clamp, onResize, onScroll, prefersReduced } from "./core.js";

/* Hero scroll drift: as the first screen scrolls away, the headline's lines
   slide apart (alternating left and right), the label and the supporting
   column drift with them, and the text fades. Desktop and tablet only; off
   in reduced motion and while the map is being explored. */
export function initHeroDrift() {
  const none = { rebuild() {} };
  const hero = document.querySelector("[data-hero]");
  if (!hero) return none;
  const lead = hero.querySelector(".hero__lead");
  const aside = hero.querySelector(".hero__aside");
  const headline = hero.querySelector(".hero__headline");
  const label = hero.querySelector(".hero__label");
  if (!lead || !aside || !headline) return none;
  const wide = window.matchMedia("(min-width: 768px)");
  let lines = [];

  // Group the word spans into the lines the browser wrapped them onto.
  const group = () => {
    lines = [];
    let top = null;
    headline.querySelectorAll(".hero__word").forEach((w) => {
      const t = w.offsetTop;
      if (top === null || Math.abs(t - top) > 4) {
        lines.push([]);
        top = t;
      }
      lines[lines.length - 1].push(w);
    });
  };

  const split = () => {
    const words = headline.textContent.trim().split(/\s+/);
    headline.textContent = "";
    words.forEach((w, i) => {
      if (i) headline.append(" ");
      const span = document.createElement("span");
      span.className = "hero__word";
      span.textContent = w;
      headline.append(span);
    });
    group();
  };

  const reset = () => {
    aside.style.transform = lead.style.opacity = aside.style.opacity = "";
    if (label) label.style.transform = "";
    lines.forEach((line) => line.forEach((w) => (w.style.transform = "")));
  };

  const apply = (y) => {
    if (
      prefersReduced() ||
      !wide.matches ||
      hero.classList.contains("is-exploring")
    )
      return reset();
    const p = clamp(y / (window.innerHeight * 0.75));
    const e = p * (2 - p);
    const d = Math.min(window.innerWidth * 0.16, 280) * e;
    lines.forEach((line, i) => {
      const x = ((i % 2 ? 1 : -1) * d * (1 + i * 0.12)).toFixed(1);
      line.forEach((w) => (w.style.transform = `translate3d(${x}px,0,0)`));
    });
    if (label)
      label.style.transform = `translate3d(${(-d * 0.6).toFixed(1)}px,0,0)`;
    aside.style.transform = `translate3d(${d.toFixed(1)}px,0,0)`;
    const o = (1 - e * 0.55).toFixed(3);
    lead.style.opacity = o;
    aside.style.opacity = o;
  };

  const regroup = () => {
    group();
    apply(window.scrollY);
  };

  split();
  onScroll(apply);
  onResize(regroup);
  window.addEventListener("load", regroup);
  document.fonts?.ready.then(regroup);

  return {
    // Call after the headline's text changes (language switch).
    rebuild() {
      split();
      apply(window.scrollY);
    },
  };
}
