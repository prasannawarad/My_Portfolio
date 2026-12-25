import { useState } from 'react';
import SectionTitle from '../components/SectionTitle';
import { bio } from '../data/experience';

const [user, host] = bio.email.split('@');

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
      <p className="lead">Email is best. I’m in {bio.location}, and always glad to talk about data, AI, or software that has to work for real people.</p>
      <button type="button" className="email" onClick={copyEmail} aria-label={`Copy ${bio.email}`}>{user}<wbr />@{host}</button>
      <p className="note" role="status">{copied ? 'Copied to your clipboard.' : 'Press the address to copy it.'}</p>
      <div className="actions">
        <a className="btn is-solid" href={`mailto:${bio.email}`}>Write an email</a>
        <a className="btn" href={bio.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a className="btn" href={bio.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a className="btn" href={`tel:${bio.phone.replace(/\D/g, '')}`}>{bio.phone}</a>
      </div>
    </section>
  );
}

export default Contact;
