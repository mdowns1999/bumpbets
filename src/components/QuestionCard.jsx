import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import OptionCard from './OptionCard.jsx';
import { eyebrowSx, promptSx } from './sx.js';

/** One tale: title, prompt, optional blurb, and its two answers. */
const QuestionCard = ({ question, value, onSelect, headingRef }) => (
  <Box>
    <Box sx={{ mb: 3 }}>
      <Typography component="p" sx={eyebrowSx}>
        {question.title}
      </Typography>
      <Typography variant="h2" component="h1" ref={headingRef} tabIndex={-1} sx={promptSx}>
        {question.prompt}
      </Typography>
      {question.blurb && (
        <Typography color="text.secondary" sx={{ mt: 1.5 }}>
          {question.blurb}
        </Typography>
      )}
    </Box>
    <Stack spacing={1.5} role="group" aria-label={question.prompt}>
      {question.options.map((option) => (
        <OptionCard
          key={option.value}
          label={option.label}
          indicates={option.indicates}
          selected={value === option.value}
          onClick={() => onSelect(option.value)}
        />
      ))}
    </Stack>
  </Box>
);

export default QuestionCard;
