import { useEffect, useRef, useState } from "react";
import { EMAIL } from "../content.js";
import { useLanguage } from "../language.jsx";
import { onScroll } from "../modules/core.js";
import { Icon } from "./ui.jsx";

/* Shown only once the hero's first screen is scrolled past, while the
   contact section is not yet reached and the pinned live-track map isn't
   filling the screen. */
function shouldShow() {
  const heroTop = document.querySelector("[data-hero-top]");
  const contact = document.querySelector("[data-contact]");
  if (!heroTop || !contact) return false;
  const vh = window.innerHeight;
  const track = document.querySelector("[data-track].is-pinned");
  let trackPinned = false;
  if (track) {
    const r = track.getBoundingClientRect();
    trackPinned = r.top < vh * 0.5 && r.bottom > vh * 0.5;
  }
  return (
    heroTop.getBoundingClientRect().bottom <= 0 &&
    !trackPinned &&
    contact.getBoundingClientRect().top > vh
  );
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const ta = Object.assign(document.createElement("textarea"), { value });
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

/** Floating pill with copy-email and Contact, shown mid-page. */
export function FloatingBar() {
  const { T } = useLanguage();
  const [ready, setReady] = useState(false);
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef();

  useEffect(() => {
    // Two frames, so the first appearance animates instead of popping in.
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setReady(true)),
    );
    const off = onScroll(() => setVisible(shouldShow()));
    return () => {
      cancelAnimationFrame(id);
      off();
      clearTimeout(timer.current);
    };
  }, []);

  const copy = async () => {
    await copyText(EMAIL);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };

  const cls = ["floating", ready && "is-ready", visible && "is-visible"]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={cls} data-floating>
      <button
        type="button"
        className={`floating__copy${copied ? " is-copied" : ""}`}
        onClick={copy}
      >
        <Icon className="floating__copy-icon">
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
        </Icon>
        <span>{copied ? T("floating.copied") : EMAIL}</span>
      </button>
      <a
        className="btn btn--primary btn--sm"
        href="#contact"
        data-scroll-to="#contact"
      >
        <span>{T("floating.contact")}</span>
        <span className="btn__arrow" aria-hidden="true">
          →
        </span>
      </a>
    </div>
  );
}
