/**
 * A block of characters that rearranges itself from one picture into the next.
 *
 * A picture is a function (ctx, width, height, time) that paints a tiny 2D canvas with one pixel per
 * character: black is a faint dot, grey is a gold digit, white is a hot one. The shader draws each
 * character once, as its own instance, so the number of characters on screen is the instance count.
 */
import { prefersReducedMotion } from '../utils/motion';
import { accentRgb } from '../utils/theme';
import { attribute, createTexture, getContext, loadFonts, monoFont, pixelRatio, uploadImage, uploadSheet, createProgram } from './gl';

const MORPH_SECONDS = 1.5;
const HURRIED_SECONDS = 0.5;
const LIT = 90; // of 255: bright enough to count as part of the picture

const VERTEX = `
in vec2 corner;
in float fromSeat, toSeat; // the two cells this character moves between, numbered in reading order
uniform sampler2D uFrom, uTo;
uniform vec2 uGrid, uPointer;
uniform float uMix, uTime;
out vec2 vAt;
flat out int vCode;
flat out float vLevel, vHot, vGlow;

vec2 cellOf(float seat){ return vec2(mod(seat, uGrid.x), floor(seat / uGrid.x)); }

void main(){
  float id = float(gl_InstanceID);
  float luck = hash(vec2(id, 3.));
  vec2 a = cellOf(fromSeat), b = cellOf(toSeat);

  // The change sweeps across the block from left to right, a little raggedly.
  float start = a.x / uGrid.x * .52 + luck * .16;
  float t = smoothstep(start, start + .32, uMix);
  float air = 4. * t * (1. - t);
  vec2 cell = mix(a, b, t);
  cell.x += air * (luck - .5) * 9.;

  float level = mix(texelFetch(uFrom, ivec2(a), 0).r, texelFetch(uTo, ivec2(b), 0).r, t);
  float shimmer = .5 + .5 * sin(cell.x * .09 - cell.y * .05 - uTime * 1.6 + luck * 1.2);

  // Characters near the pointer lean out of its way.
  vec2 away = (cell - uPointer) * vec2(.6, 1.);
  cell += away / (length(away) + .01) * exp(-dot(away, away) / 22.) * 1.6;

  int digit = 48 + int(hash(vec2(id, floor(uTime * .35 + luck * 9.))) * 10.);
  int thin = int[4](58, 45, 43, 61)[int(hash(vec2(id, 7.)) * 4.)];
  vCode = level > .34 ? digit : level > .14 ? thin : luck > .86 ? 58 : 46;
  vHot = smoothstep(.72, 1., level) * (.55 + .45 * shimmer);
  vLevel = mix(.20 + .10 * shimmer, .30 + level * .72 + .14 * shimmer, smoothstep(.02, .34, level)) + air * .25;

  vGlow = .28 * smoothstep(.14, .7, level);

  vAt = corner;
  vec2 place = (cell + corner) / uGrid * 2. - 1.;
  gl_Position = vec4(place.x, -place.y, 0., 1.);
}`;

const FRAGMENT = `
in vec2 vAt;
flat in int vCode;
flat in float vLevel, vHot, vGlow;
uniform sampler2D uSheet;
uniform ivec2 uGlyph;
uniform vec3 uGold;
out vec4 color;
void main(){
  // Lit characters also glow a little across their whole cell, which holds thin lines together.
  float ink = max(glyph(uSheet, uGlyph, vCode, vAt), vGlow) * min(vLevel, 1.);
  color = vec4(mix(uGold, vec3(1., .96, .82), min(vHot, 1.)) * ink, ink);
}`;

/** The layout whose characters come closest to a natural shape, a little wide: pictures need the extra rows. */
function pickGrid(grids, width, height) {
  const stretch = ([cols, rows]) => Math.abs(Math.log(width / cols / (height / rows) / 0.66));
  return grids.reduce((best, next) => (stretch(next) < stretch(best) ? next : best));
}

