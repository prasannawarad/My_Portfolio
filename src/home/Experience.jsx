import PropTypes from 'prop-types';
import SectionTitle from '../components/SectionTitle';
import { education, experience } from '../data/experience';
import { dateRange } from '../utils/dates';

/** Jobs and degrees together, latest end date first. "Present" sorts after any year. */
const endOf = (item) => item.duration.split(' — ')[1];
const ROWS = [...education, ...experience].sort((a, b) => endOf(b).localeCompare(endOf(a)));

const CURVES = { merge: 'M0 0 C0 24 28 16 28 40', fork: 'M28 0 C28 24 0 16 0 40' };

function Row({ item }) {
  const about = item.degree
    ? `${[item.distinction, `GPA ${item.gpa}`, item.extra].filter(Boolean).join('. ')}.`
    : item.summary ?? item.points[0];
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
      {item.results ? (
        <ul className="commit__results">
          {item.results.map((result) => <li key={result.text}><strong>{result.value}</strong> {result.text}</li>)}
        </ul>
      ) : null}
      {item.summary ? (
        <div className="commit__does">
          <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
          {item.note ? <p className="note">{item.note}</p> : null}
        </div>
      ) : null}
    </li>
  );
}
Row.propTypes = { item: PropTypes.object.isRequired };

function Experience() {
  return (
    <section id="experience" className="section">
      <SectionTitle>experience</SectionTitle>
      <ol className="graph">{ROWS.map((item) => <Row key={item.id} item={item} />)}</ol>
    </section>
  );
}

export default Experience;
