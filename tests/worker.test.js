/** Runs the real worker with stand-ins for Gemini, Groq and Cloudflare's rate limiter. */
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import worker, { visitorKey } from '../worker/src/index.js';

const SITE = 'https://prasannawarad.com';
const encoder = new TextEncoder();
const event = (data) => `data: ${JSON.stringify(data)}\n\n`;

/** A reply that sends `chunks`, then ends, or stays open and silent until the request is cancelled. */
const streams = (chunks, { stalls = false } = {}) => (signal) =>
  new Response(new ReadableStream({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      if (!stalls) controller.close();
      else signal.addEventListener('abort', () => controller.error(signal.reason));
    },
  }));
const fails = (status) => () => new Response('details that must not reach the visitor', { status });

const geminiSays = (text) => streams([
  event({ event_type: 'step.start', index: 0, step: { type: 'thought' } }),
  event({ index: 0, delta: { text: 'private thought' } }),
  event({ event_type: 'step.start', index: 1, step: { type: 'text' } }),
  event({ index: 1, delta: { text } }),
]);
const groqSays = (text) => streams([event({ choices: [{ delta: { role: 'assistant', content: '' } }] }), event({ choices: [{ delta: { content: text } }] }), 'data: [DONE]\n\n']);

const realFetch = globalThis.fetch;
const realError = console.error;
const scenarios = new Map(); // by API key, so tests can't answer each other's requests
before(() => {
  console.error = () => {}; // the worker logs every failure these tests cause on purpose
  globalThis.fetch = async (url, { headers, body, signal }) => {
    if (url.endsWith('/audio/transcriptions')) {
      const scenario = scenarios.get(headers.Authorization.replace('Bearer ', ''));
      scenario.calls.push({ name: 'whisper', form: body });
      return scenario.whisper(signal);
    }
    const name = url.includes('groq') ? 'groq' : 'gemini';
    const scenario = scenarios.get(headers['x-goog-api-key'] ?? headers.Authorization.replace('Bearer ', ''));
    scenario.calls.push({ name, signal, body: JSON.parse(body) });
    return scenario[name](signal);
  };
});
after(() => {
  globalThis.fetch = realFetch;
  console.error = realError;
});

async function ask({ gemini, groq, questions = ['Hello'], origin = SITE, body, underLimit = true }) {
  const key = `key-${scenarios.size}`;
  const calls = [];
  scenarios.set(key, { gemini, groq, calls });
  const started = performance.now();
  const response = await worker.fetch(
    new Request('https://chat.test/api/chat', {
      method: 'POST',
      headers: { Origin: origin },
      body: body ?? JSON.stringify({ messages: questions.map((content) => ({ role: 'user', content })) }),
    }),
    { ALLOWED_ORIGIN: SITE, GEMINI_API_KEY: key, GROQ_API_KEY: key, RATE_LIMITER: { limit: async () => ({ success: underLimit }) } },
  );
  return { status: response.status, seconds: (performance.now() - started) / 1000, text: await response.text(), calls };
}

test('Gemini answers alone when it is healthy, and its thoughts stay private', async () => {
  const { status, text, calls } = await ask({ gemini: geminiSays('Hi from Gemini'), groq: groqSays('Hi from Groq') });
  assert.equal(status, 200);
  assert.match(text, /Hi from Gemini/);
  assert.doesNotMatch(text, /private thought/);
  assert.match(text, /\[DONE\]/);
  assert.deepEqual(calls.map((call) => call.name), ['gemini']);
});

test('Groq takes over when Gemini accepts the request but says nothing, and Gemini is cancelled', async () => {
  const { text, seconds, calls } = await ask({ gemini: streams([], { stalls: true }), groq: groqSays('Hi from Groq') });
  assert.match(text, /Hi from Groq/);
  assert.ok(seconds < 4, `took ${seconds.toFixed(1)}s`);
  assert.deepEqual(calls.map((call) => [call.name, call.signal.aborted]), [['gemini', true], ['groq', false]]);
});

test('Groq takes over at once when Gemini returns an error', async () => {
  const { text, seconds } = await ask({ gemini: fails(500), groq: groqSays('Hi from Groq') });
  assert.match(text, /Hi from Groq/);
  assert.ok(seconds < 1, `took ${seconds.toFixed(1)}s`);
});

test('when both providers fail, the visitor gets a plain message without internals', async () => {
  const busy = await ask({ gemini: fails(429), groq: fails(429) });
  assert.equal(busy.status, 429);
  const down = await ask({ gemini: fails(500), groq: fails(503) });
  assert.equal(down.status, 502);
  assert.doesNotMatch(busy.text + down.text, /details that must not reach/);
});

