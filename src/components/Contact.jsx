import { EMAIL } from "../content.js";
import { useLanguage } from "../language.jsx";
import { Compose } from "./ui.jsx";

/** Contact: direct email in the blue closing panel, no form. */
export function Contact() {
  const { T } = useLanguage();
  return (
    <section id="contact" className="section contact" data-contact>
      <div className="contact__inner container">
        <div className="contact__copy">
          <p className="caption-1 eyebrow reveal">{T("contact.label")}</p>
          <Compose className="display-2" text={T("contact.headline")} />
          <p className="body-1 muted reveal">{T("contact.support")}</p>
        </div>
        <div
          className="contact__direct reveal"
          style={{ "--reveal-delay": ".1s" }}
        >
          <a className="contact__email" href={`mailto:${EMAIL}`}>
            {EMAIL}
          </a>
          <span className="body-2 muted">{T("contact.location")}</span>
          <a className="btn btn--dark" href={`mailto:${EMAIL}`}>
            <span>{T("contact.emailCta")}</span>
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
