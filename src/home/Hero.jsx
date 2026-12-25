import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HeroChat from '../chat/HeroChat';
import { bio, yearsWorked } from '../data/experience';
import { setPortrait } from '../scene/backdrop';
import photoUrl from '../scene/portrait.webp';
import { prefersReducedMotion } from '../utils/motion';

/** A word that resolves out of random letters, once. */
function Decode({ text, delay }) {
  const [shown, setShown] = useState(() => (prefersReducedMotion() ? text : ''));
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const start = performance.now() + delay;
    let frame = 0;
    const step = (now) => {
      const solved = Math.max(0, (now - start) / 55);
      const letters = [...text].map((letter, i) => {
        if (i < solved - 4) return letter;
        return i < solved ? String.fromCharCode(97 + Math.floor(Math.random() * 26)) : ' ';
      });
      setShown(letters.join(''));
      if (solved < text.length + 4) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [delay, text]);
  return <span className="decode" data-text={text} aria-hidden="true"><span>{shown}</span></span>;
}
Decode.propTypes = { text: PropTypes.string.isRequired, delay: PropTypes.number.isRequired };

function Hero() {
  const slot = useRef(null);
  useEffect(() => {
    setPortrait(slot.current);
    return () => setPortrait(null);
  }, []);
  const [first, last] = bio.shortName.split(' ');

  return (
    <section id="home" className="hero">
      <div ref={slot} className="portrait" role="img" aria-label={`Portrait of ${bio.shortName}, drawn in text characters`}>
        <img src={photoUrl} alt="" />
      </div>
      <div className="hero__copy">
        <p className="hero__cmd" aria-hidden="true"><span>❯</span> whoami</p>
        <h1 aria-label={bio.shortName}>
          <Decode text={first} delay={300} />
          <Decode text={last} delay={500} />
        </h1>
        <p className="hero__line">{bio.headline}</p>
        <p className="hero__now">{bio.now}</p>
        <ul className="hero__facts" aria-label="At a glance">
          {[`${yearsWorked}+ years, including an internship`, ...bio.facts].map((fact) => <li key={fact}>{fact}</li>)}
        </ul>
        <div className="actions">
          <Link className="btn is-solid" to="/projects">See my projects</Link>
          <Link className="btn" to="/resume">Resume</Link>
        </div>
      </div>
      <HeroChat />
    </section>
  );
}

export default Hero;
