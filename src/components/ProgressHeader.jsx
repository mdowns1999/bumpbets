import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';

const rowSx = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 };

// Portfolio skill-bar style: 8px, rounded, on the divider color.
const barSx = {
  height: 8,
  borderRadius: 4,
  bgcolor: 'divider',
  '& .MuiLinearProgress-bar': { borderRadius: 4 },
};

/** "3 of 11" + a progress bar, with Back always available. */
const ProgressHeader = ({ label, value, onBack }) => (
  <Box sx={{ mb: 3 }}>
    <Box sx={rowSx}>
      <Button onClick={onBack} color="inherit" sx={{ minHeight: 48, px: 1.5, ml: -1.5, color: 'text.secondary' }}>
        Back
      </Button>
      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }} aria-live="polite">
        {label}
      </Typography>
    </Box>
    <LinearProgress variant="determinate" color="secondary" value={value} sx={barSx} aria-label="Quiz progress" />
  </Box>
);

export default ProgressHeader;
