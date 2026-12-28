import { $, $$, clamp, onResize, prefersReduced } from "./core.js";
import { SHIPS } from "./ships.js";

/* Hero sea: illustrative AIS traffic behind the headline. One vessel is
   "tracked": its info card follows it, choosing the side that keeps the
   headline clear. Click (or Enter on) any vessel to track it instead.
   All vessel data is illustrative and labelled as such in the UI. */

const SVGNS = "http://www.w3.org/2000/svg";

/* Routes in normalised [0..1] coordinates of the hero's first screen.
   They keep to the strait in the upper half, clear of the land and of the
   headline along the bottom. Each one enters and leaves off-screen (the
   east of the strait, or the Java Sea to the north-west), so ships sail
   through without stopping or turning back. */
const VESSELS = [
  {
    name: "KM. DEMO MARITIME",
    mmsi: "525012345",
    type: "Cargo Ship",
    kind: "cargo",
    dest: "Jakarta",
    kn: 12.4,
    speed: 30,
    start: 0.22,
    route: [
      [1.08, 0.39],
      [0.8, 0.35],
      [0.55, 0.38],
      [0.32, 0.33],
      [0.18, 0.22],
      [0.12, 0.08],
      [0.1, -0.08],
    ],
  },
  {
    name: "DEMO TANKER 02",
    mmsi: "525012346",
    type: "Tanker",
    kind: "tanker",
    dest: "Banyuwangi",
    kn: 9.8,
    speed: 22,
    start: 0.35,
    route: [
      [0.04, -0.08],
      [0.08, 0.1],
      [0.16, 0.27],
      [0.32, 0.43],
      [0.56, 0.47],
      [0.8, 0.44],
      [1.08, 0.47],
    ],
  },
  {
    name: "DEMO FERRY 03",
    mmsi: "525012347",
    type: "Passenger",
    kind: "ferry",
    dest: "Probolinggo",
    kn: 14.1,
    speed: 34,
    start: 0.5,
    route: [
      [0.3, -0.08],
      [0.32, 0.1],
      [0.37, 0.24],
      [0.5, 0.32],
      [0.72, 0.29],
      [1.08, 0.25],
    ],
  },
  {
    name: "DEMO TUG 04",
    mmsi: "525012348",
    type: "Tug",
    kind: "tug",
    dest: "Gresik",
    kn: 7.2,
    speed: 18,
    start: 0.6,
    route: [
      [1.08, 0.28],
      [0.82, 0.3],
      [0.6, 0.27],
      [0.38, 0.3],
      [0.2, 0.24],
      [-0.08, 0.17],
    ],
  },
  {
    name: "DEMO FISHING 05",
    mmsi: "525012349",
    type: "Fishing",
    kind: "fishing",
    dest: "Lamongan",
    kn: 5.6,
    speed: 16,
    start: 0.4,
    route: [
      [1.08, 0.31],
      [0.95, 0.3],
      [0.88, 0.36],
      [0.92, 0.46],
      [1.08, 0.52],
    ],
  },
  // Out past the first screen; shown when exploring.
  {
    name: "DEMO BULK 06",
    mmsi: "525012350",
    type: "Bulk Carrier",
    kind: "cargo",
    dest: "Tanjung Perak",
    kn: 11.2,
    speed: 26,
    start: 0.1,
    extra: true,
    route: [
      [1.45, 0.88],
      [1.1, 0.82],
      [0.7, 0.9],
      [0.4, 0.84],
      [0.16, 0.62],
      [0.065, 0.46],
    ],
  },
  {
    name: "DEMO TANKER 07",
    mmsi: "525012351",
    type: "Tanker",
    kind: "tanker",
    dest: "Gresik",
    kn: 10.1,
    speed: 22,
    start: 0.45,
    extra: true,
    route: [
      [-0.45, 0.06],
      [-0.15, 0.1],
      [0.12, 0.16],
      [0.3, 0.12],
      [0.36, -0.45],
    ],
  },
  {
    name: "DEMO FISHING 08",
    mmsi: "525012352",
    type: "Fishing",
    kind: "fishing",
    dest: "Probolinggo",
    kn: 4.8,
    speed: 14,
    start: 0.3,
    extra: true,
    route: [
      [1.45, 0.62],
      [1.2, 0.56],
      [1.05, 0.66],
      [1.16, 0.84],
      [1.45, 0.78],
    ],
  },
];

