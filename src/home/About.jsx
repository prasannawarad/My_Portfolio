import { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Window from '../components/Window';
import { aboutIntro, interests, principles } from '../data/about';
import Player from '../scene/Player';
import ShapeField from '../scene/ShapeField';
import { SHAPE_GRIDS, shapes } from '../scene/shapes';
import { useGoTo } from '../utils/scroll';
import usePhone from '../utils/usePhone';

const photoUrl = `${import.meta.env.BASE_URL}prasanna.webp`;

const INTERESTS = 'Away from work';
const slides = interests.map(({ shape, name, note }) => ({
  label: name,
  picture: shapes[shape].picture,
  seconds: 4,
  content: <p><strong>{name}</strong> <span>{note}</span></p>,
}));

/** Wide screens: a list next to one drawing that changes with it. */
function Interests() {
  const [picked, setPicked] = useState(interests[0]);
  return (
    <>
      <h3 className="subhead">{INTERESTS}</h3>
      <div className="interests">
        <ul>
          {interests.map((item) => (
            <li key={item.shape}>
              <button type="button" aria-pressed={item === picked} onPointerEnter={() => setPicked(item)} onFocus={() => setPicked(item)} onClick={() => setPicked(item)}>
                <strong>{item.name}</strong> <span>{item.note}</span>
              </button>
            </li>
          ))}
        </ul>
        <ShapeField shape={picked.shape} />
      </div>
    </>
  );
}

function About() {
  const goTo = useGoTo();
  const isPhone = usePhone();

  return (
    <section id="about" className="section about">
      <SectionTitle>about</SectionTitle>
      <div className="about__intro">
        <div>{aboutIntro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <Window title="prasanna.jpg" name="Photo of Prasanna" className="about__photo">
          <img src={photoUrl} width="1080" height="1350" loading="lazy" alt="Prasanna smiling in a blue suit, with trees and a long pool behind" />
        </Window>
      </div>

      {isPhone ? <Player heading={<h3>{INTERESTS}</h3>} name={INTERESTS} slides={slides} grids={SHAPE_GRIDS} /> : <Interests />}

      <h3 className="subhead">How I work</h3>
      <ul className="principles">
        {principles.map((item) => (
          <li key={item.title}>
            <h4>{item.title}</h4>
            <p>{item.text}</p>
            <button type="button" className="link" onClick={() => goTo(item.link.target)}>{item.link.label}</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default About;
