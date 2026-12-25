import PropTypes from 'prop-types';
import { useRef, useState } from 'react';
import './score.css';

const PARTS = [
  { key: 'security', weight: 0.25, start: 90 },
  { key: 'performance', weight: 0.2, start: 82 },
  { key: 'maintainability', weight: 0.2, start: 80 },
  { key: 'debt', weight: 0.15, start: 78 },
  { key: 'complexity', weight: 0.2, start: 100 },
];
const START = Object.fromEntries(PARTS.map((part) => [part.key, part.start]));
const LABELED = 13;
const FOUND = 4;

/** CodeLens's real weights, as a set of meters you can drag. `full` also prints the sum, `brief` leaves out the test. */
function ScoreFigure({ full = false, brief = false }) {
  const [values, setValues] = useState(START);
  const before = useRef(START);
  const exact = Number(PARTS.reduce((sum, part) => sum + values[part.key] * part.weight, 0).toFixed(2));
  const score = Math.round(exact);
  return (
    <div className={`score ${full ? 'is-full' : ''} ${brief ? 'is-brief' : ''}`}>
      <div className="score__mixer">
        <div className="score__total">
          <output>{score}</output>
          <span>out of 100</span>
        </div>
        <div className="score__meters">
          {PARTS.map((part) => (
            <label key={part.key}>
              <span>{part.key}</span>
              <i>×{part.weight.toFixed(2)}</i>
              <span className="meter" style={{ '--v': `${values[part.key]}%` }}>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={values[part.key]}
                  onChange={(event) => setValues({ ...values, [part.key]: Number(event.target.value) })}
                  // A swipe that turns out to be a scroll cancels the pointer, so undo what the touch changed.
                  onPointerDown={() => { before.current = values; }}
                  onPointerCancel={() => setValues(before.current)}
                />
              </span>
              <b>{values[part.key]}</b>
            </label>
          ))}
        </div>
      </div>
      {full ? (
        <p className="score__sum">{PARTS.map((part) => `${part.weight.toFixed(2)}×${values[part.key]}`).join(' + ')} = {exact}{exact === score ? '' : `, rounded to ${score}`}</p>
      ) : null}
      <p className="note">
        The real weights, starting from demo data. Drag a meter.{' '}
        <button type="button" onClick={() => setValues(START)}>Reset</button>
      </p>
      {brief ? null : (
        <div className="bugs">
          <p className="question">Testing the reviewer: I labeled {LABELED} defects by hand.</p>
          <p className="bugs__row" role="img" aria-label={`${FOUND} of ${LABELED} defects found`}>
            {Array.from({ length: LABELED }, (_, i) => <i key={i} className={i < FOUND ? 'is-hit' : ''} />)}
          </p>
          <p className="note">Demo mode, four text patterns and no AI, found {FOUND} with no false alarms. That’s the score the AI has to beat.</p>
        </div>
      )}
    </div>
  );
}
ScoreFigure.propTypes = { full: PropTypes.bool, brief: PropTypes.bool };

export default ScoreFigure;
