/**
 * A job candidate in front of the four AI services: the voice is transcribed, the face is checked and
 * watched, the answers are scored. Five ticks for the five stages of the hiring process.
 */
import { grey } from './pictures';

const DARK = 0.03;
const STAGES = 5;
const HOLD = 3; // seconds with everything ticked, which is also what a still picture shows
const EACH = 0.9;

const HAIR = new Path2D('M-23 -10C-30 -38 -14 -49 2 -47C22 -48 30 -32 23 -10C21 -20 18 -25 10 -27C0 -24 -10 -27 -17 -23C-20 -20 -21 -15 -23 -10Z');
const FACE = new Path2D('M-22 -14C-22 -36 22 -36 22 -14C22 6 13 19 0 19C-13 19 -22 6 -22 -14Z');
const EARS = new Path2D('M-22 -12C-28 -13 -27 0 -21 0ZM22 -12C28 -13 27 0 21 0Z');
const NECK = new Path2D('M-10 8H10V34H-10Z');
const BODY = new Path2D('M-50 56C-49 38 -30 34 -11 27Q0 38 11 27C30 34 49 38 50 56Z');
const COLLAR = new Path2D('M-11 27L0 42L11 27');
const BROWS = new Path2D('M-14.5 -16.5Q-9.5 -19.5 -5 -17M5 -17Q9.5 -19.5 14.5 -16.5');
const NOSE = new Path2D('M0 -8L-2.6 1H2');
const SMILE = new Path2D('M-8.5 7.5Q0 14 8.5 7.5');

function stroke(ctx, path, level, thickness) {
  ctx.strokeStyle = grey(level);
  ctx.lineWidth = thickness;
  ctx.stroke(path);
}
function fill(ctx, path, level) {
  ctx.fillStyle = grey(level);
  ctx.fill(path);
}

/** Four corners around a spot: something is looking at it. */
function viewfinder(ctx, x, y, halfWidth, halfHeight, thickness) {
  const arm = Math.min(halfWidth, halfHeight) * 0.34;
  ctx.strokeStyle = grey(1);
  ctx.lineWidth = thickness;
  ctx.beginPath();
  [-1, 1].forEach((h) => [-1, 1].forEach((v) => {
    ctx.moveTo(x + h * halfWidth, y + v * (halfHeight - arm));
    ctx.lineTo(x + h * halfWidth, y + v * halfHeight);
    ctx.lineTo(x + h * (halfWidth - arm), y + v * halfHeight);
  }));
  ctx.stroke();
}

function person(ctx, time) {
  fill(ctx, BODY, 0.46);
  fill(ctx, NECK, 0.56);
  stroke(ctx, COLLAR, 0.9, 2.4);
  fill(ctx, EARS, 0.6);
  fill(ctx, FACE, 0.74);
  fill(ctx, HAIR, 0.38);
  stroke(ctx, BROWS, DARK, 2.6);
  stroke(ctx, NOSE, 0.3, 2);
  stroke(ctx, SMILE, DARK, 2.8);
  // A blink every few seconds.
  const open = time % 4.3 > 4.15 ? 0.5 : 2.9;
  [-9.5, 9.5].forEach((x) => {
    ctx.fillStyle = grey(DARK);
    ctx.beginPath();
    ctx.ellipse(x, -9, 2.9, open, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // The frame that has found the face, and the line reading it.
  viewfinder(ctx, 0, -13, 35, 36, 2.6);
  const scan = -13 + Math.sin(time * 1.3) * 31;
  stroke(ctx, new Path2D(`M-32 ${scan}H32`), 1, 1.5);
}

/** What the candidate is saying, on its way to being text. */
function voice(ctx, time, length, loudest) {
  for (let x = 0; x <= length; x += 4.6) {
    const speech = Math.abs(Math.sin(x * 0.21 - time * 2.6) * Math.sin(x * 0.083 - time * 1.1));
    const size = (3 + speech * loudest) * Math.min(1, (x + 8) / 30);
    ctx.fillStyle = grey(0.45 + 0.5 * speech);
    ctx.fillRect(x, -size / 2, 2.2, size);
  }
}

function checklist(ctx, time, length, spacing) {
  const at = time % (HOLD + STAGES * EACH);
  const done = at < HOLD ? STAGES : (at - HOLD) / EACH;
  for (let row = 0; row < STAGES; row += 1) {
    const y = (row - 2) * spacing;
    const ticked = done >= row + 1;
    if (ticked) stroke(ctx, new Path2D(`M0 ${y}L5 ${y + 5}L14 ${y - 6}`), 1, 3.4);
    else stroke(ctx, new Path2D(`M4 ${y}H9`), 0.42, 2.6);
    const full = length * [1, 0.72, 0.88, 0.62, 0.8][row];
    ctx.fillStyle = grey(0.2);
    ctx.fillRect(22, y - 2.4, full, 4.8);
    ctx.fillStyle = grey(0.72);
    ctx.fillRect(22, y - 2.4, full * Math.max(0, Math.min(1, done - row)), 4.8);
  }
}

/** Drawn in units of a hundredth of the height, with (0, 0) in the middle of the block. */
export function candidate(ctx, width, height, time) {
  const wide = width > height * 1.8;
  const scale = wide ? height / 104 : Math.min(width / 146, height / 128);
  const half = width / scale / 2;
  const bottom = height / scale / 2;
  ctx.translate(width / 2, height / 2);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const place = (x, y, draw, ...rest) => {
    ctx.save();
    ctx.translate(x, y);
    draw(ctx, time, ...rest);
    ctx.restore();
  };

  if (wide) {
    const margin = Math.min(16, half * 0.12);
    place(-half + margin, -8, voice, half - margin - 56, 34);
    place(0, 0, person);
    place(62, 0, checklist, Math.min(70, half - 62 - 22 - margin), 18.5);
  } else {
    const spacing = Math.min(20, (bottom * 2 - 56) / 5);
    place(-28, bottom - 56, person);
    place(26, 13 - bottom + spacing * 2, checklist, 22, spacing);
    place(14, bottom - 36, voice, 52, 23);
  }
}
