/** Streams an answer from the chat worker. Set `VITE_CHAT_API_URL` (no trailing slash needed). */

// Backstop only. The worker bounds every provider it tries and replies well before this, so it
// only fires if the worker or the network hangs in a way the worker can't see.
const REQUEST_TIMEOUT_MS = 45_000;

function workerUrl(path) {
  const base = import.meta.env.VITE_CHAT_API_URL;
  if (!base) throw new Error('Chat is not configured');
  return `${base.replace(/\/$/, '')}${path}`;
}

/** An error with the worker's own wording and HTTP status. */
async function responseError(response) {
  const data = await response.json().catch(() => null);
  return Object.assign(new Error(data?.error ?? 'Something went wrong'), { status: response.status });
}

const VOICE_TIMEOUT_MS = 20_000;
const VOICE_FAILED = 'I couldn’t turn that into text. Try again, or type instead.';

/** Turns a recording into text. Throws an error whose message can be shown as it is. */
export async function transcribe(recording, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, VOICE_TIMEOUT_MS);
  signal.addEventListener('abort', abort);
  try {
    const response = await fetch(workerUrl('/api/transcribe'), { method: 'POST', headers: { 'Content-Type': recording.type }, body: recording, signal: controller.signal });
    if (!response.ok) throw await responseError(response);
    return (await response.json()).text;
  } catch (error) {
    throw error.status ? error : new Error(VOICE_FAILED);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}

/** Pulls the text out of complete `data:` lines. The last line may be incomplete, so it is handed back. */
export function readEvents(buffer) {
  const lines = buffer.split('\n');
  const rest = lines.pop();
  let text = '';
  let finished = false;
  for (const line of lines) {
    const data = line.trim().replace(/^data:\s*/, '');
    if (data === '[DONE]') finished = true;
    if (!data || finished) continue;
    try {
      text += JSON.parse(data).choices?.[0]?.delta?.content ?? '';
    } catch {
      /* skip a malformed chunk */
    }
  }
  return { rest, text, finished };
}

/**
 * Yields pieces of the answer as they arrive, and throws if it stops before the end. Aborting
 * `signal` ends it early.
 */
export async function* streamChat(messages, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  const timeout = setTimeout(abort, REQUEST_TIMEOUT_MS);
  signal.addEventListener('abort', abort);

  try {
    const response = await fetch(workerUrl('/api/chat'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
      signal: controller.signal,
    });
    if (!response.ok) throw await responseError(response);

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      buffer += done ? '\n' : decoder.decode(value, { stream: true });
      const { rest, text, finished } = readEvents(buffer);
      buffer = rest;
      if (text) yield text;
      if (finished) return;
      if (done) throw new Error('The answer was cut off');
    }
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', abort);
  }
}