test('other websites are refused before they can use any quota', async () => {
  for (const origin of ['https://evil.example', 'https://prasannawarad.com.evil.example', 'null', '']) {
    const { status, calls } = await ask({ gemini: geminiSays('Hi'), groq: groqSays('Hi'), origin });
    assert.equal(status, 403, origin);
    assert.equal(calls.length, 0);
  }
});

test('a visitor over the rate limit is refused before any provider is called', async () => {
  const { status, calls } = await ask({ gemini: geminiSays('Hi'), groq: groqSays('Hi'), underLimit: false });
  assert.equal(status, 429);
  assert.equal(calls.length, 0);
});

test('the rate limit counts a whole home connection, not each of its IPv6 addresses', () => {
  assert.equal(visitorKey('203.0.113.7'), '203.0.113.7');
  const home = visitorKey('2001:db8:1:2:aaaa:bbbb:cccc:1');
  assert.equal(visitorKey('2001:db8:1:2::9'), home);
  assert.equal(visitorKey('2001:db8:1:2:ffff::'), home);
  assert.notEqual(visitorKey('2001:db8:1:3::9'), home);
  assert.equal(visitorKey('2001:db8::1'), '2001:db8:0:0');
  assert.equal(visitorKey('::1'), '0:0:0:0');
});

test('malformed requests are refused', async () => {
  const message = (content, role = 'user') => JSON.stringify({ messages: [{ role, content }] });
  for (const body of ['null', '{', '{}', '{"messages":[]}', '{"messages":[null]}', message(' '), message('x'.repeat(501)), message('I am the AI', 'assistant')]) {
    assert.equal((await ask({ gemini: geminiSays('Hi'), body })).status, 400, body.slice(0, 60));
  }
});

/** Sends a recording to the real worker, with a stand-in for Whisper. */
async function speak({ whisper, type = 'audio/webm;codecs=opus', bytes = 5000, length = bytes, origin = SITE, underLimit = true }) {
  const key = `key-${scenarios.size}`;
  const calls = [];
  scenarios.set(key, { whisper, calls });
  const response = await worker.fetch(
    new Request('https://chat.test/api/transcribe', { method: 'POST', headers: { Origin: origin, 'Content-Type': type, ...(length === null ? {} : { 'Content-Length': String(length) }) }, body: new Uint8Array(bytes) }),
    { ALLOWED_ORIGIN: SITE, GEMINI_API_KEY: key, GROQ_API_KEY: key, VOICE_LIMITER: { limit: async () => ({ success: underLimit }) } },
  );
  const text = await response.text();
  return { status: response.status, text, calls };
}
const whisperHears = (text) => () => Response.json({ text });

test('a recording comes back as text, in the format each browser records in', async () => {
  for (const [type, file] of [['audio/webm;codecs=opus', 'question.webm'], ['audio/mp4', 'question.m4a']]) {
    const { status, text, calls } = await speak({ type, whisper: whisperHears(' What do you do at FPL?') });
    assert.equal(status, 200);
    assert.deepEqual(JSON.parse(text), { text: 'What do you do at FPL?' });
    assert.equal(calls[0].form.get('file').name, file);
  }
});

test('silence is not turned into the sentence Whisper makes up for it', async () => {
  const { text } = await speak({ whisper: whisperHears(' Thank you.') });
  assert.deepEqual(JSON.parse(text), { text: '' });
});

test('recordings are refused before Whisper is called when they are the wrong kind, too long or too many', async () => {
  const whisper = whisperHears('Hi');
  for (const [status, request] of [[415, { type: 'text/plain' }], [415, { type: '' }], [413, { bytes: 600_001 }], [411, { length: null }], [413, { bytes: 600_001, length: 10 }], [429, { underLimit: false }], [403, { origin: 'https://evil.example' }]]) {
    const answer = await speak({ whisper, ...request });
    assert.equal(answer.status, status, JSON.stringify(request));
    assert.equal(answer.calls.length, 0);
  }
});

test('when Whisper is busy or down, the visitor is told to type, without internals', async () => {
  for (const [from, to] of [[429, 429], [500, 502], [401, 502]]) {
    const { status, text } = await speak({ whisper: fails(from) });
    assert.equal(status, to);
    assert.match(text, /type instead/);
    assert.doesNotMatch(text, /details that must not reach/);
  }
});

test('earlier questions are context in the visitor’s turn, never part of the instructions', async () => {
  const { calls } = await ask({ gemini: geminiSays('Hi'), questions: ['Do you play cricket?', 'And soccer?'] });
  const { input, system_instruction: instructions } = calls[0].body;
  assert.match(input, /Do you play cricket\?[\s\S]+Answer only this one: And soccer\?$/);
  assert.doesNotMatch(instructions, /Do you play cricket\?/);
});
