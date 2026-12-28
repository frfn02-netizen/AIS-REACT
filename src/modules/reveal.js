import { $$, prefersReduced } from "./core.js";

export function initReveal() {
  const els = $$(".reveal");
  if (prefersReduced() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      });
    },
    { threshold: 0.15 },
  );
  els.forEach((el) => io.observe(el));

  // Anything already in or above the viewport on load shows immediately.
  const sweep = () =>
    els.forEach((el) => {
      if (
        !el.classList.contains("is-visible") &&
        el.getBoundingClientRect().top < window.innerHeight * 0.9
      ) {
        el.classList.add("is-visible");
        io.unobserve(el);
      }
    });
  sweep();
  window.addEventListener("resize", sweep);
}
