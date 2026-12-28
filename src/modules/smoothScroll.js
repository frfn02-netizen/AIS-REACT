import Lenis from "lenis";
import { isDesktop, prefersReduced, requestTick } from "./core.js";

const NAV_OFFSET = -80;

/* Desktop (>1024px at load): real Lenis with an ease-out-quint curve.
   Tablet/mobile or reduced motion: a tiny shim with the same surface, so the
   rest of the code can call lenis.scrollTo/stop/start without branching. */
export function initSmoothScroll() {
  let lenis;

  if (isDesktop() && !prefersReduced()) {
    lenis = new Lenis({
      duration: 1.4,
      easing: (t) => 1 - Math.pow(1 - t, 5),
      smoothWheel: true,
    });
    lenis.on("scroll", requestTick);
    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
    window.lenisVersion = lenis.version ?? "lenis";
  } else {
    lenis = {
      scrollTo(target, { offset = 0 } = {}) {
        const el =
          typeof target === "string" ? document.querySelector(target) : target;
        const top =
          typeof target === "number"
            ? target
            : el
              ? el.getBoundingClientRect().top + window.scrollY
              : 0;
        window.scrollTo({
          top: Math.max(0, top + offset),
          behavior: prefersReduced() ? "auto" : "smooth",
        });
      },
      on() {},
      off() {},
      stop() {},
      start() {},
    };
  }

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-scroll-to]");
    if (!link) return;
    const selector = link.getAttribute("data-scroll-to");
    const target = document.querySelector(selector);
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(selector === "#home" ? 0 : target, {
      offset: selector === "#home" ? 0 : NAV_OFFSET,
    });
    history.replaceState(null, "", selector);
  });

  return lenis;
}
