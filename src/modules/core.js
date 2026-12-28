/* Shared helpers: DOM queries, clamping, media queries and one
   rAF-batched scroll/resize loop that every behaviour subscribes to. */

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) =>
  Array.from(root.querySelectorAll(sel));

const mq = (q) => window.matchMedia(q);
const reducedMotion = mq("(prefers-reduced-motion: reduce)");
export const desktopMq = mq("(min-width: 1025px)");
export const isDesktop = () => desktopMq.matches;
export const prefersReduced = () => reducedMotion.matches;

/* One rAF-batched loop for every scroll/resize consumer, so the page runs
   one layout read pass per frame instead of one per listener. */
const scrollFns = new Set();
const resizeFns = new Set();
let queued = false;

const flush = () => {
  queued = false;
  const y = window.scrollY;
  scrollFns.forEach((fn) => fn(y));
};
const schedule = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(flush);
};

export const onScroll = (fn, { immediate = true } = {}) => {
  scrollFns.add(fn);
  if (immediate) fn(window.scrollY);
  return () => scrollFns.delete(fn);
};
export const onResize = (fn) => {
  resizeFns.add(fn);
  return () => resizeFns.delete(fn);
};

let resizeTimer;
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeFns.forEach((fn) => fn());
    schedule();
  }, 120);
});
export const requestTick = schedule;
