import { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import Window from '../components/Window';
import { aboutIntro, interests, principles } from '../data/about';
import ShapeField from '../scene/ShapeField';
import { useGoTo } from '../utils/scroll';

const photoUrl = `${import.meta.env.BASE_URL}prasanna.webp`;

function About() {
  const goTo = useGoTo();
  const [picked, setPicked] = useState(interests[0]);

  return (
    <section id="about" className="section about">
      <SectionTitle>about</SectionTitle>
      <div className="about__intro">
        <div>{aboutIntro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        <Window title="prasanna.jpg" name="Photo of Prasanna" className="about__photo">
          <img src={photoUrl} width="1080" height="1350" loading="lazy" alt="Prasanna smiling in a blue suit, with trees and a long pool behind" />
        </Window>
      </div>

      <h3 className="subhead">Away from work</h3>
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
