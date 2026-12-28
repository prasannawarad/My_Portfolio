import PropTypes from 'prop-types';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SectionTitle from '../components/SectionTitle';
import Window from '../components/Window';
import { caseStudies, demoNote, homeId, isLive } from '../data/caseStudies';
import { projects } from '../data/projects';
import { FIGURES } from '../figures';
import { pageTop } from '../utils/scroll';
import { useDeck } from '../utils/swipe';
import usePhone from '../utils/usePhone';

const FEATURED = caseStudies.filter((item) => item.featured);
/** Everything else, with the case studies that aren't featured first. */
const MORE = [
  ...caseStudies.filter((item) => !item.featured).map((item) => ({ ...item, id: item.slug, tags: item.stack, projectUrl: item.codeUrl })),
  ...projects,
];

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
      {isLive(item) ? <a className="btn" href={item.liveUrl} target="_blank" rel="noopener noreferrer">Open the app</a> : null}
      <a className="btn" href={item.codeUrl} target="_blank" rel="noopener noreferrer">Code</a>
    </div>
  );
}

/** How a project did in its own test, as bars of 25 blocks. */
function Scores({ label, rows }) {
  return (
    <figure className="scores">
      <figcaption>{label}</figcaption>
      <dl>{rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd style={{ '--score': value }}>{value.toFixed(2)}</dd></div>)}</dl>
    </figure>
  );
}

/** Wide screens: a window for each project, piling up like a desktop as the page scrolls. */
function Windows() {
  const stack = useMeasuredWindows();
  return (
    <div ref={stack} className="stack" onFocus={uncover}>
      {FEATURED.map((item, index) => {
        const Figure = FIGURES[item.demo];
        const lane = item.lanes.at(-1);
        const status = demoNote(item);
        return (
          <Window key={item.slug} id={homeId(item)} title={`~/projects/${item.slug}`} name={item.title} className="work" style={{ '--i': index }}>
            <div className="work__copy">
              <h3 style={{ viewTransitionName: `title-${item.slug}` }}>{item.title}</h3>
              <p className="work__sum">{item.summary}</p>
              <p>{item.teaser}</p>
              <ul className="tags" aria-label="Built with">{item.stack.map((name) => <li key={name}>{name}</li>)}</ul>
              {item.scores ? <Scores {...item.scores} /> : null}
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
        {FEATURED.map((item, i) => (
          <button key={item.slug} type="button" aria-current={i === index ? 'true' : undefined} onClick={() => goTo(i)}>{item.tab}</button>
        ))}
      </nav>
      <div {...track}>
        {FEATURED.map((item) => {
          const Figure = FIGURES[item.demo];
          return (
            <article key={item.slug} id={homeId(item)} className="tabs__page" aria-label={item.title}>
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
      {MORE.map((item) => (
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
                  {item.slug ? <Link className="btn is-solid" to={`/work/${item.slug}`}>How it works</Link> : null}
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
                <a className="ls__live" href={item.liveUrl} target="_blank" rel="noopener noreferrer" aria-label={`Live app: ${item.title}`}>Live app</a>
              ) : null}
              {item.slug ? <Link className="ls__live" to={`/work/${item.slug}`} aria-label={`How ${item.title} works`}>How it works</Link> : null}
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
Scores.propTypes = { label: PropTypes.string.isRequired, rows: PropTypes.array.isRequired };
MoreProjects.propTypes = { folded: PropTypes.bool.isRequired };

function Projects() {
  const isPhone = usePhone();
  return (
    <section id="projects" className="section">
      <SectionTitle>projects</SectionTitle>
      <p className="lead">Three I’d show you first. The figures are interactive, so go ahead and play with them.</p>
      {isPhone ? <Tabs /> : <Windows />}

      <h3 id="more-projects" className="subhead">More projects</h3>
      <p className="note ls__note">{isPhone ? 'Tap one to see what it does.' : 'Each one opens its code on GitHub. The buttons go to the app itself or to how it works.'}</p>
      <MoreProjects folded={isPhone} />
    </section>
  );
}

export default Projects;
