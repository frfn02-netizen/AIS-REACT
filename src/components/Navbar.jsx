import { useEffect, useRef, useState } from "react";
import { NAV, logo } from "../content.js";
import { useLanguage } from "../language.jsx";
import { desktopMq, onScroll } from "../modules/core.js";
import { runtime } from "../runtime.js";

/** Fixed top bar: logo, section links, ID/EN switch, CTA and the mobile menu.
    Wide and transparent at the top; a floating capsule once scrolled. */
export function Navbar() {
  const { lang, setLang, T } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(NAV[0]);
  const [open, setOpen] = useState(false);
  const burger = useRef(null);
  const menu = useRef(null);

  useEffect(
    () =>
      onScroll((y) => {
        setScrolled(y > 24);
        const probe = y + window.innerHeight * 0.35;
        let current = NAV[0];
        NAV.forEach((id) => {
          const s = document.getElementById(id);
          if (s && s.offsetTop <= probe) current = id;
        });
        setActive(current);
      }),
    [],
  );

  // Side effects run straight away (not in an effect) so a link tapped in
  // the menu can scroll as soon as the menu closes.
  const toggle = (next) => {
    setOpen(next);
    document.documentElement.classList.toggle("menu-open", next);
    next ? runtime.lenis?.stop() : runtime.lenis?.start();
  };

  useEffect(() => {
    if (open) menu.current?.querySelector("a")?.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && open) {
        toggle(false);
        burger.current?.focus();
      }
    };
    const onWide = (e) => e.matches && toggle(false);
    document.addEventListener("keydown", onKey);
    desktopMq.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      desktopMq.removeEventListener("change", onWide);
    };
  }, [open]);

  const links = (withActive) =>
    NAV.map((id) => (
      <a
        key={id}
        href={`#${id}`}
        data-scroll-to={`#${id}`}
        data-nav={withActive ? id : undefined}
        className={withActive && active === id ? "is-active" : undefined}
        onClick={withActive ? undefined : () => toggle(false)}
      >
        {T(`nav.${id}`)}
      </a>
    ));

  return (
    <header
      className={`navbar${scrolled ? " navbar--scrolled" : ""}${open ? " navbar--open" : ""}`}
      data-navbar
    >
      <div className="navbar__inner container">
        <a
          className="navbar__logo"
          href="#home"
          data-scroll-to="#home"
          aria-label="AIS ITS home"
        >
          <img src={logo} alt="AIS ITS" width="150" height="70" />
        </a>
        <nav className="navbar__nav" aria-label="Main navigation">
          {links(true)}
        </nav>
        <div className="navbar__actions">
          <div className="lang-switch" role="group" aria-label="Language">
            {["id", "en"].map((code) => (
              <button
                key={code}
                type="button"
                data-lang={code}
                aria-pressed={lang === code}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          <a
            className="btn btn--primary btn--sm navbar__cta"
            href="#workflow"
            data-scroll-to="#workflow"
          >
            {T("nav.cta")}
          </a>
          <button
            ref={burger}
            data-burger
            className="navbar__burger"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={T(open ? "nav.close" : "nav.open")}
            onClick={() => toggle(!open)}
          >
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
      <div
        ref={menu}
        className="navbar__mobile"
        id="mobile-menu"
        data-mobile-menu
        hidden={!open}
      >
        <nav aria-label="Mobile navigation">{links(false)}</nav>
      </div>
    </header>
  );
}
