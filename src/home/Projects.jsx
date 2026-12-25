import PropTypes from 'prop-types';
import { Fragment, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SectionTitle from '../components/SectionTitle';
import Window from '../components/Window';
import { caseStudies, demoNote } from '../data/caseStudies';
import { projects } from '../data/projects';
import { FIGURES } from '../figures';
import { pageTop } from '../utils/scroll';
import { useDeck } from '../utils/swipe';
import usePhone from '../utils/usePhone';

const isLive = (item) => item.liveUrl && !item.demoOffline;
/** Apps anyone can use without signing in, named in the introduction whenever they are live. */
const OPEN_NOW = projects.filter((item) => isLive(item) && ['home-1', 'home-2'].includes(item.id));

const laneNames = (lane) => lane.steps.map((step) => (Array.isArray(step) ? `[${step.map((part) => part.name).join(' + ')}]` : step.name));

/** Tells the CSS how tall each window is, so one that doesn't fit the screen only pins at its bottom edge. */
function useMeasuredWindows() {
  const stack = useRef(null);
  useEffect(() => {
    const windows = [...stack.current.children];
    const observer = new ResizeObserver(() => {
      windows.forEach((item) => item.style.setProperty('--height', `${item.offsetHeight}px`));
    });
    windows.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
  return stack;
}

/** Tabbing backwards reaches windows that later ones have slid over. Scrolls back to where this one is on top. */
function uncover({ target, currentTarget: stack }) {
  const windows = [...stack.children];
  const index = windows.findIndex((item) => item.contains(target));
  if (target === windows[index]) return; // Something is already scrolling to it (see scrollToId).
  const { bottom } = target.getBoundingClientRect();
  if (!windows.slice(index + 1).some((item) => item.getBoundingClientRect().top < bottom)) return;
  const pinnedAt = parseFloat(getComputedStyle(windows[index]).top);
  window.scrollTo({ top: pageTop(windows[index]) - pinnedAt, behavior: 'instant' });
}

function Buttons({ item }) {
  return (
    <div className="actions">
      <Link className="btn is-solid" to={`/work/${item.slug}`} viewTransition>How it works</Link>
      <a className="btn" href={item.codeUrl} target="_blank" rel="noopener noreferrer">Code</a>
      {isLive(item) ? <a className="btn" href={item.liveUrl} target="_blank" rel="noopener noreferrer">Open the app</a> : null}
    </div>
  );
}

/** Wide screens: a window for each project, piling up like a desktop as the page scrolls. */
function Windows() {
  const stack = useMeasuredWindows();
  return (
    <div ref={stack} className="stack" onFocus={uncover}>
      {caseStudies.map((item, index) => {
        const Figure = FIGURES[item.demo];
        const lane = item.lanes.at(-1);
        const status = demoNote(item);
        return (
          <Window key={item.slug} id={`w-${item.slug}`} title={`~/projects/${item.slug}`} name={item.title} className="work" style={{ '--i': index }}>
            <div className="work__copy">
              <h3 style={{ viewTransitionName: `title-${item.slug}` }}>{item.title}</h3>
              <p className="work__sum">{item.summary}</p>
              <p>{item.teaser}</p>
              <ul className="tags" aria-label="Built with">{item.stack.map((name) => <li key={name}>{name}</li>)}</ul>
              <Buttons item={item} />
              {status ? <p className="note">{status}</p> : null}
            </div>
            <div className="work__figure"><Figure /></div>
            <p className="lane" aria-label={`${lane.label}: ${laneNames(lane).join(', then ')}`}>
              {laneNames(lane).map((name, i) => <span key={name}>{i ? <i aria-hidden="true">──▶ </i> : null}{name}</span>)}
            </p>
          </Window>
        );
      })}
    </div>
  );
}

/** Phones: one terminal window with a tab for each project. Swipe, or tap a tab. The case study has the rest. */
function Tabs() {
  const { index, goTo, track } = useDeck();
  return (
    <div className="window tabs">
      <nav className="tabs__bar" aria-label="Featured projects">
        {caseStudies.map((item, i) => (
          <button key={item.slug} type="button" aria-current={i === index ? 'true' : undefined} onClick={() => goTo(i)}>{item.tab}</button>
        ))}
      </nav>
      <div {...track}>
        {caseStudies.map((item) => {
          const Figure = FIGURES[item.demo];
          return (
            <article key={item.slug} id={`w-${item.slug}`} className="tabs__page" aria-label={item.title}>
              <h3 style={{ viewTransitionName: `title-${item.slug}` }}>{item.title}</h3>
              <p className="work__sum">{item.summary}</p>
              <Figure brief />
              <Buttons item={item} />
            </article>
          );
        })}
      </div>
    </div>
  );
}

const Tags = ({ item }) => <span className="ls__tags">{item.tags.join(', ')}</span>;
const What = ({ item }) => <span className="ls__what">{item.description}{item.award ? <em> {item.award}.</em> : null}</span>;

/** The other projects. On a phone each row opens to say more, so all of them fit on a screen or so. */
function MoreProjects({ folded }) {
  return (
    <ul className={`ls ${folded ? 'is-folded' : ''}`}>
      {projects.map((item) => (
        <li key={item.id} id={`p-${item.id}`}>
          {folded ? (
            <details>
              <summary>
                <strong>{item.title}</strong>
                {isLive(item) ? <span className="ls__badge">live</span> : null}
                <Tags item={item} />
                <Icon name="plus" />
              </summary>
              <div className="ls__more">
                <What item={item} />
                <div className="actions">
                  {isLive(item) ? <a className="btn is-solid" href={item.liveUrl} target="_blank" rel="noopener noreferrer">Open the app</a> : null}
                  <a className="btn" href={item.projectUrl} target="_blank" rel="noopener noreferrer">Code</a>
                </div>
              </div>
            </details>
          ) : (
            <>
              <a href={item.projectUrl} target="_blank" rel="noopener noreferrer">
                <strong>{item.title}{'\u00a0'}<Icon name="external" /></strong>
                <What item={item} />
                <Tags item={item} />
              </a>
              {isLive(item) ? (
                <a className="ls__live" href={item.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title}`}>Try it</a>
              ) : null}
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

const itemShape = { item: PropTypes.object.isRequired };
Buttons.propTypes = itemShape;
Tags.propTypes = itemShape;
What.propTypes = itemShape;
MoreProjects.propTypes = { folded: PropTypes.bool.isRequired };

function Projects() {
  const isPhone = usePhone();
  return (
    <section id="projects" className="section">
      <SectionTitle>projects</SectionTitle>
      <p className="lead">
        Three I’d show you first. The figures work, so go ahead and touch them.
        {OPEN_NOW.length ? ' For a live app, open ' : null}
        {OPEN_NOW.map((item, i) => (
          <Fragment key={item.id}>{i ? ' or ' : null}<a href={item.liveUrl} target="_blank" rel="noopener noreferrer">{item.title}</a></Fragment>
        ))}
        {OPEN_NOW.length ? '.' : null}
      </p>
      {isPhone ? <Tabs /> : <Windows />}

      <h3 id="more-projects" className="subhead">More projects</h3>
      <p className="note ls__note">{isPhone ? 'Tap one to see what it does.' : 'Each one opens its code on GitHub.'}</p>
      <MoreProjects folded={isPhone} />
    </section>
  );
}

export default Projects;
