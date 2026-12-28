import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import SectionTitle from '../components/SectionTitle';
import { bio, next } from '../data/experience';

const [user, host] = bio.email.split('@');

/** Each opens an email with its subject filled in. */
const MESSAGES = [
  { about: 'a data or AI role', subject: 'A data or AI role' },
  { about: 'one of your projects', subject: 'About one of your projects' },
  { about: 'just saying hi', subject: 'Hi, Prasanna' },
];

function Contact() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(bio.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${bio.email}`;
    }
  };

  return (
    <section id="contact" className="section contact">
      <SectionTitle>contact</SectionTitle>
      <p className="lead">{next.text} I’m also happy to talk about software that has to work for real people. Email is best. I’m in {bio.location}.</p>
      <button type="button" className="email" onClick={copyEmail} aria-label={`Copy ${bio.email}`}>{user}<wbr />@{host}</button>
      <p className="note" role="status">{copied ? 'Copied to your clipboard.' : 'Press the address to copy it.'}</p>
      <div className="window mail">
        <div className="window__bar"><span className="window__title">Start an email about…</span></div>
        <ul>
          {MESSAGES.map(({ about, subject }) => (
            <li key={about}>
              <a href={`mailto:${bio.email}?subject=${encodeURIComponent(subject)}`}>
                <span><i aria-hidden="true">❯ mail -s</i> <b>{about}</b></span>
                <Icon name="arrow" />
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="actions">
        <Link className="btn is-solid" to="/resume">Resume</Link>
        <a className="btn" href={bio.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a className="btn" href={bio.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a className="btn" href={`tel:${bio.phone.replace(/\D/g, '')}`}>{bio.phone}</a>
      </div>
    </section>
  );
}

export default Contact;