/* A simplified chart of the Madura Strait in the same normalised
   coordinates: Madura along the top right, the Surabaya side of Java down
   the left edge, the strait in between. Names follow local charts. */
const MADURA = [
  [0.4, -0.45],
  [0.43, 0.12],
  [0.47, 0.19],
  [0.53, 0.215],
  [0.62, 0.2],
  [0.7, 0.225],
  [0.8, 0.205],
  [0.9, 0.225],
  [1.05, 0.21],
  [1.2, 0.23],
  [1.45, 0.2],
  [1.45, -0.45],
];
const JAVA = [
  [-0.45, 0.22],
  [-0.2, 0.25],
  [0.02, 0.29],
  [0.045, 0.33],
  [0.035, 0.38],
  [0.06, 0.43],
  [0.05, 0.49],
  [0.035, 0.57],
  [0.045, 0.68],
  [0.03, 0.82],
  [0.08, 1.12],
  [0.3, 1.16],
  [0.55, 1.13],
  [0.8, 1.17],
  [1.05, 1.14],
  [1.25, 1.18],
  [1.45, 1.16],
  [1.45, 1.45],
  [-0.45, 1.45],
];
/* Content reachable when the map is explored: the camera may pan this far
   outside the first screen (normalised units). */
const EXTENT = { x0: -0.4, x1: 1.4, y0: -0.4, y1: 1.4 };
const PLACES = [
  { x: 0.76, y: 0.16, text: "Pulau Madura", kind: "land" },
  { x: 0.55, y: 0.17, text: "Bangkalan", kind: "town", dot: [0.535, 0.195] },
  { x: 0.375, y: 0.215, text: "Kamal", kind: "town", dot: [0.462, 0.205] },
  { x: 0.075, y: 0.315, text: "Gresik", kind: "town", dot: [0.05, 0.32] },
  {
    x: 0.085,
    y: 0.455,
    text: "Tanjung Perak",
    kind: "port",
    dot: [0.062, 0.45],
  },
  { x: 0.075, y: 0.52, text: "Surabaya", kind: "town", dot: [0.052, 0.515] },
  { x: 0.6, y: 0.535, text: "Selat Madura", kind: "water" },
  // Beyond the first screen, seen when exploring.
  { x: 0.05, y: 0.05, text: "Laut Jawa", kind: "water", detail: true },
  {
    x: 1.15,
    y: 0.12,
    text: "Sampang",
    kind: "town",
    dot: [1.15, 0.2],
    detail: true,
  },
  {
    x: 0.12,
    y: 1.09,
    text: "Sidoarjo",
    kind: "town",
    dot: [0.1, 1.12],
    detail: true,
  },
  {
    x: 0.62,
    y: 1.09,
    text: "Pasuruan",
    kind: "town",
    dot: [0.6, 1.13],
    detail: true,
  },
  {
    x: 1.12,
    y: 1.1,
    text: "Probolinggo",
    kind: "town",
    dot: [1.1, 1.145],
    detail: true,
  },
  {
    x: -0.2,
    y: 0.32,
    text: "Lamongan",
    kind: "town",
    dot: [-0.22, 0.25],
    detail: true,
  },
];
/* Suramadu Bridge, a subsea pipeline and an anchorage: the things AIS ITS
   watches ships around. The bridge is part of the first screen; the rest
   appears when exploring. */
const BRIDGE = [
  [0.048, 0.375],
  [0.44, 0.135],
];
const PIPELINE = [
  [0.95, 0.225],
  [0.97, 0.5],
  [0.93, 0.8],
  [0.96, 1.15],
];
const ANCHORAGE = { x: 0.3, y: 0.72, r: 0.06 };

const PING_EVERY = 3;
const GAP = 14;
const SHIP_SCALE = 1.3;

