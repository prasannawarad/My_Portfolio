import { useRef, useState } from 'react';
import { prefersReducedMotion } from './motion';

/** Handlers that call `onSwipe` when the reader moves something sideways, and not when it moves by itself. */
export function useSwipe(onSwipe) {
  const start = useRef([0, 0]);
  return {
    onTouchStart: ({ touches: [touch] }) => { start.current = [touch.clientX, touch.clientY]; },
    onTouchMove: ({ touches: [touch] }) => {
      const across = Math.abs(touch.clientX - start.current[0]);
      if (across > 8 && across > Math.abs(touch.clientY - start.current[1])) onSwipe();
    },
    onWheel: ({ deltaX, deltaY }) => { if (Math.abs(deltaX) > Math.abs(deltaY)) onSwipe(); },
  };
}

/**
 * Slides side by side, one on screen at a time. Spread `track` on their container. All of them stay in
 * the page, so Find, the keyboard and screen readers reach every one.
 */
export function useDeck() {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  return {
    index,
    goTo: (next) => ref.current.scrollTo({
      left: next * ref.current.clientWidth,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    }),
    track: {
      ref,
      className: 'deck',
      onScroll: ({ currentTarget }) => setIndex(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth)),
    },
  };
}
