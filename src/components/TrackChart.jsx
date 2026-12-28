/* Illustrative chart of the Madura Strait approach to Surabaya.
   Projection: x = (lon - 112.60) * 1500, y = (-lat - 7.00) * 1489.
   Shapes run past the 1200×700 frame so the camera can pan and zoom.
   The route, ships, pings and buoys are animated by modules/track.js. */

const ROUTE =
  "M1160 566C1000 548 880 500 740 470S480 404 340 352 240 300 210 304";
const MADURA =
  "M-300 -400H1600V262C1400 268 1300 272 1200 268C1100 264 1050 274 960 266C880 259 800 272 720 268C640 264 600 258 560 262C480 270 440 262 400 266C340 270 300 256 262 250C230 245 205 240 188 232C172 224 160 200 150 182C140 166 120 160 100 162C60 166 20 150 -20 140C-120 112 -200 100 -300 96Z";
const JAVA =
  "M-300 1100V280C-200 270 -80 262 0 258C50 255 80 244 100 238C125 232 140 246 150 262C162 282 180 300 200 312C222 324 240 332 252 350C266 372 272 410 280 450C290 500 300 540 318 590C336 640 350 700 362 760L400 1100Z";

const verticals = Array.from({ length: 9 }, (_, i) => i * 150);
const horizontals = [149, 298, 447, 596];

export function TrackChart() {
  return (
    <svg
      className="track__svg"
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Illustrative vessel route through the Madura Strait to Tanjung Perak, Surabaya"
      data-track-svg
    >
      <defs>
        <linearGradient id="trk-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3eff7" />
          <stop offset="1" stopColor="#d2e5f2" />
        </linearGradient>
        <pattern
          id="trk-hatch"
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="8"
            stroke="#1f7ab0"
            strokeWidth="1"
            opacity=".18"
          />
        </pattern>
      </defs>
      <rect
        x="-600"
        y="-400"
        width="2400"
        height="1500"
        fill="url(#trk-water)"
      />
      <g className="trk__grat">
        {verticals.map((x) => (
          <line key={`v${x}`} x1={x} y1="-200" x2={x} y2="900" />
        ))}
        {horizontals.map((y) => (
          <line key={`h${y}`} x1="-400" y1={y} x2="1600" y2={y} />
        ))}
      </g>
      <g className="trk__depth">
        <path d="M-300 300C0 292 160 286 330 318S600 378 760 398 1100 428 1500 438" />
        <path d="M380 382C540 420 700 446 860 462S1200 488 1500 498" />
        <path d="M300 468C450 520 600 556 760 596S1100 636 1500 648" />
        <text x="1010" y="420">
          10 m
        </text>
        <text x="1060" y="482">
          20 m
        </text>
        <text x="980" y="622">
          10 m
        </text>
      </g>
      <path className="trk__land" d={MADURA} />
      <path className="trk__land" d={JAVA} />
      <g className="trk__labels">
        <text x="760" y="150" className="is-land">
          MADURA
        </text>
        <text x="40" y="430" className="is-land">
          JAVA
        </text>
        <text x="96" y="362" className="is-town">
          SURABAYA
        </text>
        <text x="6" y="292" className="is-town">
          GRESIK
        </text>
        <text x="168" y="214" className="is-town">
          KAMAL
        </text>
        <text x="860" y="352" className="is-water">
          SELAT MADURA
        </text>
      </g>
      <path
        className="trk__zone"
        data-geofence-zone
        d="M140 262L330 270L350 340L248 352L150 330Z"
      />
      <text className="trk__zone-label" x="146" y="256">
        PORT ZONE
      </text>
      <circle className="trk__anchorage" cx="470" cy="330" r="48" />
      <text className="trk__small" x="430" y="274">
        ANCHORAGE
      </text>
      <path
        className="trk__pipe"
        d="M700 266C705 380 690 520 712 700S716 800 712 860"
      />
      <text className="trk__small trk__small--navy" x="716" y="640">
        SUBSEA PIPELINE
      </text>
      <circle className="trk__danger" data-danger cx="703" cy="470" r="46" />
      <g className="trk__bridge">
        <line x1="262" y1="362" x2="300" y2="256" />
        <text x="292" y="318">
          SURAMADU
        </text>
      </g>
      <g data-buoys></g>
      <path className="trk__route-ghost" d={ROUTE} />
      <path className="trk__route" data-route d={ROUTE} />
      <g data-pings></g>
      <g data-traffic></g>
      <g className="trk__port">
        <circle cx="210" cy="304" r="9" />
        <circle cx="210" cy="304" r="3.5" className="core" />
        <text x="172" y="290" className="trk__small trk__small--brand">
          TANJUNG PERAK
        </text>
      </g>
      <g className="trk__ship" data-ship></g>
    </svg>
  );
}
