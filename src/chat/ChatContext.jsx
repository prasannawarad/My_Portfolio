import PropTypes from 'prop-types';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isOverOverlay } from '../utils/overlay';
import { useGoTo } from '../utils/scroll';
import { setTheme } from '../utils/theme';
import { instantAnswer } from './answers';
import { runCommand } from './commands';
import { ChatContext } from './context';
import { useChat } from './useChat';

/** Lives above the routes, so the conversation survives moving between pages. */
export function ChatProvider({ children }) {
  const navigate = useNavigate();
  const goTo = useGoTo();
  const { entries, ask, show, retry, clear } = useChat();
  const [open, setOpen] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);

  /** Takes the visitor somewhere on the site and gets the chat out of the way. */
  const follow = useCallback((link) => {
    setOpen(false);
    if (link.target) {
      goTo(link.target);
      return;
    }
    navigate(link.to, { replace: isOverOverlay() });
    // After the panel has closed, so a keyboard or screen reader carries on from the page.
    requestAnimationFrame(() => document.getElementById('main')?.focus({ preventScroll: true }));
  }, [goTo, navigate]);

  /** Commands first, then written answers, and the AI for everything else. */
  const send = useCallback((line) => {
    const text = line.trim();
    if (!text) return;
    setOpen(true);

    const command = runCommand(text);
    if (command?.clear) {
      clear();
      return;
    }
    const reply = command ?? instantAnswer(text);
    if (!reply) {
      ask(text);
      return;
    }
    show(text, reply, { isCommand: Boolean(command) });
    if (reply.theme) setTheme(reply.theme);
    if (reply.go) follow(reply.go);
    if (reply.close) setOpen(false);
  }, [ask, clear, follow, show]);

  const value = useMemo(
    () => ({ entries, open, setOpen, send, retry, clear, follow, heroVisible, setHeroVisible }),
    [entries, open, send, retry, clear, follow, heroVisible],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
ChatProvider.propTypes = { children: PropTypes.node };
