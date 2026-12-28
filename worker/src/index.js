import { SYSTEM_PROMPT } from './prompt.js';
import { audioEnding, MAX_AUDIO_BYTES, transcribe } from './transcribe.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
// Groq deprecated llama-3.3-70b-versatile from its catalog (confirmed via /v1/models —
// it 404s on every call). gpt-oss-120b is the closest current match in size/quality.
const MODEL = 'openai/gpt-oss-120b';
// Not gemini-3.6-flash: its free tier allows only 20 requests a day.
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions';
const TEMPERATURE = 0.3; // Low, so answers stay close to the facts in the prompt.
const MAX_CONTENT = 500;
const MAX_MSGS = 12;
const MAX_REQUEST_CHARS = 16_000;
const UPSTREAM_TIMEOUT_MS = 15_000;
// How long Gemini gets on its own before Groq is started alongside it. Groq's free tier only covers
// a handful of answers a day, so it must not run when Gemini is healthy.
const HEDGE_DELAY_MS = 2_500;
// Once a provider accepts the connection its body can still stall indefinitely (seen live
// with the Gemini Interactions API: 200 OK, then zero bytes for 40+ seconds) — a plain
// `AbortController` timeout only guards the fetch() promise, not the stream that follows.
// Bound how long a *stalled* stream is allowed to sit idle between chunks once it has
// started, separately from the time we're willing to wait for the very first byte.
const IDLE_CHUNK_TIMEOUT_MS = 20_000;
const HEALTH_CHECK_TIMEOUT_MS = 10_000;
const HEALTH_CHECK_PROMPT = 'You are a health check. Reply with one word.';

/**
 * The caller's origin if it may use this API: the live site, or a dev server on localhost. Otherwise
 * null, and the request is refused, because CORS headers alone only stop the page from reading a
 * reply that has already spent quota.
 */
function allowedOrigin(request, env) {
  const origin = request.headers.get('Origin') ?? '';
  const isKnown = origin === env.ALLOWED_ORIGIN || /^https?:\/\/localhost(:\d+)?$/.test(origin);
  return origin && isKnown ? origin : null;
}

/**
 * What the rate limit counts by: the whole IPv4 address, but only the first half of an IPv6 one. A home
 * connection owns every address in that half, so counting full addresses would never stop anybody.
 */
export function visitorKey(ip) {
  if (!ip.includes(':')) return ip;
  const [head, tail = ''] = ip.split('::');
  const start = head ? head.split(':') : [];
  const end = tail ? tail.split(':') : [];
  const zeros = Array(Math.max(0, 8 - start.length - end.length)).fill('0');
  return [...start, ...zeros, ...end].slice(0, 4).join(':');
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonError(origin, status, message) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'Content-Type': 'application/json', ...cors(origin) },
  });
}

/**
 * Re-shape Gemini's SSE into the OpenAI-style chunks the client already parses, so a
 * fallback answer is indistinguishable from a Groq one on the wire and the frontend
 * needs no knowledge of which provider served it.
 */
function geminiToOpenAiStream() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';
  // Interactions emits interleaved steps. Step 0 is typically a `thought` step whose
  // deltas carry an opaque `signature` rather than prose — streaming those would leak
  // the model's reasoning into the chat bubble, so track each step's type by index and
  // forward text only from non-thought steps.
  const stepTypes = new Map();

  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data:')) continue;
        const payload = trimmed.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const json = JSON.parse(payload);

          if (json?.event_type === 'step.start') {
            stepTypes.set(json.index, json?.step?.type ?? 'unknown');
            continue;
          }

          const isThought = stepTypes.get(json?.index) === 'thought';
          const text = isThought ? '' : json?.delta?.text;

          if (text) {
            const out = JSON.stringify({ choices: [{ delta: { content: text } }] });
            controller.enqueue(encoder.encode(`data: ${out}\n\n`));
          }
        } catch {
          /* skip malformed chunk */
        }
      }
    },
    flush(controller) {
      controller.enqueue(encoder.encode('data: [DONE]\n\n'));
    },
  });
}

/** Races a stream read against a timeout so a stalled upstream can't hang the caller. */
function readWithTimeout(reader, timeoutMs) {
  let timer;
  const timedOut = new Promise((resolve) => {
    timer = setTimeout(() => resolve({ timedOut: true }), timeoutMs);
  });
  return Promise.race([reader.read(), timedOut]).finally(() => clearTimeout(timer));
}

