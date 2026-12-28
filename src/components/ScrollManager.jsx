import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { normalizePath } from '../config/routeMeta.js';
import { reveal, scrollToIdWhenReady, SECTION_IDS } from '../utils/scroll';

/** Several links can lead to the same page (the resume has three), so a followed link is remembered by its place among them. */
const linksTo = (href) => [...document.querySelectorAll(`#main a[href="${CSS.escape(href)}"]`)];

/** Pages render a moment after the URL changes, so wait until this one is tall enough. */
function restore({ top, followed }, attempts = 40) {
  requestAnimationFrame(() => {
    window.scrollTo({ top, behavior: 'instant' });
    if (Math.abs(window.scrollY - top) > 2 && attempts > 0) restore({ top, followed }, attempts - 1);
    else if (followed) {
      const links = linksTo(followed.href);
      const link = links[followed.nth] ?? links[0];
      if (link) reveal(link);
      link?.focus({ preventScroll: true });
    }
  });
}

const STORE = 'scroll-positions';

/** Positions survive a reload, or a visit to another site and back. A fresh visit starts clean. */
function loadPositions() {
  const [visit] = performance.getEntriesByType('navigation');
  if (!['reload', 'back_forward'].includes(visit?.type)) return new Map();
  try {
    return new Map(JSON.parse(sessionStorage.getItem(STORE)));
  } catch {
    return new Map(); // Storage can be blocked.
  }
}

function savePositions(positions) {
  try {
    sessionStorage.setItem(STORE, JSON.stringify([...positions]));
  } catch {
    /* Storage can be blocked. Then a reload starts at the top. */
  }
}

/** Turning a phone changes how tall everything is, so this keeps what the reader was looking at on screen. */
function useKeepPlace() {
  useEffect(() => {
    let width = window.innerWidth;
    let place = null;
    let movedTo = null; // Where this hook last scrolled to.
    let timer;
    const eyeLine = () => window.innerHeight * 0.4;
    const isUntouched = () => movedTo !== null && Math.abs(window.scrollY - movedTo) < 2;
    const note = () => {
      // Only a scroll by the reader picks a new place. Keeping the old one means turning back lands exactly
      // where they were. Nothing can be found under an open chat or menu, which can't scroll the page anyway.
      if (isUntouched() || document.querySelector('#main')?.inert) return;
      movedTo = null;
      const found = document.elementsFromPoint(window.innerWidth / 2, eyeLine()).find((el) => el.closest('#main > *'));
      const el = found?.closest('.story') ?? found; // Turning swaps everything inside the story.
      const box = el?.getBoundingClientRect();
      place = el && window.scrollY > 0 ? { el, id: el.closest('[id]').id, share: (eyeLine() - box.top) / box.height } : null;
    };
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(note, 150);
    };
    const hold = () => {
      // The other layout may have replaced it, or hide it. Then the nearest thing around it that shows will do.
      let shown = place?.el.isConnected ? place.el : document.getElementById(place?.id);
      if (!shown) return;
      while (!shown.getClientRects().length) shown = shown.parentElement;
      const box = shown.getBoundingClientRect();
      window.scrollBy({ top: box.top + (shown === place.el ? box.height * place.share : 0) - eyeLine(), behavior: 'instant' });
      movedTo = window.scrollY;
    };
    const onResize = () => {
      if (window.innerWidth === width) return; // Only a browser toolbar sliding away.
      width = window.innerWidth;
      requestAnimationFrame(() => requestAnimationFrame(hold));
      setTimeout(() => { if (isUntouched()) hold(); }, 500); // The resume redraws later than the rest.
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);
}

/**
 * Puts the page where the URL says it should be: a section (/experience, or the older /#about),
 * an element named in navigation state (see useGoTo), or the top. Back and Forward return to
 * wherever the reader was.
 */
function ScrollManager() {
  const { pathname: rawPathname, hash, key, state } = useLocation();
  const type = useNavigationType();
  const pathname = normalizePath(rawPathname);
  const target = state?.target;
  const [positions] = useState(loadPositions);
  const isFirstLoad = useRef(true);
  const wasOnHome = useRef(false);
  useKeepPlace();

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const save = () => savePositions(positions);
    window.addEventListener('pagehide', save);
    return () => window.removeEventListener('pagehide', save);
  }, [positions]);

  // Registered before the scrolling below, so leaving a page can't overwrite its saved position.
  useEffect(() => {
    let settled;
    const save = (followed) => positions.set(key, { top: window.scrollY, followed });
    // Only once it stops: halfway through a jump is not a place anyone chose to be.
    const onScroll = () => {
      clearTimeout(settled);
      settled = setTimeout(save, 150);
    };
    // Back should return the keyboard to the link that was followed, as it does on an ordinary site.
    const onClick = ({ target: clicked }) => {
      const link = clicked.closest('#main a[href^="/"]');
      if (!link) return;
      const href = link.getAttribute('href');
      save({ href, nth: linksTo(href).indexOf(link) });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('click', onClick, { capture: true });
    return () => {
      clearTimeout(settled);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('click', onClick, { capture: true });
    };
  }, [key, positions]);

  useEffect(() => {
    const fromPath = pathname === '/' ? 'home' : pathname.slice(1);
    const isOnHome = SECTION_IDS.includes(fromPath);
    const cameFromHome = wasOnHome.current;
    wasOnHome.current = isOnHome;
    if (type === 'POP' && positions.has(key)) {
      restore(positions.get(key));
      return undefined;
    }
    if (!isOnHome) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      // A new page starts from its top for a keyboard or screen reader too.
      if (type !== 'POP') document.getElementById('main')?.focus({ preventScroll: true });
      return undefined;
    }
    const behavior = cameFromHome && type !== 'POP' ? 'smooth' : 'instant';
    if (target) {
      scrollToIdWhenReady(target, { behavior, flash: true });
      return undefined;
    }
    const fromHash = hash.slice(1);
    const id = SECTION_IDS.includes(fromHash) ? fromHash : fromPath;
    if (!isFirstLoad.current) {
      scrollToIdWhenReady(id, { behavior });
      return undefined;
    }
    if (id === 'home') return undefined;

    // Opening /projects directly: jump instead of animating, then correct once the web fonts
    // have changed the layout, unless the visitor has already started scrolling.
    let cancelled = false;
    const cancel = () => { cancelled = true; };
    const events = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
    events.forEach((name) => window.addEventListener(name, cancel, { once: true, passive: true }));
    scrollToIdWhenReady(id, { behavior: 'instant' });
    document.fonts?.ready.then(() => {
      if (!cancelled) scrollToIdWhenReady(id, { behavior: 'instant' });
    });
    return () => {
      cancel();
      events.forEach((name) => window.removeEventListener(name, cancel));
    };
    // `key` changes on every navigation, so clicking "Projects" again scrolls back to it.
  }, [pathname, hash, key, positions, target, type]);

  // Delayed, so StrictMode's double mount still counts as one load.
  useEffect(() => {
    const timer = setTimeout(() => { isFirstLoad.current = false; }, 0);
    return () => clearTimeout(timer);
  }, []);

  return null;
}

export default ScrollManager;
