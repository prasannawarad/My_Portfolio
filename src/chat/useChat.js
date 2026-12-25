import { useCallback, useRef, useState } from 'react';
import { streamChat } from './chatApi';
import { linksFor } from './things';

const MAX_MESSAGES = 50;
/** The worker's own limits. It accepts questions only, so a browser can't fake something the AI "said". */
const MAX_QUESTIONS = 12;
const MAX_QUESTION_LENGTH = 500;
const NO_ANSWER = 'The AI didn’t answer just now.';
const CUT_OFF = 'The answer got cut off there.';

/**
 * The conversation. Each entry is one question with its reply:
 *   { id, question, status: 'done' | 'waiting' | 'stopped' | 'failed', text, rows, links, error, canRetry }
 */
export function useChat() {
  const [entries, setEntries] = useState([]);
  const asked = useRef([]);
  const request = useRef(null);
  const nextId = useRef(0);

  const add = useCallback((entry) => {
    request.current?.abort();
    const id = (nextId.current += 1);
    setEntries((all) => [...all, { id, ...entry }].slice(-MAX_MESSAGES));
    return id;
  }, []);

  const remember = (question) => {
    asked.current = [...asked.current, { role: 'user', content: question.slice(0, MAX_QUESTION_LENGTH) }].slice(-MAX_QUESTIONS);
  };

  const stream = useCallback(async (id) => {
    const change = (part) => setEntries((all) => all.map((entry) => (entry.id === id ? { ...entry, ...part } : entry)));
    const controller = new AbortController();
    request.current = controller;
    change({ status: 'waiting', text: '', error: null });

    let text = '';
    let frame = 0;
    try {
      for await (const piece of streamChat(asked.current, controller.signal)) {
        text += piece;
        // Tokens can arrive faster than the screen refreshes, so draw at most once a frame.
        frame ||= requestAnimationFrame(() => {
          frame = 0;
          change({ text });
        });
      }
      if (!text.trim()) throw new Error('Empty response');
      change({ status: 'done', text, links: linksFor(text) });
    } catch (error) {
      if (controller.signal.aborted) {
        change({ status: 'stopped', text });
        return;
      }
      // A 4xx is a verdict, not a blip, so show the worker's own wording. Only a cooldown (429) is worth a retry.
      const refused = error.status >= 400 && error.status < 500;
      const reason = text ? CUT_OFF : NO_ANSWER;
      change({ status: 'failed', text, error: refused ? error.message : reason, canRetry: !refused || error.status === 429 });
    } finally {
      cancelAnimationFrame(frame);
    }
  }, []);

  /** Asks the AI. */
  const ask = useCallback((question) => {
    const id = add({ question, status: 'waiting', text: '' });
    remember(question);
    stream(id);
  }, [add, stream]);

  /** Shows a reply that didn't need the AI. Later questions to the AI can still refer back to it. */
  const show = useCallback((question, reply, { isCommand = false } = {}) => {
    add({ question, status: 'done', ...reply });
    if (!isCommand) remember(question);
  }, [add]);

  const clear = useCallback(() => {
    request.current?.abort();
    asked.current = [];
    setEntries([]);
  }, []);

  return { entries, ask, show, retry: stream, clear };
}
