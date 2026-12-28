/**
 * Runs the page background: one canvas, shared by every route. Per-frame values live here,
 * outside React, so scrolling and pointer moves never cause a re-render.
 */
import { prefersReducedMotion } from '../utils/motion';
import { accentRgb } from '../utils/theme';
import { createField } from './field';
import { loadFonts } from './gl';
import photoUrl from './portrait.webp';
import source from './source.txt?raw';

const IDLE_MS = 50; // about 20 fps when nothing on screen needs more
const NOWHERE = { left: -9, top: -9, width: 1, height: 1 };

const easeOut = (t) => 1 - (1 - t) ** 3;
const approach = (from, to, dt, speed) => from + (to - from) * (1 - Math.exp(-dt * speed));

let portrait = null;
let cover = null;
let pulse = [0, 0, 9];
let redraw = () => {};

/** The element the portrait is drawn over, or null on pages without one. */
export const setPortrait = (element) => {
  portrait = element;
  redraw(); // With reduced motion there is no running loop to notice the change.
};

/** An opaque element that can hide the background completely. Nothing is drawn while it does. */
export const setCover = (element) => { cover = element; };

/** Sends a ring through the background characters. */
export const sendPulse = (x, y) => { pulse = [x, y, 0]; };

export function startBackdrop(canvas) {
  const reduced = prefersReducedMotion();
  const mouse = [-999, -999];
  const aim = [-999, -999];
  let field = null;
  let alive = true;
  let frame = 0;
  let begun = 0;
  let last = performance.now();
  let lastScroll = window.scrollY;
  let drift = 0;
  let lens = 0;
  let lensTo = 0;
  let usedMouse = false;

  const draw = (now) => {
    frame = 0;
    if (!alive || document.hidden) return;
    const rect = portrait?.getBoundingClientRect() ?? NOWHERE;
    const portraitVisible = rect.bottom > 0 && rect.top < window.innerHeight && portrait;
    const scrolled = window.scrollY - lastScroll;
    const busy = portraitVisible || scrolled !== 0 || pulse[2] < 1.4 || Math.abs(lens - lensTo) > 0.01 || Math.hypot(aim[0] - mouse[0], aim[1] - mouse[1]) > 1;
    if (!reduced) frame = requestAnimationFrame(draw);
    if (!busy && !reduced && now - last < IDLE_MS) return;
    const over = cover?.getBoundingClientRect();
    if (over && over.top <= 0 && over.bottom >= window.innerHeight) return;

    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    begun ||= now;
    const age = (now - begun) / 1000;
    mouse[0] = approach(mouse[0], aim[0], dt, 14);
    mouse[1] = approach(mouse[1], aim[1], dt, 14);
    lens = approach(lens, lensTo, dt, 7);
    drift += scrolled * 0.12;
    lastScroll = window.scrollY;
    pulse[2] += dt;

    // Until someone uses a mouse, a scan passes down the portrait now and then.
    const sweep = (age - 3.2) % 8;
    const scanning = !reduced && !usedMouse && age > 3.2 && sweep < 2.4;
    field.draw({
      time: reduced ? 4 : now / 1000,
      mouse,
      lens,
      rect,
      reveal: reduced ? 1 : easeOut(Math.min(1, Math.max(0, (age - 0.35) / 1.7))),
      // The code lights up before the portrait appears. Elsewhere it would only glare behind the text.
      intro: reduced || !portraitVisible ? 0 : Math.max(0, 1 - age / 1.5),
      scan: scanning ? rect.top + rect.height * (sweep / 2.4) * 0.8 : -9999,
      pulse,
      vel: reduced ? 0 : drift,
      gold: accentRgb(),
    });
  };
  const wake = () => {
    if (!frame && field) frame = requestAnimationFrame(draw);
  };

  redraw = wake;

  const listeners = new AbortController();
  const on = (target, type, handler) => target.addEventListener(type, handler, { passive: true, signal: listeners.signal });

  const photo = new Image();
  photo.src = photoUrl;
  Promise.all([photo.decode(), loadFonts()])
    .then(() => {
      if (!alive) return;
      const setUp = () => { field = createField(canvas, { source, photo }); };
      setUp();
      if (!field) throw new Error('WebGL2 is not available');
      // Phones may drop the drawing context while the page is in the background.
      // The browser only gives it back if this event is prevented, which a passive listener can't do.
      canvas.addEventListener('webglcontextlost', (event) => event.preventDefault(), { signal: listeners.signal });
      on(canvas, 'webglcontextrestored', setUp);
      on(window, 'pointermove', (event) => {
        if (event.pointerType !== 'mouse') return;
        aim[0] = event.clientX;
        aim[1] = event.clientY;
        if (!usedMouse || reduced) mouse.splice(0, 2, ...aim);
        usedMouse = true;
        lensTo = 1;
        if (reduced) lens = 1;
        wake();
      });
      on(document.documentElement, 'pointerleave', () => { lensTo = 0; });
      // A finger does the same, with a smaller circle. Touch events keep coming while the page scrolls under it.
      const touch = ({ touches: [finger] }) => {
        aim[0] = finger.clientX;
        aim[1] = finger.clientY;
        if (lens < 0.05) mouse.splice(0, 2, ...aim);
        lensTo = 0.6;
        if (reduced) lens = lensTo;
        wake();
      };
      on(window, 'touchstart', touch);
      on(window, 'touchmove', touch);
      const lift = () => { lensTo = 0; if (reduced) lens = 0; wake(); };
      on(window, 'touchend', lift);
      on(window, 'touchcancel', lift);
      on(window, 'pointerdown', (event) => sendPulse(event.clientX, event.clientY));
      on(window, 'resize', () => { field.resize(); wake(); });
      on(window, 'scroll', wake);
      on(document, 'visibilitychange', wake);
      on(window, 'accentchange', wake);
      wake();
    })
    .catch((error) => {
      // The CSS then shows the ordinary photo over a plain background.
      console.warn('Background renderer is off:', error.message);
      document.documentElement.classList.add('no-webgl');
    });

  return () => {
    alive = false;
    redraw = () => {};
    cancelAnimationFrame(frame);
    listeners.abort();
  };
}
