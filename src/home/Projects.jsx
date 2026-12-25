import { Fragment, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SectionTitle from '../components/SectionTitle';
import Window from '../components/Window';
import { caseStudies, demoNote } from '../data/caseStudies';
import { projects } from '../data/projects';
import { FIGURES } from '../figures';
import { pageTop } from '../utils/scroll';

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

function Projects() {
  const stack = useMeasuredWindows();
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
                <div className="actions">
                  <Link className="btn is-solid" to={`/work/${item.slug}`} viewTransition>How it works</Link>
                  <a className="btn" href={item.codeUrl} target="_blank" rel="noopener noreferrer">Code</a>
                  {isLive(item) ? <a className="btn" href={item.liveUrl} target="_blank" rel="noopener noreferrer">Open the app</a> : null}
                </div>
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

      <h3 id="more-projects" className="subhead">More projects</h3>
      <p className="note ls__note">Each one opens its code on GitHub.</p>
      <ul className="ls">
        {projects.map((item) => (
          <li key={item.id} id={`p-${item.id}`}>
            <a href={item.projectUrl} target="_blank" rel="noopener noreferrer">
              <strong>{item.title}{'\u00a0'}<Icon name="external" /></strong>
              <span className="ls__what">{item.description}{item.award ? <em> {item.award}.</em> : null}</span>
              <span className="ls__tags">{item.tags.join(', ')}</span>
            </a>
            {isLive(item) ? (
              <a className="ls__live" href={item.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${item.title}`}>Try it</a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Projects;
