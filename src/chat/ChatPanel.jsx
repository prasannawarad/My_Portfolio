import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { SUGGESTIONS } from './answers';
import ChatBar from './ChatBar';
import ChatLink from './ChatLink';
import { useChatbot } from './context';
import Entry from './Entry';
import { canRecord } from './useVoice';

/** Keeps the latest question in view, until the visitor scrolls by wheel, touch or keyboard. */
function useFollowLatest(entries) {
  const log = useRef(null);
  const following = useRef(true);
  const placedAt = useRef(0);
  const latest = entries.at(-1)?.id;

  useEffect(() => {
    following.current = true;
  }, [latest]);

  useEffect(() => {
    const question = log.current.querySelector('.entry:last-child');
    if (!question || !following.current) return;
    log.current.scrollTop = question.offsetTop - 16;
    placedAt.current = log.current.scrollTop;
  }, [entries]);

  const onScroll = () => {
    if (Math.abs(log.current.scrollTop - placedAt.current) > 2) following.current = false;
  };
  return { ref: log, onScroll };
}

function ChatPanel({ isBig, onResize }) {
  const { entries, setOpen, clear, send } = useChatbot();
  const log = useFollowLatest(entries);
  const close = () => setOpen(false);
  const [hasMic] = useState(canRecord);
  // "Start over" removes itself, so focus needs somewhere to go.
  const startOver = () => {
    clear();
    log.ref.current.focus();
  };

  return (
    <>
      <ChatBar
        title="Chat with my AI"
        red={{ label: 'Close the chat', onClick: close }}
        yellow={{ label: 'Minimize the chat', onClick: close }}
        green={{ label: isBig ? 'Make the chat smaller' : 'Make the chat bigger', onClick: onResize }}
      >
        <span className="chat-panel__actions">
          {entries.length ? <button type="button" onClick={startOver}>Start over</button> : null}
          <button type="button" onClick={close}>Close <Icon name="close" /></button>
        </span>
      </ChatBar>
      <div className="chat-panel" id="chat-panel" tabIndex={-1} {...log}>
        <p className="chat-panel__intro">This is an AI version of me. It knows my work, my projects and what I do for fun, and it can get things wrong. Questions this page can’t answer go to Google Gemini or Groq, so please leave out anything private.{hasMic ? ' If you speak, Groq turns the recording into text. I don’t keep it.' : ''}</p>
        <ul className="chat-panel__ideas" aria-label="Questions to start with">
          {SUGGESTIONS.map((question) => (
            <li key={question}><button type="button" onClick={() => send(question)}>{question}</button></li>
          ))}
        </ul>
        {entries.length ? null : <p className="chat-panel__tip">It’s a small terminal too. Type <ChatLink link={{ say: 'help' }}>help</ChatLink> if that’s your thing.</p>}
        <div role="log" aria-label="Conversation" aria-busy={entries.at(-1)?.status === 'waiting'}>
          <ol className="chat-panel__log">
            {entries.map((entry) => <Entry key={entry.id} entry={entry} isLast={entry === entries.at(-1)} />)}
          </ol>
        </div>
      </div>
    </>
  );
}

ChatPanel.propTypes = { isBig: PropTypes.bool.isRequired, onResize: PropTypes.func.isRequired };

export default ChatPanel;
