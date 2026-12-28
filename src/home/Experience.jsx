import PropTypes from 'prop-types';
import SectionTitle from '../components/SectionTitle';
import { education, experience, next } from '../data/experience';
import { dateRange } from '../utils/dates';
import usePhone from '../utils/usePhone';

/** Jobs and degrees together, latest end date first, then latest start. "Present" sorts after any year. Roles held during a degree are listed inside it. */
const latest = (item) => item.duration.split(' — ').reverse().join();
const ROWS = [...education, ...experience.filter((item) => !item.during)].sort((a, b) => latest(b).localeCompare(latest(a)));

const CURVES = { merge: 'M0 0 C0 24 28 16 28 40', fork: 'M28 0 C28 24 0 16 0 40' };

/** Phones fold the details away. */
function Row({ item, folded }) {
  const alongside = experience.filter(({ during }) => during === item.id);
  const about = item.degree
    ? `${[item.distinction, `GPA ${item.gpa}`, item.extra].filter(Boolean).join('. ')}.`
    : item.summary;
  const details = item.summary ? (
    <>
      {item.results ? (
        <ul className="commit__results">
          {item.results.map((result) => <li key={result.text}><strong>{result.value}</strong> {result.text}</li>)}
        </ul>
      ) : null}
      <div className="commit__does">
        <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
        {item.note ? <p className="note">{item.note}</p> : null}
      </div>
    </>
  ) : alongside.length ? (
    <ul className="commit__does commit__also">
      {alongside.map((role) => (
        <li key={role.id} id={`x-${role.id}`}>
          <strong>{role.role}</strong>, {role.team ? `${role.company} (${role.team})` : role.company} <span>{dateRange(role.duration, 'short')}</span>
          <p>{role.points[0]}</p>
        </li>
      ))}
    </ul>
  ) : null;
  const summary = item.degree ? 'What else I did there' : `What I ${item.current ? 'do' : 'did'}`;
  return (
    <li id={`x-${item.id}`} className={`commit is-${item.rail}`}>
      <span className="rail" aria-hidden="true">
        {CURVES[item.rail] ? <svg viewBox="0 0 28 40"><path d={CURVES[item.rail]} /></svg> : null}
      </span>
      <p className="commit__when">{dateRange(item.duration, 'short')}</p>
      <div className="commit__body">
        <h3>{item.role ?? item.degree}</h3>
        <p className="commit__org">{[item.company ?? item.institution, item.team].filter(Boolean).join(', ')}{item.place ? ` · ${item.place}` : null}</p>
        <p>{about}</p>
      </div>
      {details && folded ? <details><summary>{summary}</summary>{details}</details> : details}
    </li>
  );
}
Row.propTypes = { item: PropTypes.object.isRequired, folded: PropTypes.bool.isRequired };

/** The top of the history: a row nobody has written yet. */
function OpenRow() {
  return (
    <li className="commit is-next">
      <span className="rail" aria-hidden="true" />
      <p className="commit__when">Next</p>
      <div className="commit__body">
        <h3>Your team?</h3>
        <p>{next.text} <a className="link" href={next.href}>Tell me about yours</a></p>
      </div>
    </li>
  );
}

function Experience() {
  const isPhone = usePhone();
  return (
    <section id="experience" className="section">
      <SectionTitle>experience</SectionTitle>
      <ol className="graph">
        <OpenRow />
        {ROWS.map((item) => <Row key={item.id} item={item} folded={isPhone} />)}
      </ol>
    </section>
  );
}

export default Experience;
