import { bio } from '../data/experience';
import './notfound.css';

/** Shown when a page fails to load or render, for example after a new version has replaced its files. */
function Broken() {
  return (
    <section className="section lost">
      <h1>That didn’t load.</h1>
      <p className="lead">Something on this page broke. Reloading usually fixes it. If it doesn’t, open this page in a new tab.</p>
      <div className="actions">
        <button type="button" className="btn is-solid" onClick={() => window.location.reload()}>Reload</button>
        <a className="btn" href={`${import.meta.env.BASE_URL}resume.pdf`}>Resume PDF</a>
        <a className="btn" href={`mailto:${bio.email}`}>Email me</a>
      </div>
    </section>
  );
}

export default Broken;
