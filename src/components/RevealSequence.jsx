import { useEffect, useRef, useState } from 'react';
import { keyframes } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import SplitBar from './SplitBar.jsx';
import Leaderboard from './Leaderboard.jsx';
import VideoFrame from './VideoFrame.jsx';
import { celebrate } from '../lib/confetti.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';
import { sectionSx } from './sx.js';

// Timed steps (ms). 'video' has no timer: it waits for Continue or Skip.
// 'tales' is dropped when no tally is known.
const DURATION_MS = { tales: 1800, crowd: 1800, 3: 900, 2: 900, 1: 900, reveal: 1800 };
const COUNTDOWN = [3, 2, 1];

const pop = keyframes`
  0% { transform: scale(0.6); opacity: 0; }
  60% { transform: scale(1.08); opacity: 1; }
  100% { transform: scale(1); }
`;
const rise = keyframes`
  from { transform: translateY(12px); opacity: 0; }
  to { transform: none; opacity: 1; }
`;

const WORD = { girl: 'GIRL', boy: 'BOY' };

/**
 * The reveal: tales verdict → crowd → 3-2-1 → the parents' reveal video (or,
 * with no video, "It's a ___!") → pastel background + confetti + "It's a ___!"
 * → old wives right/wrong → final score + leaderboard. The screen stays neutral
 * while the video plays, so the video does the revealing.
 * With prefers-reduced-motion it skips the countdown and confetti (opening on
 * the video, or the final screen). Covers the whole viewport (phone and TV).
 */
