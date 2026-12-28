/* Desktop-only type inspector: hovering text shows which type-scale class
   it uses. Off by default; append ?inspect to the URL to turn it on. */
const CLASSES = [
  "display-1",
  "display-2",
  "display-3",
  "heading-1",
  "heading-2",
  "subtitle-1",
  "body-1",
  "body-2",
  "caption-1",
];

export function initInspector() {
  if (!new URLSearchParams(location.search).has("inspect")) return;
  if (!window.matchMedia("(pointer: fine) and (min-width: 1025px)").matches)
    return;
  const badge = Object.assign(document.createElement("div"), {
    className: "type-inspector-badge",
  });
  document.body.append(badge);
  const sel = CLASSES.map((c) => `.${c}`).join(",");

  document.addEventListener("mousemove", (e) => {
    const el = e.target.closest?.(sel);
    if (!el) return badge.classList.remove("is-on");
    badge.textContent = CLASSES.find((c) => el.classList.contains(c));
    badge.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
    badge.classList.add("is-on");
  });
  window.addEventListener("scroll", () => badge.classList.remove("is-on"), {
    passive: true,
  });
}
