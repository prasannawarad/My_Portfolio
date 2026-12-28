import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { useOverlay } from '../utils/overlay';
import useMediaQuery from '../utils/useMediaQuery';
import { EXAMPLES } from './answers';
import ChatField from './ChatField';
import ChatPanel from './ChatPanel';
import { useChatbot } from './context';
import { useFitAboveKeyboard, useScrolledAway, useTypedExamples } from './dockHooks';
import { HERO_FIELD_ID } from './HeroChat';
import './chat.css';

/**
 * The chat, one tap away on every page. Wide screens get a bar with a panel that opens above it.
 * Phones get a round button, which says "Ask my AI" until the page is scrolled, and a full-screen chat.
 */
function ChatDock() {
  const { open, setOpen, heroVisible } = useChatbot();
  const [isBig, setIsBig] = useState(false);
  const dock = useRef(null);
  const field = useRef(null);
  const isSmallScreen = useMediaQuery('(max-width: 51.25em), (max-height: 35em)');
  const hasMouse = useMediaQuery('(hover: hover)');
  const isAway = heroVisible && !open;
  // A placeholder that keeps changing under the cursor is noise in a screen reader.
  const [hasFocus, setHasFocus] = useState(false);
  const { question, typed } = useTypedExamples(EXAMPLES, !open && !isAway && !isSmallScreen && !hasFocus);
  const isScrolled = useScrolledAway();
  const isFullScreen = open && isSmallScreen;
  useFitAboveKeyboard(dock, isFullScreen);
  useOverlay(isFullScreen, { behind: '.site-header, #main, .site-footer', close: () => setOpen(false) });

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape' && open) {
        event.preventDefault(); // Tells a full-screen window underneath that this Escape is used up.
        setOpen(false);
      }
      const isTyping = event.target.closest?.('input, textarea, select, [contenteditable]');
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey || isTyping) return;
      if (dock.current.inert && !isAway) return; // The phone menu is open over it.
      event.preventDefault();
      if (isAway) document.getElementById(HERO_FIELD_ID)?.focus();
      else setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isAway, open, setOpen]);

  // Focus moves into the chat when it opens and back to where it was when it closes. On touch
  // screens it goes to the panel, not the field, so the keyboard doesn't cover the suggestions.
  useEffect(() => {
    if (!open) return undefined;
    const box = dock.current;
    const opener = document.activeElement;
    if (hasMouse) field.current.focus({ preventScroll: true });
    else if (opener !== field.current) document.getElementById('chat-panel').focus({ preventScroll: true });

    return () => {
      const isElsewhere = document.activeElement !== document.body && !box.contains(document.activeElement);
      if (isElsewhere) return;
      // What opened it may be gone, and either the bar or the hero chat is out of reach. Take the first that accepts.
      [box.contains(opener) ? null : opener, box.querySelector('.dock__toggle'), document.querySelector('.hero-chat .is-green')].some((el) => {
        el?.focus({ preventScroll: true });
        return el && el !== document.body && document.activeElement === el;
      });
    };
  }, [open, hasMouse]);

  return (
    <div ref={dock} onFocus={() => setHasFocus(true)} onBlur={() => setHasFocus(false)} className={`dock ${open ? 'is-open' : ''} ${isBig ? 'is-big' : ''} ${isAway ? 'is-away' : ''} ${isScrolled ? 'is-slim' : ''}`} inert={isAway ? '' : undefined}>
      <div className="dock__box window" role={isFullScreen ? 'dialog' : 'region'} aria-modal={isFullScreen || undefined} aria-label="Chat with Prasanna’s AI">
        {open ? <ChatPanel isBig={isBig} onResize={() => setIsBig(!isBig)} /> : null}
        <div className="dock__bar">
          <button type="button" className="dock__toggle" aria-expanded={open} aria-controls="chat-panel" onClick={() => setOpen(!open)}>
            <Icon name="chat" /> <span>Ask my AI</span>
          </button>
          <ChatField ref={field} id="dock-field" placeholder={open ? 'Type your question' : typed} example={open ? '' : question} onEngage={() => setOpen(true)} voice={open} />
        </div>
      </div>
    </div>
  );
}

export default ChatDock;
