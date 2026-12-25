import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { bio } from '../data/experience';
import { matcher } from '../utils/search';
import ChatLink from './ChatLink';
import { useChatbot } from './context';
import stripMarkdown from './stripMarkdown';

const SLOW_AFTER_MS = 5000;
const ADDRESS = /(https?:\/\/[^\s)]+[^\s).,;:!?]|[\w.+-]+@[\w-]+\.\w+)/;

/** The AI is asked for plain text, so web and email addresses arrive bare. */
function Linked({ text }) {
  return text.split(ADDRESS).map((part, i) => {
    if (i % 2 === 0) return part;
    const isWeb = part.startsWith('http');
    return <a key={i} href={isWeb ? part : `mailto:${part}`} target={isWeb ? '_blank' : undefined} rel="noopener noreferrer">{part}</a>;
  });
}

/** `term` is what `grep` was looking for. */
function Marked({ text, term = '' }) {
  if (!term) return text;
  // The pattern captures [character before, word], so every third part is a match.
  return text.split(matcher(term)).map((part, i) => (i % 3 === 2 ? <mark key={i}>{part}</mark> : part));
}

function Waiting() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return (
    <p className="entry__wait" role="status">
      {slow ? 'Still thinking. The AI runs on a free plan, so it can take 15 seconds or more.' : 'Thinking'} <i className="cursor" />
    </p>
  );
}

function Entry({ entry, isLast }) {
  const { retry } = useChatbot();
  const { status, text, rows, links } = entry;
  // "Try again" removes itself, so focus needs somewhere to go.
  const tryAgain = () => {
    retry(entry.id);
    document.getElementById('chat-panel').focus();
  };

  return (
    <li className="entry">
      <p className="entry__question"><span aria-hidden="true">❯</span> <span className="sr">You asked: </span>{entry.question}</p>
      {text ? <p className="entry__text"><Linked text={stripMarkdown(text)} />{status === 'waiting' ? <i className="cursor" /> : null}</p> : null}
      {status === 'waiting' && !text ? <Waiting /> : null}
      {status === 'stopped' ? <p className="entry__wait">Stopped, because you moved on to something else.</p> : null}
      {status === 'failed' ? (
        <div className="entry__failed" role="alert">
          <p>{entry.error} You can also email me at <a href={`mailto:${bio.email}`}>{bio.email}</a>.</p>
          {entry.canRetry && isLast ? <button type="button" className="btn" onClick={tryAgain}>Try again</button> : null}
        </div>
      ) : null}
      {rows ? (
        <ul className="entry__rows">
          {rows.map((row) => {
            const body = (
              <>
                <strong className={row.link?.say && 'is-command'}><Marked text={row.name} term={row.term} /></strong>
                {row.note ? <span><Marked text={row.note} term={row.term} /></span> : null}
              </>
            );
            return <li key={row.name}>{row.link ? <ChatLink link={row.link}>{body}<Icon name="arrow" /></ChatLink> : <div>{body}</div>}</li>;
          })}
        </ul>
      ) : null}
      {links?.length ? (
        <p className="entry__links">
          {links.map((link) => <ChatLink key={link.label} link={link} className="btn">{link.label}</ChatLink>)}
        </p>
      ) : null}
    </li>
  );
}

Entry.propTypes = {
  entry: PropTypes.shape({
    id: PropTypes.number.isRequired,
    question: PropTypes.string.isRequired,
    status: PropTypes.oneOf(['done', 'waiting', 'stopped', 'failed']).isRequired,
    text: PropTypes.string,
    rows: PropTypes.array,
    links: PropTypes.array,
    error: PropTypes.string,
    canRetry: PropTypes.bool,
  }).isRequired,
  isLast: PropTypes.bool.isRequired,
};

export default Entry;
