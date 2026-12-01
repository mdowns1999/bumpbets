import { useState } from 'react';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEvent } from '../hooks/useEvent.js';
import { useLocalPlayer } from '../hooks/useLocalPlayer.js';
import { useQuizDraft } from '../hooks/useQuizDraft.js';
import { bandSx, sectionSx } from '../components/sx.js';

const NAME_MAX = 30;
const NAME_TAKEN_MSG = "That name's taken. Try adding a last initial.";

// The portfolio's hero: a pale blue band that fills the first screen. The
// negative margins cancel the column's top/bottom padding.
const heroSx = {
  ...bandSx,
  flex: 1,
  mt: -3,
  mb: 'calc(-40px - env(safe-area-inset-bottom))',
  pt: { xs: 6, sm: 8 },
  pb: 6,
};

const WelcomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { event } = useEvent();
  const { player } = useLocalPlayer();
  const { draft, start, clear } = useQuizDraft();
  // Set by the Quiz on 409 NAME_TAKEN; the draft (answers) is still intact.
  const takenName = location.state?.takenName;
  const nameTaken = Boolean(takenName);

  const [name, setName] = useState(draft.name);
  const [touched, setTouched] = useState(false);
  const [playAsNew, setPlayAsNew] = useState(false);

  const trimmed = name.trim();
  const nameError = touched && trimmed.length === 0 ? 'Enter your name to play.' : '';
  // Keep the "taken" message until they actually change the name.
  const takenError = nameTaken && trimmed.toLowerCase() === takenName.trim().toLowerCase() ? NAME_TAKEN_MSG : '';

  const status = event?.status; // undefined while loading: show the form anyway
  const closed = status === 'closed' || status === 'revealed';

  const handleStart = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!trimmed || trimmed.length > NAME_MAX || takenError) return;
    start(trimmed);
    navigate('/quiz');
  };

  const handlePlayAsNew = () => {
    clear();
    setName('');
    setTouched(false);
    setPlayAsNew(true);
  };

  let body;
  if (closed) {
    body = (
      <Card sx={sectionSx}>
        <Typography variant="h4" component="h2" sx={{ mb: 1 }}>
          {status === 'revealed' ? 'The big reveal happened!' : 'Guessing is closed'}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2.5 }}>
          {status === 'revealed'
            ? 'Come see how everyone did.'
            : 'No more guesses. Stick around for the big reveal!'}
        </Typography>
        <Stack spacing={1.5}>
          {player && (
            <Button component={RouterLink} to="/results" variant="contained" size="large" fullWidth>
              See my results
            </Button>
          )}
          <Button
            component={RouterLink}
            to="/reveal"
            variant={player ? 'outlined' : 'contained'}
            size="large"
            fullWidth
          >
            {status === 'revealed' ? 'See the reveal' : 'Wait for the reveal'}
          </Button>
        </Stack>
      </Card>
    );
  } else if (player && !playAsNew && !nameTaken) {
    body = (
      <Card sx={sectionSx}>
        <Typography variant="h4" component="h2" sx={{ mb: 2.5 }}>
          Welcome back, {player.name}!
        </Typography>
        <Stack spacing={1.5}>
          <Button component={RouterLink} to="/results" variant="contained" size="large" fullWidth>
            See my results
          </Button>
          <Button onClick={handlePlayAsNew} variant="outlined" size="large" fullWidth>
            Play as someone else
          </Button>
        </Stack>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          Sharing a phone? Each guest plays under their own name.
        </Typography>
      </Card>
    );
  } else {
    body = (
      <Box component="form" onSubmit={handleStart} noValidate>
        <Stack spacing={2}>
          {nameTaken && takenError && (
            <Alert severity="warning">Your answers are saved. Just pick a different name.</Alert>
          )}
          <TextField
            label="What Baby Downs will call you"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            error={Boolean(nameError || takenError)}
            helperText={nameError || takenError || 'This is how you’ll show up on the leaderboard.'}
            autoComplete="given-name"
            autoFocus={nameTaken}
            fullWidth
            placeholder="e.g. Aunt Jo or Grandpa Lou"
            sx={{ '& .MuiOutlinedInput-root': { bgcolor: 'background.default' } }}
            slotProps={{
              // Keep the label above the box so the example name shows right away.
              inputLabel: { shrink: true },
              htmlInput: { maxLength: NAME_MAX, enterKeyHint: 'go', autoCapitalize: 'words' },
            }}
          />
          <Button type="submit" variant="contained" size="large" fullWidth sx={{ minHeight: 56 }}>
            {nameTaken ? 'Continue' : 'Start'}
          </Button>
        </Stack>
      </Box>
    );
  }

  return (
    <Box sx={heroSx}>
      <Typography variant="h1" sx={{ fontSize: { xs: '2.5rem', sm: '2.75rem' } }}>
        Bump Bets
      </Typography>
      <Typography sx={{ mt: 1.5, mb: 4, fontSize: '1.2rem' }}>
        Guess the old wives&apos; tales, then place your bet: girl or boy?
      </Typography>
      {body}
    </Box>
  );
};

export default WelcomePage;
