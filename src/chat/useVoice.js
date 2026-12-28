import { useCallback, useEffect, useRef, useState } from 'react';
import { transcribe } from './chatApi';

const MAX_SECONDS = 20;
const SHORTEST_MS = 400;
/** Chrome records the first, Safari before 18.4 only the second. Whisper reads both. */
const FORMATS = ['audio/webm;codecs=opus', 'audio/mp4'];
const BARS = ' ▁▂▃▄▅▆▇█';
const METER_LENGTH = 10;
/** Quieter than this all the way through is a muted microphone, not a voice. */
const QUIET = 0.012;

const PROBLEMS = {
  NotAllowedError: 'Your browser is blocking the microphone. You can type instead.',
  NotFoundError: 'I can’t find a microphone. You can type instead.',
};
const NO_START = 'The microphone didn’t start. You can type instead.';
const NOTHING_HEARD = 'I didn’t hear anything. Try again, or type instead.';

export const canRecord = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

/** Follows how loud the microphone is, and draws it as characters straight into `node`, not through React. */
function meter(stream, node) {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return { peak: () => Infinity, stop() {} };
  const audio = new Context();
  audio.resume().catch(() => {});
  const analyser = audio.createAnalyser();
  analyser.fftSize = 1024;
  audio.createMediaStreamSource(stream).connect(analyser);
  const samples = new Float32Array(analyser.fftSize);
  const levels = Array(METER_LENGTH).fill(0);
  let peak = 0;
  let measured = false;
  const timer = setInterval(() => {
    if (audio.state !== 'running') return;
    measured = true;
    analyser.getFloatTimeDomainData(samples);
    const level = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
    peak = Math.max(peak, level);
    levels.push(level);
    levels.shift();
    if (node) node.textContent = levels.map((value) => BARS[Math.min(BARS.length - 1, Math.ceil(Math.sqrt(value) * 14))]).join('');
  }, 70);
  return {
    /** Infinity if the browser never let us measure, so that nothing is thrown away on a guess. */
    peak: () => (measured ? peak : Infinity),
    stop() {
      clearInterval(timer);
      audio.close().catch(() => {});
    },
  };
}

/**
 * Speaking instead of typing. `state` is 'idle', 'asking' (for permission), 'listening' or 'writing'.
 * Listening stops by itself after 20 seconds. The microphone is on only while `state` is 'listening'.
 */
export function useVoice({ onText, onProblem, enabled }) {
  const [state, setState] = useState('idle');
  const session = useRef(null);
  const levels = useRef(null);
  const handlers = useRef({ onText, onProblem });
  useEffect(() => { handlers.current = { onText, onProblem }; });

  /** Drops whatever is going on. Safe to call at any time. */
  const cancel = useCallback(() => {
    session.current?.abort();
    session.current = null;
    setState('idle');
  }, []);

  const start = useCallback(async () => {
    session.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    session.current = controller;
    const finish = (report) => {
      if (signal.aborted) return;
      session.current = null;
      controller.abort();
      setState('idle');
      report?.();
    };
    setState('asking');

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const release = () => stream.getTracks().forEach((track) => track.stop());
      if (signal.aborted) return release();
      signal.addEventListener('abort', release);

      const mimeType = FORMATS.find((format) => MediaRecorder.isTypeSupported(format));
      const recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 32_000 });
      const chunks = [];
      const startedAt = performance.now();
      const loudness = meter(stream, levels.current);
      const stop = () => recorder.state !== 'inactive' && recorder.stop();
      const timer = setTimeout(stop, MAX_SECONDS * 1000);
      controller.stop = stop;
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        loudness.stop();
        stop();
      });
      recorder.ondataavailable = ({ data }) => data.size && chunks.push(data);
      recorder.onerror = () => finish(() => handlers.current.onProblem(NO_START));
      recorder.onstop = async () => {
        clearTimeout(timer);
        loudness.stop();
        release();
        if (signal.aborted) return;
        if (performance.now() - startedAt < SHORTEST_MS || !chunks.length || loudness.peak() < QUIET) {
          finish(() => handlers.current.onProblem(NOTHING_HEARD));
          return;
        }
        setState('writing');
        try {
          const text = await transcribe(new Blob(chunks, { type: recorder.mimeType || mimeType }), signal);
          finish(() => (text ? handlers.current.onText(text) : handlers.current.onProblem(NOTHING_HEARD)));
        } catch (error) {
          finish(() => handlers.current.onProblem(error.message));
        }
      };
      recorder.start();
      setState('listening');
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      finish(() => handlers.current.onProblem(PROBLEMS[error.name] ?? NO_START));
    }
    return undefined;
  }, []);

  const stop = useCallback(() => session.current?.stop?.(), []);

  // The microphone never stays on in a chat nobody can see.
  useEffect(() => {
    if (!enabled) return undefined;
    const onHide = () => document.hidden && cancel();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      cancel();
    };
  }, [enabled, cancel]);

  return { state, start, stop, cancel, levels };
}
