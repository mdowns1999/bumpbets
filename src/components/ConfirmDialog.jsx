import { useState } from 'react';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import TextField from '@mui/material/TextField';

/**
 * Yes/no dialog. With `requireText` (e.g. "RESET"), the confirm button stays
 * disabled until that exact text is typed.
 */
const ConfirmDialog = ({
  open,
  title,
  body,
  confirmLabel = 'Confirm',
  confirmColor = 'primary',
  requireText,
  loading = false,
  onConfirm,
  onClose,
}) => {
  const [typed, setTyped] = useState('');
  const ready = !requireText || typed === requireText;

  const handleClose = () => {
    if (loading) return;
    setTyped('');
    onClose();
  };

  const handleConfirm = (e) => {
    e.preventDefault();
    if (!ready || loading) return;
    setTyped('');
    onConfirm();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      slotProps={{ paper: { component: 'form', onSubmit: handleConfirm, sx: { borderRadius: 4 } } }}
    >
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        {body && <DialogContentText>{body}</DialogContentText>}
        {requireText && (
          <TextField
            autoFocus
            fullWidth
            margin="normal"
            label={`Type ${requireText} to confirm`}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            slotProps={{ htmlInput: { autoCapitalize: 'characters', spellCheck: false } }}
          />
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button onClick={handleClose} color="inherit" disabled={loading}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" color={confirmColor} disabled={!ready} loading={loading}>
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
