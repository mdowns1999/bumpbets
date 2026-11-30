import { useCallback, useEffect, useEffectEvent, useState } from 'react';

/**
 * Calls `fn({ signal })` now and then every `intervalMs`, without overlapping
 * requests. Pauses while the tab is hidden and fetches right away when it comes
 * back. Each effect run owns its own timer and AbortController and tears both
 * down in cleanup, so StrictMode's mount → unmount → mount leaves one loop.
 *
 * Returns { data, error, loading, refresh }. `data` keeps the last good value
 * when a later poll fails. Change `key` (e.g. a player id) to restart at once.
 */
export function usePolling(fn, intervalMs, { enabled = true, key } = {}) {
  const [state, setState] = useState({ data: undefined, error: null });
  const [nonce, setNonce] = useState(0);
  const load = useEffectEvent((signal) => fn({ signal }));

  useEffect(() => {
    if (!enabled) return undefined;
    let timer;
    let controller;
    let disposed = false;

    const tick = async () => {
      clearTimeout(timer);
      controller?.abort();
      const current = new AbortController();
      controller = current;
      try {
        const data = await load(current.signal);
        if (current.signal.aborted) return;
        setState({ data, error: null });
      } catch (error) {
        if (current.signal.aborted) return;
        setState((prev) => ({ data: prev.data, error }));
      }
      if (!disposed && !document.hidden) timer = setTimeout(tick, intervalMs);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(timer);
        controller?.abort();
      } else {
        tick();
      }
    };

    if (!document.hidden) tick();
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      disposed = true;
      clearTimeout(timer);
      controller?.abort();
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [enabled, intervalMs, key, nonce]);

  const refresh = useCallback(() => setNonce((n) => n + 1), []);

  return {
    data: state.data,
    error: state.error,
    loading: state.data === undefined && !state.error,
    refresh,
  };
}