/* Catmull-Rom through the points → smooth cubic Béziers. */
function smoothPath(pts) {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const el = (tag, attrs = {}, parent) => {
  const node = document.createElementNS(SVGNS, tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  parent?.appendChild(node);
  return node;
};

const overlap = (a, b) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export function initSea(getT) {
  const top = $("[data-hero-top]");
  const sea = $("[data-sea]", top);
  if (!sea) return { refresh() {} };
  const svg = $("[data-sea-svg]", sea);
  const card = $("[data-sea-card]", top);
  const fields = Object.fromEntries(
    $$("[data-sea]", card).map((n) => [n.dataset.sea, n]),
  );
  const textEls = $$("[data-hero-text]", top);

  let w = 0;
  let h = 0;
  let boundsTop = 0;
  /* Camera: everything on the chart lives in one group that can be panned
     and zoomed (see seaExplore.js). The card, its leader line and anchor
     stay in screen space, so ship positions are converted through it. */
  const camera = { x: 0, y: 0, k: 1 };
  let exploring = false;
  const cam = el("g", { class: "sea__cam" }, svg);
  const bg = el("g", { class: "sea__bg" }, cam);
  const lanes = el("g", { class: "sea__lanes" }, cam);
  const ping = el("circle", { class: "sea__ping", r: 10 }, cam);
  const fleet = el("g", { class: "sea__fleet" }, cam);
  const leader = el("line", { class: "sea__leader" }, svg);
  const anchor = el("circle", { class: "sea__anchor", r: 3.5 }, svg);
  const screenPt = (s) => ({
    x: s.pt.x * camera.k + camera.x,
    y: s.pt.y * camera.k + camera.y,
  });

  const ships = VESSELS.map((v, i) => {
    const g = el(
      "g",
      {
        class: `vessel${v.extra ? " is-extra" : ""}`,
        tabindex: "0",
        role: "button",
      },
      fleet,
    );
    const wake = el("polyline", { class: "vessel__wake" }, g);
    const body = el("g", { class: "vessel__body" }, g);
    const art = SHIPS[v.kind];
    const len = art.len * SHIP_SCALE;
    el("circle", { class: "vessel__hit", r: len / 2 + 6 }, body);
    const drawing = el("g", { class: "vessel__art" }, body);
    drawing.innerHTML = `<g transform="scale(${SHIP_SCALE})">${art.svg}</g>`;
    wake.style.strokeWidth = `${Math.max(3, art.beam * SHIP_SCALE * 0.7)}px`;
    const path = el(
      "path",
      { class: `sea__lane${v.extra ? " is-extra" : ""}` },
      lanes,
    );
    const ship = {
      ...v,
      i,
      g,
      wake,
      body,
      path,
      len,
      L: 1,
      s: 0,
      pt: { x: -99, y: -99 },
      bearing: 0,
    };
    const pick = () => track(i, true);
    g.addEventListener("click", pick);
    g.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pick();
      }
    });
    return ship;
  });

  /* ---------- layout ---------- */
  const drawBackground = () => {
    bg.innerHTML = "";
    const step = 64;
    for (let x = step; x < w; x += step)
      el("line", { x1: x, y1: 0, x2: x, y2: h, class: "sea__grid" }, bg);
    for (let y = step; y < h; y += step)
      el("line", { x1: 0, y1: y, x2: w, y2: y, class: "sea__grid" }, bg);
    // Depth contours: gentle waves across the chart.
    [0.3, 0.55, 0.78].forEach((f, k) => {
      const pts = [];
      for (let x = -20; x <= w + 20; x += 40)
        pts.push([x, h * f + Math.sin(x / 140 + k * 2) * 18]);
      el("path", { d: smoothPath(pts), class: "sea__contour" }, bg);
    });
    // Coastlines and place names.
    const poly = (pts) =>
      `M${pts.map(([x, y]) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`).join("L")}Z`;
    const t = getT().seaMap;
    const P = ([x, y]) => [x * w, y * h];
    el(
      "path",
      { d: smoothPath(PIPELINE.map(P)), class: "sea__pipe is-detail" },
      bg,
    );
    const pipeLabel = el(
      "text",
      { x: 0.975 * w, y: 0.62 * h, class: "sea__note is-detail" },
      bg,
    );
    pipeLabel.textContent = t.pipeline;
    el(
      "circle",
      {
        cx: ANCHORAGE.x * w,
        cy: ANCHORAGE.y * h,
        r: ANCHORAGE.r * Math.min(w, h) * 1.6,
        class: "sea__anchorage is-detail",
      },
      bg,
    );
    const anchorLabel = el(
      "text",
      {
        x: ANCHORAGE.x * w,
        y: ANCHORAGE.y * h + 4,
        class: "sea__note sea__note--center is-detail",
      },
      bg,
    );
    anchorLabel.textContent = t.anchorage;
    el("path", { d: poly(MADURA), class: "sea__land" }, bg);
    el("path", { d: poly(JAVA), class: "sea__land" }, bg);
    const [b0, b1] = BRIDGE.map(P);
    el(
      "line",
      { x1: b0[0], y1: b0[1], x2: b1[0], y2: b1[1], class: "sea__bridge" },
      bg,
    );
    const bridgeLabel = el(
      "text",
      {
        x: (b0[0] + b1[0]) / 2,
        y: (b0[1] + b1[1]) / 2 - 8,
        class: "sea__note sea__note--center",
        transform: `rotate(${((Math.atan2(b1[1] - b0[1], b1[0] - b0[0]) * 180) / Math.PI).toFixed(1)} ${((b0[0] + b1[0]) / 2).toFixed(1)} ${((b0[1] + b1[1]) / 2).toFixed(1)})`,
      },
      bg,
    );
    bridgeLabel.textContent = t.bridge;
    // Place names that would sit under the headline on short screens are
    // left out (with their dots) rather than colliding with it.
    const textBoxes = textRects(sea.getBoundingClientRect());
    const hitsText = (b) =>
      textBoxes.some(
        (r) => overlap({ x: b.x, y: b.y, w: b.width, h: b.height }, r) > 0,
      );
    PLACES.forEach((p) => {
      const t = el(
        "text",
        {
          x: (p.x * w).toFixed(1),
          y: (p.y * h).toFixed(1),
          class: `sea__place is-${p.kind}${p.detail ? " is-detail" : ""}`,
        },
        bg,
      );
      t.textContent = p.text;
      // The strait's name matters most: lift it clear before giving up.
      for (
        let lift = 1;
        p.kind === "water" && lift <= 6 && hitsText(t.getBBox());
        lift++
      )
        t.setAttribute("y", ((p.y - lift * 0.03) * h).toFixed(1));
      if (!p.detail && hitsText(t.getBBox())) {
        t.remove();
        return;
      }
      if (p.dot)
        el(
          "circle",
          {
            cx: (p.dot[0] * w).toFixed(1),
            cy: (p.dot[1] * h).toFixed(1),
            r: p.kind === "port" ? 4.5 : 2.5,
            class: `sea__place-dot is-${p.kind}${p.detail ? " is-detail" : ""}`,
          },
          bg,
        );
    });
  };

  const layout = () => {
    const r = sea.getBoundingClientRect();
    w = Math.round(r.width);
    h = Math.round(r.height);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    const nav = document.querySelector("[data-navbar]");
    const pinnedUnderNav = r.top + window.scrollY < 40;
    boundsTop = pinnedUnderNav ? (nav?.offsetHeight || 88) + 8 : 8;
    drawBackground();
    ships.forEach((s) => {
      const keep = s.L > 1 ? s.s / s.L : s.start;
      s.path.setAttribute(
        "d",
        smoothPath(s.route.map(([x, y]) => [x * w, y * h])),
      );
      s.L = s.path.getTotalLength();
      s.s = keep * s.L;
    });
  };

  /* ---------- tracking + card ---------- */
  let tracked = 0;
  let slot = -1;
  let cardX = 0;
  let cardY = 0;
  let placed = false;
  let pingClock = 0;
  let sinceUpdate = 1;

  const onScreen = (s, m = 24) => {
    if (s.extra && !exploring) return false;
    const p = screenPt(s);
    return p.x > m && p.x < w - m && p.y > boundsTop && p.y < h - m;
  };

  let open = true;

  const setOpen = (value) => {
    open = value;
    card.classList.toggle("is-in", value);
    card.setAttribute("aria-hidden", String(!value));
    svg.classList.toggle("is-idle", !value);
    ships.forEach((s) => {
      const on = value && s.i === tracked;
      s.g.classList.toggle("is-tracked", on);
      s.g.setAttribute("aria-pressed", String(on));
    });
  };

  function track(i, byUser = false) {
    const reopen = byUser && !open;
    if (i === tracked && placed && !reopen) return;
    tracked = i;
    slot = -1;
    ships.forEach((s) => s.g.classList.toggle("is-tracked", s.i === i));
    ships.forEach((s) => s.g.setAttribute("aria-pressed", String(s.i === i)));
    card.classList.remove("is-switching");
    void card.offsetWidth;
    card.classList.add("is-switching");
    if (byUser) pingClock = PING_EVERY; // fresh ping on manual pick
    sinceUpdate = 1;
    if (reopen) {
      placed = false; // jump straight to the newly picked vessel
      setOpen(true);
    }
  }

  const labels = () => {
    const t = getT();
    ships.forEach((s) =>
      s.g.setAttribute("aria-label", `${t.seaCard.track}: ${s.name}`),
    );
  };

  const fmtPos = (s) => {
    const lon = 112.55 + (s.pt.x / w) * 0.5;
    const lat = 6.95 + (s.pt.y / h) * 0.35;
    return `${lat.toFixed(4)}° S, ${lon.toFixed(4)}° E`;
  };

  const writeCard = (s, time) => {
    const kn = s.kn + Math.sin(time * 0.45 + s.i) * 0.2;
    fields.name.textContent = s.name;
    fields.mmsi.textContent = s.mmsi;
    fields.type.textContent = s.type;
    fields.destination.textContent = s.dest;
    fields.speed.textContent = `${kn.toFixed(1)} kn`;
    fields.course.textContent = `${String(Math.round(s.bearing) % 360).padStart(3, "0")}°`;
    fields.position.textContent = fmtPos(s);
  };

  const textRects = (seaRect) =>
    (exploring ? [] : textEls).map((n) => {
      const r = n.getBoundingClientRect();
      return {
        x: r.left - seaRect.left - 12,
        y: r.top - seaRect.top - 8,
        w: r.width + 24,
        h: r.height + 16,
      };
    });

  const placeCard = (s, dt, seaRect) => {
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    // Never let the card drop below the visible fold.
    const bottom = Math.min(h, window.innerHeight - seaRect.top) - ch - 8;
    const { x, y } = screenPt(s);
    const len = s.len * camera.k;
    const GAPS = GAP + len / 2;
    const cands = [
      [x + GAPS, y + GAPS],
      [x + GAPS, y - GAPS - ch],
      [x - GAPS - cw, y + GAPS],
      [x - GAPS - cw, y - GAPS - ch],
      [x - cw / 2, y - GAPS - ch - 8],
      [x - cw / 2, y + GAPS + 8],
    ];
    const rects = textRects(seaRect);
    const scored = cands.map(([cx, cy]) => {
      const bx = clamp(cx, 8, w - cw - 8);
      const by = clamp(cy, boundsTop, Math.max(boundsTop, bottom));
      const box = { x: bx, y: by, w: cw, h: ch };
      const hit = rects.reduce((a, r) => a + overlap(box, r), 0);
      const shift = Math.abs(bx - cx) + Math.abs(by - cy);
      const covers =
        overlap(box, {
          x: x - len / 2,
          y: y - len / 2,
          w: len,
          h: len,
        }) > 0
          ? 4e4
          : 0;
      return { bx, by, score: hit * 3 + shift * 40 + covers };
    });
    let best = scored.reduce(
      (b, c, i) => (c.score < scored[b].score ? i : b),
      0,
    );
    // Hysteresis: only change sides when it's clearly better.
    if (slot >= 0 && scored[slot].score <= scored[best].score + 6000)
      best = slot;
    slot = best;
    const target = scored[best];
    if (!placed) {
      cardX = target.bx;
      cardY = target.by;
      placed = true;
    } else {
      const k = 1 - Math.exp(-dt * 7);
      cardX += (target.bx - cardX) * k;
      cardY += (target.by - cardY) * k;
    }
    card.style.transform = `translate3d(${cardX.toFixed(1)}px, ${cardY.toFixed(1)}px, 0)`;

    // Leader line from ship to the nearest point on the card's edge.
    const nx = clamp(x, cardX, cardX + cw);
    const ny = clamp(y, cardY, cardY + ch);
    leader.setAttribute("x1", x.toFixed(1));
    leader.setAttribute("y1", y.toFixed(1));
    leader.setAttribute("x2", nx.toFixed(1));
    leader.setAttribute("y2", ny.toFixed(1));
    anchor.setAttribute("cx", nx.toFixed(1));
    anchor.setAttribute("cy", ny.toFixed(1));
  };

  /* ---------- motion ----------
     Every route starts and ends off-screen, so vessels sail straight
     through and the loop back to the start is never seen. */
  const advance = (s, dt) => {
    s.s += s.speed * dt;
    if (s.s > s.L) s.s -= s.L;
    const p = s.path.getPointAtLength(s.s);
    const a = s.path.getPointAtLength(Math.min(s.L, s.s + 2));
    const b = s.path.getPointAtLength(Math.max(0, s.s - 2));
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    s.pt = p;
    s.bearing = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    const rot = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    s.body.setAttribute(
      "transform",
      `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${rot.toFixed(1)})`,
    );
    const pts = [];
    for (let d = 0; d <= 90; d += 10) {
      const q = s.path.getPointAtLength(Math.max(0, s.s - s.len / 2 - d));
      pts.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);
    }
    s.wake.setAttribute("points", pts.join(" "));
  };

  const pickNext = () => {
    // Prefer a vessel that just entered the screen, so the card can follow it longest.
    const visible = ships.filter((s) => s.i !== tracked && onScreen(s, 60));
    if (!visible.length) return;
    visible.sort((a, b) => a.s / a.L - b.s / b.L);
    track(visible[0].i);
  };

  let time = 0;
  let last = 0;
  let raf = 0;
  let running = false;

  const frame = (now, dtOverride) => {
    const dt = dtOverride ?? Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    time += dt;
    ships.forEach((s) => advance(s, dt));

    if (!open) {
      if (running) raf = requestAnimationFrame(frame);
      return;
    }
    const s = ships[tracked];
    if (!onScreen(s, 4) && placed) pickNext();
    const cur = ships[tracked];

    sinceUpdate += dt;
    if (sinceUpdate > 0.25) {
      writeCard(cur, time);
      sinceUpdate = 0;
    }
    pingClock += dt;
    if (pingClock >= PING_EVERY) {
      pingClock = 0;
      ping.classList.remove("is-on");
      void ping.getBBox();
      ping.classList.add("is-on");
    }
    fields.ago.textContent = `${Math.floor(pingClock)} s`;
    ping.setAttribute("cx", cur.pt.x.toFixed(1));
    ping.setAttribute("cy", cur.pt.y.toFixed(1));

    placeCard(cur, dt, sea.getBoundingClientRect());
    if (running) raf = requestAnimationFrame(frame);
  };

  const start = () => {
    if (running || prefersReduced()) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };

  layout();
  labels();
  track(0);
  ships.forEach((s) => advance(s, 0));
  frame(0, 0);

  onResize(() => {
    layout();
    ships.forEach((s) => advance(s, 0));
    placed = false;
    frame(last, 0);
  });
  window.addEventListener("load", () => {
    layout();
    frame(last, 0);
  });

  // Card enters shortly after the page settles.
  setTimeout(
    () => open && card.classList.add("is-in"),
    prefersReduced() ? 0 : 700,
  );

  /* Close: × button, Escape, or a click anywhere outside the card that
     isn't on a vessel. Clicking any vessel opens the card again. */
  const close = () => open && setOpen(false);
  $("[data-sea-close]", card).addEventListener("click", (e) => {
    e.stopPropagation();
    close();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest(".vessel") || e.target.closest("[data-sea-card]"))
      return;
    close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();
  });

  if (prefersReduced()) {
    // Static snapshot; picking a vessel still moves the card to it.
    ships.forEach((s) => s.g.addEventListener("click", () => frame(0, 0)));
  } else {
    const io = new IntersectionObserver(([e]) =>
      e.isIntersecting ? start() : stop(),
    );
    io.observe(top);
    document.addEventListener("visibilitychange", () =>
      document.hidden ? stop() : start(),
    );
  }

  const applyCamera = () => {
    cam.setAttribute(
      "transform",
      `translate(${camera.x.toFixed(1)} ${camera.y.toFixed(1)}) scale(${camera.k.toFixed(4)})`,
    );
    svg.style.setProperty("--zoom", camera.k.toFixed(3));
    if (!running) frame(last, 0);
  };

  return {
    refresh() {
      labels();
      drawBackground();
      writeCard(ships[tracked], time);
    },
    /* Used by seaExplore.js. */
    size: () => ({ w, h }),
    extent: EXTENT,
    camera,
    setCamera(next) {
      Object.assign(camera, next);
      applyCamera();
    },
    setExploring(on) {
      exploring = on;
      svg.classList.toggle("is-exploring", on);
      slot = -1;
      if (!on && ships[tracked].extra) pickNext();
      if (!running) frame(last, 0);
    },
  };
}