const RevealSequence = ({
  gender,
  tally,
  stats,
  player,
  leaderboard,
  highlightId,
  videoUrl,
  variant = 'phone',
  actions,
}) => {
  const reduced = useReducedMotion();
  const phases = [...(tally ? ['tales'] : []), 'crowd', ...COUNTDOWN, videoUrl ? 'video' : 'reveal', 'final'];
  const [phase, setPhase] = useState(() => {
    if (!reduced) return phases[0];
    return videoUrl ? 'video' : 'final';
  });
  const headingRef = useRef(null);
  const board = variant === 'board';
  const revealing = phase === 'reveal' || phase === 'final';
  const nextPhase = phases[phases.indexOf(phase) + 1];

  // advance the timeline (steps without a duration, like the video, wait)
  useEffect(() => {
    const ms = DURATION_MS[phase];
    if (!nextPhase || ms === undefined) return undefined;
    const timer = setTimeout(() => setPhase(nextPhase), ms);
    return () => clearTimeout(timer);
  }, [phase, nextPhase]);

  // Confetti once the answer is on screen. Skipped for reduced motion here AND via
  // canvas-confetti's own flag (which only reads the setting once, at load).
  useEffect(() => (revealing && !reduced ? celebrate(gender) : undefined), [revealing, reduced, gender]);

  // move focus to the result after Skip / at the end, for keyboard + screen readers
  useEffect(() => {
    if (phase === 'final') headingRef.current?.focus({ preventScroll: true });
  }, [phase]);

  // the overlay scrolls on its own; keep the page behind it still
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const animate = (name, ms = 500) => (reduced ? {} : { animation: `${name} ${ms}ms ease-out both` });
  const huge = board ? '8rem' : '3.5rem';
  const big = board ? '3rem' : '1.5rem';
  const oldWivesRight = tally ? tally.verdict === gender : null;

  const overlaySx = {
    position: 'fixed',
    inset: 0,
    zIndex: (theme) => theme.zIndex.modal,
    overflowY: 'auto',
    bgcolor: revealing ? `${gender}.light` : 'background.default',
    transition: reduced ? 'none' : 'background-color 900ms ease',
  };

  const columnSx = {
    position: 'relative',
    minHeight: '100%',
    maxWidth: board ? 1400 : 480,
    mx: 'auto',
    px: board ? 6 : 2.5,
    py: board ? 5 : 3,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: phase === 'final' ? 'flex-start' : 'center',
    textAlign: 'center',
  };

  let stage;
  if (phase === 'tales') {
    stage = (
      <Box key="tales" sx={animate(rise)}>
        <Typography sx={{ fontSize: big, fontWeight: 700, color: 'text.secondary' }}>
          The old wives&apos; tales said…
        </Typography>
        <Typography sx={{ fontSize: huge, fontWeight: 700, ...animate(pop, 600) }}>{WORD[tally.verdict]}</Typography>
        <Typography sx={{ fontSize: big, fontWeight: 700 }}>
          ({Math.max(tally.girl, tally.boy)}–{Math.min(tally.girl, tally.boy)})
        </Typography>
      </Box>
    );
  } else if (phase === 'crowd') {
    stage = (
      <Box key="crowd" sx={animate(rise)}>
        <Typography sx={{ fontSize: big, fontWeight: 700, color: 'text.secondary', mb: 2 }}>
          The crowd said…
        </Typography>
        <Typography sx={{ fontSize: board ? '5rem' : '2.5rem', fontWeight: 700, mb: 3 }}>
          {stats?.girlGuesses ?? 0} girl · {stats?.boyGuesses ?? 0} boy
        </Typography>
        <SplitBar
          girl={stats?.girlGuesses}
          boy={stats?.boyGuesses}
          height={board ? 40 : 20}
          fontSize={board ? '1.75rem' : '1rem'}
        />
      </Box>
    );
  } else if (typeof phase === 'number') {
    stage = (
      <Typography key={phase} sx={{ fontSize: board ? '16rem' : '8rem', fontWeight: 700, lineHeight: 1, ...animate(pop, 700) }}>
        {phase}…
      </Typography>
    );
  } else if (phase === 'video') {
    stage = (
      <Box key="video" sx={{ ...animate(rise), mx: 'auto', width: '100%', maxWidth: board ? 'calc((100vh - 220px) * 16 / 9)' : '100%' }}>
        <VideoFrame url={videoUrl} autoplay />
        <Button
          variant="contained"
          fullWidth={!board}
          onClick={() => setPhase('final')}
          sx={{ mt: board ? 4 : 3, minHeight: 56, minWidth: board ? 320 : undefined, fontSize: board ? '1.5rem' : '1.125rem' }}
        >
          Continue
        </Button>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, fontSize: board ? '1.25rem' : undefined }}>
          Tap play if the video doesn&apos;t start on its own.
        </Typography>
      </Box>
    );
  } else {
    stage = (
      <Box key="answer">
        <Typography
          variant="h1"
          ref={headingRef}
          tabIndex={-1}
          sx={{ fontSize: huge, lineHeight: 1.1, outline: 'none', ...(phase === 'reveal' && animate(pop, 700)) }}
        >
          It&apos;s a {WORD[gender]}!
        </Typography>
        {phase === 'final' && oldWivesRight !== null && (
          <Typography sx={{ fontSize: big, fontWeight: 700, mt: 1.5, ...animate(rise) }}>
            {oldWivesRight ? 'The old wives were right!' : 'The old wives were wrong!'}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box sx={overlaySx} role="dialog" aria-modal="true" aria-label="The big reveal">
      <Box sx={columnSx}>
        {phase !== 'final' && (
          <Button
            onClick={() => setPhase('final')}
            color="inherit"
            sx={{ position: 'absolute', top: board ? 24 : 12, right: board ? 24 : 8, minHeight: 48 }}
            aria-label="Skip to the result"
          >
            Skip
          </Button>
        )}

        <Box aria-live="polite" aria-atomic="true" sx={{ pt: phase === 'final' ? 2 : 0 }}>
          {stage}
        </Box>

        {phase === 'final' && (
          <Box
            sx={{
              mt: board ? 5 : 3,
              display: 'grid',
              gap: board ? 4 : 2,
              gridTemplateColumns: board ? { xs: '1fr', md: '1fr 1.4fr' } : '1fr',
              textAlign: 'left',
              alignItems: 'start',
              ...animate(rise, 600),
            }}
          >
            <Box sx={{ display: 'grid', gap: board ? 4 : 2 }}>
              {player && <FinalScore player={player} />}
              {stats && (
                <Card sx={sectionSx}>
                  <Typography color="text.secondary" sx={{ fontWeight: 700, mb: 1.5, fontSize: board ? '1.75rem' : undefined }}>
                    {stats.girlGuesses + stats.boyGuesses} guests guessed
                  </Typography>
                  <SplitBar
                    girl={stats.girlGuesses}
                    boy={stats.boyGuesses}
                    girlLabel={`${stats.girlGuesses} said girl`}
                    boyLabel={`${stats.boyGuesses} said boy`}
                    height={board ? 32 : 16}
                    fontSize={board ? '1.5rem' : '0.95rem'}
                  />
                </Card>
              )}
              {actions && <Box sx={{ display: 'grid', gap: 1 }}>{actions}</Box>}
              {!reduced && (
                <Button onClick={() => setPhase(phases[0])} color="inherit" sx={{ justifySelf: 'center' }}>
                  Replay the reveal
                </Button>
              )}
            </Box>
            <Leaderboard
              title="Final leaderboard"
              players={leaderboard?.revealed ? leaderboard.players.slice(0, 10) : undefined}
              revealed
              highlightId={highlightId}
              size={board ? 'large' : 'normal'}
              emptyText="Nobody played this time."
            />
          </Box>
        )}
      </Box>
    </Box>
  );
};

const FinalScore = ({ player }) => {
  const { talesScore, maxTalesScore, genderGuess, genderCorrect, genderBonus = 0, totalScore } = player;
  const hasTotal = typeof totalScore === 'number';
  return (
    <Card sx={sectionSx}>
      <Typography color="text.secondary" sx={{ fontWeight: 700 }}>
        {player.name ? `${player.name}, your final score` : 'Your final score'}
      </Typography>
      <Typography component="p" sx={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1.2 }}>
        {hasTotal ? totalScore : talesScore} pts
      </Typography>
      <Typography color="text.secondary">
        {talesScore}/{maxTalesScore} tales
        {hasTotal && ` + ${genderBonus} gut bonus = ${totalScore}`}
      </Typography>
      {hasTotal && (
        <Typography sx={{ fontWeight: 700, mt: 1 }}>
          {genderCorrect
            ? `Your gut was right! +${genderBonus}`
            : `Your gut said ${genderGuess}. No bonus this time.`}
        </Typography>
      )}
    </Card>
  );
};

export default RevealSequence;
