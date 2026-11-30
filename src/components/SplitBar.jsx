import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const barSx = (height) => ({
  display: 'flex',
  height,
  borderRadius: 999,
  overflow: 'hidden',
  bgcolor: 'divider',
});

const segmentSx = (gender, pct) => ({
  width: `${pct}%`,
  bgcolor: `${gender}.main`,
  transition: 'width 600ms ease',
  '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
});

/**
 * A pink/blue split bar. The labels under it always carry the numbers and the
 * words "girl"/"boy", so color is never the only signal.
 */
const SplitBar = ({ girl = 0, boy = 0, girlLabel, boyLabel, height = 16, fontSize = '0.95rem' }) => {
  const total = girl + boy;
  const girlPct = total ? (girl / total) * 100 : 50;
  const label = `${girlLabel ?? `${girl} girl`}, ${boyLabel ?? `${boy} boy`}`;

  return (
    <Box>
      <Box sx={barSx(height)} role="img" aria-label={label}>
        {total > 0 && (
          <>
            <Box sx={segmentSx('girl', girlPct)} />
            <Box sx={segmentSx('boy', 100 - girlPct)} />
          </>
        )}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }} aria-hidden="true">
        <Typography sx={{ fontWeight: 700, fontSize }}>{girlLabel ?? `${girl} girl`}</Typography>
        <Typography sx={{ fontWeight: 700, fontSize }}>{boyLabel ?? `${boy} boy`}</Typography>
      </Box>
    </Box>
  );
};

export default SplitBar;
