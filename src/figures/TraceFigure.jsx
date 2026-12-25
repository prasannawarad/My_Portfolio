import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import useInView from '../utils/useInView';
import './trace.css';

const STEPS = [
  { tool: 'get_ticker_metrics', out: 'About 30 days of prices, already computed by Spark.' },
  { tool: 'get_news_price_signals', out: 'The drop is flagged “strong”, on volume about 2.5 standard deviations above normal, right after record revenue.' },
  { tool: 'search_ticker_news', out: 'Flat margin guidance, nearly tripled capital spending, and a rival’s chip win.' },
  { tool: 'save_analysis_report', out: 'Saved to Lakebase. It’s in the app after a refresh.' },
];
const DONE = STEPS.length + 1;

/** The documented AMD run from the project README, replayed as a log. `full` adds the saved report, `brief` explains one step at a time. */
function TraceFigure({ full = false, brief = false }) {
  const [ref, seen] = useInView('30%');
  const [step, setStep] = useState(() => (prefersReducedMotion() ? DONE : 0));
  const done = step >= DONE;
  const pause = brief ? 2400 : 1100; // There the words are gone after each step.

  useEffect(() => {
    if (!seen || done) return undefined;
    const timer = setTimeout(() => setStep(step + 1), step === 0 ? 500 : pause);
    return () => clearTimeout(timer);
  }, [seen, step, done, pause]);

  const stateOf = (index) => {
    if (step > index + 1) return 'is-done';
    return step === index + 1 ? 'is-live' : '';
  };

  return (
    <div className={`trace ${full ? 'is-full' : ''} ${brief ? 'is-brief' : ''}`} ref={ref}>
      <p className="question">“AMD fell 7% on August 5 despite positive coverage of its data center growth. Explain the disconnect.”</p>
      <ol>
        {STEPS.map((item, index) => (
          <li key={item.tool} className={stateOf(index)}>
            <code>{item.tool}</code>
            {brief ? null : <p>{item.out}</p>}
          </li>
        ))}
      </ol>
      {brief ? <p className="trace__now">{step ? STEPS[Math.min(step, STEPS.length) - 1].out : null}</p> : null}
      {full ? (
        <blockquote className={done ? 'is-done' : ''}>
          <p>
            “The disconnect between AMD’s positive data center growth and its stock price decline can be explained by the company’s
            flat gross margin guidance for Q3 and nearly tripled capital spending, which is pressuring profitability.”
          </p>
          <footer>From the report it saved, word for word</footer>
        </blockquote>
      ) : null}
      <p className="note">
        A documented run from the project’s README.{' '}
        <button type="button" onClick={() => setStep(0)}>Replay</button>
      </p>
    </div>
  );
}
TraceFigure.propTypes = { full: PropTypes.bool, brief: PropTypes.bool };

export default TraceFigure;
