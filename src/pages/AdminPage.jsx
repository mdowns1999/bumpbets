import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Leaderboard from '../components/Leaderboard.jsx';
import { adminDeletePlayer, adminResetAll, adminSetStatus, adminVerify, getLeaderboard } from '../api/endpoints.js';
import { isConnectionError } from '../api/client.js';
import { useEvent } from '../hooks/useEvent.js';
import { usePolling } from '../hooks/usePolling.js';
import { sectionSx } from '../components/sx.js';

// sessionStorage only: the key is gone when the tab closes.
const KEY_STORAGE = 'bumpbets:adminKey';

const readKey = () => {
  try {
    return sessionStorage.getItem(KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
};

const writeKey = (key) => {
  try {
    if (key) sessionStorage.setItem(KEY_STORAGE, key);
    else sessionStorage.removeItem(KEY_STORAGE);
  } catch {
    // private mode: the key just lives in memory for this page
  }
};

const errorText = (err) => {
  if (err?.code === 'UNAUTHORIZED') return "That key didn't work.";
  if (err?.code === 'RATE_LIMITED') return 'Too many tries. Wait a minute, then try again.';
  if (isConnectionError(err)) return "Can't reach the server. Try again in a moment.";
  return err?.message || 'Something went wrong.';
};

const STATUS_CHIP = {
  open: { label: 'Open: taking guesses', color: 'success' },
  closed: { label: 'Closed: no new guesses', color: 'warning' },
  revealed: { label: 'Revealed', color: 'primary' },
};

const AdminLogin = ({ onVerified, notice }) => {
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!key.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await adminVerify(key.trim());
      onVerified(key.trim());
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Typography variant="h1" sx={{ fontSize: '1.75rem', mb: 1 }}>
        Host panel
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Enter the admin key to run the party.
      </Typography>
      <Stack spacing={2}>
        {notice && <Alert severity="info">{notice}</Alert>}
        <TextField
          label="Admin key"
          type="password"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          error={Boolean(error)}
          helperText={error || ' '}
          autoComplete="off"
          fullWidth
          slotProps={{ htmlInput: { spellCheck: false, autoCapitalize: 'none' } }}
        />
        <Button type="submit" variant="contained" size="large" fullWidth loading={busy} disabled={!key.trim()}>
          Unlock
        </Button>
      </Stack>
    </Box>
  );
};

const fetchAllPlayers = ({ signal }) => getLeaderboard(200, { signal });

const AdminPanel = ({ adminKey, onSignOut, onExpired }) => {
  const { event, refresh: refreshEvent } = useEvent();
  const players = usePolling(fetchAllPlayers, 10_000);
  const [busy, setBusy] = useState(null);
  const [dialog, setDialog] = useState(null); // 'reveal' | 'reset' | { player }
  const [message, setMessage] = useState(null); // { severity, text }

  const status = event?.status;
  const stats = event?.stats;

  const run = async (busyKey, action, successText) => {
    setBusy(busyKey);
    setMessage(null);
    try {
      await action();
      setMessage({ severity: 'success', text: successText });
      setDialog(null);
      refreshEvent();
      players.refresh();
    } catch (err) {
      if (err?.code === 'UNAUTHORIZED') {
        onExpired();
        return;
      }
      setMessage({ severity: 'error', text: errorText(err) });
      setDialog(null);
    } finally {
      setBusy(null);
    }
  };

  const setStatus = (next, text) => run(next, () => adminSetStatus(adminKey, next), text);

  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h1" sx={{ fontSize: '1.75rem' }}>
          Host panel
        </Typography>
        <Button onClick={onSignOut} color="inherit">
          Lock
        </Button>
      </Box>

      <Card sx={sectionSx}>
        <Typography color="text.secondary" sx={{ fontWeight: 700, mb: 1 }}>
          Status
        </Typography>
        {status ? (
          <Chip label={STATUS_CHIP[status]?.label ?? status} color={STATUS_CHIP[status]?.color} sx={{ fontWeight: 700 }} />
        ) : (
          <Typography color="text.secondary">Loading…</Typography>
        )}
        {stats && (
          <Typography sx={{ mt: 1.5 }}>
            <strong>{stats.players}</strong> {stats.players === 1 ? 'guest' : 'guests'} · {stats.girlGuesses} guessed
            girl · {stats.boyGuesses} guessed boy
          </Typography>
        )}
      </Card>

      {message && (
        <Alert severity={message.severity} onClose={() => setMessage(null)} role="status">
          {message.text}
        </Alert>
      )}

      <Button
        variant="contained"
        size="large"
        fullWidth
        disabled={!status || status === 'revealed'}
        onClick={() => setDialog('reveal')}
        sx={{ minHeight: 72, fontSize: '1.5rem', fontWeight: 700, letterSpacing: 2 }}
      >
        REVEAL
      </Button>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
        <Button
          variant="outlined"
          size="large"
          disabled={status !== 'open'}
          loading={busy === 'closed'}
          onClick={() => setStatus('closed', 'Guessing is closed.')}
        >
          Close guessing
        </Button>
        <Button
          variant="outlined"
          size="large"
          disabled={!status || status === 'open'}
          loading={busy === 'open'}
          onClick={() => setStatus('open', 'Guessing is open again.')}
        >
          Reopen
        </Button>
      </Box>

      <Leaderboard
        title={`Players${players.data ? ` (${players.data.players.length})` : ''}`}
        players={players.data?.players}
        revealed={players.data?.revealed}
        emptyText="No players yet."
        renderAction={(p) => (
          <Button
            size="small"
            color="error"
            aria-label={`Remove ${p.name}`}
            onClick={() => setDialog({ player: p })}
            disabled={busy === p.id}
            sx={{ minHeight: 44, minWidth: 0, px: 1 }}
          >
            Remove
          </Button>
        )}
      />

      <Card sx={{ ...sectionSx, borderColor: 'error.light' }}>
        <Typography sx={{ fontWeight: 700 }}>Rehearsal reset</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          Deletes every player. Use it after a practice run, then Reopen.
        </Typography>
        <Button variant="outlined" color="error" fullWidth onClick={() => setDialog('reset')}>
          Reset all players
        </Button>
      </Card>

      <ConfirmDialog
        open={dialog === 'reveal'}
        title="Reveal the gender?"
        body="This shows the gender on every screen. Ready?"
        confirmLabel="Reveal it!"
        loading={busy === 'revealed'}
        onConfirm={() => setStatus('revealed', "Revealed! Everyone's screens are celebrating.")}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === 'reset'}
        title="Reset all players?"
        body="This deletes every guest and their guesses. It can't be undone."
        confirmLabel="Delete everyone"
        confirmColor="error"
        requireText="RESET"
        loading={busy === 'reset'}
        onConfirm={() => run('reset', () => adminResetAll(adminKey), 'All players deleted.')}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={Boolean(dialog?.player)}
        title={`Remove ${dialog?.player?.name ?? 'player'}?`}
        body="Removes their guesses from the leaderboard. This can't be undone."
        confirmLabel="Remove"
        confirmColor="error"
        loading={Boolean(dialog?.player) && busy === dialog.player.id}
        onConfirm={() =>
          run(dialog.player.id, () => adminDeletePlayer(adminKey, dialog.player.id), `Removed ${dialog.player.name}.`)
        }
        onClose={() => setDialog(null)}
      />
    </Stack>
  );
};

/** Host controls. The key is checked with POST /admin/verify, then kept in sessionStorage. */
const AdminPage = () => {
  const [adminKey, setAdminKey] = useState(readKey);
  const [notice, setNotice] = useState('');

  const signIn = (key) => {
    writeKey(key);
    setNotice('');
    setAdminKey(key);
  };
  const signOut = (text = '') => {
    writeKey('');
    setNotice(text);
    setAdminKey('');
  };

  if (!adminKey) return <AdminLogin onVerified={signIn} notice={notice} />;
  return (
    <AdminPanel
      adminKey={adminKey}
      onSignOut={() => signOut()}
      onExpired={() => signOut('That key stopped working. Enter it again.')}
    />
  );
};

export default AdminPage;
