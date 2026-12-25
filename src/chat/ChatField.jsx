import PropTypes from 'prop-types';
import { forwardRef, useRef, useState } from 'react';
import Icon from '../components/Icon';
import { complete } from './commands';
import { useChatbot } from './context';

/**
 * The text box and send button. Sending it empty asks `example`, the question shown in the
 * placeholder, or puts the cursor in the box. Up and down recall earlier lines.
 */
const ChatField = forwardRef(function ChatField({ id, placeholder, example = '', onEngage = undefined }, ref) {
  const { entries, send } = useChatbot();
  const [value, setValue] = useState('');
  const recalled = useRef(0);

  const submit = (event) => {
    event.preventDefault();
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
    <form className="chat-field" onSubmit={submit}>
      <input
        ref={ref}
        id={id}
        value={value}
        placeholder={placeholder}
        aria-label="Ask Prasanna’s AI a question"
        onChange={(event) => {
          setValue(event.target.value);
          onEngage?.();
        }}
        onClick={onEngage}
        onKeyDown={onKeyDown}
        enterKeyHint="send"
        autoComplete="off"
        maxLength={300}
      />
      <button type="submit" className="chat-field__send" aria-label={!value && example ? `Ask: ${example}` : 'Send'}>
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
};

export default ChatField;
