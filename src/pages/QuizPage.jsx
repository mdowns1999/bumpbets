import { useEffect, useRef, useState } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Fade from '@mui/material/Fade';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ProgressHeader from '../components/ProgressHeader.jsx';
import QuestionCard from '../components/QuestionCard.jsx';
import GenderPicker from '../components/GenderPicker.jsx';
import ReviewList from '../components/ReviewList.jsx';
import { submitPlayer } from '../api/endpoints.js';
import { isConnectionError } from '../api/client.js';
import { useQuestions } from '../hooks/useQuestions.js';
import { useQuizDraft } from '../hooks/useQuizDraft.js';
import { useLocalPlayer } from '../hooks/useLocalPlayer.js';
import { useReducedMotion } from '../hooks/useReducedMotion.js';

const AUTO_ADVANCE_MS = 300;

const QuizSkeleton = () => (
  <Box aria-busy="true" aria-label="Loading the questions">
    <Skeleton variant="rounded" height={8} sx={{ mb: 4, mt: 2 }} />
    <Skeleton variant="text" width={120} height={24} />
    <Skeleton variant="text" height={48} sx={{ mr: 6 }} />
    <Skeleton variant="rounded" height={72} sx={{ mt: 3 }} />
    <Skeleton variant="rounded" height={72} sx={{ mt: 1.5 }} />
  </Box>
);

/** Error copy by API error code (see backend plan §5). */
function submitErrorMessage(err) {
  if (isConnectionError(err)) return "Couldn't send. Tap to try again.";
  if (err.code === 'RATE_LIMITED') return 'Lots of guesses coming in at once! Wait a few seconds, then try again.';
  if (err.code === 'VALIDATION_ERROR') return `Some answers didn't go through (${err.message}). Check them and try again.`;
  return `Something went wrong (${err.message}). Tap to try again.`;
}

