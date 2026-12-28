import { $, clamp, prefersReduced } from "./core.js";

/* "Explore the map": the hero text steps aside and the sea becomes a map
   you can drag and zoom (wheel, +/−, or the reset button). Page scrolling
   is locked while exploring so the wheel and touch drags belong to the
   map; "Close map" or Escape returns everything to the first screen. */

const MIN_K = 1;
const MAX_K = 3;

export function initSeaExplore(sea, lenis) {
  const hero = $("[data-hero]");
  const stage = $("[data-sea]", hero);
  const openBtn = $("[data-explore-open]", hero);
  const controls = $("[data-explore-controls]", hero);
  if (!hero || !stage || !openBtn || !controls || !sea.camera) return;

  let exploring = false;
  let tween = 0;

  // Keep the visible window inside the content the chart actually draws.
  const bounded = ({ x, y, k }) => {
    const { w, h } = sea.size();
    const e = sea.extent;
    return {
      k,
      x: clamp(x, w - e.x1 * w * k, -e.x0 * w * k),
      y: clamp(y, h - e.y1 * h * k, -e.y0 * h * k),
    };
  };

  const animateTo = (target) => {
    cancelAnimationFrame(tween);
    const from = { ...sea.camera };
    const to = bounded(target);
    if (prefersReduced()) return sea.setCamera(to);
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / 450);
      const e = 1 - Math.pow(1 - t, 3);
      sea.setCamera({
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        k: from.k + (to.k - from.k) * e,
      });
      if (t < 1) tween = requestAnimationFrame(step);
    };
    tween = requestAnimationFrame(step);
  };

  // Zoom keeping the point under (px, py) in place.
  const zoomAt = (factor, px, py, animate = true) => {
    const c = sea.camera;
    const k = clamp(c.k * factor, MIN_K, MAX_K);
    const next = {
      k,
      x: px - ((px - c.x) / c.k) * k,
      y: py - ((py - c.y) / c.k) * k,
    };
    animate ? animateTo(next) : sea.setCamera(bounded(next));
  };
  const centre = () => {
    const { w, h } = sea.size();
    return [w / 2, h / 2];
  };

  const setExploring = (on) => {
    exploring = on;
    hero.classList.toggle("is-exploring", on);
    document.documentElement.classList.toggle("map-open", on);
    controls.hidden = !on;
    sea.setExploring(on);
    if (on) {
      window.scrollTo({ top: 0 });
      lenis?.stop();
      $("[data-explore-close]", controls).focus();
    } else {
      lenis?.start();
      animateTo({ x: 0, y: 0, k: 1 });
      openBtn.focus();
    }
  };

  openBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setExploring(true);
  });
  controls.addEventListener("click", (e) => {
    e.stopPropagation();
    const btn = e.target.closest("[data-explore-action]");
    if (!btn) return;
    const [cx, cy] = centre();
    const action = btn.dataset.exploreAction;
    if (action === "in") zoomAt(1.5, cx, cy);
    if (action === "out") zoomAt(1 / 1.5, cx, cy);
    if (action === "reset") animateTo({ x: 0, y: 0, k: 1 });
    if (action === "close") setExploring(false);
  });
  document.addEventListener("keydown", (e) => {
    if (exploring && e.key === "Escape") setExploring(false);
  });

  /* ---------- drag to pan (mouse and one finger) ---------- */
  let drag = null;
  let moved = false;
  stage.addEventListener("pointerdown", (e) => {
    if (!exploring || e.button !== 0) return;
    if (e.target.closest("[data-sea-card], .vessel")) return;
    cancelAnimationFrame(tween);
    drag = { x: e.clientX, y: e.clientY, cx: sea.camera.x, cy: sea.camera.y };
    moved = false;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add("is-dragging");
  });
  stage.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
    sea.setCamera(
      bounded({ x: drag.cx + dx, y: drag.cy + dy, k: sea.camera.k }),
    );
  });
  const endDrag = () => {
    drag = null;
    stage.classList.remove("is-dragging");
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  // A drag ends in a click; don't let it close the vessel card.
  stage.addEventListener(
    "click",
    (e) => {
      if (moved) {
        e.stopPropagation();
        moved = false;
      }
    },
    true,
  );

  /* ---------- wheel / trackpad zoom ---------- */
  stage.addEventListener(
    "wheel",
    (e) => {
      if (!exploring) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * 0.0022);
      zoomAt(factor, e.clientX - r.left, e.clientY - r.top, false);
    },
    { passive: false },
  );
}
