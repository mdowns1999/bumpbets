import { getPlayer } from '../api/endpoints.js';
import { usePolling } from './usePolling.js';

/**
 * The tales' verdict ({ girl, boy, verdict }) for screens with no player of
 * their own (the TV board, or /reveal on a phone that never played).
 * The API returns the tally with every player, so after the reveal we read it
 * from any player on the leaderboard.
 *
 * Pass `enabled` only once the event is revealed AND the post-reveal leaderboard
 * has loaded (so an empty `anyPlayerId` really means "nobody played").
 * If the API ever adds `tally` to GET /event, pass it as `known` and no call is made.
 */
export function useRevealTally({ enabled, anyPlayerId, known }) {
  const active = Boolean(enabled && !known && anyPlayerId);
  const { data, error } = usePolling(
    ({ signal }) => getPlayer(anyPlayerId, { signal }).then((res) => res.tally),
    10 * 60_000,
    { enabled: active, key: anyPlayerId },
  );
  return {
    tally: known ?? data ?? null,
    // settled = we have the tally, or know there is none to wait for
    settled: Boolean(known) || Boolean(enabled && (!anyPlayerId || data !== undefined || error)),
  };
}
