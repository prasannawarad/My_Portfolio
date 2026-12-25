import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { prefersReducedMotion } from './motion';
import { isOverOverlay } from './overlay';

/** Home sections that also have their own URL, e.g. /experience. */
export const SECTION_IDS = ['home', 'projects', 'experience', 'about', 'contact'];

/** Sticky elements report where they are stuck, so measure them as if they weren't. */
export function pageTop(el) {
  const { position } = el.style;
  el.style.position = 'static';
  const top = el.getBoundingClientRect().top + window.scrollY;
  el.style.position = position;
  return top;
}

/** Brings out what is folded away or on another slide, as things are on phones. A row opens when it's jumped to. */
export function reveal(el) {
  [el.closest('details'), el.querySelector(':scope > details')].forEach((fold) => fold?.setAttribute('open', ''));
  const deck = el.closest('.deck');
  if (deck) deck.scrollLeft = [...deck.children].findIndex((slide) => slide.contains(el)) * deck.clientWidth;
}

/**
 * Scrolls an element to just below the header and moves focus to it, so a keyboard or screen reader
 * carries on from there. Returns false if it isn't on this page.
 */
export function scrollToId(id, { behavior = 'smooth', flash = false } = {}) {
  const el = document.getElementById(id);
  if (!el) return false;
  reveal(el);
  const header = document.querySelector('.site-header')?.offsetHeight ?? 0;
  const gap = SECTION_IDS.includes(id) ? 0 : 24;
  window.scrollTo({ top: Math.max(0, pageTop(el) - header - gap), behavior: prefersReducedMotion() ? 'instant' : behavior });
  if (!el.hasAttribute('tabindex')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  if (flash) {
    el.classList.remove('is-found');
    void el.offsetWidth;
    el.classList.add('is-found');
  }
  return true;
}

/** Retries for a moment, because the target may belong to a page that is still rendering. */
export function scrollToIdWhenReady(id, options, attempts = 40) {
  requestAnimationFrame(() => {
    if (!scrollToId(id, options) && attempts > 0) scrollToIdWhenReady(id, options, attempts - 1);
  });
}

/** Takes the visitor to any element on the homepage, from any page. Back returns them (see ScrollManager). */
export function useGoTo() {
  const navigate = useNavigate();
  return useCallback((id) => navigate('/', { state: { target: id }, replace: isOverOverlay() }), [navigate]);
}