const QuizPage = () => {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { questions, error: loadError, retry: retryLoad } = useQuestions();
  const { draft, setAnswer, setGenderGuess, setStep, clear } = useQuizDraft();
  const { player, savePlayer } = useLocalPlayer();
  // Checked once on mount: clear() after a successful submit empties the draft
  // while we're still navigating away, and that must not bounce us to "/".
  const [hasName] = useState(() => draft.name.trim() !== '');
  const [returnToReview, setReturnToReview] = useState(false);
  const [submit, setSubmit] = useState({ status: 'idle', error: null });
  const advanceTimer = useRef(null);
  const headingRef = useRef(null);

  const taleCount = questions?.length ?? 0;
  const genderStep = taleCount;
  const reviewStep = taleCount + 1;
  const totalSteps = taleCount + 2;
  const step = Math.min(Math.max(draft.step, 0), Math.max(totalSteps - 1, 0));

  useEffect(() => () => clearTimeout(advanceTimer.current), []);

  // New step: start at the top and move focus to its heading.
  useEffect(() => {
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step, questions]);

  if (!hasName) return <Navigate to="/" replace />;

  const goTo = (next) => {
    clearTimeout(advanceTimer.current);
    setStep(next);
  };

  const scheduleAdvance = () => {
    clearTimeout(advanceTimer.current);
    const next = returnToReview ? reviewStep : step + 1;
    advanceTimer.current = setTimeout(() => {
      if (next === reviewStep) setReturnToReview(false);
      setStep(next);
    }, AUTO_ADVANCE_MS);
  };

  const handleBack = () => {
    if (step === 0) {
      clearTimeout(advanceTimer.current);
      navigate('/');
    } else {
      setReturnToReview(false);
      goTo(step - 1);
    }
  };

  const handleEdit = (target) => {
    setReturnToReview(true);
    setSubmit({ status: 'idle', error: null });
    goTo(target);
  };

  const allAnswered =
    Boolean(questions) &&
    questions.every((q) => q.options.some((o) => o.value === draft.answers[q.id])) &&
    Boolean(draft.genderGuess);

  const handleSubmit = async () => {
    if (!allAnswered || submit.status === 'sending') return;
    setSubmit({ status: 'sending', error: null });
    const body = {
      submissionId: draft.submissionId,
      name: draft.name.trim(),
      // only the ids the server asked about, never stale keys from an old draft
      answers: Object.fromEntries(questions.map((q) => [q.id, draft.answers[q.id]])),
      genderGuess: draft.genderGuess,
    };
    try {
      const data = await submitPlayer(body);
      savePlayer({ playerId: data.player.id, name: data.player.name });
      await navigate('/results', { replace: true, state: { result: data } });
      clear();
    } catch (err) {
      if (err.code === 'NAME_TAKEN') {
        setStep(reviewStep); // come back to Review once a new name is picked
        navigate('/', { state: { takenName: body.name } });
        return;
      }
      if (err.code === 'SUBMISSIONS_CLOSED') {
        setSubmit({ status: 'closed', error: err });
        return;
      }
      // Network error / timeout / cold start: the retry re-sends the SAME
      // submissionId, so a first attempt that did land is returned, not duplicated.
      setSubmit({ status: 'error', error: err });
    }
  };

  if (loadError) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" onClick={retryLoad} sx={{ minHeight: 40 }}>
            Retry
          </Button>
        }
        sx={{ mt: 2, alignItems: 'center' }}
      >
        Couldn&apos;t load the questions. Check your connection and try again.
      </Alert>
    );
  }
  if (!questions) return <QuizSkeleton />;

  let label;
  if (step < taleCount) label = `${step + 1} of ${taleCount}`;
  else if (step === genderStep) label = 'Last one!';
  else label = 'Review';

  let content;
  if (step < taleCount) {
    const q = questions[step];
    content = (
      <QuestionCard
        question={q}
        value={draft.answers[q.id]}
        headingRef={headingRef}
        onSelect={(value) => {
          setAnswer(q.id, value);
          scheduleAdvance();
        }}
      />
    );
  } else if (step === genderStep) {
    content = (
      <GenderPicker
        value={draft.genderGuess}
        headingRef={headingRef}
        onSelect={(gender) => {
          setGenderGuess(gender);
          scheduleAdvance();
        }}
      />
    );
  } else {
    content = (
      <Box>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h2" component="h1" ref={headingRef} tabIndex={-1} sx={{ outline: 'none' }}>
            Ready, {draft.name.trim()}?
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Tap any answer to change it. You can&apos;t change them after you submit.
          </Typography>
        </Box>
        <ReviewList
          questions={questions}
          answers={draft.answers}
          genderGuess={draft.genderGuess}
          onEdit={handleEdit}
        />
        <Stack spacing={2} sx={{ mt: 3 }}>
          {submit.status === 'error' && (
            <Alert severity="error" role="alert">
              {submitErrorMessage(submit.error)}
            </Alert>
          )}
          {submit.status === 'closed' ? (
            <Alert severity="info" role="alert">
              <AlertTitle sx={{ fontWeight: 700 }}>Guessing is closed!</AlertTitle>
              The host stopped taking guesses. You can still watch the reveal.
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: 'wrap' }}>
                {player && (
                  <Button component={RouterLink} to="/results" variant="outlined" size="small" color="inherit">
                    My results
                  </Button>
                )}
                <Button component={RouterLink} to="/reveal" variant="outlined" size="small" color="inherit">
                  Watch the reveal
                </Button>
              </Stack>
            </Alert>
          ) : (
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleSubmit}
              loading={submit.status === 'sending'}
              disabled={!allAnswered}
              sx={{ minHeight: 56, fontSize: '1.125rem' }}
            >
              {submit.status === 'error' ? 'Try again' : 'Submit my guesses'}
            </Button>
          )}
          {!allAnswered && (
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
              Answer every tale and your gut guess to submit.
            </Typography>
          )}
        </Stack>
      </Box>
    );
  }

  return (
    <Box>
      <ProgressHeader label={label} value={((step + 1) / totalSteps) * 100} onBack={handleBack} />
      <Fade in appear={!reducedMotion} key={step} timeout={reducedMotion ? 0 : 250}>
        <Box>{content}</Box>
      </Fade>
    </Box>
  );
};

export default QuizPage;
