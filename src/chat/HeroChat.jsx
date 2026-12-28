import { useLayoutEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { HERO_SUGGESTIONS } from './answers';
import ChatBar from './ChatBar';
import ChatField from './ChatField';
import { useChatbot } from './context';

export const HERO_FIELD_ID = 'hero-field';

/** The same chat, already open in the hero on wide screens. While it is in view the dock stays away. */
function HeroChat() {
  const { entries, open, setOpen, send, heroVisible, setHeroVisible } = useChatbot();
  const [dismissed, setDismissed] = useState(false);
  const box = useRef(null);

  // Measured before the first paint, so the dock doesn't flash up and slide away again.
  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return undefined;
    const { top, height } = node.getBoundingClientRect();
    setHeroVisible(height > 0 && top < window.innerHeight);
    const observer = new IntersectionObserver((entries) => setHeroVisible(entries.at(-1).isIntersecting), { threshold: 0.35 });
    observer.observe(node);
    return () => {
      observer.disconnect();
      setHeroVisible(false);
    };
  }, [dismissed, setHeroVisible]);

  if (dismissed) return null;
  const dismiss = () => {
    setDismissed(true);
    // The bar takes over, once it has slid in.
    requestAnimationFrame(() => document.querySelector('.dock__toggle').focus({ preventScroll: true }));
  };

  return (
    <section ref={box} className={`hero-chat window ${open ? 'is-behind' : ''}`} inert={open ? '' : undefined} aria-label="Ask Prasanna’s AI">
      <ChatBar
        title={<><Icon name="chat" /> Ask my AI</>}
        red={{ label: 'Move the chat to the bottom of the page', onClick: dismiss }}
        yellow={{ label: 'Minimize to the bottom of the page', onClick: dismiss }}
        green={{ label: 'Open the full chat', onClick: () => setOpen(true) }}
      />
      <p className="hero-chat__hello">Hi, I’m an AI version of Prasanna. What would you like to know?</p>
      <ul className="hero-chat__ideas">
        {entries.length ? <li><button type="button" onClick={() => setOpen(true)}>Go back to our chat <Icon name="arrow" /></button></li> : null}
        {HERO_SUGGESTIONS.slice(entries.length ? 1 : 0).map((question) => (
          <li key={question}><button type="button" onClick={() => send(question)}>{question} <Icon name="arrow" /></button></li>
        ))}
      </ul>
      <ChatField id={HERO_FIELD_ID} placeholder="Type your own question" voice={!open && heroVisible} />
    </section>
  );
}

export default HeroChat;
