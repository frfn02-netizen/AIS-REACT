import { useLanguage } from "../language.jsx";
import { Icon, SIGNALS, SectionHead, nn } from "./ui.jsx";

/* One outline icon per step: vessel, receiving station, server, dashboard. */
const STEP_ICONS = [
  <>
    <path d="M3 15h18l-3 4H6z" />
    <path d="M8 15V9h5v6" />
    <path d="M16.5 9V6" />
  </>,
  <>
    <path d="M12 20v-9" />
    <path d="M8 20h8" />
    <circle cx="12" cy="10" r="1.3" />
    <path d="M8.6 8.4a4.6 4.6 0 0 1 6.8 0" />
    <path d="M5.8 5.8a8.6 8.6 0 0 1 12.4 0" />
  </>,
  <>
    <rect x="5" y="5.5" width="14" height="5" rx="1.5" />
    <rect x="5" y="13.5" width="14" height="5" rx="1.5" />
    <circle cx="8" cy="8" r="0.9" />
    <circle cx="8" cy="16" r="0.9" />
  </>,
  <>
    <rect x="3" y="5" width="18" height="12" rx="1.5" />
    <path d="M9 20h6M12 17v3" />
    <path d="M7 12.5l3-3 2.4 2 4-4" />
  </>,
];

/** How it works: four sticky cards that stack while scrolling
    (modules/stickyCards.js). */
export function Workflow() {
  const { t, T } = useLanguage();
  return (
    <section id="workflow" className="section workflow">
      <SectionHead prefix="workflow" T={T} data-parallax="-0.04" />
      <ol className="cards container" data-sticky-cards>
        {t.workflow.steps.map((step, i) => (
          <li className={`card is-${SIGNALS[i % 3]}`} data-card key={i}>
            <div className="card__inner">
              <div className="card__text">
                <span className="card__number">{nn(i)}</span>
                <h3 className="heading-1">{step.title}</h3>
                <p className="body-1 muted">{step.description}</p>
              </div>
              <div className="card__stage">
                <span className="card__ping" aria-hidden="true"></span>
                <span
                  className="card__ping card__ping--2"
                  aria-hidden="true"
                ></span>
                <span className="card__icon">
                  <Icon>{STEP_ICONS[i]}</Icon>
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
