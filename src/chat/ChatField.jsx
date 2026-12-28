import PropTypes from 'prop-types';
import { forwardRef, useEffect, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { complete } from './commands';
import { useChatbot } from './context';
import { canRecord, useVoice } from './useVoice';

const MAX_LENGTH = 300;
const VOICE_STATUS = { asking: 'Allow the microphone', listening: 'Listening', writing: 'Writing that down…' };

/**
 * The text box and send button. Sending it empty asks `example`, the question shown in the
 * placeholder, or puts the cursor in the box. Up and down recall earlier lines. With `voice`, speaking
 * fills the box, and nothing is sent until the visitor has seen it and presses Send.
 */
const ChatField = forwardRef(function ChatField({ id, placeholder, example = '', onEngage = undefined, voice = false }, ref) {
  const { entries, send } = useChatbot();
  const [value, setValue] = useState('');
  const recalled = useRef(0);
  const form = useRef(null);
  const [note, setNote] = useState('');
  const [hasMic] = useState(canRecord);
  const { state, start, stop, cancel, levels } = useVoice({
    enabled: voice && hasMic,
    onText: (text) => {
      setValue((typed) => `${typed} ${text}`.trim().slice(0, MAX_LENGTH));
      form.current.elements[0].focus({ preventScroll: true });
    },
    onProblem: setNote,
  });
  const isBusy = state !== 'idle';

  useEffect(() => {
    if (!note) return undefined;
    const timer = setTimeout(() => setNote(''), 8000);
    return () => clearTimeout(timer);
  }, [note]);

  const onMic = () => {
    setNote('');
    if (state === 'listening') stop();
    else if (isBusy) cancel();
    else start();
  };

  const submit = (event) => {
    event.preventDefault();
    if (isBusy) return;
    setNote('');
    const text = value.trim() || example;
    if (!text) {
      event.currentTarget.elements[0].focus();
      return;
    }
    send(text);
    setValue('');
    recalled.current = 0;
  };

  const onKeyDown = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      const back = Math.min(recalled.current, entries.length) + (event.key === 'ArrowUp' ? 1 : -1);
      if (back < 0 || back > entries.length) return; // Nothing there, so keep what is being typed.
      event.preventDefault();
      recalled.current = back;
      setValue(back ? entries.at(-back).question : '');
    }
    // Tab only completes a half-typed command. Otherwise it moves focus, as everywhere else.
    const completed = event.key === 'Tab' && !event.shiftKey && complete(value);
    if (completed) {
      event.preventDefault();
      setValue(completed);
    }
  };

  return (
    <form ref={form} className={`chat-field ${isBusy ? 'is-busy' : ''}`} onSubmit={submit}>
      <input
        ref={ref}
        id={id}
        value={value}
        placeholder={placeholder}
        readOnly={isBusy}
        aria-label="Ask Prasanna’s AI a question"
        onChange={(event) => {
          setValue(event.target.value);
          setNote('');
          onEngage?.();
        }}
        onClick={onEngage}
        onKeyDown={onKeyDown}
        enterKeyHint="send"
        autoComplete="off"
        maxLength={MAX_LENGTH}
      />
      {voice && hasMic ? (
        <>
          <span className="chat-field__voice" aria-hidden="true">{VOICE_STATUS[state]} <span ref={levels} /></span>
          <button type="button" className={`chat-field__mic ${state === 'listening' ? 'is-on' : ''}`} aria-label={{ idle: 'Speak your question', listening: 'Stop listening' }[state] ?? 'Cancel'} onClick={onMic}>
            <Icon name={isBusy ? 'stop' : 'mic'} />
          </button>
          <span className="sr" role="status">{VOICE_STATUS[state]}</span>
          <span className={note ? 'chat-field__note' : 'sr'} role="alert">{note}</span>
        </>
      ) : null}
      <button type="submit" className="chat-field__send" aria-label={!value && example ? `Ask: ${example}` : 'Send'} disabled={isBusy}>
        <span>Send</span> <Icon name="send" />
      </button>
    </form>
  );
});

ChatField.propTypes = {
  id: PropTypes.string.isRequired,
  placeholder: PropTypes.string.isRequired,
  example: PropTypes.string,
  onEngage: PropTypes.func,
  voice: PropTypes.bool,
};

export default ChatField;
