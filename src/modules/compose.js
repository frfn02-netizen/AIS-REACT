import { $$, clamp, onScroll, onResize, prefersReduced } from "./core.js";

const STAGGER = 0.35;
let items = [];

function wrap(el) {
  const text = el.textContent.trim();
  el.setAttribute("aria-label", text);
  el.innerHTML = text
    .split(/(\s+)/)
    .map((part) => {
      if (/^\s+$/.test(part)) return " ";
      const chars = [...part]
        .map((c) => `<span class="compose-char" aria-hidden="true">${c}</span>`)
        .join("");
      return `<span class="compose-word" aria-hidden="true">${chars}</span>`;
    })
    .join("");
  return {
    el,
    chars: Array.from(el.querySelectorAll(".compose-char")),
    top: 0,
  };
}

function measure() {
  items.forEach((it) => {
    it.top = it.el.getBoundingClientRect().top + window.scrollY;
    it.h = it.el.offsetHeight;
  });
}

function update(y) {
  const vh = window.innerHeight;
  items.forEach((it) => {
    const start = vh * 0.9;
    const end = vh * 0.45;
    const pos = it.top - y;
    const p = clamp((start - pos) / (start - end));
    if (p === it.last) return;
    it.last = p;
    const n = it.chars.length;
    it.chars.forEach((c, i) => {
      const from = (i / Math.max(1, n - 1)) * (1 - STAGGER);
      const o = clamp((p - from) / STAGGER);
      c.style.opacity = (0.12 + 0.88 * o).toFixed(3);
      c.style.transform =
        o >= 1 ? "" : `translate3d(0, ${((1 - o) * 0.18).toFixed(3)}em, 0)`;
    });
  });
}

export function initScrollCompose() {
  if (prefersReduced()) return { rebuild() {} };
  items = $$("h1[data-compose], h2[data-compose]").map(wrap);
  measure();
  onScroll(update);
  onResize(() => {
    measure();
    items.forEach((i) => (i.last = null));
  });
  window.addEventListener("load", measure);
  return {
    rebuild() {
      items = items.map((it) => wrap(it.el));
      measure();
      update(window.scrollY);
    },
    measure,
  };
}
