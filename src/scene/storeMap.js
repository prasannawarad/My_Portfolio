/**
 * The lower 48 states seen at an angle, like a map on a table, with data flying in from the stores.
 * The stores are placed at random: the real part is the number of characters (see chapters.js).
 */
import { grey } from './pictures';

/** The coast and borders as longitude and latitude, clockwise from Washington State. */
const OUTLINE = [
  -124.7, 48.4, -123.1, 48.2, -122.8, 49, -116, 49, -109, 49, -102, 49, -95.2, 49, -94.6, 48.7, -93, 48.6, -91.4, 48.1, -89.6, 48,
  -92.1, 46.7, -90.8, 46.9, -90.4, 46.5, -87.9, 47.5, -88.4, 46.9, -87.4, 46.5, -85, 46.7, -84.4, 46.5, -84, 46, -86, 45.9, -87, 45.7,
  -87.6, 45.1, -88, 44.5, -87, 45.2, -87.5, 44.3, -87.9, 43, -87.6, 41.8, -87.2, 41.6, -86.3, 42.4, -86.5, 43.9, -86.2, 44.7, -85, 45.4,
  -84.7, 45.8, -83.5, 45.3, -83.3, 44.3, -83.9, 43.6, -83, 44.1, -82.4, 43, -83.1, 42.2, -83.4, 41.7, -81.7, 41.5, -80.1, 42.2, -78.9, 42.8,
  -79, 43.3, -76.5, 43.5, -76.2, 44, -74.7, 45, -71.5, 45, -70.4, 45.8, -70, 46.7, -69.2, 47.4, -68.3, 47.4, -67.8, 47.1, -67.8, 45.7,
  -67, 44.8, -69, 44.1, -70.2, 43.6, -70.6, 42.7, -71, 42.3, -70.5, 41.8, -70.1, 42.1, -70, 41.6, -71.4, 41.4, -73.6, 40.9, -72, 41,
  -74, 40.5, -74.1, 39.7, -74.9, 38.9, -75.5, 39.5, -75.1, 38.6, -75.9, 37.2, -76.1, 39.2, -76.4, 38.1, -76.3, 37, -75.5, 35.2, -76.5, 34.6,
  -77.9, 33.9, -79.2, 33.2, -81, 32, -81.4, 30.5, -80.5, 28.4, -80, 26.8, -80.3, 25.3, -81.1, 25.1, -81.8, 26.1, -82.7, 27.8, -82.7, 28.8,
  -84, 30.1, -85.2, 29.7, -86.3, 30.4, -88.1, 30.3, -89.6, 30.2, -89.2, 29.1, -90.2, 29.1, -92.2, 29.5, -94, 29.7, -95.9, 28.6, -97.2, 27.7,
  -97.2, 26, -99.1, 26.4, -99.5, 27.5, -101, 29.4, -102.3, 29.9, -103.2, 29, -104.5, 29.6, -106.5, 31.8, -108.2, 31.8, -108.2, 31.3,
  -111.1, 31.3, -114.8, 32.5, -117.1, 32.5, -118.4, 33.8, -120.5, 34.5, -121.9, 36.6, -123, 38, -124.4, 40.4, -124.2, 42, -124.5, 42.8,
  -124, 46.2,
];
/** How far the map leans back: TILT is what's left of its height, LEAN how far things rise off it. */
const TILT = 0.86;
const LEAN = Math.sqrt(1 - TILT * TILT);
/** Dollar General's home is near Nashville, Tennessee. */
const HOME = flat(-86.7, 36.3);

/** Albers projection, the one most US maps use. Sizes come out in fractions of the Earth's radius. */
function flat(longitude, latitude) {
  const rad = Math.PI / 180;
  const n = (Math.sin(29.5 * rad) + Math.sin(45.5 * rad)) / 2;
  const c = Math.cos(29.5 * rad) ** 2 + 2 * n * Math.sin(29.5 * rad);
  const reach = (at) => Math.sqrt(c - 2 * n * Math.sin(at * rad)) / n;
  const turn = n * (longitude + 96) * rad;
  return [reach(latitude) * Math.sin(turn), reach(38) - reach(latitude) * Math.cos(turn)];
}

const BORDER = [];
for (let i = 0; i < OUTLINE.length; i += 2) BORDER.push(flat(OUTLINE[i], OUTLINE[i + 1]));

function isOnLand([x, y]) {
  let inside = false;
  BORDER.forEach(([x1, y1], i) => {
    const [x2, y2] = BORDER.at(i - 1);
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
  });
  return inside;
}

/** Evenly scattered and the same on every visit: the golden ratio never lands twice in one place. */
const STORES = Array.from({ length: 900 }, (_, i) => [((i * 0.618034) % 1) * 0.76 - 0.38, ((i * 0.754878) % 1) * 0.48 - 0.24]).filter(isOnLand);
const SENDERS = STORES.filter((_, i) => i % 24 === 0);

export function storeMap(ctx, width, height, time) {
  const scale = Math.min(width / 0.82, height / (0.5 * TILT + 0.06 * LEAN));
  const centre = [width * 0.5, height * (0.5 + 0.06 * LEAN)];
  /** From a place on the map, and a height above it, to a place in the block. */
  const project = ([x, y], up = 0) => {
    const near = 1 / (1 + y * LEAN * 0.35);
    return [centre[0] + x * scale * near, centre[1] - (y * TILT + up * LEAN) * scale * near];
  };

  const land = new Path2D();
  BORDER.forEach((point) => land.lineTo(...project(point)));
  land.closePath();
  ctx.fillStyle = grey(0.42);
  ctx.fill(land);
  ctx.strokeStyle = grey(0.7);
  ctx.lineWidth = 1.4;
  ctx.stroke(land);

  STORES.forEach((store, i) => {
    const [x, y] = project(store);
    ctx.fillStyle = grey(0.66 + 0.24 * Math.sin(time * 1.7 + i * 2.4));
    ctx.fillRect(x - 0.6, y - 0.8, 1.2, 1.6);
  });

  ctx.lineCap = 'round';
  SENDERS.forEach((from, i) => {
    const distance = Math.hypot(from[0] - HOME[0], from[1] - HOME[1]);
    const steps = 6 + Math.round(distance * 80);
    const at = (t) => project([from[0] + (HOME[0] - from[0]) * t, from[1] + (HOME[1] - from[1]) * t], Math.sin(t * Math.PI) * distance * 0.3);
    const sent = (time * 0.3 + i * 0.377) % 1.6;
    for (let step = 0; step < steps; step += 1) {
      const behind = sent - step / steps;
      const light = behind > 0 && behind < 0.6 ? 1 - behind / 0.6 : 0;
      if (!light) continue;
      ctx.strokeStyle = grey(0.6 + 0.4 * light);
      ctx.lineWidth = 1.1 + 1.7 * light;
      ctx.beginPath();
      ctx.moveTo(...at(step / steps));
      ctx.lineTo(...at((step + 1) / steps));
      ctx.stroke();
    }
  });

  const [x, y] = project(HOME);
  const pulse = (time * 0.8) % 1;
  ctx.fillStyle = grey(1);
  ctx.beginPath();
  ctx.ellipse(x, y, height * 0.028, height * 0.028 * TILT, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = grey(1 - pulse * 0.6);
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.ellipse(x, y, height * (0.03 + 0.08 * pulse), height * (0.03 + 0.08 * pulse) * TILT, 0, 0, Math.PI * 2);
  ctx.stroke();
}
