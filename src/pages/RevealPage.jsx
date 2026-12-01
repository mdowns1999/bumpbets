import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import RevealSequence from '../components/RevealSequence.jsx';
import CrowdSplit from '../components/CrowdSplit.jsx';
import { getLeaderboard, getPlayer } from '../api/endpoints.js';
import { useEvent } from '../hooks/useEvent.js';
import { usePolling } from '../hooks/usePolling.js';
import { useLocalPlayer } from '../hooks/useLocalPlayer.js';
import { useRevealTally } from '../hooks/useRevealTally.js';

const fetchTop10 = ({ signal }) => getLeaderboard(10, { signal });

const Centered = ({ children }) => (
  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center', py: 4 }}>
    {children}
  </Box>
);

const RevealPage = () => {
  const { player: local } = useLocalPlayer();
  const playerId = local?.playerId;
  const { event, error: eventError } = useEvent();
  const revealed = event?.status === 'revealed' && Boolean(event.gender);

  // Only fetched once revealed, so these are the post-reveal (total score) views.
  const me = usePolling(({ signal }) => getPlayer(playerId, { signal }), 60_000, {
    enabled: revealed && Boolean(playerId),
    key: playerId,
  });
  const top10 = usePolling(fetchTop10, 10_000, { enabled: revealed });
  const boardReady = top10.data?.revealed === true || Boolean(top10.error);
  const tallyFromMe = me.data?.tally;
  const usesOwnTally = Boolean(playerId) && !me.error;
  const { tally, settled: tallySettled } = useRevealTally({
    enabled: revealed && boardReady && !usesOwnTally,
    anyPlayerId: top10.data?.players?.[0]?.id,
    known: event?.tally ?? tallyFromMe,
  });

  if (!event) {
    return (
      <Centered>
        {eventError ? (
          <Typography color="text.secondary">Can&apos;t reach the server. Still trying…</Typography>
        ) : (
          <CircularProgress sx={{ mx: 'auto' }} aria-label="Loading" />
        )}
      </Centered>
    );
  }

  if (!revealed) {
    return (
      <Centered>
        <Stack spacing={3} sx={{ textAlign: 'left' }}>
          <Box role="status">
            <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2.25rem', sm: '2.75rem' } }}>
              The big moment is coming…
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Hang tight. This page updates the second the host reveals.
            </Typography>
          </Box>
          <CrowdSplit stats={event.stats} title={`${event.stats?.players ?? 0} guests have guessed`} />
          {playerId && (
            <Button component={RouterLink} to="/results" variant="outlined" size="large">
              See my results
            </Button>
          )}
        </Stack>
      </Centered>
    );
  }

  // Wait for the pieces the sequence shows, so it plays start to finish.
  const meSettled = !playerId || me.data !== undefined || Boolean(me.error);
  const ready = meSettled && (usesOwnTally || tallySettled);
  if (!ready) {
    return (
      <Centered>
        <CircularProgress sx={{ mx: 'auto' }} aria-label="Getting the reveal ready" />
      </Centered>
    );
  }

  return (
    <RevealSequence
      gender={event.gender}
      videoUrl={event.revealVideoUrl}
      tally={tally}
      stats={event.stats}
      player={me.data?.player}
      leaderboard={top10.data}
      highlightId={playerId}
      actions={
        <>
          {playerId && (
            <Button component={RouterLink} to="/results" variant="contained" size="large" fullWidth>
              My tale-by-tale results
            </Button>
          )}
          <Button component={RouterLink} to="/" variant="outlined" size="large" fullWidth>
            Back to start
          </Button>
        </>
      }
    />
  );
};

export default RevealPage;
