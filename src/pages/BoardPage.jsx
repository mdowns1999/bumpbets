import { useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import CrowdSplit from '../components/CrowdSplit.jsx';
import Leaderboard from '../components/Leaderboard.jsx';
import RevealSequence from '../components/RevealSequence.jsx';
import { getLeaderboard } from '../api/endpoints.js';
import { useEvent } from '../hooks/useEvent.js';
import { usePolling } from '../hooks/usePolling.js';
import { useRevealTally } from '../hooks/useRevealTally.js';

const fetchTop10 = ({ signal }) => getLeaderboard(10, { signal });

const pageSx = {
  minHeight: '100dvh',
  bgcolor: 'background.paper',
  p: { xs: 2, md: 3, xl: 4 },
  display: 'flex',
  flexDirection: 'column',
  gap: { xs: 2, md: 3 },
};

const gridSx = {
  flex: 1,
  display: 'grid',
  gap: { xs: 2, md: 3 },
  gridTemplateColumns: { xs: '1fr', md: 'minmax(280px, 0.9fr) 1.1fr 1.2fr' },
  alignItems: 'stretch',
};

const panelSx = { p: { xs: 3, md: 4 }, borderRadius: 1.5, display: 'flex', flexDirection: 'column' };

const STATUS_COPY = {
  open: 'Scan to play!',
  closed: 'Guessing is closed. The reveal is coming up!',
  revealed: "It's reveal time!",
};

/** For a TV or projector: QR to join, crowd split, live top 10, full-screen reveal. */
const BoardPage = () => {
  const { event } = useEvent();
  // Polling here also keeps the free API instance awake during the party.
  const top10 = usePolling(fetchTop10, 5_000);
  const revealed = event?.status === 'revealed' && Boolean(event.gender);
  // The app's home page, including the /bumpbets/ prefix on GitHub Pages.
  const joinUrl = new URL(import.meta.env.BASE_URL, window.location.origin).href;
  const refreshTop10 = top10.refresh;

  // Right after the flip, re-fetch so the final board is ranked by total score.
  useEffect(() => {
    if (revealed) refreshTop10();
  }, [revealed, refreshTop10]);

  const boardRevealed = top10.data?.revealed === true;
  const { tally, settled } = useRevealTally({
    enabled: revealed && (boardRevealed || Boolean(top10.error)),
    anyPlayerId: boardRevealed ? top10.data.players[0]?.id : undefined,
    known: event?.tally,
  });

  const stats = event?.stats;

  return (
    <Box sx={pageSx}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', md: '3.5rem', xl: '4rem' }, letterSpacing: 1 }}>
          BUMP BETS
        </Typography>
        <Typography sx={{ fontSize: { xs: '1.25rem', md: '2rem' }, fontWeight: 700, color: 'text.secondary' }}>
          {STATUS_COPY[event?.status] ?? 'Getting ready…'}
        </Typography>
      </Box>

      <Box sx={gridSx}>
        <Card sx={{ ...panelSx, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
          <Box sx={{ bgcolor: 'background.default', p: 2, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', lineHeight: 0 }}>
            <QRCodeSVG
              value={joinUrl}
              size={320}
              marginSize={0}
              fgColor="#1A2C42"
              title={`QR code to join at ${joinUrl}`}
              style={{ width: '100%', height: 'auto', maxWidth: 320 }}
            />
          </Box>
          <Typography sx={{ mt: 3, fontWeight: 700, fontSize: { xs: '1.75rem', md: '2.5rem' } }}>
            Scan to play
          </Typography>
          <Typography sx={{ color: 'text.secondary', fontSize: { xs: '1.1rem', md: '1.5rem' }, wordBreak: 'break-all' }}>
            {joinUrl.replace(/^https?:\/\//, '')}
          </Typography>
        </Card>

        <Card sx={{ ...panelSx, justifyContent: 'center', gap: 4 }}>
          <Box sx={{ textAlign: 'center' }}>
            <Typography sx={{ fontSize: { xs: '5rem', md: '8rem' }, fontWeight: 700, lineHeight: 1 }}>
              {stats?.players ?? '–'}
            </Typography>
            <Typography sx={{ fontSize: { xs: '1.5rem', md: '2.25rem' }, fontWeight: 700, color: 'text.secondary' }}>
              {stats?.players === 1 ? 'guest has played' : 'guests have played'}
            </Typography>
          </Box>
          <CrowdSplit stats={stats} title="Team Pink vs Team Blue" size="large" card={false} />
        </Card>

        <Card sx={panelSx}>
          <Leaderboard
            title="Top 10"
            players={top10.data?.players}
            revealed={boardRevealed}
            size="large"
            card={false}
            emptyText="No guesses yet. Scan the code to be first!"
          />
        </Card>
      </Box>

      {revealed && settled && (
        <RevealSequence
          variant="board"
          gender={event.gender}
          videoUrl={event.revealVideoUrl}
          tally={tally}
          stats={stats}
          leaderboard={top10.data}
        />
      )}
    </Box>
  );
};

export default BoardPage;
