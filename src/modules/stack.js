import { $, $$, clamp, onResize, prefersReduced } from "./core.js";

/* Feature cover flow: cards sit in a row in 3D. The centre card faces the
   viewer; the others turn towards it and tuck in behind, tighter the
   further away they are. Drag sideways, swipe a trackpad, use the arrow
   keys, or click a side card / tick to bring a card forward. Clicking the
   front card opens its full screenshot in the lightbox.

   Entrance: when the row first scrolls into view, the front card opens
   from the top down, then the others slide out from behind it one after
   another into their places. */

const TURN = 50; // degrees a side card turns towards the centre
const DRAG = 0.55; // card widths of drag per step

export function initStack() {
  const root = $("[data-stack]");
  if (!root) return;
  const stage = $("[data-flow-stage]", root);
  const cards = $$("[data-stack-card]", root);
  const ticks = $$("[data-stack-tick]", root);
  const items = $$("[data-stack-item]", root);
  const index = $("[data-stack-index]", root);
  const n = cards.length;

  let pos = 0; // fractional while dragging
  let current = 0;
  let w = 300;
  let spread = 1; // 0 = every card tucked behind the front one (entrance)
  let endIntro = () => {};

  const place = (p) => {
    cards.forEach((card, i) => {
      const d = i - p;
      const a = Math.abs(d);
      const s = Math.sign(d);
      const near = Math.min(a, 1);
      const far = Math.max(0, a - 1);
      const x = s * (near * w * 0.66 + far * w * 0.22) * spread;
      const z = -near * 220 - far * 70;
      const ry = -s * near * TURN * spread;
      card.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
      card.style.zIndex = String(100 - Math.round(a * 10));
      card.style.opacity = a > 3.6 ? "0" : "1";
    });
  };

  const setCurrent = (i) => {
    endIntro();
    current = clamp(i, 0, n - 1);
    pos = current;
    root.classList.remove("is-dragging");
    place(pos);
    cards.forEach((card, k) => {
      const on = k === current;
      card.classList.toggle("is-front", on);
      card.setAttribute("aria-current", String(on));
      if (on) card.dataset.openFeature = card.dataset.media;
      else delete card.dataset.openFeature;
    });
    ticks.forEach((t, k) => t.classList.toggle("is-active", k === current));
    items.forEach((it, k) => it.classList.toggle("is-active", k === current));
    index.textContent = String(current + 1).padStart(2, "0");
  };

  const measure = () => {
    w = cards[0].offsetWidth || 300;
    place(pos);
  };

  /* ---------- drag ---------- */
  let startX = 0;
  let startPos = 0;
  let lastX = 0;
  let lastT = 0;
  let vel = 0;
  let dragging = false;
  let moved = false;

  stage.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    endIntro();
    dragging = true;
    moved = false;
    startX = lastX = e.clientX;
    lastT = performance.now();
    startPos = pos;
    vel = 0;
  });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) < 6) return;
    if (!moved) {
      moved = true;
      root.classList.add("is-dragging");
    }
    const now = performance.now();
    vel = (e.clientX - lastX) / Math.max(1, now - lastT);
    lastX = e.clientX;
    lastT = now;
    let p = startPos - dx / (w * DRAG);
    // Rubber band past either end.
    if (p < 0) p = p * 0.3;
    if (p > n - 1) p = n - 1 + (p - (n - 1)) * 0.3;
    pos = p;
    place(pos);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (!moved) return;
    // A quick flick carries one card further.
    setCurrent(Math.round(pos - vel * 0.35));
    // The click that may follow this drag is swallowed below; if none
    // comes (pointer released over another element), forget the drag.
    setTimeout(() => (moved = false), 0);
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);

  /* ---------- clicks ---------- */
  stage.addEventListener(
    "click",
    (e) => {
      const card = e.target.closest("[data-stack-card]");
      if (moved) {
        moved = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (!card) return;
      const i = Number(card.dataset.stackCard);
      // A side card comes forward; only the front card opens the lightbox.
      if (i !== current) {
        e.stopPropagation();
        setCurrent(i);
      }
    },
    true,
  );
  ticks.forEach((t, i) => t.addEventListener("click", () => setCurrent(i)));

  /* ---------- trackpad swipe + keys ---------- */
  let wheel = 0;
  let wheelTimer;
  stage.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // leave page scroll alone
      e.preventDefault();
      wheel += e.deltaX;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => (wheel = 0), 160);
      if (Math.abs(wheel) > 60) {
        setCurrent(current + Math.sign(wheel));
        wheel = 0;
      }
    },
    { passive: false },
  );
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") setCurrent(current + 1);
    if (e.key === "ArrowLeft") setCurrent(current - 1);
  });

  onResize(measure);
  window.addEventListener("load", measure);
  measure();
  setCurrent(0);
  endIntro = playIntro();

  /* ---------- entrance ---------- */
  // Plays every time the row scrolls into view. Once the row is fully off
  // screen it is quietly reset (cards tucked back behind the front one),
  // ready to deal out again on the next visit.
  function playIntro() {
    if (prefersReduced() || !("IntersectionObserver" in window))
      return () => {};
    let state = "armed"; // armed → playing → done → (off screen) armed
    let timers = [];
    const ANIMATED = [root, ...cards];

    const finish = () => {
      if (state !== "playing") return;
      state = "done";
      timers.forEach(clearTimeout);
      timers = [];
      root.classList.remove("is-intro", "is-opening", "is-dealing");
      cards.forEach((c) => (c.style.transitionDelay = ""));
      spread = 1;
      place(pos);
    };

    // Snap back to the tucked state with no transition (it is off screen).
    const arm = () => {
      state = "armed";
      ANIMATED.forEach((el) => el.classList.add("no-transition"));
      root.classList.add("is-intro");
      root.classList.remove("is-opening", "is-dealing");
      spread = 0;
      place(pos);
      void root.offsetWidth; // apply before transitions come back
      ANIMATED.forEach((el) => el.classList.remove("no-transition"));
    };

    const play = () => {
      state = "playing";
      // 1. The front card opens from the top down.
      root.classList.add("is-opening");
      // 2. The rest slide out from behind it, nearest first.
      timers.push(
        setTimeout(() => {
          root.classList.add("is-dealing");
          cards.forEach((c, i) => {
            const k = Math.max(0, Math.abs(i - current) - 1);
            c.style.transitionDelay = `${k * 90}ms`;
          });
          spread = 1;
          place(pos);
          timers.push(setTimeout(finish, 1500));
        }, 480),
      );
    };

    new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (state === "armed" && e.intersectionRatio >= 0.45) play();
        else if (!e.isIntersecting && !dragging) {
          finish();
          arm();
        }
      },
      { threshold: [0, 0.45] },
    ).observe(stage);

    arm();
    return finish;
  }
}
