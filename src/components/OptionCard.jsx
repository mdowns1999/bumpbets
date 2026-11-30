import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import { GENDER_LABEL } from '../content/labels.js';
import { focusRingSx, tagSx, visuallyHiddenSx } from './sx.js';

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
  border: selected ? '2px solid' : '1px solid',
  borderColor: selected ? `${indicates}.main` : 'divider',
  bgcolor: selected ? `${indicates}.light` : 'background.default',
  color: 'text.primary',
  transition: 'border-color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease',
  '@media (hover: hover)': {
    '&:hover': { borderColor: `${indicates}.main`, boxShadow: '0 8px 24px rgba(26,44,66,0.08)' },
  },
  '&.Mui-focusVisible': focusRingSx,
});

// A plain radio-style ring that fills when chosen, so selection is shown by
// shape as well as color.
const ringSx = (selected) => ({
  flexShrink: 0,
  width: 22,
  height: 22,
  borderRadius: '50%',
  border: '2px solid',
  borderColor: selected ? 'text.primary' : 'divider',
  boxShadow: selected ? 'inset 0 0 0 4px #FFFFFF' : 'none',
  bgcolor: selected ? 'text.primary' : 'transparent',
  transition: 'all 0.2s ease',
});

/**
 * A big tappable answer: a real <button> with aria-pressed. The tag says which
 * way the tale points ("→ Girl") in words as well as color.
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
      </Typography>
      {showHint && (
        <Box component="span" sx={{ ...tagSx(indicates), flexShrink: 0 }}>
          <span aria-hidden="true">→ </span>
          <Box component="span" sx={visuallyHiddenSx}>
            points to{' '}
          </Box>
          {hint}
        </Box>
      )}
    </ButtonBase>
  );
};

export default OptionCard;
