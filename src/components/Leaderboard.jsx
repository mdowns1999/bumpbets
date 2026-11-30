import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Skeleton from '@mui/material/Skeleton';
import Typography from '@mui/material/Typography';
import { GENDER_LABEL } from '../content/labels.js';
import { sectionSx } from './sx.js';

// "You" gets the portfolio's selected-toggle look: green tint + green border.
const rowSx = (highlight, big) => ({
  display: 'flex',
  alignItems: 'center',
  gap: big ? 2 : 1.5,
  px: 1.5,
  py: big ? 0.5 : 1,
  minHeight: 52,
  borderRadius: highlight ? 1.5 : 0,
  bgcolor: highlight ? 'secondary.light' : 'transparent',
  outline: highlight ? '1px solid' : 'none',
  outlineColor: 'secondary.main',
  outlineOffset: -1,
  borderBottom: '1px solid',
  borderColor: highlight ? 'transparent' : 'divider',
  '&:last-of-type': { borderBottomColor: 'transparent' },
});

const dotSx = (gender) => ({
  display: 'inline-block',
  width: 8,
  height: 8,
  borderRadius: '50%',
  bgcolor: `${gender}.main`,
  mr: 0.75,
  verticalAlign: 'middle',
});

/**
 * Ranked players from GET /leaderboard. Before the reveal it shows talesScore,
 * after it totalScore (the server decides which fields exist).
 */
const Leaderboard = ({
  players,
  revealed = false,
  highlightId,
  title = 'Leaderboard',
  size = 'normal',
  emptyText = 'No guesses yet. Be the first!',
  renderAction,
  card = true,
}) => {
  const big = size === 'large';

  let body;
  if (!players) {
    body = [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={big ? 72 : 52} sx={{ mb: 1 }} />);
  } else if (players.length === 0) {
    body = (
      <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center', fontSize: big ? '1.5rem' : undefined }}>
        {emptyText}
      </Typography>
    );
  } else {
    body = (
      <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid' }}>
        {players.map((p) => {
          const isYou = p.id === highlightId;
          const score = revealed ? p.totalScore : p.talesScore;
          return (
            <Box component="li" key={p.id} sx={rowSx(isYou, big)} aria-current={isYou ? 'true' : undefined}>
              <Box
                component="span"
                sx={{
                  width: big ? 44 : 28,
                  fontWeight: 700,
                  fontSize: big ? '1.6rem' : '1.1rem',
                  color: p.rank <= 3 ? 'secondary.main' : 'text.secondary',
                }}
              >
                {p.rank}
              </Box>
              {/* Large (TV) rows keep the guess on the name's line so 10 rows fit one screen. */}
              <Box
                sx={{
                  flex: 1,
                  minWidth: 0,
                  ...(big && { display: 'flex', alignItems: 'baseline', gap: 1.5 }),
                }}
              >
                <Typography noWrap sx={{ fontWeight: 700, fontSize: big ? '1.6rem' : '1.05rem', minWidth: 0 }}>
                  {p.name}
                  {isYou && (
                    <Box component="span" sx={{ fontWeight: 700, color: 'text.secondary' }}>
                      {' '}(you)
                    </Box>
                  )}
                </Typography>
                <Typography color="text.secondary" noWrap sx={{ fontSize: big ? '1.1rem' : '0.85rem', flexShrink: 0 }}>
                  <Box component="span" sx={dotSx(p.genderGuess)} aria-hidden="true" />
                  {big ? '' : 'Guessed '}
                  {GENDER_LABEL[p.genderGuess]?.toLowerCase() ?? '?'}
                  {revealed && p.genderCorrect ? ' · bonus' : ''}
                </Typography>
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: big ? '1.75rem' : '1.25rem' }}>
                {score}
                <Box component="span" sx={{ fontSize: '0.6em', color: 'text.secondary', ml: 0.5 }}>
                  pts
                </Box>
              </Typography>
              {renderAction?.(p)}
            </Box>
          );
        })}
      </Box>
    );
  }

  const content = (
    <>
      {title && (
        <Typography variant="h4" component="h2" sx={{ mb: big ? 1 : 1.5, fontSize: big ? '1.75rem' : undefined }}>
          {title}
        </Typography>
      )}
      {body}
    </>
  );

  return card ? <Card sx={sectionSx}>{content}</Card> : content;
};

export default Leaderboard;
