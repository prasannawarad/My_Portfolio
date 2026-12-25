import { siteDetails } from '../data/about';
import { bio } from '../data/experience';
import './footer.css';

function Footer() {
  return (
    <footer className="site-footer">
      <div>
        <h2>What you’re looking at</h2>
        <p>{siteDetails}</p>
      </div>
      <ul>
        <li><a href={`mailto:${bio.email}`}>Email</a></li>
        <li><a href={bio.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
        <li><a href={bio.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
        <li><a href={bio.siteRepo} target="_blank" rel="noopener noreferrer">Source code</a></li>
      </ul>
      <p className="site-footer__name">© {new Date().getFullYear()} {bio.name}</p>
    </footer>
  );
}

export default Footer;
