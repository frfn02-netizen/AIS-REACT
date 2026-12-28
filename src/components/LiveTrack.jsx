import { DEMO_VESSEL } from "../content.js";
import { useLanguage } from "../language.jsx";
import { TrackChart } from "./TrackChart.jsx";

const DIAL_TICKS = Array.from({ length: 36 }, (_, k) => k);

/** Live track: pinned map, HUD, event timeline and the vessel card.
    Everything marked data-* here is driven by modules/track.js. */
export function LiveTrack() {
  const { t, T } = useLanguage();
  return (
    <section id="track" className="track" data-track>
      <div className="track__pin" data-track-pin>
        <div className="track__sticky">
          <div className="track__stage container" data-track-stage>
            <div className="track__caption" data-track-caption>
              <p className="caption-1 eyebrow">{T("track.label")}</p>
              <h2 className="track__title">{T("track.title")}</h2>
              <p className="body-2 muted">{T("track.caption")}</p>
              <p className="track__hint">
                <span className="track__mouse" aria-hidden="true">
                  <span></span>
                </span>
                <span>{T("track.scrollHint")}</span>
              </p>
            </div>

            <div className="track__map" data-track-map>
              <TrackChart />
              <div className="track__grat" data-grat aria-hidden="true"></div>
              <div className="track__hud">
                <span className="hud-chip">
                  <span className="sea-card__dot" aria-hidden="true"></span>
                  <span>{T("track.hud")}</span>
                </span>
                <span className="hud-chip hud-chip--ghost">
                  {T("vesselCard.badge")}
                </span>
                <span className="hud-chip hud-chip--clock" data-track-clock>
                  06:00 WIB
                </span>
              </div>
              <div
                className="track__toasts"
                data-track-toasts
                aria-live="polite"
              ></div>
              <div className="track__legend" aria-hidden="true">
                <svg className="track__compass" viewBox="0 0 48 48">
                  <circle cx="24" cy="24" r="21" />
                  <path d="M24 6L28 24H20Z" className="n" />
                  <path d="M24 42L20 24H28Z" />
                  <text x="24" y="5.5">
                    N
                  </text>
                </svg>
                <div className="track__scale">
                  <span data-scale-bar></span>
                  <em data-scale-label>2 nm</em>
                </div>
              </div>
              <div className="track__timeline">
                <div className="tl" data-tl>
                  <span className="tl__fill" data-tl-fill></span>
                  {t.track.events.map((ev, i) =>
                    i === 0 ? null : (
                      <span className="tl__mark" data-tl-mark={i} key={i}>
                        <span className="tl__dot"></span>
                        <span className="tl__label">{ev.short}</span>
                      </span>
                    ),
                  )}
                </div>
              </div>
            </div>

            <aside
              className="track-card"
              data-track-card
              aria-label={T("vesselCard.ariaLabel")}
            >
              <header className="track-card__head">
                <span className="track-card__icon" aria-hidden="true">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 15h18l-3 4H6z" />
                    <path d="M8 15V9h5v6" />
                    <path d="M16.5 9V6" />
                  </svg>
                </span>
                <div className="track-card__id">
                  <strong>{DEMO_VESSEL.name}</strong>
                  <span>
                    {DEMO_VESSEL.type} · MMSI {DEMO_VESSEL.mmsi}
                  </span>
                </div>
                <span className="track-card__status" data-live="status">
                  Under way
                </span>
              </header>

              <div className="track-card__nav">
                <svg className="dial" viewBox="0 0 80 80" aria-hidden="true">
                  <circle cx="40" cy="40" r="36" className="dial__ring" />
                  {DIAL_TICKS.map((k) => (
                    <line
                      key={k}
                      x1="40"
                      y1={k % 9 === 0 ? 6 : 7}
                      x2="40"
                      y2={k % 9 === 0 ? 12 : 10}
                      transform={`rotate(${k * 10} 40 40)`}
                      className={`dial__tick${k % 9 === 0 ? " is-major" : ""}`}
                    />
                  ))}
                  <text x="40" y="21" className="dial__n">
                    N
                  </text>
                  <g className="dial__needle" data-dial>
                    <path d="M40 16L44.5 40H35.5Z" className="dial__head" />
                    <path d="M40 64L35.5 40H44.5Z" className="dial__tail" />
                  </g>
                  <circle cx="40" cy="40" r="3.2" className="dial__hub" />
                </svg>
                <div className="track-card__speed">
                  <span className="track-card__label">
                    {T("track.card.speed")}
                  </span>
                  <span className="track-card__big">
                    <span data-live="speed">12.4</span>
                    <small>kn</small>
                  </span>
                  <span className="track-card__label">
                    <span>{T("track.card.course")}</span>{" "}
                    <b data-live="course">087°</b>
                  </span>
                </div>
              </div>

              <div className="track-card__spark">
                <span className="track-card__label">
                  {T("track.card.history")}
                </span>
                <svg
                  viewBox="0 0 240 46"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path className="spark__area" data-spark-area />
                  <path className="spark__line" data-spark-line />
                  <circle className="spark__dot" r="3" data-spark-dot />
                </svg>
              </div>

              <dl className="track-card__grid">
                <div>
                  <dt>{T("track.card.eta")}</dt>
                  <dd data-live="eta">—</dd>
                </div>
                <div>
                  <dt>{T("track.card.dist")}</dt>
                  <dd data-live="dist">—</dd>
                </div>
                <div className="is-wide">
                  <dt>{T("track.card.position")}</dt>
                  <dd data-live="position">—</dd>
                </div>
              </dl>

              <div className="track-card__log">
                <span className="track-card__label">{T("track.card.log")}</span>
                <ol data-track-log></ol>
              </div>
              <p className="track-card__note">{T("vesselCard.note")}</p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
