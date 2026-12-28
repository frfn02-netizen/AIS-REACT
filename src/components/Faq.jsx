import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../language.jsx";
import { isDesktop } from "../modules/core.js";
import { Compose, Icon } from "./ui.jsx";

/** FAQ accordion with a sticky heading column. One answer open at a time;
    on desktop a click anywhere outside the list closes it. */
export function Faq() {
  const { t, T } = useLanguage();
  const [openIndex, setOpenIndex] = useState(-1);
  const list = useRef(null);

  // The open state is a class toggled here rather than in className:
  // each item also carries .reveal, whose .is-visible is added by
  // modules/reveal.js and would be wiped if React rewrote className.
  useEffect(() => {
    list.current
      ?.querySelectorAll(".faq__item")
      .forEach((el, i) => el.classList.toggle("is-open", i === openIndex));
  }, [openIndex]);

  useEffect(() => {
    const onClick = (e) => {
      if (isDesktop() && !e.target.closest(".faq__list")) setOpenIndex(-1);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <section id="faq" className="section faq" data-faq>
      <div className="faq__layout container">
        <div className="faq__lead">
          <p className="caption-1 eyebrow reveal">{T("faq.label")}</p>
          <Compose className="display-2" text={T("faq.title")} />
        </div>
        <ul className="faq__list" ref={list}>
          {t.faq.items.map((item, i) => {
            const open = i === openIndex;
            return (
              <li
                className="faq__item reveal"
                style={{ "--reveal-delay": `${i * 0.05}s` }}
                key={i}
              >
                <button
                  type="button"
                  className="faq__q"
                  aria-expanded={open}
                  aria-controls={`faq-a-${i}`}
                  id={`faq-q-${i}`}
                  onClick={() => setOpenIndex(open ? -1 : i)}
                >
                  <span className="subtitle-1">{item.q}</span>
                  <span className="faq__chevron" aria-hidden="true">
                    <Icon>
                      <path d="M6 9l6 6 6-6" />
                    </Icon>
                  </span>
                </button>
                <div
                  className="faq__a"
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  aria-hidden={!open}
                >
                  <div>
                    <p className="body-1 muted">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
