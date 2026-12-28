import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';
import { useDeck, useSwipe } from '../utils/swipe';
import Picture from './Picture';
import './player.css';

/** True while the element crosses the middle of the screen. */
function useCentered(ref) {
  const [centered, setCentered] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setCentered(entries.at(-1).isIntersecting), { rootMargin: '-45% 0px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return centered;
}

/**
 * How a phone shows a set of pictures: one screen that plays by itself, like stories in a social app.
 * The characters rearrange for each slide. Swiping or tapping a bar takes over, and it stops at the end.
 */
function Player({ heading, name, slides, grids, showLabels = false }) {
  const box = useRef(null);
  const centered = useCentered(box);
  const { index, goTo, track } = useDeck();
  const [still] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(!still);
  const stop = () => setPlaying(false);
  const swipe = useSwipe(stop);
  const isLast = index === slides.length - 1;

  const toggle = () => {
    if (!playing && isLast) goTo(0);
    setPlaying(!playing);
  };
  const button = isLast ? 'Replay' : 'Play';

  return (
    <div ref={box} className={`player ${playing ? 'is-playing' : ''} ${centered ? '' : 'is-waiting'}`}>
      <div className="player__head">
        {heading}
        {still ? null : <button type="button" className="player__toggle" onClick={toggle}>{playing ? 'Pause' : button}</button>}
      </div>
      <nav className="player__bars" aria-label={name}>
        {slides.map(({ label, seconds }, i) => (
          <button
            key={label}
            type="button"
            className={i < index ? 'is-done' : ''}
            aria-label={label}
            aria-current={i === index ? 'step' : undefined}
            onClick={() => { stop(); goTo(i); }}
          >
            {/* The bar filling up is also the timer. */}
            <i><b style={{ animationDuration: `${seconds}s` }} onAnimationEnd={() => (isLast ? stop() : goTo(index + 1))} /></i>
            {showLabels ? label : null}
          </button>
        ))}
      </nav>
      <div className="player__stage">
        <Picture grids={grids} picture={slides[index].picture} />
        <div {...track} {...swipe}>
          {slides.map(({ label, content }) => <article key={label}>{content}</article>)}
        </div>
      </div>
    </div>
  );
}
Player.propTypes = {
  heading: PropTypes.node.isRequired,
  name: PropTypes.string.isRequired,
  slides: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    picture: PropTypes.func.isRequired,
    seconds: PropTypes.number.isRequired,
    content: PropTypes.node.isRequired,
  })).isRequired,
  grids: PropTypes.arrayOf(PropTypes.arrayOf(PropTypes.number)).isRequired,
  showLabels: PropTypes.bool,
};

export default Player;
