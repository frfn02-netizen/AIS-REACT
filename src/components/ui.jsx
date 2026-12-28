/* Small shared pieces used across sections. */

/* Signal colour pairs rotated across cards (see .is-brand/.is-pale/.is-navy). */
export const SIGNALS = ["brand", "pale", "navy"];

/** "01", "02", … for numbered cards. */
export const nn = (i) => String(i + 1).padStart(2, "0");

/** Inline 24×24 outline icon. */
export const Icon = ({ className, children }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const escapeHtml = (s) =>
  s.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

/** A heading whose letters fill in while scrolling (modules/compose.js).
    The module splits the text into spans, so React hands it the heading's
    HTML whole and resets it when the language changes. */
export const Compose = ({ as: Tag = "h2", text, ...rest }) => (
  <Tag
    data-compose=""
    {...rest}
    dangerouslySetInnerHTML={{ __html: escapeHtml(text) }}
  />
);

/** Section heading block: eyebrow, composed title, supporting line. */
export const SectionHead = ({ prefix, titleKey = "title", T, ...rest }) => (
  <header className="section__head container" {...rest}>
    <p className="caption-1 eyebrow reveal">{T(`${prefix}.label`)}</p>
    <Compose className="display-2" text={T(`${prefix}.${titleKey}`)} />
    <p className="body-1 muted section__support reveal">
      {T(`${prefix}.support`)}
    </p>
  </header>
);
