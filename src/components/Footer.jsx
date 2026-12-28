import { EMAIL, NAV, logo } from "../content.js";
import { useLanguage } from "../language.jsx";

/** Footer: brand, links and the bottom bar. */
export function Footer() {
  const { T } = useLanguage();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          <div className="footer__brand">
            <img
              src={logo}
              alt="AIS ITS"
              width="170"
              height="80"
              loading="lazy"
            />
            <span className="caption-1 muted">
              Automatic Identification System
            </span>
            <p className="body-2 muted">{T("footer.description")}</p>
          </div>
          <div className="footer__col">
            <h3 className="caption-1 eyebrow">{T("footer.explore")}</h3>
            <nav aria-label="Footer navigation">
              {NAV.map((id) => (
                <a key={id} href={`#${id}`} data-scroll-to={`#${id}`}>
                  {T(`nav.${id}`)}
                </a>
              ))}
            </nav>
          </div>
          <div className="footer__col">
            <h3 className="caption-1 eyebrow">{T("footer.contact")}</h3>
            <a href={`mailto:${EMAIL}`} className="footer__email">
              {EMAIL}
            </a>
            <span className="body-2 muted">{T("contact.location")}</span>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} AIS ITS</span>
          <span>{T("footer.its")}</span>
          <a
            className="icon-btn icon-btn--sm"
            href="#home"
            data-scroll-to="#home"
            aria-label={T("footer.backToTop")}
          >
            <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
