import { useCallback, useEffect, useRef, useState } from "react";
import { FEATURE_MEDIA } from "../content.js";
import { useLanguage } from "../language.jsx";
import { prefersReduced } from "../modules/core.js";
import { runtime } from "../runtime.js";
import { Icon } from "./ui.jsx";

/* A lightbox item: { key, kind: "image" | "video" | "embed", src, poster }.
   key points at the i18n title/description shown under the media. */
const featureItem = (i) => {
  const f = FEATURE_MEDIA[i];
  return f.video
    ? { key: f.key, kind: "video", src: f.video, poster: f.image }
    : { key: f.key, kind: "image", src: f.image };
};

function Media({ item, title }) {
  if (item.kind === "embed")
    return (
      <iframe
        src={item.src}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  if (item.kind === "video")
    return (
      <video
        src={item.src}
        poster={item.poster}
        controls
        playsInline
        autoPlay
        muted
        preload="metadata"
      />
    );
  return <img src={item.src} alt="" />;
}

/** Shared lightbox for feature screenshots, screencasts and the profile
    video. Opened by the front cover-flow card (data-open-feature, set by
    modules/stack.js) or through runtime.openLightbox. */
export function Lightbox() {
  const { T } = useLanguage();
  const [item, setItem] = useState(null);
  const [shown, setShown] = useState(false);
  const closeBtn = useRef(null);
  const media = useRef(null);
  const last = useRef(null);
  const hideTimer = useRef();
  const closing = useRef(false);

  const open = useCallback((next) => {
    clearTimeout(hideTimer.current);
    closing.current = false;
    last.current = document.activeElement;
    setItem(next);
    document.documentElement.classList.add("lightbox-open");
    runtime.lenis?.stop();
  }, []);

  const shut = useCallback(() => {
    closing.current = true;
    setShown(false);
    document.documentElement.classList.remove("lightbox-open");
    runtime.lenis?.start();
    const done = () => setItem(null);
    if (prefersReduced()) done();
    else hideTimer.current = setTimeout(done, 240);
    last.current?.focus?.();
  }, []);

  // Fade in one frame after the box is unhidden, then move focus inside.
  useEffect(() => {
    if (!item || shown || closing.current) return;
    const id = requestAnimationFrame(() => setShown(true));
    closeBtn.current?.focus();
    return () => cancelAnimationFrame(id);
  }, [item, shown]);

  useEffect(() => {
    runtime.openLightbox = open;
    const onClick = (e) => {
      const trigger = e.target.closest("[data-open-feature]");
      if (trigger) open(featureItem(Number(trigger.dataset.openFeature)));
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e) => {
      if (e.key === "Escape") shut();
      // Minimal focus trap: the close button and the media player.
      if (e.key === "Tab") {
        const focusables = [
          closeBtn.current,
          ...media.current.querySelectorAll("video, iframe"),
        ];
        const idx = focusables.indexOf(document.activeElement);
        e.preventDefault();
        focusables[
          (idx + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length
        ].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, shut]);

  const title = item ? T(`${item.key}.title`) : "";

  return (
    <div
      className={`lightbox${shown ? " is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      hidden={!item}
      onClick={(e) => e.target === e.currentTarget && shut()}
      data-lightbox
    >
      <div className="lightbox__panel">
        <button
          ref={closeBtn}
          type="button"
          className="icon-btn lightbox__close"
          data-lightbox-close
          aria-label={T("fitur.close")}
          onClick={shut}
        >
          <Icon>
            <path d="M6 6l12 12M18 6L6 18" />
          </Icon>
        </button>
        <div
          ref={media}
          data-lightbox-media
          className={`lightbox__media${item?.kind === "embed" ? " is-embed" : ""}`}
        >
          {item && <Media item={item} title={title} />}
        </div>
        <div className="lightbox__copy">
          <h3 id="lightbox-title" className="heading-1" data-lightbox-title>
            {title}
          </h3>
          <p className="body-1 muted" data-lightbox-desc>
            {item ? T(`${item.key}.description`) : ""}
          </p>
        </div>
      </div>
    </div>
  );
}
