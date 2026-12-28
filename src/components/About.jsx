import { useLanguage } from "../language.jsx";
import { runtime } from "../runtime.js";
import { YOUTUBE } from "../content.js";
import { Compose } from "./ui.jsx";

/** About AIS ITS: one plain statement of what it does, the real figures
    behind it, and the profile video (opened in the lightbox on request). */
export function About() {
  const { t, T } = useLanguage();
  const openVideo = () =>
    runtime.openLightbox({
      key: "about.video",
      kind: "embed",
      src: `${YOUTUBE}&autoplay=1`,
    });

  return (
    <section id="about" className="section about">
      <div className="about__main container">
        <div className="about__copy">
          <Compose
            className="display-3 about__headline"
            text={T("about.headline")}
          />
          <p className="body-1 muted reveal">{T("about.description")}</p>
          <button
            type="button"
            className="btn btn--ghost about__video reveal"
            style={{ "--reveal-delay": ".15s" }}
            onClick={openVideo}
            data-open-video
          >
            <span className="about__play" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            <span>{T("about.video.button")}</span>
          </button>
        </div>
        <div
          className="about__facts reveal"
          style={{ "--reveal-delay": ".1s" }}
        >
          <dl>
            {t.about.facts.map((f, i) => (
              <div className="about__fact" key={i}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className="about__source">{T("about.source")}</p>
        </div>
      </div>
    </section>
  );
}
