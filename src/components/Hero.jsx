import { useLanguage } from "../language.jsx";
import { escapeHtml } from "./ui.jsx";

const CardField = ({ k, T }) => (
  <div
    className={`sea-card__item${k === "position" ? " sea-card__item--wide" : ""}`}
  >
    <dt>{T(`vesselCard.fields.${k}`)}</dt>
    <dd data-sea={k}>—</dd>
  </div>
);

const zoomIcons = {
  in: <path d="M12 5v14M5 12h14" />,
  out: <path d="M5 12h14" />,
  reset: <path d="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" />,
};
const zoomLabels = {
  in: "hero.zoomIn",
  out: "hero.zoomOut",
  reset: "hero.zoomReset",
};

/** First screen: the interactive AIS sea (vessels you can click, with a card
    that follows the tracked one, and an explore mode that lets you drag and
    zoom the map) behind a large headline and a short supporting line.
    The sea itself is drawn by modules/sea.js and modules/seaExplore.js. */
export function Hero() {
  const { T } = useLanguage();
  return (
    <section id="home" className="hero hero--film" data-hero>
      <div className="hero__top" data-hero-top>
        <div className="hero__sea" data-sea>
          <svg
            className="sea__svg"
            data-sea-svg
            role="group"
            aria-label="Illustrative AIS vessel traffic"
          ></svg>
          <aside
            className="sea-card"
            data-sea-card
            aria-label={T("seaCard.aria")}
          >
            <header className="sea-card__head">
              <span className="sea-card__live">
                <span className="sea-card__dot" aria-hidden="true"></span>
                <span>{T("seaCard.live")}</span>
              </span>
              <span className="sea-card__ago" title={T("seaCard.ping")}>
                · <span data-sea="ago">0 s</span>
              </span>
              <span className="sea-card__badge">{T("vesselCard.badge")}</span>
              <button
                type="button"
                className="sea-card__close"
                data-sea-close
                aria-label={T("seaCard.close")}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M7 7l10 10M17 7L7 17" />
                </svg>
              </button>
            </header>
            <div className="sea-card__title">
              <div>
                <strong data-sea="name">—</strong>
                <span className="sea-card__dest">
                  <span>{T("vesselCard.fields.destination")}</span> ·{" "}
                  <span data-sea="destination">—</span>
                </span>
                <span className="sea-card__meta">
                  <span data-sea="type">—</span> ·{" "}
                  <span className="nowrap">
                    MMSI <span data-sea="mmsi">—</span>
                  </span>
                </span>
              </div>
              <span className="sea-card__status" data-sea="status">
                Under way
              </span>
            </div>
            <dl className="sea-card__grid">
              {["speed", "course", "position"].map((k) => (
                <CardField key={k} k={k} T={T} />
              ))}
            </dl>
          </aside>
        </div>

        <div className="sea-controls" data-explore-controls hidden>
          <p className="sea-controls__hint">{T("hero.exploreHint")}</p>
          <div className="sea-controls__group">
            {["in", "out", "reset"].map((a) => (
              <button
                key={a}
                type="button"
                className="icon-btn"
                data-explore-action={a}
                aria-label={T(zoomLabels[a])}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {zoomIcons[a]}
                </svg>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            data-explore-action="close"
            data-explore-close
          >
            {T("hero.exploreClose")}
          </button>
        </div>

        <div className="hero__film container">
          <div className="hero__lead" data-hero-text>
            <p className="hero__label">
              <span aria-hidden="true">[</span> <span>{T("hero.label")}</span>{" "}
              <span aria-hidden="true">]</span>
            </p>
            {/* modules/heroDrift.js splits this into word spans, so React sets
                the whole HTML and resets it when the language changes. */}
            <h1
              className="hero__headline"
              dangerouslySetInnerHTML={{
                __html: escapeHtml(T("hero.headline")),
              }}
            />
          </div>
          <div className="hero__aside" data-hero-text>
            <p>{T("hero.subtitle")}</p>
            <div className="hero__actions">
              <a
                className="btn btn--primary"
                href="#workflow"
                data-scroll-to="#workflow"
              >
                {T("hero.button")}
              </a>
              <button
                type="button"
                className="btn btn--ghost"
                data-explore-open
              >
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z" />
                  <path d="M9 4v14M15 6v14" />
                </svg>
                <span>{T("hero.explore")}</span>
              </button>
            </div>
            <p className="sea__hint">{T("seaCard.hint")}</p>
          </div>
        </div>
      </div>
      <div className="hero__fade" aria-hidden="true"></div>
    </section>
  );
}
