import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import useInView from '../utils/useInView';
import { QUESTIONS, TOWERS } from './library';
import './search.css';
import { startSkyline } from './skyline';

const PASSAGES = TOWERS.reduce((sum, tower) => sum + tower.letters.length, 0).toLocaleString('en-US');
const towerOf = (ticker) => TOWERS.findIndex((tower) => tower.ticker === ticker);
const SWITCH_AFTER_MS = 3600; // time to read what went wrong before the fix is shown

/**
 * The same question asked two ways: one search over every filing, or one search per company.
 * Shows the problem first and then, unless the visitor takes over, the fix.
 */
function SearchFigure({ full = false, brief = false }) {
  const [ref, seen] = useInView('25%');
  const [picked, setPicked] = useState(0);
  const [routed, setRouted] = useState(false);
  const [touched, setTouched] = useState(false);
  const canvas = useRef(null);
  const skyline = useRef(null);
  const question = QUESTIONS[picked];
  const found = routed ? question.each : question.one;

  useEffect(() => {
    skyline.current = startSkyline(canvas.current, TOWERS);
    return () => skyline.current.stop();
  }, []);

  useEffect(() => {
    if (seen) skyline.current.show(found.map(([ticker, position]) => [towerOf(ticker), position]), routed);
  }, [seen, found, routed]);

  useEffect(() => {
    if (!seen || touched || prefersReducedMotion()) return undefined;
    const timer = setTimeout(() => setRouted(true), SWITCH_AFTER_MS);
    return () => clearTimeout(timer);
  }, [seen, touched]);

  const choose = (action) => () => {
    setTouched(true);
    action();
  };

  return (
    <div ref={ref} className={`search ${full ? 'is-full' : ''} ${brief ? 'is-brief' : ''}`}>
      <p className="question">“{question.text}”</p>
      <canvas ref={canvas} aria-hidden="true" />
      <ul className="search__towers" aria-label="Passages found in each company’s filing">
        {TOWERS.map(({ ticker, name }) => {
          const hits = found.filter(([where]) => where === ticker).length;
          return (
            <li key={ticker} className={hits ? 'is-hit' : ''}>
              <span aria-hidden="true">{ticker}</span>
              <span className="sr">{name}: {hits}</span>
              <span className="search__hits" aria-hidden="true">{Array.from({ length: hits }, (_, i) => <i key={i} />)}</span>
            </li>
          );
        })}
      </ul>
      <div className="search__modes" role="group" aria-label="How to search">
        <button type="button" aria-pressed={!routed} onClick={choose(() => setRouted(false))}>one search</button>
        <button type="button" aria-pressed={routed} onClick={choose(() => setRouted(true))}>one per company</button>
      </div>
      <p className="search__out" aria-live="polite">{routed ? question.after : question.before}</p>
      {full ? (
        <ul className="search__passages" aria-label="What the AI was given to read">
          {found.map(([ticker, position, section]) => <li key={`${ticker}${position}`}><b>{ticker}</b> {section}</li>)}
        </ul>
      ) : null}
      {brief ? null : (
        <div className="search__more" role="group" aria-label="Questions">
          {QUESTIONS.map((item, index) => (
            <button key={item.label} type="button" aria-pressed={index === picked} onClick={choose(() => setPicked(index))}>{item.label}</button>
          ))}
        </div>
      )}
      <p className="note">
        {brief
          ? `Each character is a real passage, ${PASSAGES} in all. The lit ones are what the app’s own search picks.`
          : `Each character is one of the ${PASSAGES} real passages in the index, and each tower is one company’s filing. The lit windows are what the app’s own code picks.`}
      </p>
    </div>
  );
}
SearchFigure.propTypes = { full: PropTypes.bool, brief: PropTypes.bool };

export default SearchFigure;