/** A delta that carries words. Role-only, reasoning-only and empty chunks don't count as an answer. */
const HAS_TEXT = /"content":\s*"[^"]/;

/**
 * Reads `source` until it produces actual text, then hands back a stream ready to serve. A 200
 * whose body never says anything would leave the visitor's typing indicator spinning with no way
 * to fail over, so nothing is sent until text has arrived within `firstTextMs`. After that an
 * `idleMs` watchdog guards against the provider stalling mid-reply: the stream is closed with
 * what arrived. Returns null if `source` never produced any text.
 */
async function bridgeStream(source, abort, firstTextMs, idleMs) {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  const deadline = Date.now() + firstTextMs;
  const held = [];
  let seen = '';
  while (!HAS_TEXT.test(seen)) {
    const next = await readWithTimeout(reader, deadline - Date.now());
    if (next.timedOut || next.done || !next.value) {
      abort();
      reader.cancel().catch(() => {});
      return null;
    }
    held.push(next.value);
    seen += decoder.decode(next.value, { stream: true });
  }
  return new ReadableStream({
    async start(controller) {
      held.forEach((chunk) => controller.enqueue(chunk));
      while (true) {
        const next = await readWithTimeout(reader, idleMs);
        if (next.timedOut) abort();
        if (next.timedOut || next.done || !next.value) break;
        controller.enqueue(next.value);
      }
      controller.close();
    },
    cancel() {
      abort();
      reader.cancel().catch(() => {});
    },
  });
}

async function callGemini(env, systemText, userText, signal) {
  return fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
    body: JSON.stringify({
      model: env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL,
      input: userText,
      system_instruction: systemText,
      stream: true,
      generation_config: {
        temperature: TEMPERATURE,
        // Headroom on purpose: these are thinking models and reasoning tokens draw
        // from the same budget, so a tight cap can return an empty answer.
        max_output_tokens: 1200,
      },
    }),
    signal,
  });
}

async function callGroq(env, systemText, userText, signal) {
  return fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemText },
        { role: 'user', content: userText },
      ],
      // gpt-oss-120b is a reasoning model — its "analysis" tokens draw from the
      // same completion budget as the visible answer. At the old max_tokens: 400
      // (sized for the non-reasoning Llama model this replaced), reasoning alone
      // exhausted the budget on every call and finish_reason came back "length"
      // with zero answer content. reasoning_effort keeps that phase short instead.
      max_completion_tokens: 700,
      reasoning_effort: 'low',
      temperature: TEMPERATURE,
      stream: true,
      stop: ['\nUser:', '\nVisitor:', '\nPrasanna AI:'],
    }),
    signal,
  });
}

/**
 * Starts one provider. `answer` resolves to { attempt, body } once the provider has produced
 * text, and rejects if it errors, stalls or is aborted because the other one was faster.
 */
