import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { GENDER_LABEL } from '../content/labels.js';
import { focusRingSx, visuallyHiddenSx } from './sx.js';

// The whole tile is the color the tale points to: Cameo / Rosewood for girl,
// Fog / Vintage Blue for boy. Picking it deepens the fill and fills the ring.
const cardSx = (indicates, selected, large) => ({
  width: '100%',
  minHeight: large ? 96 : 72,
  px: 2.5,
  py: 2,
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  textAlign: 'left',
  borderRadius: 2.5,
  border: '2px solid',
  borderColor: selected ? 'text.primary' : `${indicates}.main`,
  bgcolor: selected ? `${indicates}.main` : `${indicates}.light`,
  color: 'text.primary',
  transition: 'border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease',
  '@media (hover: hover)': {
    '&:hover': { boxShadow: '0 8px 24px rgba(26,44,66,0.10)' },
  },
  '&.Mui-focusVisible': focusRingSx,
});

// A radio-style ring that fills when chosen, so selection shows by shape as
// well as color.
const ringSx = (selected) => ({
  flexShrink: 0,
  width: 22,
  height: 22,
  borderRadius: '50%',
  border: '2px solid',
  borderColor: 'text.primary',
  boxShadow: selected ? 'inset 0 0 0 4px rgba(255,255,255,0.85)' : 'none',
  bgcolor: selected ? 'text.primary' : 'rgba(255,255,255,0.6)',
  transition: 'all 0.2s ease',
});

/**
 * A big tappable answer: a real <button> with aria-pressed. Screen readers
 * also hear which way the tale points, since that's otherwise shown by color.
 */
const OptionCard = ({ label, indicates, selected, onClick, size = 'normal' }) => {
  const large = size === 'large';
  const hint = GENDER_LABEL[indicates];
  const showHint = hint && label.trim().toLowerCase() !== hint.toLowerCase();

  return (
    <ButtonBase onClick={onClick} aria-pressed={selected} focusRipple sx={cardSx(indicates, selected, large)}>
      <Box sx={ringSx(selected)} aria-hidden="true" />
      <Typography component="span" sx={{ flex: 1, fontWeight: 700, fontSize: large ? '1.6rem' : '1.2rem', lineHeight: 1.3 }}>
        {label}
        {showHint && (
          <Box component="span" sx={visuallyHiddenSx}>
            {` (points to ${hint.toLowerCase()})`}
          </Box>
        )}
      </Typography>
    </ButtonBase>
  );
};

export default OptionCard;
