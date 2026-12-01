import { useEffect, useRef } from 'react';
import { keyframes } from '@mui/material/styles';
import { Link as RouterLink, Navigate, useLocation, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ScoreCard from '../components/ScoreCard.jsx';
import ResultBreakdown from '../components/ResultBreakdown.jsx';
import RevealVideo from '../components/RevealVideo.jsx';
import TaleTallyBar from '../components/TaleTallyBar.jsx';
import CrowdSplit from '../components/CrowdSplit.jsx';
import Leaderboard from '../components/Leaderboard.jsx';
import { getLeaderboard, getPlayer } from '../api/endpoints.js';
import { useEvent } from '../hooks/useEvent.js';
import { usePolling } from '../hooks/usePolling.js';
import { useLocalPlayer } from '../hooks/useLocalPlayer.js';
import { useQuestions } from '../hooks/useQuestions.js';
import { GENDER_LABEL } from '../content/labels.js';
import { sectionSx } from '../components/sx.js';

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
`;

// Pale blue panel, like the portfolio's paper bands.
const bannerSx = {
  ...sectionSx,
  bgcolor: 'background.paper',
  borderColor: 'background.paper',
};

const fetchTop10 = ({ signal }) => getLeaderboard(10, { signal });

const WaitingBanner = ({ status }) => {
  if (status === 'revealed') {
    return (
      <Card sx={bannerSx}>
        <Typography variant="h4" component="p" sx={{ mb: 1.5 }}>
          The gender has been revealed!
        </Typography>
        <Button component={RouterLink} to="/reveal" variant="contained" size="large" fullWidth>
          Watch the reveal
        </Button>
      </Card>
    );
  }
  return (
    <Card sx={bannerSx} role="status">
      <Typography
        variant="h4"
        component="p"
        sx={{ animation: `${pulse} 2.4s ease-in-out infinite`, '@media (prefers-reduced-motion: reduce)': { animation: 'none' } }}
      >
        {status === 'closed' ? 'Guessing is closed. The reveal is coming up!' : 'Waiting for the big reveal…'}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
        Keep this page open. It jumps to the reveal on its own.
      </Typography>
    </Card>
  );
};

const ResultsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { player: local, clearPlayer } = useLocalPlayer();
  const playerId = local?.playerId;
  const { event } = useEvent();
  const { questions } = useQuestions();
  const playerPoll = usePolling(({ signal }) => getPlayer(playerId, { signal }), 30_000, {
    enabled: Boolean(playerId),
    key: playerId,
  });
  const top10 = usePolling(fetchTop10, 10_000);
  const prevStatus = useRef(undefined);

  // Go to /reveal when we SEE the flip to revealed. Opening /results after the
  // reveal shows a banner instead, so Back from /reveal doesn't bounce.
  const status = event?.status;
  useEffect(() => {
    if (status === 'revealed' && prevStatus.current && prevStatus.current !== 'revealed') {
      navigate('/reveal');
    }
    prevStatus.current = status;
  }, [status, navigate]);

  // Unknown player (deleted by the host, or a reset): forget it and start over.
  const notFound = playerPoll.error?.status === 404;
  useEffect(() => {
    if (notFound) {
      clearPlayer();
      navigate('/', { replace: true });
    }
  }, [notFound, clearPlayer, navigate]);

  if (!playerId) return <Navigate to="/" replace />;

  const initial = location.state?.result;
  const data = playerPoll.data ?? (initial?.player?.id === playerId ? initial : undefined);
  const me = data?.player;
  const players = top10.data?.players;
  const inTop10 = players?.some((p) => p.id === playerId);

  if (!me) {
    if (playerPoll.error && !notFound) {
      return (
        <Alert
          severity="error"
          sx={{ alignItems: 'center' }}
          action={
            <Button color="inherit" onClick={playerPoll.refresh} sx={{ minHeight: 40 }}>
              Retry
            </Button>
          }
        >
          Couldn&apos;t load your results.
        </Alert>
      );
    }
    return (
      <Stack spacing={2} aria-busy="true" aria-label="Loading your results">
        <Skeleton variant="rounded" height={96} />
        <Skeleton variant="rounded" height={200} />
        <Skeleton variant="rounded" height={160} />
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h1" sx={{ fontSize: '2.25rem', mb: 0.5 }}>
        Your results
      </Typography>
      {status && <WaitingBanner status={status} />}
      {/* The API only sends this link once the host has revealed. */}
      {status === 'revealed' && <RevealVideo url={event?.revealVideoUrl} />}
      <ScoreCard
        name={me.name}
        talesScore={me.talesScore}
        maxTalesScore={me.maxTalesScore}
        rank={me.rank}
        players={event?.stats?.players}
        final={status === 'revealed'}
      />
      <Typography color="text.secondary" sx={{ textAlign: 'center' }}>
        Your gut said <strong>{GENDER_LABEL[me.genderGuess]}</strong>.
        {status === 'revealed' ? '' : ' Find out at the reveal!'}
      </Typography>
      <TaleTallyBar tally={data.tally} showNote={status !== 'revealed'} />
      <ResultBreakdown results={me.results} questions={questions} />
      <CrowdSplit stats={event?.stats} />
      <Leaderboard
        title="Top 10"
        players={players}
        revealed={top10.data?.revealed}
        highlightId={playerId}
      />
      {players && !inTop10 && me.rank && (
        <Typography color="text.secondary" sx={{ textAlign: 'center', fontWeight: 700 }}>
          You&apos;re #{me.rank}. Keep your fingers crossed for the gut bonus!
        </Typography>
      )}
      <Box sx={{ textAlign: 'center', pt: 1 }}>
        <Button component={RouterLink} to="/" color="inherit">
          Back to start
        </Button>
      </Box>
    </Stack>
  );
};

export default ResultsPage;
