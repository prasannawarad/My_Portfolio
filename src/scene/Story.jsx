import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { scrollToId } from '../utils/scroll';
import useMediaQuery from '../utils/useMediaQuery';
import { setCover } from './backdrop';
import { canAnimate, startBlock } from './block';
import { chapters } from './chapters';
import StillPicture from './StillPicture';
import './story.css';

/** Every way to lay out exactly 19,000 characters that suits some screen. */
const GRIDS = [[380, 50], [250, 76], [200, 95], [190, 100], [152, 125], [125, 152], [100, 190]];

const chapterText = ({ when, title, text }) => (
  <>
    <p className="story__when">{when}</p>
    <h3>{title}</h3>
    <p className="story__text">{text}</p>
  </>
);

/** Whether a picture and its words fit on one screen. Not on a phone turned sideways, a very small one, or with very large text. */
const FITS = '(min-width: 20.5em) and (orientation: portrait), (min-width: 35em) and (min-height: 35em)';

/** The whole story as an ordinary list, for small screens, reduced motion and browsers without WebGL. */
function StoryList() {
  return (
    <div className="story__list">
      <h2 id="story-title">How I got here</h2>
      <ol>
        {chapters.map((chapter) => (
          <li key={chapter.label}>
            <StillPicture grids={GRIDS} picture={chapter.picture} />
            {chapterText(chapter)}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One block of characters, pinned while the page scrolls through the four chapters. */
function StoryScroll() {
  const track = useRef(null);
  const stage = useRef(null);
  const canvas = useRef(null);
  const block = useRef(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    block.current = startBlock(canvas.current, { grids: GRIDS });
    setCover(track.current);
    return () => {
      block.current.stop();
      setCover(null);
    };
  }, []);

  useEffect(() => {
    block.current.show(chapters[active].picture);
  }, [active]);

  // A layout effect, so the listener is gone before the elements it measures are.
  useLayoutEffect(() => {
    const onScroll = () => {
      const scrolled = stage.current.offsetTop / (track.current.offsetHeight - stage.current.offsetHeight);
      setActive(chapters.filter((chapter) => scrolled >= chapter.start).length - 1);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goTo = ({ start }) => {
    const distance = track.current.offsetHeight - stage.current.offsetHeight;
    const top = track.current.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(stage.current).top);
    window.scrollTo({ top: top + (start + 0.06) * distance, behavior: 'smooth' });
  };

  return (
    <div ref={track} className="story__track">
      <div ref={stage} className="story__stage">
        <canvas ref={canvas} aria-hidden="true" />
        <div className="story__bar">
          <h2 id="story-title">How I got here</h2>
          <nav aria-label="Chapters">
            {chapters.map((chapter, index) => (
              <button key={chapter.label} type="button" aria-current={index === active ? 'step' : undefined} onClick={() => goTo(chapter)}>
                {chapter.label}
              </button>
            ))}
          </nav>
          <button type="button" className="story__skip" onClick={() => scrollToId('projects')}>Skip to projects</button>
        </div>
        <div className="story__copy">
          {chapters.map((chapter, index) => (
            <article key={chapter.label} className={index === active ? 'is-active' : ''}>
              {chapterText(chapter)}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

function Story() {
  const [animated] = useState(canAnimate);
  const fits = useMediaQuery(FITS);
  return (
    <section className="story" aria-labelledby="story-title">
      {animated && fits ? <StoryScroll /> : <StoryList />}
    </section>
  );
}

export default Story;
