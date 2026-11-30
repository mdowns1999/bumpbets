import { getEvent } from '../api/endpoints.js';
import { usePolling } from './usePolling.js';

const fetchEvent = ({ signal }) => getEvent({ signal });

/** Polls GET /event (status, crowd stats, and the gender once revealed). */
export function useEvent({ intervalMs = 5000, enabled = true } = {}) {
  const { data, error, loading, refresh } = usePolling(fetchEvent, intervalMs, { enabled });
  return { event: data, error, loading, refresh };
}
