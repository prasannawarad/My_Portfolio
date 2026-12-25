import { Link, useLocation } from 'react-router-dom';
import './notfound.css';

const PLACES = [
  ['/', 'home', 'Start from the top'],
  ['/projects', 'projects', 'What I’ve built, and how it works'],
  ['/experience', 'experience', 'Where I’ve worked and studied'],
];

function NotFound() {
  const { pathname } = useLocation();
  return (
    <section className="section lost">
      <p className="lost__cmd" aria-hidden="true"><span>❯</span> cd ~{pathname}<br />no such page</p>
      <h1>Nothing lives here.</h1>
      <p className="lead">The link may be old, or the address has a typo. These all work:</p>
      <ul>
        {PLACES.map(([to, name, what]) => (
          <li key={to}><Link to={to}><strong><i aria-hidden="true">~/</i>{name}</strong> <span>{what}</span></Link></li>
        ))}
      </ul>
    </section>
  );
}

export default NotFound;
