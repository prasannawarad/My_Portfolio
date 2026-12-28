import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { coverPage } from '../utils/overlay';

/** Same window chrome as the original site, except the three buttons do what they say. */
function Window({ title, name, id = undefined, className = '', style = undefined, children }) {
  const [state, setState] = useState('open');
  const [reopened, setReopened] = useState(false);
  const box = useRef(null);

  // Going anywhere, even to a section of the same page, ends full screen. Done while rendering, so
  // ScrollManager measures the page with this window back in its place.
  const { key } = useLocation();
  const [seenKey, setSeenKey] = useState(key);
  if (key !== seenKey) {
    setSeenKey(key);
    if (state === 'max') setState('open');
  }

  useEffect(() => {
    if (state !== 'max') return undefined;
    // One Escape closes one thing: the chat first, if it's open over this window.
    const onKey = (event) => {
      const isForChat = event.defaultPrevented || document.querySelector('.dock.is-open');
      if (event.key === 'Escape' && !isForChat) setState('open');
    };
    window.addEventListener('keydown', onKey);
    const covered = [document.querySelector('.site-footer')];
    for (let node = box.current; node.id !== 'main'; node = node.parentElement) {
      covered.push(...[...node.parentElement.children].filter((sibling) => sibling !== node));
    }
    const release = coverPage(covered);
    return () => {
      window.removeEventListener('keydown', onKey);
      release();
    };
  }, [state]);

  const reopen = () => {
    setReopened(true);
    setState('open');
  };

  if (state === 'closed') {
    return (
      <p id={id} className={`reopen ${className}`} style={style}>
        [{title}: closed] <button type="button" autoFocus onClick={reopen}>Reopen</button>
      </p>
    );
  }

  return (
    <article ref={box} id={id} className={`window is-${state} ${className}`} style={style} aria-label={name}>
      <header className="window__bar">
        <span className="dots">
          <button type="button" className="is-red" autoFocus={reopened} aria-label={`Close ${name}`} onClick={() => setState('closed')} />
          <button type="button" className="is-yellow" aria-label={state === 'min' ? `Expand ${name}` : `Minimize ${name}`} onClick={() => setState(state === 'min' ? 'open' : 'min')} />
          <button type="button" className="is-green" aria-label={state === 'max' ? `Restore ${name}` : `Fill the screen with ${name}`} onClick={() => setState(state === 'max' ? 'open' : 'max')} />
        </span>
        <span className="window__title">{title}</span>
      </header>
      {state === 'min' ? null : <div className="window__body">{children}</div>}
    </article>
  );
}

Window.propTypes = {
  title: PropTypes.string.isRequired,
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  className: PropTypes.string,
  style: PropTypes.object,
  children: PropTypes.node.isRequired,
};

export default Window;
