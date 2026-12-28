# ais-dup

Landing page for **AIS ITS**, the maritime monitoring and research platform
from Institut Teknologi Sepuluh Nopember. Content, images and videos come
from `ais-product`; the motion system follows the structure described in
`typewave-reverse-engineering.md`. React 19 + Vite.

```sh
npm install
npm run dev       # http://localhost:5173
npm run build     # → dist/
npm run format    # Prettier over the whole project
```

Deploying to a VPS (push to `main` → live in about a minute): see
[`DEPLOY.md`](DEPLOY.md).

## How the page is built

React renders every section and all the text, in English or Indonesian
(`language.jsx` holds the current language; components read copy with
`T("path.to.key")`). Simple interactions are React state: the language
switch, mobile menu, active nav link, FAQ, floating copy button and the
lightbox.

The animated parts are plain JS modules in `modules/`, started once in
`App.jsx` after the first render: the hero sea and its explore mode, the
sticky workflow cards, the live-track map, the feature cover flow and the
page-wide scroll effects. They draw into elements React leaves empty and
read text through `getT()`, and `App.jsx` calls their `refresh()` after a
language change. Keep it that way: an element a module writes into should
have no JSX children, and classes a module adds (`is-visible`, `is-open`,
`is-front`…) must not also be set through `className`.

`main.jsx` does not use `<StrictMode>`, because it would start the modules
twice in development.

```
src/
  main.jsx           mounts <App> inside <LanguageProvider>
  App.jsx            page order; starts the modules; language side effects
  language.jsx       language context, storage, T()
  runtime.js         lenis + openLightbox, shared by components and modules
  content.js         email, nav order, media assets, demo vessel
  i18n.js            all copy, EN + ID
  style.css          imports the stylesheets in cascade order

  components/        one component per section
    ui.jsx           Icon, Compose (scroll-filled heading), SectionHead, nn, SIGNALS
    Navbar.jsx  Hero.jsx  About.jsx  Workflow.jsx  LiveTrack.jsx
    TrackChart.jsx   the Madura Strait chart used by LiveTrack
    Features.jsx  Faq.jsx  Contact.jsx  Footer.jsx
    FloatingBar.jsx  Lightbox.jsx

  modules/           animation and scroll behaviour (plain JS)
    core.js          $, $$, clamp, media queries, shared scroll loop
    smoothScroll.js  Lenis on desktop, native smooth scroll elsewhere
    sea.js ships.js  hero sea: map, vessels, following card (ships.js = drawings)
    seaExplore.js    hero "Explore the map": drag, zoom, controls
    stickyCards.js   workflow cards that stack while scrolling
    track.js         live track: camera, events, timeline, card
    stack.js         feature cover flow
    heroDrift.js     hero text drifts apart as the first screen scrolls away
    reveal.js parallax.js compose.js   page-wide scroll effects
    inspector.js     type-class badge, only with ?inspect in the URL

  styles/            one stylesheet per section, plus tokens/base/components
  assets/            images and screencasts from ais-product
```

## Page sections

| Section | Component | Module | Styles |
|---|---|---|---|
| Navbar | `Navbar.jsx` | `smoothScroll.js` | `navbar.css` |
| Hero (map + ships) | `Hero.jsx` | `sea.js`, `seaExplore.js`, `heroDrift.js`, `ships.js` | `hero.css`, `hero-sea.css` |
| About | `About.jsx` | `reveal.js`, `compose.js` | `about.css` |
| Workflow | `Workflow.jsx` | `stickyCards.js` | `workflow.css` |
| Live track | `LiveTrack.jsx`, `TrackChart.jsx` | `track.js`, `ships.js` | `live-track.css`, `live-track-card.css` |
| Features | `Features.jsx` | `stack.js` | `features.css` |
| FAQ | `Faq.jsx` | — | `faq.css` |
| Contact / Footer | `Contact.jsx`, `Footer.jsx` | — | `contact.css`, `footer.css` |
| Floating bar | `FloatingBar.jsx` | — | `floating-bar.css` |
| Lightbox | `Lightbox.jsx` | — | `lightbox.css` |

## Notes

- Colours come only from the logo: brand blue `#1F7AB0` and slate navy
  `#304357`, plus tints (`styles/tokens.css`).
- Vessel names, MMSIs, positions and times on the page are illustrative and
  labelled as such in the UI.
- `prefers-reduced-motion` is honoured by every module.
