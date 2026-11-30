import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import OptionCard from './OptionCard.jsx';
import { eyebrowSx, promptSx } from './sx.js';
import { GENDER_LABEL } from '../content/labels.js';

/** Step 12: the final girl/boy bet, two big cards. */
const GenderPicker = ({ value, onSelect, headingRef }) => (
  <Box>
    <Box sx={{ mb: 3 }}>
      <Typography component="p" sx={eyebrowSx}>
        Your final bet
      </Typography>
      <Typography variant="h2" component="h1" ref={headingRef} tabIndex={-1} sx={promptSx}>
        Forget the tales. What&apos;s your gut say?
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 1.5 }}>
        A right guess earns bonus points at the reveal.
      </Typography>
    </Box>
    <Stack spacing={1.5} role="group" aria-label="Girl or boy?">
      {['girl', 'boy'].map((gender) => (
        <OptionCard
          key={gender}
          size="large"
          label={GENDER_LABEL[gender]}
          indicates={gender}
          selected={value === gender}
          onClick={() => onSelect(gender)}
        />
      ))}
    </Stack>
  </Box>
);

export default GenderPicker;