/** Paints a picture at one pixel per character, in units of one character's width. */
function paint(ctx, [cols, rows], ratio, picture, time) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, cols, rows);
  ctx.setTransform(1, 0, 0, ratio, 0, 0);
  ctx.save();
  picture(ctx, cols, rows / ratio, time);
  ctx.restore();
}

function createMask([cols, rows]) {
  const mask = document.createElement('canvas');
  mask.width = cols;
  mask.height = rows;
  return mask.getContext('2d', { willReadFrequently: true });
}

/**
 * Seats every character for a picture. Characters stay in their own column and only slide up or down:
 * those listed first in a column take its lit cells, the rest take the dark ones.
 */
function seatsFor(ctx, [cols, rows]) {
  const { data } = ctx.getImageData(0, 0, cols, rows);
  const seats = new Float32Array(cols * rows);
  let next = 0;
  for (let x = 0; x < cols; x += 1) {
    for (const wantLit of [true, false]) {
      for (let y = 0; y < rows; y += 1) {
        const cell = y * cols + x;
        if (data[cell * 4] > LIT === wantLit) {
          seats[next] = cell;
          next += 1;
        }
      }
    }
  }
  return seats;
}

const blank = () => {};

function createBlock(canvas, grids) {
  const gl = getContext(canvas, true);
  const { program, uniform } = createProgram(gl, VERTEX, FRAGMENT);
  attribute(gl, program, 'corner', 2);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const seats = ['fromSeat', 'toSeat'].map((name) => attribute(gl, program, name, 1, 1));
  ['uSheet', 'uFrom', 'uTo'].forEach((name, unit) => {
    createTexture(gl, unit, gl.NEAREST);
    gl.uniform1i(uniform(name), unit);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let grid;
  let ratio;
  let mask;
  const resize = () => {
    const { clientWidth, clientHeight } = canvas;
    grid = pickGrid(grids, clientWidth, clientHeight);
    ratio = clientWidth / grid[0] / (clientHeight / grid[1]);
    mask = createMask(grid);
    const width = Math.max(3, Math.round((clientWidth * pixelRatio()) / grid[0]));
    const height = Math.max(5, Math.round((clientHeight * pixelRatio()) / grid[1]));
    canvas.width = width * grid[0];
    canvas.height = height * grid[1];
    gl.viewport(0, 0, canvas.width, canvas.height);
    uploadSheet(gl, 0, width, height);
    gl.uniform2i(uniform('uGlyph'), width, height);
    gl.uniform2f(uniform('uGrid'), ...grid);
  };

  return {
    resize,
    grid: () => grid,
    release: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
    /** Works out who sits where before and after the change. */
    seat(pictures, time) {
      pictures.forEach((picture, i) => {
        paint(mask, grid, ratio, picture, time);
        gl.bindBuffer(gl.ARRAY_BUFFER, seats[i]);
        gl.bufferData(gl.ARRAY_BUFFER, seatsFor(mask, grid), gl.STATIC_DRAW);
      });
    },
    draw({ from, to, mix, time, pointer }) {
      [from, to].forEach((picture, i) => {
        if (i === 0 && mix === 1) return;
        paint(mask, grid, ratio, picture, time);
        uploadImage(gl, i + 1, mask.canvas);
      });
      gl.uniform1f(uniform('uTime'), time);
      gl.uniform1f(uniform('uMix'), mix);
      gl.uniform2f(uniform('uPointer'), ...pointer);
      gl.uniform3fv(uniform('uGold'), accentRgb());
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, grid[0] * grid[1]);
    },
  };
}

let webgl = null;
const hasWebgl = () => (webgl ??= Boolean(document.createElement('canvas').getContext('webgl2')));

/** Whether this visitor gets moving characters. Everyone else gets drawStill(). */
export const canAnimate = () => !prefersReducedMotion() && hasWebgl();

const AWAY = [-99, -99];

/**
 * Runs a block for as long as its canvas is on screen. Everything that changes per frame lives here,
 * outside React.
 */
export function startBlock(canvas, { grids }) {
  let block = null;
  let frame = 0;
  let visible = false;
  let last = 0;
  let from = blank;
  let to = blank;
  let next = blank;
  let mix = 1;
  let pointer = AWAY;
  const stopped = new AbortController();

  const setUp = () => {
    block = createBlock(canvas, grids);
    block.resize();
    block.seat([from, to], last / 1000);
  };

  const tick = (now) => {
    frame = visible ? requestAnimationFrame(tick) : 0;
    const seconds = Math.min(0.05, (now - last) / 1000);
    last = now;
    const time = now / 1000;
    if (mix === 1 && next !== to) {
      [from, to, mix] = [to, next, 0];
      block.seat([from, to], time);
    }
    // If another picture is already waiting, finish this change quickly.
    mix = Math.min(1, mix + seconds / (next === to ? MORPH_SECONDS : HURRIED_SECONDS));
    block.draw({ from, to, mix, time, pointer });
  };

  const onScreen = new IntersectionObserver((entries) => {
    // Changes can arrive several at once, oldest first, so only the last says how things are now.
    // isIntersecting is also true for a canvas that only touches the edge of the screen.
    visible = entries.at(-1).intersectionRatio > 0;
    if (visible && !frame) frame = requestAnimationFrame(tick);
  }, { threshold: [0, 0.01] });
  const onResize = new ResizeObserver(() => {
    block.resize();
    block.seat([from, to], last / 1000);
  });

  const point = (event) => {
    const box = canvas.getBoundingClientRect();
    const [cols, rows] = block.grid();
    pointer = [((event.clientX - box.left) / box.width) * cols, ((event.clientY - box.top) / box.height) * rows];
  };
  const leave = () => {
    pointer = AWAY;
  };

  loadFonts().then(() => {
    if (stopped.signal.aborted) return;
    setUp();
    onScreen.observe(canvas);
    onResize.observe(canvas);
    const on = (type, handler) => canvas.addEventListener(type, handler, { signal: stopped.signal });
    on('pointermove', point);
    on('pointerdown', point);
    on('pointerleave', leave);
    on('pointercancel', leave);
    // Phones may drop the drawing context while the page is in the background.
    on('webglcontextlost', (event) => event.preventDefault());
    on('webglcontextrestored', setUp);
  });

  return {
    show(picture) {
      next = picture;
    },
    stop() {
      stopped.abort();
      onScreen.disconnect();
      onResize.disconnect();
      cancelAnimationFrame(frame);
      visible = false;
      // Browsers keep only a few WebGL contexts and drop the oldest, which would be the background's.
      block?.release();
    },
  };
}

/** The same picture as ordinary canvas text, for reduced motion and browsers without WebGL. */
export function drawStill(canvas, { grids, picture }) {
  const { clientWidth, clientHeight } = canvas;
  const grid = pickGrid(grids, clientWidth, clientHeight);
  const [cols, rows] = grid;
  const width = (clientWidth * pixelRatio()) / cols;
  const height = (clientHeight * pixelRatio()) / rows;
  const mask = createMask(grid);
  paint(mask, grid, clientWidth / cols / (clientHeight / rows), picture, 0);
  const { data } = mask.getImageData(0, 0, cols, rows);

  canvas.width = cols * width;
  canvas.height = rows * height;
  const ctx = canvas.getContext('2d');
  const gold = `rgb(${accentRgb().map((value) => value * 255)})`;
  ctx.font = monoFont(width, height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let cell = 0; cell < cols * rows; cell += 1) {
    const level = data[cell * 4] / 255;
    const x = (cell % cols) * width;
    const y = Math.floor(cell / cols) * height;
    ctx.fillStyle = level > 0.9 ? '#fff3c4' : gold;
    ctx.globalAlpha = level * 0.32;
    ctx.fillRect(x, y, width, height);
    ctx.globalAlpha = 0.26 + level * 0.74;
    ctx.fillText(level > 0.34 ? (cell * 7) % 10 : '.', x + width / 2, y + height * 0.54);
  }
}
