import {
  $,
  $$,
  clamp,
  isDesktop,
  onResize,
  onScroll,
  prefersReduced,
} from "./core.js";
import { SHIPS } from "./ships.js";

/* Live track: a scroll-driven voyage through the Madura Strait to
   Tanjung Perak. The camera follows and slowly zooms in on the vessel;
   events (strait, EWS pipeline, port geofence, moored) fire as toasts,
   light up the timeline and land in the card's event log.
   All vessel data is illustrative and labelled as such. */

const SVGNS = "http://www.w3.org/2000/svg";
const NM = 24.8; // map units per nautical mile (1500 per degree of longitude × cos 7.2°)
const PIPE_X = 703;
const ZONE = [
  [140, 262],
  [330, 270],
  [350, 340],
  [248, 352],
  [150, 330],
];
const START_MIN = 6 * 60; // voyage clock starts 06:00 WIB
const SAMPLES = 400;

const toLonLat = (x, y) => [112.6 + x / 1500, -(7 + y / 1489)];
const speedAt = (r) =>
  r < 0.6 ? 12.4 : r >= 0.995 ? 0 : 12.4 - (12.4 - 2.6) * ((r - 0.6) / 0.395);
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const remap = (p) => clamp((p - 0.06) / 0.86);
const hhmm = (mins) => {
  const m = Math.round(mins) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
const pad3 = (n) => String(Math.round(n) % 360).padStart(3, "0");

const inPoly = (x, y, poly) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
};

const node = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(SVGNS, tag);
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  parent?.appendChild(n);
  return n;
};

