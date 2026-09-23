/**
 * Worker chat API. Set `VITE_CHAT_API_URL` (no trailing slash required).
 */

// Backstop only — the worker itself now bounds every provider it tries (first-byte +
// idle-chunk timeouts) and always resolves with a real response or a clean error well
// before this fires. This just guarantees the browser can't spin on the typing
// indicator forever if the worker process or network hangs in some way that logic can't
// see (e.g. host process death, a network partition).
const REQUEST_TIMEOUT_MS = 45_000;
const TIMEOUT_MESSAGE = 'The chat took too long to respond. Please try again.';

const asTimeout = (err, fallback) => (err?.name === 'AbortError' ? new Error(TIMEOUT_MESSAGE) : fallback);

function chatUrl() {
  const base = import.meta.env.VITE_CHAT_API_URL;
  if (!base || typeof base !== 'string') {
    throw new Error('Chat is not configured');
  }
  return `${base.replace(/\/$/, '')}/api/chat`;
}

function parseSseBuffer(buffer) {
  const lines = buffer.split('\n');
  const rest = lines.pop() ?? '';
  const textParts = [];
  let done = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;
    const data = trimmed.slice(5).trim();
    if (data === '[DONE]') {
      done = true;
      continue;
    }
    try {
      const json = JSON.parse(data);
      const piece = json.choices?.[0]?.delta?.content;
      if (piece) textParts.push(piece);
    } catch {
      /* ignore malformed chunks */
    }
  }
  return { rest, textParts, done };
}

export async function* streamChat(messages) {
  const url = chatUrl();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
        signal: controller.signal,
      });
    } catch (err) {
      throw asTimeout(err, new Error('Could not reach the chat service'));
    }

    if (!res.ok) {
      let message = 'Something went wrong';
      try {
        const data = await res.json();
        if (data && typeof data.error === 'string') message = data.error;
      } catch {
        /* keep default */
      }
      const err = new Error(message);
      err.status = res.status;
      throw err;
    }

    if (!res.body) {
      throw new Error('Empty response from chat service');
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        let done, value;
        try {
          ({ done, value } = await reader.read());
        } catch (err) {
          throw asTimeout(err, err);
        }
        if (done) {
          const { textParts } = parseSseBuffer(`${buffer}\n`);
          for (const t of textParts) yield t;
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const { rest, textParts, done: sseDone } = parseSseBuffer(buffer);
        buffer = rest;
        for (const t of textParts) yield t;
        if (sseDone) break;
      }
    } finally {
      reader.releaseLock();
    }
  } finally {
    clearTimeout(timeout);
  }
}

export async function sendChat(messages) {
  let full = '';
  try {
    for await (const chunk of streamChat(messages)) {
      full += chunk;
    }
  } catch (err) {
    throw err instanceof Error ? err : new Error('Something went wrong');
  }
  return full;
}
