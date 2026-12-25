import { useEffect, useLayoutEffect, useRef } from 'react';

let covers = 0;

/**
 * Call when something fills the screen. The page stops scrolling, and `nodes` can't be reached by mouse,
 * keyboard or screen reader. Returns a function that undoes it. Counted, because the phone menu can open
 * over a full-screen window.
 */
export function coverPage(nodes) {
  const changed = [...nodes].filter((node) => !node.inert);
  const lock = (by) => {
    covers += by;
    document.documentElement.classList.toggle('is-locked', covers > 0);
    changed.forEach((node) => { node.inert = by > 0; });
  };
  lock(1);
  return () => lock(-1);
}

/** Whether Back would close an overlay. A link followed from inside one should replace that history entry. */
export const isOverOverlay = () => Boolean(window.history.state?.overlay);

/**
 * For something that fills the screen, like the phone menu. While `active`, whatever matches `behind`
 * can't scroll or take focus, and the Back button closes the overlay instead of leaving the page.
 */
export function useOverlay(active, { behind, close }) {
  const onBack = useRef(close);
  useEffect(() => { onBack.current = close; });

  useLayoutEffect(() => {
    if (!active) return undefined;
    const release = coverPage(document.querySelectorAll(behind));

    // The extra entry has the same address, so the router has nothing to do and never hears about it.
    window.history.pushState({ ...window.history.state, overlay: true }, '');
    const onPop = (event) => {
      event.stopImmediatePropagation();
      onBack.current();
    };
    window.addEventListener('popstate', onPop, { capture: true });

    return () => {
      release();
      window.removeEventListener('popstate', onPop, { capture: true });
      if (!isOverOverlay()) return; // Back closed it, or a link replaced the entry.
      window.addEventListener('popstate', (event) => event.stopImmediatePropagation(), { capture: true, once: true });
      window.history.back();
    };
  }, [active, behind]);
}
