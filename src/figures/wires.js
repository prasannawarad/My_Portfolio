/**
 * Draws the connections of one pipeline lane on a canvas, and sends a small example along them one
 * step at a time. wireLayout.js decides where and when; this file only draws.
 */
import { accentRgb } from '../utils/theme';
import { layOut, STEM } from './wireLayout';

const FONT = '700 13px "JetBrains Mono", monospace';
const LINE = '#3a636d';
const MUTED = '#a3b2c3';
const BRIGHT = '#fff3c4';
const TICK_MS = 55; // everything moves in whole cells, so a timer is enough

function strokeRoute(ctx, points, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length - 1; i++) ctx.arcTo(...points[i], ...points[i + 1], 7);
  ctx.lineTo(...points.at(-1));
  ctx.stroke();
}

function drawArrow(ctx, [ax, ay], [bx, by], color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.translate(bx, by);
  ctx.rotate(Math.atan2(by - ay, bx - ax));
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(-9, -5);
  ctx.lineTo(-9, 5);
  ctx.fill();
  ctx.restore();
}

/** `head` is how many cells the packet has travelled. */
function drawLine(ctx, { points, cells, length }, head, gold) {
  strokeRoute(ctx, points, LINE);
  if (head > 0) {
    ctx.setLineDash([Math.min(1, head / cells.length) * length, length * 2]);
    strokeRoute(ctx, points, gold);
    ctx.setLineDash([]);
  }
  drawArrow(ctx, points.at(-2), points.at(-1), head >= cells.length ? gold : LINE);
}

/** What is being sent travels as a solid block, like a terminal cursor. */
function drawPacket(ctx, { cells }, head) {
  const cell = cells[head];
  if (!cell) return;
  ctx.fillStyle = BRIGHT;
  ctx.fillRect(cell.x - 5, cell.y - 8, 10, 16);
}

/** Left to right, each route's words sit above its longest stretch, if they fit there. */
function drawLabelsAbove(ctx, { routes }, color) {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  routes.forEach(({ text, stretch }) => {
    if (ctx.measureText(text).width <= stretch.length - 12) ctx.fillText(text, stretch.x - 3, stretch.y - 14);
  });
}

/** Top to bottom, the words sit beside the line. */
function drawLabelsBeside(ctx, { routes, splits }, color) {
  const [first, second] = routes;
  const [x, top] = first.points[0];
  const y = (top + first.points.at(-1)[1]) / 2;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  if (!second) {
    ctx.fillText(first.text, x + 16, y);
    return;
  }
  // A fork's words go between its two branches.
  const [left] = first.points.at(splits ? -1 : 0);
  const [right] = second.points.at(splits ? -1 : 0);
  const between = y + (splits ? STEM / 2 : -STEM / 2);
  if (first.text === second.text) {
    ctx.textAlign = 'center';
    ctx.fillText(first.text, (left + right) / 2, between);
    return;
  }
  ctx.fillText(first.text, left + 14, between);
  ctx.textAlign = 'right';
  ctx.fillText(second.text, right - 14, between);
}

/** `still` draws one finished picture, with every line lit. */
export function startWires(canvas, track, { still }) {
  const ctx = canvas.getContext('2d');
  let plan = null;
  let tick = 0;
  let timer = 0;
  let visible = false;
  let playing = !still;

  const draw = () => {
    const gold = `rgb(${accentRgb().map((c) => Math.round(c * 255)).join()})`;
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = FONT;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 1.5;

    const headOf = (hop) => (still ? Infinity : tick - hop.start);
    plan.hops.forEach((hop) => hop.routes.forEach((route) => drawLine(ctx, route, headOf(hop), gold)));
    plan.hops.forEach((hop) => {
      hop.routes.forEach((route) => drawPacket(ctx, route, headOf(hop)));
      const color = headOf(hop) > 0 ? gold : MUTED;
      if (plan.across) drawLabelsAbove(ctx, hop, color);
      else if (!hop.back) drawLabelsBeside(ctx, hop, color);
    });

    plan.stays.forEach((visits, node) => {
      node.classList.toggle('is-reached', still || tick >= visits[0].from);
      node.classList.toggle('is-holding', !still && visits.some(({ from, to }) => tick >= from && tick < to));
    });
  };

  const measure = () => {
    const { width, height } = track.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    plan = layOut(track);
    draw();
  };

  const run = () => {
    clearInterval(timer);
    if (!visible || !playing) return;
    timer = setInterval(() => {
      tick = (tick + 1) % plan.duration;
      draw();
    }, TICK_MS);
  };

  const resizer = new ResizeObserver(measure);
  resizer.observe(track);
  const watcher = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  watcher.observe(track);
  const redraw = () => plan && draw();
  document.fonts?.load(FONT).then(redraw);
  window.addEventListener('accentchange', redraw);

  return {
    setPlaying(next) {
      playing = next && !still;
      run();
    },
    stop() {
      clearInterval(timer);
      window.removeEventListener('accentchange', redraw);
      resizer.disconnect();
      watcher.disconnect();
    },
  };
}
