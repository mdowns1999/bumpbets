import { useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import RevealSequence from '../components/RevealSequence.jsx';
import CrowdSplit from '../components/CrowdSplit.jsx';
import { getLeaderboard, getPlayerReveal } from '../api/endpoints.js';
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

const Loading = ({ label }) => (
  <Centered>
    <CircularProgress sx={{ mx: 'auto' }} aria-label={label} />
  </Centered>
);

/**
 * A guest's own reveal: they pressed Reveal on Results. Fetches the answer for
 * this player only (GET /players/:id/reveal) and plays the sequence right away.
 */
const PersonalReveal = ({ playerId }) => {
  const navigate = useNavigate();
  const { markRevealed } = useLocalPlayer();
  const reveal = usePolling(({ signal }) => getPlayerReveal(playerId, { signal }), 10 * 60_000, {
    key: playerId,
  });

  // 404: hand off to Results, which checks the player properly and starts over
  // only if it's really gone (so an older API without this route can't wipe it).
  const notFound = reveal.error?.status === 404;
  useEffect(() => {
    if (notFound) navigate('/results', { replace: true });
  }, [notFound, navigate]);

  const loaded = Boolean(reveal.data);
  useEffect(() => {
    if (loaded) markRevealed();
  }, [loaded, markRevealed]);

  if (!reveal.data) {
    if (reveal.error && !notFound) {
      return (
        <Centered>
          <Typography sx={{ mb: 2 }}>Couldn&apos;t load the reveal.</Typography>
          <Button variant="contained" onClick={reveal.refresh} sx={{ alignSelf: 'center' }}>
            Try again
          </Button>
        </Centered>
      );
    }
    return <Loading label="Getting the reveal ready" />;
  }

  const d = reveal.data;
  return (
    <RevealSequence
      gender={d.gender}
      videoUrl={d.revealVideoUrl}
      tally={d.tally}
      stats={d.stats}
      player={d.player}
      leaderboard={d.leaderboard}
      highlightId={playerId}
      actions={
        <>
          <Button component={RouterLink} to="/results" variant="contained" size="large" fullWidth>
            My tale-by-tale results
          </Button>
          <Button component={RouterLink} to="/" variant="outlined" size="large" fullWidth>
            Back to start
          </Button>
        </>
      }
    />
  );
};

/**
 * No player on this device. Guests reveal after playing, so point them to the
 * quiz, unless the host has revealed for everyone (then play the shared reveal).
 */
const SharedReveal = () => {
  const { event, error: eventError } = useEvent();
  const revealed = event?.status === 'revealed' && Boolean(event.gender);
  const top10 = usePolling(fetchTop10, 10_000, { enabled: revealed });
  const boardReady = top10.data?.revealed === true || Boolean(top10.error);
  const { tally, settled } = useRevealTally({
    enabled: revealed && boardReady,
    anyPlayerId: top10.data?.players?.[0]?.id,
    known: event?.tally,
  });

  if (!event) {
    return eventError ? (
      <Centered>
        <Typography color="text.secondary">Can&apos;t reach the server. Still trying…</Typography>
      </Centered>
    ) : (
      <Loading label="Loading" />
    );
  }

  if (!revealed) {
    return (
      <Centered>
        <Stack spacing={3} sx={{ textAlign: 'left' }}>
          <Box>
            <Typography variant="h1" component="h1" sx={{ fontSize: { xs: '2.25rem', sm: '2.75rem' } }}>
              Make your guesses first
            </Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Once your guesses are in, you get your own Reveal button.
            </Typography>
          </Box>
          <CrowdSplit stats={event.stats} title={`${event.stats?.players ?? 0} guests have guessed`} />
          {event.status === 'open' && (
            <Button component={RouterLink} to="/" variant="contained" size="large">
              Start guessing
            </Button>
          )}
        </Stack>
      </Centered>
    );
  }

  if (!settled) return <Loading label="Getting the reveal ready" />;

  return (
    <RevealSequence
      gender={event.gender}
      videoUrl={event.revealVideoUrl}
      tally={tally}
      stats={event.stats}
      leaderboard={top10.data}
      actions={
        <Button component={RouterLink} to="/" variant="outlined" size="large" fullWidth>
          Back to start
        </Button>
      }
    />
  );
};

const RevealPage = () => {
  const { player } = useLocalPlayer();
  return player?.playerId ? <PersonalReveal playerId={player.playerId} /> : <SharedReveal />;
};

export default RevealPage;
