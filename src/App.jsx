import { useEffect, useLayoutEffect, useRef } from "react";
import { translations } from "./i18n.js";
import { storeLanguage, useLanguage } from "./language.jsx";
import { runtime } from "./runtime.js";

import { Navbar } from "./components/Navbar.jsx";
import { Hero } from "./components/Hero.jsx";
import { About } from "./components/About.jsx";
import { Workflow } from "./components/Workflow.jsx";
import { LiveTrack } from "./components/LiveTrack.jsx";
import { Features } from "./components/Features.jsx";
import { Faq } from "./components/Faq.jsx";
import { Contact } from "./components/Contact.jsx";
import { Footer } from "./components/Footer.jsx";
import { FloatingBar } from "./components/FloatingBar.jsx";
import { Lightbox } from "./components/Lightbox.jsx";

import { initSmoothScroll } from "./modules/smoothScroll.js";
import { initSea } from "./modules/sea.js";
import { initSeaExplore } from "./modules/seaExplore.js";
import { initStickyCards } from "./modules/stickyCards.js";
import { initTrack } from "./modules/track.js";
import { initStack } from "./modules/stack.js";
import { initReveal } from "./modules/reveal.js";
import { initParallax } from "./modules/parallax.js";
import { initScrollCompose } from "./modules/compose.js";
import { initHeroDrift } from "./modules/heroDrift.js";
import { initInspector } from "./modules/inspector.js";

/* The page. React renders the markup and the text in both languages; the
   animated parts (hero sea, sticky cards, live track, cover flow, scroll
   effects) are the existing modules, started once after the first render.
   They draw into elements React leaves empty, and read text through getT so
   they follow the language switch. */
export function App() {
  const { lang, t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const refreshers = useRef([]);

  useLayoutEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // Start the animation modules once, top of the page to the bottom.
  useEffect(() => {
    const getT = () => tRef.current ?? translations.en;
    const lenis = initSmoothScroll();
    runtime.lenis = lenis;
    const sea = initSea(getT); // hero
    initSeaExplore(sea, lenis); // hero: explore the map
    initStickyCards(); // workflow
    const track = initTrack(getT); // live track
    initStack(); // features
    initReveal();
    initParallax();
    const compose = initScrollCompose();
    const heroDrift = initHeroDrift(); // hero text drifts apart on scroll
    initInspector(); // dev aid, only with ?inspect
    refreshers.current = [
      compose.rebuild,
      track.refresh,
      sea.refresh,
      heroDrift.rebuild,
    ];
  }, []);

  // After every language change (and on first load): page metadata, then
  // let the modules redraw the text they render themselves.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.title;
    refreshers.current.forEach((refresh) => refresh());
    storeLanguage(lang);
  }, [lang, t]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Workflow />
        <LiveTrack />
        <Features />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <FloatingBar />
      <Lightbox />
    </>
  );
}
