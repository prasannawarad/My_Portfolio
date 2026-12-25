import { useEffect, useLayoutEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

const TYPE_MS = 34;
const HOLD_MS = 2800;
const ROUNDS = 3;

/** Types example questions into a placeholder, one after another, and rests after a few rounds. */
export function useTypedExamples(questions, running) {
  const [turn, setTurn] = useState(0);
  const [length, setLength] = useState(questions[0].length);
  const question = questions[turn % questions.length];
  const isTyping = running && !prefersReducedMotion();

  useEffect(() => {
    const finished = length >= question.length;
    if (!isTyping || (finished && turn === questions.length * ROUNDS)) return undefined;
    const timer = setTimeout(() => {
      setTurn(finished ? turn + 1 : turn);
      setLength(finished ? 1 : length + 1);
    }, finished ? HOLD_MS : TYPE_MS);
    return () => clearTimeout(timer);
  }, [isTyping, length, question, questions, turn]);

  return { question, typed: isTyping ? question.slice(0, length) : question };
}

/** True once the reader has left the top of the page. */
export function useScrolledAway() {
  const [isAway, setIsAway] = useState(false);
  useEffect(() => {
    const update = () => setIsAway(window.scrollY > window.innerHeight * 0.4);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return isAway;
}

/** Sizes the chat to the area the on-screen keyboard leaves free, which `100vh` and `bottom: 0` ignore. */
export function useFitAboveKeyboard(ref, active) {
  useLayoutEffect(() => {
    if (!active) return undefined;
    const { style } = ref.current;
    const view = window.visualViewport;
    const fit = () => {
      style.top = `${view.offsetTop}px`;
      style.height = `${view.height}px`;
      const hasKeyboard = window.innerHeight - view.height > 120;
      if (hasKeyboard) style.setProperty('--safe-bottom', '0px');
      else style.removeProperty('--safe-bottom');
    };

    fit();
    view.addEventListener('resize', fit);
    view.addEventListener('scroll', fit);
    return () => {
      view.removeEventListener('resize', fit);
      view.removeEventListener('scroll', fit);
      ['top', 'height', '--safe-bottom'].forEach((name) => style.removeProperty(name));
    };
  }, [active, ref]);
}
