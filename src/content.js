/* Static content shared by templates and behaviours: contact details,
   navigation order, media assets and the illustrative demo vessel. */

import logo from "./assets/img/logo-aisits.png";
import liveTracking from "./assets/img/01-live-tracking.png";
import ews from "./assets/img/03-ews.png";
import geofencing from "./assets/img/geofancing.png";
import trackmap from "./assets/img/trackmap.png";
import heatmap from "./assets/img/heatmap.png";
import speed from "./assets/img/speedMonitoring.png";
import weather from "./assets/img/08-weather.png";
import waveVideo from "./assets/video/copernicus-wave.webm";
import windVideo from "./assets/video/copernicus-wind.webm";
import windyVideo from "./assets/video/windymap-wind.webm";
import wavePoster from "./assets/img/screencast-copernicus-wave.jpg";
import windPoster from "./assets/img/screencast-copernicus-wind.jpg";
import windyPoster from "./assets/img/screencast-windymap-wind.jpg";
import stackLive from "./assets/img/stack/live.jpg";
import stackEws from "./assets/img/stack/ews.jpg";
import stackGeofence from "./assets/img/stack/geofence.jpg";
import stackTrack from "./assets/img/stack/track.jpg";
import stackHeatmap from "./assets/img/stack/heatmap.jpg";
import stackWeather from "./assets/img/stack/weather.jpg";

export { logo };

export const EMAIL = "aisits@its.ac.id";
export const YOUTUBE =
  "https://www.youtube-nocookie.com/embed/cgE5S2BUTdA?rel=0";

/* Section ids in page order; drives the navbar, mobile menu and footer. */
export const NAV = [
  "home",
  "about",
  "workflow",
  "track",
  "features",
  "faq",
  "contact",
];

/* Illustrative vessel shown in the live-track card. */
export const DEMO_VESSEL = {
  name: "KM. DEMO MARITIME",
  mmsi: "525012345",
  type: "Cargo Ship",
};

/* Every item the lightbox can show, in the order of
   fitur.items (7 screenshots) followed by fitur.screencasts (3 videos). */
const SCREENSHOTS = [
  liveTracking,
  ews,
  geofencing,
  trackmap,
  heatmap,
  speed,
  weather,
];
const SCREENCASTS = [
  { video: waveVideo, poster: wavePoster },
  { video: windVideo, poster: windPoster },
  { video: windyVideo, poster: windyPoster },
];

export const FEATURE_MEDIA = [
  ...SCREENSHOTS.map((image, i) => ({ key: `fitur.items.${i}`, image })),
  ...SCREENCASTS.map((s, i) => ({
    key: `fitur.screencasts.${i}`,
    image: s.poster,
    video: s.video,
  })),
];

/* Feature stack: a cropped close-up per feature, plus the FEATURE_MEDIA
   index its full-size screenshot opens in the lightbox. */
export const STACK = [
  { image: stackLive, media: 0 },
  { image: stackEws, media: 1 },
  { image: stackGeofence, media: 2 },
  { image: stackTrack, media: 3 },
  { image: stackHeatmap, media: 4 },
  { image: stackWeather, media: 6 },
];