function startAttempt(name, call, transform) {
  const controller = new AbortController();
  const attempt = { name, status: null, abort: () => controller.abort() };

  const run = async () => {
    const timeout = setTimeout(attempt.abort, UPSTREAM_TIMEOUT_MS);
    const res = await call(controller.signal).finally(() => clearTimeout(timeout));
    if (!res.ok || !res.body) {
      attempt.status = res.status;
      const detail = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status} ${detail.slice(0, 400)}`);
    }
    const source = transform ? res.body.pipeThrough(transform) : res.body;
    const body = await bridgeStream(source, attempt.abort, UPSTREAM_TIMEOUT_MS, IDLE_CHUNK_TIMEOUT_MS);
    if (!body) throw new Error('no text before the deadline');
    return { attempt, body };
  };

  attempt.answer = run().catch((err) => {
    if (!attempt.lost) console.error(`${name} unavailable`, err);
    throw err;
  });
  return attempt;
}

/**
 * Tries providers in order. Each one gets HEDGE_DELAY_MS alone; if it is slow or has failed, the
 * next one starts too. Whoever produces text first is served and the rest are aborted.
 */
async function firstAnswer(starters) {
  const attempts = [];
  let winner = null;
  for (const start of starters) {
    attempts.push(start());
    // Settles with the first answer, or with null as soon as everything started so far has failed.
    const answer = Promise.any(attempts.map((attempt) => attempt.answer)).catch(() => null);
    const isLast = attempts.length === starters.length;
    const headStart = new Promise((resolve) => setTimeout(resolve, HEDGE_DELAY_MS));
    winner = await (isLast ? answer : Promise.race([answer, headStart]));
    if (winner) break;
  }
  for (const attempt of attempts) {
    if (!winner || attempt === winner.attempt) continue;
    attempt.lost = true;
    attempt.abort();
  }
  return { body: winner?.body ?? null, lastStatus: attempts.map((attempt) => attempt.status).filter(Boolean).at(-1) };
}

/** Reads one chunk to confirm `source` is actually producing output, then releases it. */
async function probeFirstByte(source, timeoutMs) {
  const reader = source.getReader();
  const first = await readWithTimeout(reader, timeoutMs);
  reader.cancel().catch(() => {});
  return !first.timedOut && !first.done && !!first.value;
}

/**
 * Cron-triggered checks, separate from the real chat path. Each uses a throwaway one-word
 * prompt instead of SYSTEM_PROMPT — reusing that would spend real
 * visitor quota on every tick. Confirms a provider both accepts the request AND actually
 * streams bytes back within the deadline, since a 200 with a stalled body (not a thrown error)
 * is the exact failure mode this guards against — see chat-hang-cloudflare-worker-2026-09.
 */
async function checkProvider(fetchFn) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), HEALTH_CHECK_TIMEOUT_MS);
  try {
    const res = await fetchFn(controller.signal);
    if (!res.ok || !res.body) return { ok: false, status: res.status };
    const gotBytes = await probeFirstByte(res.body, HEALTH_CHECK_TIMEOUT_MS);
    if (!gotBytes) return { ok: false, reason: 'stalled — no bytes before deadline' };
    return { ok: true };
  } catch (err) {
    return { ok: false, reason: String(err) };
  } finally {
    clearTimeout(timeout);
  }
}

function checkGemini(env) {
  if (!env.GEMINI_API_KEY) return Promise.resolve({ skipped: true });
  return checkProvider((signal) => callGemini(env, HEALTH_CHECK_PROMPT, 'ping', signal));
}

function checkGroq(env) {
  if (!env.GROQ_API_KEY) return Promise.resolve({ skipped: true });
  return checkProvider((signal) => callGroq(env, HEALTH_CHECK_PROMPT, 'ping', signal));
}

async function runHealthCheck(env) {
  const [gemini, groq] = await Promise.all([checkGemini(env), checkGroq(env)]);

  const describe = (name, result) => {
    if (result.skipped) return `${name}: not configured`;
    if (result.ok) return `${name}: ok`;
    return `${name}: FAILED (${result.status ?? result.reason ?? 'unknown'})`;
  };
  console.log(`[health-check] ${describe('gemini', gemini)} | ${describe('groq', groq)}`);

  const geminiDown = !gemini.skipped && !gemini.ok;
  const groqDown = !groq.skipped && !groq.ok;
  const unconfigured = gemini.skipped && groq.skipped;

  if (unconfigured || (geminiDown && groqDown)) {
    console.error('[health-check] ALERT: chat is fully down — both providers unavailable or unconfigured');
  } else if (geminiDown || groqDown) {
    console.warn('[health-check] degraded: one provider is down, fallback chain is covering it for now');
  }
}

/** The visitor's questions as plain strings, oldest first, or null if the request isn't one of ours. */
function readQuestions(messages) {
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > MAX_MSGS) return null;
  const questions = messages.map((message) => (message?.role === 'user' && typeof message.content === 'string' ? message.content.trim() : ''));
  return questions.every((text) => text && text.length <= MAX_CONTENT) ? questions : null;
}

/**
 * The browser sends questions only, so it can't fake something the AI "said". But given a list of
 * questions with no answers between them, a model answers them all, so the earlier ones are marked
 * as already handled. They stay in the user turn, because a visitor's words are not instructions.
 */
function toUserTurn(questions) {
  const earlier = questions.slice(0, -1);
  const current = questions.at(-1);
  if (!earlier.length) return current;
  return `Earlier questions, already answered. Use them as context only and do not answer them again:\n${earlier.map((text) => `- ${text}`).join('\n')}\n\nAnswer only this one: ${current}`;
}

/** Who the rate limits count this request against. */
const visitorOf = (request) => visitorKey(request.headers.get('CF-Connecting-IP') ?? 'unknown');

/** POST /api/transcribe: the body is the recording itself, and the reply is { text }. */
async function answerRecording(request, env, origin) {
  const ending = audioEnding(request.headers.get('Content-Type'));
  if (!ending) return jsonError(origin, 415, 'That kind of recording isn’t supported');
  const length = Number(request.headers.get('Content-Length'));
  if (!(length > 0)) return jsonError(origin, 411, 'Invalid request');
  if (length > MAX_AUDIO_BYTES) return jsonError(origin, 413, 'That recording is too long');
  if (!env.GROQ_API_KEY) return jsonError(origin, 502, 'Voice is unavailable right now');

  const { success } = await env.VOICE_LIMITER.limit({ key: visitorOf(request) });
  if (!success) return jsonError(origin, 429, 'That’s a lot of recordings. Wait a minute, or type instead.');

  const audio = await request.arrayBuffer();
  if (!audio.byteLength || audio.byteLength > MAX_AUDIO_BYTES) return jsonError(origin, 413, 'That recording is too long');
  const { text, status } = await transcribe(audio, ending, env.GROQ_API_KEY);
  if (status === 429) return jsonError(origin, 429, 'I’ve run out of listening for now. Please type instead.');
  if (status) return jsonError(origin, 502, 'I couldn’t turn that into text. Try again, or type instead.');
  return new Response(JSON.stringify({ text: text.slice(0, MAX_CONTENT) }), {
    status: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...cors(origin) },
  });
}

export default {
  async fetch(request, env) {
    const origin = allowedOrigin(request, env);
    if (!origin) return new Response(null, { status: 403 });
    const path = new URL(request.url).pathname;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: cors(origin) });
    }
    if (path !== '/api/chat' && path !== '/api/transcribe') {
      return new Response(null, { status: 404, headers: cors(origin) });
    }
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: cors(origin) });
    }
    if (path === '/api/transcribe') return answerRecording(request, env, origin);

    const contentLength = Number(request.headers.get('Content-Length'));
    if (Number.isFinite(contentLength) && contentLength > MAX_REQUEST_CHARS) {
      return jsonError(origin, 413, 'Request is too large');
    }

    let body;
    try {
      const rawBody = await request.text();
      if (rawBody.length > MAX_REQUEST_CHARS) return jsonError(origin, 413, 'Request is too large');
      body = JSON.parse(rawBody);
    } catch {
      return jsonError(origin, 400, 'Invalid request');
    }

    const questions = readQuestions(body?.messages);
    if (!questions) return jsonError(origin, 400, 'Invalid request');
    if (!env.GEMINI_API_KEY && !env.GROQ_API_KEY) {
      console.error('No LLM provider configured (GEMINI_API_KEY / GROQ_API_KEY)');
      return jsonError(origin, 502, 'AI service temporarily unavailable');
    }

    // 10 questions a minute per visitor, counted by Cloudflare (see wrangler.toml).
    const { success } = await env.RATE_LIMITER.limit({ key: visitorOf(request) });
    if (!success) return jsonError(origin, 429, 'Too many requests. Please wait a moment.');

    const userText = toUserTurn(questions);

    // Provider order: Gemini primary, Groq fallback, because Groq's free tier only covers a few
    // answers a day. Both stay wired: one provider means one point of failure.
    const starters = [];
    if (env.GEMINI_API_KEY) {
      starters.push(() =>
        startAttempt('Gemini', (signal) => callGemini(env, SYSTEM_PROMPT, userText, signal), geminiToOpenAiStream()),
      );
    }
    if (env.GROQ_API_KEY) {
      starters.push(() => startAttempt('Groq', (signal) => callGroq(env, SYSTEM_PROMPT, userText, signal)));
    }

    const { body: answer, lastStatus } = await firstAnswer(starters);
    if (answer) {
      return new Response(answer, {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', ...cors(origin) },
      });
    }

    // Every provider is down, quota-locked, or unconfigured.
    if (lastStatus === 429) {
      return jsonError(origin, 429, "I'm getting a lot of questions right now. Give it a minute, then ask again.");
    }
    return jsonError(origin, 502, 'AI service temporarily unavailable');
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil(runHealthCheck(env));
  },
};
