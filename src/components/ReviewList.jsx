import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import { GENDER_LABEL } from '../content/labels.js';

const rowSx = {
  minHeight: 60,
  gap: 2,
  px: 2.5,
  py: 1.25,
  '&.Mui-focusVisible': { outline: '3px solid', outlineColor: 'text.primary', outlineOffset: -3 },
};

const Row = ({ title, answer, onClick, divider }) => (
  <ListItemButton onClick={onClick} divider={divider} sx={rowSx}>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.4 }}>
        {title}
      </Typography>
      {answer ? (
        <Typography sx={{ fontWeight: 700, lineHeight: 1.4 }}>{answer}</Typography>
      ) : (
        <Typography sx={{ fontWeight: 700, lineHeight: 1.4, color: 'error.main' }}>Not answered yet</Typography>
      )}
    </Box>
    <Typography component="span" sx={{ fontWeight: 600, color: 'secondary.main', fontSize: '0.95rem' }}>
      Change
    </Typography>
  </ListItemButton>
);

/** Step 13: all 12 answers. Tapping a row jumps back to that step. */
const ReviewList = ({ questions, answers, genderGuess, onEdit }) => (
  <Card>
    <List disablePadding aria-label="Your answers. Tap one to change it.">
      {questions.map((q, i) => (
        <Row
          key={q.id}
          title={q.title}
          answer={q.options.find((o) => o.value === answers[q.id])?.label}
          onClick={() => onEdit(i)}
          divider
        />
      ))}
      <Row
        title="Your gut says"
        answer={genderGuess && GENDER_LABEL[genderGuess]}
        onClick={() => onEdit(questions.length)}
      />
    </List>
  </Card>
);

export default ReviewList;
