import { useCallback, useEffect, useState } from 'react';
import { getHealth } from '../api/endpoints.js';

const SHOW_NOTICE_AFTER_MS = 2_000;
const GIVE_UP_AFTER_MS = 90_000;
const RETRY_EVERY_MS = 2_500;

const wait = (ms, signal) =>
  new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  });

/**
 * Pings /health on load. The free Render API sleeps when idle and can take
 * ~a minute to wake. Status: 'checking' (first 2 s, show nothing) → 'waking'
 * (show WakingUpNotice) → 'ready', or 'down' after 90 s. `retry()` starts over.
 */
export function useServerWake() {
  const [status, setStatus] = useState('checking');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const startedAt = Date.now();
    const noticeTimer = setTimeout(
      () => setStatus((s) => (s === 'checking' ? 'waking' : s)),
      SHOW_NOTICE_AFTER_MS,
    );

    (async () => {
      while (!signal.aborted) {
        try {
          await getHealth({ signal, retries: 0, timeoutMs: 10_000 });
          if (!signal.aborted) setStatus('ready');
          return;
        } catch {
          if (signal.aborted) return;
          if (Date.now() - startedAt >= GIVE_UP_AFTER_MS) {
            setStatus('down');
            return;
          }
          await wait(RETRY_EVERY_MS, signal);
        }
      }
    })();

    return () => {
      controller.abort();
      clearTimeout(noticeTimer);
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus('checking');
    setAttempt((n) => n + 1);
  }, []);

  return { status, retry };
}
