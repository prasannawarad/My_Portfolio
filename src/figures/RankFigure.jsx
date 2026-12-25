import PropTypes from 'prop-types';
import { useState } from 'react';
import './rank.css';

const K = 60; // the constant RAGBase uses
/**
 * The keyword ranks are what RAGBase's released code (tokenizer.ts and bm25.ts) returns for these
 * passages and this question, so run it again before changing a word. The last two
 * share no words with it, so they tie and keep their stored order. The vector ranks are invented.
 */
const PASSAGES = [
  { id: 'a', text: 'A late delivery under B7 earns a credit of 2% per week.', source: 'Supply contract', short: '2% credit per week', keyword: 2, vector: 2 },
  { id: 'b', text: 'Making it right when orders run behind.', source: 'Customer FAQ', short: 'orders running behind', keyword: 4, vector: 1 },
  { id: 'c', text: 'Notices under schedule B7 must cite schedule B7.', source: 'Supply contract', short: 'how to cite B7', keyword: 1, vector: 5 },
  { id: 'd', text: 'Our shipping partners and their regions.', source: 'Operations guide', short: 'shipping partners', keyword: 5, vector: 3 },
  { id: 'e', text: 'Schedule index: B1 to B9.', source: 'Supply contract', short: 'index of schedules', keyword: 3, vector: 4 },
].map((passage) => ({ ...passage, score: 1 / (K + passage.keyword) + 1 / (K + passage.vector) }));

[...PASSAGES].sort((a, b) => b.score - a.score).forEach((passage, index) => { passage.fused = index + 1; });
const LISTS = ['keyword', 'fused', 'vector'];

const pickProps = (passage, picked, onPick) => ({
  type: 'button',
  'aria-pressed': passage.id === picked,
  onClick: () => onPick(passage.id),
  // Mouse only: on a phone this would fire while the visitor is scrolling past.
  onPointerEnter: (event) => event.pointerType === 'mouse' && onPick(passage.id),
});

/** All three lists at once, with a line following each passage across. Needs a wide screen. */
function Board({ picked, onPick, full }) {
  const y = (rank) => (rank - 0.5) * 20;
  const pickedLast = [...PASSAGES].sort((a, b) => (a.id === picked) - (b.id === picked));
  return (
    <div className="rank__board">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {pickedLast.map((item) => {
          const [k, f, v] = LISTS.map((list) => y(item[list]));
          return (
            <g key={item.id} className={item.id === picked ? 'is-picked' : ''}>
              <path d={`M30 ${k} C33 ${k} 32 ${f} 35 ${f}`} />
              <path d={`M70 ${v} C67 ${v} 68 ${f} 65 ${f}`} />
            </g>
          );
        })}
      </svg>
      {LISTS.map((list) => (
        <div key={list} className="rank__col">
          <p className="rank__name">{list}</p>
          <ol>
            {[...PASSAGES].sort((a, b) => a[list] - b[list]).map((item) => (
              <li key={item.id}>
                <button {...pickProps(item, picked, onPick)}><b>{item[list]}</b> <span>{full ? item.text : item.short}</span></button>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

/** One list that re-sorts itself, for screens too narrow to show three. */
function Switcher({ picked, onPick }) {
  const [list, setList] = useState('keyword');
  return (
    <div className="rank__switcher">
      <div className="rank__tabs" role="group" aria-label="Sort by">
        {['keyword', 'vector', 'fused'].map((name) => (
          <button key={name} type="button" aria-pressed={name === list} onClick={() => setList(name)}>{name}</button>
        ))}
      </div>
      <ol>
        {PASSAGES.map((item) => (
          <li key={item.id} style={{ '--rank': item[list] }}>
            <button {...pickProps(item, picked, onPick)}><b>{item[list]}</b> <span>{item.short}</span></button>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** How RAGBase merges a keyword ranking and a vector ranking. `full` prints whole passages, `brief` only the lists. */
function RankFigure({ full = false, brief = false }) {
  const [picked, setPicked] = useState('a');
  const passage = PASSAGES.find((item) => item.id === picked);
  return (
    <div className={`rank ${full ? 'is-full' : ''} ${brief ? 'is-brief' : ''}`}>
      <p className="question">“What do we owe if a shipment is late under schedule B7?”</p>
      {brief ? null : <Board picked={picked} onPick={setPicked} full={full} />}
      <Switcher picked={picked} onPick={setPicked} />
      {brief ? <p className="note">Second in both, so first when fused. Made-up passages, real formula.</p> : (
        <>
          <p className="rank__out" aria-live="polite">
            {passage.text} <em>{passage.source}</em>
            <code>1/(60+{passage.keyword}) + 1/(60+{passage.vector}) = {passage.score.toFixed(4)}</code>
          </p>
          <p className="note">The right passage is second in both lists, which puts it first overall. The keyword ranks and the formula are RAGBase’s own; the passages and vector ranks are made up.</p>
        </>
      )}
    </div>
  );
}

const pickShape = { picked: PropTypes.string.isRequired, onPick: PropTypes.func.isRequired };
Board.propTypes = { ...pickShape, full: PropTypes.bool.isRequired };
Switcher.propTypes = pickShape;
RankFigure.propTypes = { full: PropTypes.bool, brief: PropTypes.bool };

export default RankFigure;
