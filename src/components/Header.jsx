import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { normalizePath } from '../config/routeMeta.js';
import { bio, next } from '../data/experience';
import { useOverlay } from '../utils/overlay';
import { SECTION_IDS } from '../utils/scroll';
import './header.css';

const LINKS = [
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['about', 'About'],
  ['contact', 'Contact'],
];

/** The homepage section under the reader's eye line, so the menu can show where they are. */
function useCurrentSection(pathname) {
  const [current, setCurrent] = useState('home');
  useEffect(() => {
    if (!SECTION_IDS.includes(pathname.slice(1) || 'home')) {
      setCurrent(pathname.startsWith('/work/') ? 'projects' : '');
      return undefined;
    }
    const update = () => {
      const line = window.innerHeight * 0.4;
      setCurrent(SECTION_IDS.filter((id) => document.getElementById(id)?.getBoundingClientRect().top <= line).at(-1));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]);
  return current;
}

function Header() {
  const pathname = normalizePath(useLocation().pathname);
  const current = useCurrentSection(pathname);
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const close = () => setOpen(false);
  useOverlay(open, { behind: '#main, .site-footer, .dock', close });

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      close();
      menu.current.focus();
    };
    window.addEventListener('keydown', onKey);
    // Turning a phone sideways can bring in the wide layout, which has no menu to close.
    const wide = window.matchMedia('(min-width: 51.3em)');
    wide.addEventListener('change', close);
    return () => {
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header className={`site-header ${open ? 'is-open' : ''}`}>
      <a className="skip" href="#main">Skip to content</a>
      <div className="site-header__who">
        <Link to="/" className="site-header__name" replace={open} onClick={close}>
          <span aria-hidden="true">❯</span> {bio.shortName}
        </Link>
        <Link to="/contact" className="site-header__next" replace={open} onClick={close}>{next.status}</Link>
      </div>
      <button ref={menu} type="button" className="site-header__menu" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <nav id="site-nav" aria-label="Main">
        {LINKS.map(([id, label]) => (
          <Link key={id} to={`/${id}`} replace={open} aria-current={current === id ? 'true' : undefined} onClick={close}>{label}</Link>
        ))}
        <Link to="/resume" className="site-header__resume" replace={open} aria-current={pathname === '/resume' ? 'page' : undefined} onClick={close}>Resume</Link>
      </nav>
    </header>
  );
}

export default Header;