export function initTrack(getT) {
  const section = $("[data-track]");
  if (!section) return { refresh() {} };
  const pin = $("[data-track-pin]", section);
  const map = $("[data-track-map]", section);
  const svg = $("[data-track-svg]", section);
  const route = $("[data-route]", svg);
  const caption = $("[data-track-caption]", section);
  const card = $("[data-track-card]", section);
  const live = Object.fromEntries(
    $$("[data-live]", card).map((n) => [n.dataset.live, n]),
  );
  const dial = $("[data-dial]", card);
  const sparkLine = $("[data-spark-line]", card);
  const sparkArea = $("[data-spark-area]", card);
  const sparkDot = $("[data-spark-dot]", card);
  const logList = $("[data-track-log]", card);
  const clock = $("[data-track-clock]", section);
  const toasts = $("[data-track-toasts]", section);
  const tlFill = $("[data-tl-fill]", section);
  const marks = $$("[data-tl-mark]", section);
  const zone = $("[data-geofence-zone]", svg);
  const danger = $("[data-danger]", svg);
  const scaleBar = $("[data-scale-bar]", section);
  const scaleLabel = $("[data-scale-label]", section);
  const grat = $("[data-grat]", section);
  const hint = $(".track__hint", section);

  const L = route.getTotalLength();
  route.style.strokeDasharray = `${L}`;

  /* ---------- precomputed voyage: positions, clock, events ---------- */
  const samples = [];
  let hours = 0;
  for (let i = 0; i <= SAMPLES; i++) {
    const r = i / SAMPLES;
    const p = route.getPointAtLength(r * L);
    if (i > 0) hours += L / SAMPLES / NM / Math.max(3, speedAt(r));
    samples.push({ r, x: p.x, y: p.y, h: hours });
  }
  const totalHours = hours;
  const hoursAt = (r) => {
    const f = r * SAMPLES;
    const i = Math.min(SAMPLES - 1, Math.floor(f));
    return samples[i].h + (samples[i + 1].h - samples[i].h) * (f - i);
  };
  const firstR = (test) => samples.find((s) => test(s))?.r ?? 1;
  const events = [
    0,
    firstR((s) => s.x < 1090),
    firstR((s) => Math.abs(s.x - PIPE_X) < 60),
    firstR((s) => inPoly(s.x, s.y, ZONE)),
    0.995,
  ].map((r, i) => ({ i, r, time: START_MIN + hoursAt(r) * 60 }));

  marks.forEach((m) => {
    m.style.left = `${(events[+m.dataset.tlMark].r * 100).toFixed(2)}%`;
  });

  /* ---------- decorations: buoys, pings, ship, traffic ---------- */
  const buoys = $("[data-buoys]", svg);
  for (let d = 70, k = 0; d < L - 50; d += 80, k++) {
    const p = route.getPointAtLength(d);
    const q = route.getPointAtLength(d + 1);
    const nx = -(q.y - p.y);
    const ny = q.x - p.x;
    const side = k % 2 ? 1 : -1;
    node(
      "circle",
      {
        cx: (p.x + nx * 26 * side).toFixed(1),
        cy: (p.y + ny * 26 * side).toFixed(1),
        r: 3.2,
        class: side > 0 ? "trk__buoy" : "trk__buoy is-navy",
      },
      buoys,
    );
  }

  const pingG = $("[data-pings]", svg);
  const pings = Array.from({ length: 11 }, (_, i) => {
    const r = i / 10;
    const p = route.getPointAtLength(r * L);
    const base = `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`;
    const g = node("g", { class: "trk__ping", transform: base }, pingG);
    g.innerHTML = '<circle r="4.5"/><circle r="4.5" class="ring"/>';
    return { g, r, base };
  });

  const shipG = $("[data-ship]", svg);
  shipG.innerHTML = `<circle r="58" class="trk__ship-halo"/><g class="trk__ship-art">${SHIPS.cargo.svg}</g>`;

  const traffic = $("[data-traffic]", svg);
  const anchored = [
    { kind: "tanker", x: 452, y: 316, rot: 38, s: 0.62 },
    { kind: "fishing", x: 494, y: 344, rot: 70, s: 0.8 },
    { kind: "tug", x: 446, y: 352, rot: 12, s: 0.8 },
  ].map((a) => {
    const g = node("g", { class: "trk__traffic" }, traffic);
    g.innerHTML = `<g transform="scale(${a.s})">${SHIPS[a.kind].svg}</g>`;
    return { ...a, g };
  });
  const movers = [
    {
      kind: "ferry",
      d: "M176 232C186 258 200 282 214 300",
      speed: 0,
      swing: true,
      s: 0.55,
    },
    {
      kind: "tanker",
      d: "M330 420C540 510 800 600 1500 680",
      speed: 26,
      s: 0.85,
    },
  ].map((m) => {
    const path = node("path", { d: m.d, class: "trk__lane" }, traffic);
    const g = node("g", { class: "trk__traffic" }, traffic);
    g.innerHTML = `<g transform="scale(${m.s})">${SHIPS[m.kind].svg}</g>`;
    return { ...m, path, g, len: path.getTotalLength(), t: Math.random() * 10 };
  });

  /* ---------- layout ---------- */
  const setPin = () => {
    const pinned = isDesktop();
    pin.style.height = pinned ? "calc(100vh + 1600px)" : "";
    section.classList.toggle("is-pinned", pinned);
  };
  setPin();

  const lonLines = [112.7, 112.8, 112.9, 113.0, 113.1, 113.2, 113.3];
  const latLines = [7.1, 7.2, 7.3, 7.4];
  grat.innerHTML =
    lonLines
      .map(
        (v) =>
          `<span class="grat grat--lon" data-x="${((v - 112.6) * 1500).toFixed(0)}">${v.toFixed(1)}°E</span>`,
      )
      .join("") +
    latLines
      .map(
        (v) =>
          `<span class="grat grat--lat" data-y="${((v - 7) * 1489).toFixed(0)}">${v.toFixed(1)}°S</span>`,
      )
      .join("");
  const gratEls = $$(".grat", grat);

  /* ---------- camera ---------- */
  const cam = { x: 0, y: 0, w: 1200, h: 700 };
  let lastZ = 0;
  const buoyEls = $$("circle", buoys);
  const portG = $(".trk__port", svg);
  const moveCamera = (pt, r) => {
    const W = map.clientWidth || 1;
    const H = map.clientHeight || 1;
    const A = W / H;
    const z = 1 + (isDesktop() ? 0.7 : 0.5) * easeInOut(r);
    const h0 = Math.max(700, 1000 / A);
    cam.h = h0 / z;
    cam.w = cam.h * A;

    // Keep the vessel in the open water between the caption and the card.
    let fx = 0.5;
    if (isDesktop()) {
      const m = map.getBoundingClientRect();
      const left = caption.getBoundingClientRect().right - m.left;
      const right = card.getBoundingClientRect().left - m.left;
      fx = clamp((left + right) / 2 / W, 0.3, 0.7);
    }
    cam.x = clamp(pt.x - fx * cam.w, -300, 1500 - cam.w);
    cam.y = clamp(pt.y - 0.5 * cam.h, -200, 900 - cam.h);
    svg.setAttribute(
      "viewBox",
      `${cam.x.toFixed(1)} ${cam.y.toFixed(1)} ${cam.w.toFixed(1)} ${cam.h.toFixed(1)}`,
    );
    svg.style.setProperty("--z", z.toFixed(3));
    // Markers keep their on-screen size while the camera zooms.
    if (Math.abs(z - lastZ) > 0.004) {
      lastZ = z;
      const k = (1 / z).toFixed(3);
      buoyEls.forEach((b) => b.setAttribute("r", (3.2 / z).toFixed(2)));
      pings.forEach((p) =>
        p.g.setAttribute("transform", `${p.base} scale(${k})`),
      );
      portG.setAttribute(
        "transform",
        `translate(210 304) scale(${k}) translate(-210 -304)`,
      );
    }

    // Graticule edge labels follow the camera.
    gratEls.forEach((el) => {
      if (el.dataset.x) {
        const sx = ((+el.dataset.x - cam.x) / cam.w) * W;
        el.style.transform = `translate(${sx.toFixed(1)}px, 0)`;
        el.style.opacity = sx > 30 && sx < W - 30 ? "1" : "0";
      } else {
        const sy = ((+el.dataset.y - cam.y) / cam.h) * H;
        el.style.transform = `translate(0, ${sy.toFixed(1)}px)`;
        el.style.opacity = sy > 50 && sy < H - 70 ? "1" : "0";
      }
    });

    // Scale bar: pick a round distance that draws at 60–140 px.
    const pxPerNm = (NM * W) / cam.w;
    const nice = [0.5, 1, 2, 5, 10].find((n) => n * pxPerNm >= 60) ?? 10;
    scaleBar.style.width = `${(nice * pxPerNm).toFixed(1)}px`;
    scaleLabel.textContent = `${nice} nm`;
    return z;
  };

  /* ---------- toasts + log ---------- */
  let shown = -1;
  const toast = (ev) => {
    const t = getT();
    const el = document.createElement("div");
    el.className = `toast${ev.i === 2 ? " toast--alert" : ""}`;
    el.innerHTML = `<span class="toast__time">${hhmm(ev.time)}</span><span class="toast__text"></span>`;
    el.querySelector(".toast__text").textContent = t.track.events[ev.i].full;
    toasts.replaceChildren(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => {
      el.classList.remove("is-in");
      setTimeout(() => el.remove(), 400);
    }, 2600);
  };
  const renderLog = (passed) => {
    const t = getT();
    logList.innerHTML = passed
      .slice(-3)
      .reverse()
      .map(
        (ev, k) =>
          `<li class="${k === 0 ? "is-latest" : ""}"><time>${hhmm(ev.time)}</time><span></span></li>`,
      )
      .join("");
    $$("li span", logList).forEach((span, k) => {
      span.textContent = t.track.events[passed[passed.length - 1 - k].i].full;
    });
  };

  /* ---------- draw one moment of the voyage ---------- */
  let lastR = -1;
  let lastPassed = -1;
  const draw = (r, { force = false } = {}) => {
    if (!force && Math.abs(r - lastR) < 0.0004) return;
    const forward = r > lastR;
    lastR = r;
    const at = r * L;
    const pt = route.getPointAtLength(at);
    const a = route.getPointAtLength(Math.min(L, at + 2));
    const b = route.getPointAtLength(Math.max(0, at - 2));
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const bearing = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const rot = (Math.atan2(dy, dx) * 180) / Math.PI + 90;

    const z = moveCamera(pt, r);
    const shipScale = 0.9 / Math.sqrt(z);
    shipG.setAttribute(
      "transform",
      `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${shipScale.toFixed(3)})`,
    );
    route.style.strokeDashoffset = `${(L * (1 - r)).toFixed(1)}`;
    pings.forEach((p) => p.g.classList.toggle("is-on", r >= p.r - 0.001));

    // Card
    const kn = speedAt(r);
    const docked = r >= 0.995;
    live.speed.textContent = kn.toFixed(1);
    live.course.textContent = docked ? "—" : `${pad3(bearing)}°`;
    live.status.textContent = docked ? "Moored" : "Under way";
    live.status.classList.toggle("is-moored", docked);
    const [lon, lat] = toLonLat(pt.x, pt.y);
    live.position.textContent = `${Math.abs(lat).toFixed(4)}° S, ${lon.toFixed(4)}° E`;
    live.dist.textContent = `${((L - at) / NM).toFixed(1)} nm`;
    live.eta.textContent = `${hhmm(START_MIN + totalHours * 60)} WIB`;
    dial.style.transform = `rotate(${docked ? 0 : bearing.toFixed(1)}deg)`;
    clock.textContent = `${hhmm(START_MIN + hoursAt(r) * 60)} WIB`;

    // Speed history up to now.
    const n = 48;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const rr = (i / n) * r;
      pts.push([
        (rr * 240).toFixed(1),
        (42 - (speedAt(rr) / 14) * 36).toFixed(1),
      ]);
    }
    const line = `M${pts.map((p) => p.join(" ")).join("L")}`;
    sparkLine.setAttribute("d", line);
    sparkArea.setAttribute("d", `${line}L${pts[n][0]} 46L0 46Z`);
    sparkDot.setAttribute("cx", pts[n][0]);
    sparkDot.setAttribute("cy", pts[n][1]);

    // Events, timeline, log, toasts
    const passed = events.filter((e) => r >= e.r);
    tlFill.style.width = `${(r * 100).toFixed(2)}%`;
    marks.forEach((m) =>
      m.classList.toggle("is-on", r >= events[+m.dataset.tlMark].r),
    );
    if (passed.length !== lastPassed || force) {
      renderLog(passed);
      const newest = passed[passed.length - 1];
      if (
        !force &&
        forward &&
        passed.length > lastPassed &&
        lastPassed >= 0 &&
        newest.i > shown
      ) {
        toast(newest);
        shown = newest.i;
      }
      if (!forward) shown = Math.min(shown, newest.i);
      lastPassed = passed.length;
    }

    const nearPipe = Math.abs(pt.x - PIPE_X) < 70;
    svg.classList.toggle("is-warning", nearPipe);
    danger.classList.toggle("is-on", nearPipe);
    zone.classList.toggle("is-on", inPoly(pt.x, pt.y, ZONE));
    hint.classList.toggle("is-gone", r > 0.04);
  };

  /* ---------- scroll → progress ---------- */
  const progress = () => {
    const vh = window.innerHeight;
    if (isDesktop()) {
      const rect = pin.getBoundingClientRect();
      return clamp(-rect.top / Math.max(1, rect.height - vh));
    }
    const rect = map.getBoundingClientRect();
    return clamp((vh - rect.top) / (vh + rect.height));
  };

  /* ---------- ambient traffic ---------- */
  let raf = 0;
  let running = false;
  let lastT = 0;
  const place = (g, x, y, rot) =>
    g.setAttribute(
      "transform",
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`,
    );
  const ambient = (now) => {
    const t = now / 1000;
    const dt = Math.min(0.05, t - lastT || 0);
    lastT = t;
    anchored.forEach((a, k) =>
      place(a.g, a.x, a.y, a.rot + Math.sin(t * 0.4 + k) * 4),
    );
    movers.forEach((m) => {
      let d;
      let flip = 0;
      if (m.swing) {
        const u = (Math.sin(t * 0.18 + m.t) + 1) / 2;
        d = u * m.len;
        flip = Math.cos(t * 0.18 + m.t) < 0 ? 180 : 0;
      } else {
        m.t = (m.t + dt * m.speed) % m.len;
        d = m.t;
      }
      const p = m.path.getPointAtLength(d);
      const q = m.path.getPointAtLength(Math.min(m.len, d + 1));
      const ang =
        (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 90 + flip;
      place(m.g, p.x, p.y, ang);
    });
    if (running) raf = requestAnimationFrame(ambient);
  };
  const start = () => {
    if (running || prefersReduced()) return;
    running = true;
    raf = requestAnimationFrame(ambient);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  ambient(0);
  draw(prefersReduced() ? 1 : remap(progress()), { force: true });
  onScroll(() => draw(prefersReduced() ? 1 : remap(progress())));
  onResize(() => {
    setPin();
    draw(lastR < 0 ? 0 : lastR, { force: true });
  });
  window.addEventListener("load", () => draw(lastR, { force: true }));
  new IntersectionObserver(([e]) =>
    e.isIntersecting ? start() : stop(),
  ).observe(section);

  return {
    refresh() {
      draw(lastR, { force: true });
    },
  };
}
