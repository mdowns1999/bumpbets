import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

/** Shown while the free API host spins up (status from useServerWake). */
const WakingUpNotice = ({ status, onRetry, sx }) => {
  if (status === 'waking') {
    return (
      <Alert
        severity="info"
        icon={<CircularProgress size={20} aria-hidden="true" />}
        role="status"
        sx={{ alignItems: 'center', ...sx }}
      >
        Warming up the baby monitor… this can take up to a minute.
      </Alert>
    );
  }
  if (status === 'down') {
    return (
      <Alert
        severity="error"
        sx={{ alignItems: 'center', ...sx }}
        action={
          <Button color="inherit" size="small" onClick={onRetry} sx={{ minHeight: 40 }}>
            Try again
          </Button>
        }
      >
        Can&apos;t reach the server, try again.
      </Alert>
    );
  }
  return null;
};

export default WakingUpNotice;
