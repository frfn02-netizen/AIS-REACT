import { $$, isDesktop, onScroll, prefersReduced } from "./core.js";

export function initParallax() {
  const els = $$("[data-parallax]").map((el) => ({
    el,
    factor: parseFloat(el.dataset.parallax),
    section: el.closest("section"),
    visible: true,
  }));
  if (!els.length) return;
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) =>
      els.forEach(
        (p) => p.section === e.target && (p.visible = e.isIntersecting),
      ),
    ),
  );
  new Set(els.map((p) => p.section)).forEach((s) => io.observe(s));

  onScroll((y) => {
    const active = isDesktop() && !prefersReduced();
    els.forEach((p) => {
      if (!active) return (p.el.style.transform = "");
      if (!p.visible) return;
      const local = y - p.section.offsetTop;
      p.el.style.transform = `translate3d(0, ${(Math.max(-400, local) * p.factor).toFixed(2)}px, 0)`;
    });
  });
}
