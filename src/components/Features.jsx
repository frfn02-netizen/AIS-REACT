import { FEATURE_MEDIA, STACK } from "../content.js";
import { useLanguage } from "../language.jsx";
import { SectionHead } from "./ui.jsx";

const pad = (n) => String(n).padStart(2, "0");

/** Features: a cover-flow row of feature screens (the centre card faces
    you, the others turn towards it). Motion and selection live in
    modules/stack.js; the front card opens its screenshot in the lightbox. */
export function Features() {
  const { T } = useLanguage();
  const keyOf = (s) => FEATURE_MEDIA[s.media].key;

  return (
    <section id="features" className="section features">
      <SectionHead prefix="fitur" titleKey="headline" T={T} />

      <div
        className="flow"
        data-stack
        role="region"
        aria-roledescription="carousel"
        aria-label={T("fitur.stackLabel")}
      >
        <div className="flow__stage" data-flow-stage>
          {STACK.map((s, i) => (
            <button
              type="button"
              className="flow__card"
              data-stack-card={i}
              data-media={s.media}
              aria-label={T(`${keyOf(s)}.title`)}
              key={i}
            >
              <span className="flow__frame">
                <img
                  src={s.image}
                  alt=""
                  loading={i < 3 ? undefined : "lazy"}
                  draggable="false"
                />
              </span>
              <span className="flow__caption">{T(`${keyOf(s)}.title`)}</span>
            </button>
          ))}
        </div>

        <div
          className="flow__ticks"
          role="group"
          aria-label={T("fitur.stackLabel")}
        >
          {STACK.map((_, i) => (
            <button
              type="button"
              className="flow__tick"
              data-stack-tick={i}
              aria-label={`${pad(i + 1)} / ${pad(STACK.length)}`}
              key={i}
            >
              <span></span>
            </button>
          ))}
        </div>

        <div className="flow__meta container">
          <span className="flow__count" aria-hidden="true">
            <span data-stack-index>01</span> / {pad(STACK.length)}
          </span>
          <ol className="flow__titles" aria-live="polite">
            {STACK.map((s, i) => (
              <li
                className={`flow__item${i === 0 ? " is-active" : ""}`}
                data-stack-item
                key={i}
              >
                <h3 className="flow__title">{T(`${keyOf(s)}.title`)}</h3>
                <p className="flow__desc">{T(`${keyOf(s)}.description`)}</p>
              </li>
            ))}
          </ol>
          <p className="flow__hint">{T("fitur.swipeHint")}</p>
        </div>
      </div>
    </section>
  );
}
