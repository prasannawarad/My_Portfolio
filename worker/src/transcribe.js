/** Turns one short recording into text with Whisper on Groq. Nothing is stored. */
const TRANSCRIBE_URL = 'https://api.groq.com/openai/v1/audio/transcriptions';
const MODEL = 'whisper-large-v3-turbo';
const TIMEOUT_MS = 15_000;
/** The site stops recording at 20 seconds, which is well under this even in Safari's larger format. */
export const MAX_AUDIO_BYTES = 600_000;
/** What browsers record in, and the file ending that tells Groq which one it is. */
const ENDINGS = { 'audio/webm': 'webm', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' };
/** Names Whisper would otherwise spell by ear. Only its spelling is affected. */
const NAMES =
  'Prasanna Warad, FPL, Florida Power & Light, Cloud BC Labs, HCLTech, Dollar General, UT Dallas, SEC Filing Intelligence, Market Research Copilot, RAGBase, CodeLens AI, PrepAI Pro, DataDoc AI, InvestIQ, Incident Room, Databricks, Airflow, Spark, RAG, MCP, n8n, Groq.';

export const audioEnding = (contentType) => ENDINGS[(contentType ?? '').split(';')[0].trim().toLowerCase()] ?? null;

/** What Whisper writes when nobody spoke. Its own confidence score doesn't give it away. */
const MADE_UP = /^(thank you( (very|so) much)?|thanks for watching|you|bye)[.!]*$/i;

/** Returns { text }, which is empty if nobody spoke, or { status } if Groq refused or failed. */
export async function transcribe(audio, ending, apiKey) {
  const form = new FormData();
  form.set('file', new Blob([audio]), `question.${ending}`);
  form.set('model', MODEL);
  form.set('language', 'en');
  form.set('temperature', '0');
  form.set('prompt', NAMES);
  try {
    const response = await fetch(TRANSCRIBE_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      console.error(`Whisper returned ${response.status}: ${(await response.text()).slice(0, 300)}`);
      return { status: response.status };
    }
    const text = (await response.json()).text.trim();
    return { text: MADE_UP.test(text) ? '' : text };
  } catch (error) {
    console.error('Whisper failed:', error?.message);
    return { status: 502 };
  }
}
