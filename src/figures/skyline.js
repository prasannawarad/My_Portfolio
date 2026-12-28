/**
 * Draws an index of documents as a city at night: a tower for each document, a character for each
 * passage. A search is a light from above, and the passages it finds are the windows it lights.
 */
import { prefersReducedMotion } from '../utils/motion';
import { accentRgb } from '../utils/theme';

const SHAPE = 0.6; // a character's width over its height
const HEADROOM = 0.13; // sky above the tallest tower, as a share of the height
const DARK = '#2c5059';
const LIT = '#6fa3b0';
const BRIGHT = '#fff3c4';
const SWEEP_MS = 850;

const ease = (t) => 1 - (1 - t) ** 3;

export function startSkyline(canvas, towers) {
  const ctx = canvas.getContext('2d');
  const still = prefersReducedMotion();
  const tallest = Math.max(...towers.map((tower) => tower.letters.length));
  let size = { width: 0, height: 0, ratio: 1 };
  let cell = null;
  let columns = 0;
  let layers = {};
  let shown = { hits: [], routed: false };
  let startedAt = 0;
  let frame = 0;

  const left = (index) => (index + 0.5) * (size.width / towers.length) - (columns * cell.width) / 2;

  /** Where one passage is drawn. The top floor is the one that isn't full. */
  const place = (index, position) => {
    const { length } = towers[index].letters;
    const slot = position + ((columns - (length % columns)) % columns);
    const floors = Math.ceil(length / columns);
    return {
      x: left(index) + ((slot % columns) + 0.5) * cell.width,
      y: size.height - (floors - Math.floor(slot / columns) - 0.5) * cell.height,
    };
  };

  const paintTowers = (color) => {
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const paint = layer.getContext('2d');
    paint.scale(size.ratio, size.ratio);
    paint.font = `700 ${cell.height * 0.98}px "JetBrains Mono", monospace`;
    paint.textAlign = 'center';
    paint.textBaseline = 'middle';
    paint.fillStyle = color;
    towers.forEach(({ letters }, index) => {
      [...letters].forEach((letter, position) => {
        const { x, y } = place(index, position);
        paint.fillText(letter, x, y);
      });
    });
    return layer;
  };

  const drawBeam = (from, to, reach, gold) => {
    const x = from.x + (to.x - from.x) * reach;
    const y = from.y + (to.y - from.y) * reach;
    const spread = Math.max(4, cell.width * 1.6) * reach;
    const light = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
    light.addColorStop(0, `rgba(${gold}, 0.6)`);
    light.addColorStop(1, `rgba(${gold}, 0.16)`);
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.moveTo(from.x - 1, from.y);
    ctx.lineTo(x - spread, y);
    ctx.lineTo(x + spread, y);
    ctx.lineTo(from.x + 1, from.y);
    ctx.fill();
  };

  const draw = (progress) => {
    const { width, height, ratio } = size;
    const gold = accentRgb().map((channel) => Math.round(channel * 255)).join();
    const column = width / towers.length;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(layers.dark, 0, 0, width, height);

    const reached = new Set(shown.hits.map(([index]) => index));
    ctx.globalAlpha = progress;
    reached.forEach((index) => {
      ctx.drawImage(layers.lit, index * column * ratio, 0, column * ratio, height * ratio, index * column, 0, column, height);
    });
    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = 'lighter';
    const reach = ease(Math.min(1, progress / 0.7));
    const spots = shown.hits.map(([index, position]) => place(index, position));
    spots.forEach((spot, i) => {
      const x = shown.routed ? (shown.hits[i][0] + 0.5) * column : width / 2;
      drawBeam({ x, y: 0 }, spot, reach, gold);
    });
    ctx.globalCompositeOperation = 'source-over';

    const glow = Math.max(0, (progress - 0.6) / 0.4);
    if (!glow) return;
    const pane = { width: Math.max(6, cell.width * 1.7), height: Math.max(9, cell.height * 1.5) };
    ctx.globalAlpha = glow;
    ctx.shadowColor = `rgb(${gold})`;
    ctx.shadowBlur = 16 * ratio;
    ctx.fillStyle = BRIGHT;
    spots.forEach(({ x, y }) => {
      ctx.fillRect(x - pane.width / 2, Math.min(y, height - pane.height / 2) - pane.height / 2, pane.width, pane.height);
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  };

  const step = (now) => {
    const progress = still ? 1 : Math.min(1, (now - startedAt) / SWEEP_MS);
    draw(progress);
    if (progress < 1) frame = requestAnimationFrame(step);
  };
  const sweep = () => {
    cancelAnimationFrame(frame);
    startedAt = performance.now();
    if (cell) frame = requestAnimationFrame(step);
  };

  const measure = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(3, window.devicePixelRatio || 1);
    size = { width, height, ratio };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    // As many characters across as make the tallest tower exactly fill the space.
    const across = (width / towers.length) * 0.82;
    const tall = height * (1 - HEADROOM);
    columns = Math.max(4, Math.ceil(Math.sqrt((tallest * across) / (SHAPE * tall))));
    cell = { width: across / columns, height: tall / Math.ceil(tallest / columns) };
    layers = { dark: paintTowers(DARK), lit: paintTowers(LIT) };
    cancelAnimationFrame(frame);
    draw(1);
  };

  const redraw = () => cell && draw(1);
  const observer = new ResizeObserver(measure);
  observer.observe(canvas);
  document.fonts?.load('700 10px "JetBrains Mono"').then(measure);
  window.addEventListener('accentchange', redraw);

  return {
    /** `hits` are [tower, position] pairs. Routed searches each shine on their own tower. */
    show(hits, routed) {
      shown = { hits, routed };
      sweep();
    },
    stop() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('accentchange', redraw);
    },
  };
}
