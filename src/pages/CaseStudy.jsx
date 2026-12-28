import PropTypes from 'prop-types';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FlowDiagram from '../components/FlowDiagram';
import Icon from '../components/Icon';
import Window from '../components/Window';
import { FIGURES } from '../figures';
import { caseStudies, demoNote, getCaseStudy, homeId, isLive } from '../data/caseStudies.js';
import { scrollToId } from '../utils/scroll';
import NotFound from './NotFound';
import './study.css';

const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The parts of this page, printed the way `tree` would, with the one being read in gold. */
function Contents({ parts }) {
  const [current, setCurrent] = useState(null);

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.4;
      setCurrent(parts.findLast(({ id }) => document.getElementById(id).getBoundingClientRect().top <= line)?.id);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [parts]);

  return (
    <nav className="contents" aria-label="On this page">
      <p>On this page</p>
      <ul>
        {parts.map(({ id, title }) => (
          <li key={id}>
            <button type="button" aria-current={id === current ? 'true' : undefined} onClick={() => scrollToId(id)}>{title}</button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
Contents.propTypes = { parts: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, title: PropTypes.string })).isRequired };

function Study({ study }) {
  const next = caseStudies[(caseStudies.indexOf(study) + 1) % caseStudies.length];
  const Figure = FIGURES[study.demo];
  const status = demoNote(study);
  const parts = useMemo(() => [
    { id: 'how-it-works', title: 'How it works' },
    { id: 'try-it', title: study.demoTitle },
    ...study.sections.map(({ heading }) => ({ id: slugify(heading), title: heading })),
  ], [study]);

  return (
    <article className="study">
      <header className="section study__head">
        <Link className="study__back" to="/" state={{ target: homeId(study) }}><Icon name="back" /> All projects</Link>
        <h1 style={{ '--length': study.title.length, viewTransitionName: `title-${study.slug}` }}>{study.title}</h1>
        <div className="study__pitch">
          <p className="study__sum">{study.summary}</p>
          <p className="study__why">{study.teaser}</p>
          <div className="actions">
            {isLive(study) ? (
              <a className="btn is-solid" href={study.liveUrl} target="_blank" rel="noopener noreferrer">Open the app</a>
            ) : null}
            <a className={isLive(study) ? 'btn' : 'btn is-solid'} href={study.codeUrl} target="_blank" rel="noopener noreferrer">Code on GitHub <Icon name="external" /></a>
          </div>
          {status ? <p className="note">{status}</p> : null}
          <ul className="tags" aria-label="Built with">{study.stack.map((name) => <li key={name}>{name}</li>)}</ul>
        </div>
      </header>

      <section id="how-it-works" className="section study__system" tabIndex={-1} aria-label="How it works">
        <FlowDiagram lanes={study.lanes} />
      </section>

      <div className="section study__body">
        <Contents parts={parts} />
        <div className="study__parts">
          <section id="try-it" tabIndex={-1}>
            <h2>{study.demoTitle}</h2>
            <p className="lead">{study.demoIntro}</p>
            <Window title={`~/projects/${study.slug}`} name={study.demoTitle} className="study__figure"><Figure full /></Window>
            {study.image ? (
              <a className="study__image" href={study.image.src} target="_blank" rel="noopener noreferrer"><img {...study.image} loading="lazy" /></a>
            ) : null}
          </section>
          {study.sections.map(({ heading, body, results }) => (
            <section key={heading} id={slugify(heading)} tabIndex={-1}>
              <h2>{heading}</h2>
              {body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {results ? (
                <dl className="study__results">
                  {results.map((result) => (
                    <div key={result.text}>
                      <dt>{result.value}</dt>
                      <dd>{result.text}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </section>
          ))}
        </div>
      </div>

      <Link className="study__next" to={`/work/${next.slug}`}>
        <span>Next project</span>
        <strong>{next.title}</strong>
        <em>{next.summary}</em>
      </Link>
    </article>
  );
}
Study.propTypes = { study: PropTypes.object.isRequired };

function CaseStudy() {
  const { slug } = useParams();
  const study = getCaseStudy(slug);
  // The key resets the figure and the diagram when moving on to the next project.
  return study ? <Study key={slug} study={study} /> : <NotFound />;
}

export default CaseStudy;
