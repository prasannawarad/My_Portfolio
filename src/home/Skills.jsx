import { useEffect, useMemo, useRef, useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import { certifications } from '../data/experience';
import { stackColumns } from '../data/stack';
import { prefersReducedMotion } from '../utils/motion';
import { useGoTo } from '../utils/scroll';
import { search, termFor } from '../utils/search';

function Skills() {
  const goTo = useGoTo();
  const [picked, setPicked] = useState(null);
  const answer = useRef(null);
  // On a phone the answer can open below the screen or behind the chat button.
  useEffect(() => {
    answer.current?.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [picked]);
  const groups = useMemo(
    () => stackColumns.map(({ id, title, items }) => ({
      id,
      title,
      skills: items.map((name) => ({ name, hits: search(termFor(name)) })),
    })),
    [],
  );

  return (
    <section id="skills" className="section">
      <SectionTitle>skills</SectionTitle>
      <p className="lead">Pick one to see where I’ve used it. The small number counts the projects, jobs and certificates.</p>
      <div className="skills">
        {groups.map((group) => {
          const open = group.skills.find((skill) => skill.name === picked);
          return (
            <div key={group.id}>
              <h3>{group.title}</h3>
              <div>
                <ul>
                  {group.skills.map((skill) => (
                    <li key={skill.name}>
                      {skill.hits.length ? (
                        <button type="button" aria-expanded={skill === open} onClick={() => setPicked(skill === open ? null : skill.name)}>
                          {skill.name}<sup aria-label={`, used in ${skill.hits.length}`}>{skill.hits.length}</sup>
                        </button>
                      ) : skill.name}
                    </li>
                  ))}
                </ul>
                {open ? (
                  <div ref={answer} className="skills__where" role="status">
                    <p>I’ve used {open.name} in:</p>
                    {open.hits.map((hit) => (
                      <button key={hit.target + hit.name} type="button" onClick={() => goTo(hit.target)}>{hit.name}</button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
        <div id="certs">
          <h3>Certifications</h3>
          <ul className="certs">
            {certifications.map((item) => <li key={item.id}><strong>{item.title}</strong> {item.subtitle}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default Skills;
