import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { resultTagSx, sectionSx } from './sx.js';

const TAG_WIDTH = 68;

const rowSx = { display: 'flex', alignItems: 'center', gap: 1.25 };

// Tile tinted by the gender the CORRECT answer points to (Cameo or Fog).
const tileSx = (lean) => ({
  flex: 1,
  minWidth: 0,
  px: 2,
  py: 1.25,
  borderRadius: 2,
  border: '1.5px solid',
  borderColor: lean ? `${lean}.main` : 'divider',
  bgcolor: lean ? `${lean}.light` : 'background.default',
});

/**
 * Right/Wrong per tale. The tag sits to the left of each tile; the tile is
 * colored by the correct answer and shows it when the guess was wrong.
 * `results` (with `actual`) comes from the server after submit.
 */
const ResultBreakdown = ({ results, questions }) => {
  if (!results?.length) return null;
  const byId = Object.fromEntries((questions ?? []).map((q) => [q.id, q]));
  const optionOf = (questionId, value) => byId[questionId]?.options.find((o) => o.value === value);
  const labelOf = (questionId, value) => optionOf(questionId, value)?.label ?? value;

  return (
    <Card sx={sectionSx}>
      <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>
        Tale by tale
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 1.25 }}>
        {results.map((r) => (
          <Box component="li" key={r.questionId} sx={rowSx}>
            <Box component="span" sx={{ ...resultTagSx(r.correct), width: TAG_WIDTH, flexShrink: 0 }}>
              {r.correct ? 'Right' : 'Wrong'}
            </Box>
            <Box sx={tileSx(optionOf(r.questionId, r.actual)?.indicates)}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.4 }}>{byId[r.questionId]?.title ?? r.questionId}</Typography>
              {r.correct ? (
                <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                  Your answer: {labelOf(r.questionId, r.yourAnswer)}
                </Typography>
              ) : (
                <>
                  <Typography variant="body2" sx={{ lineHeight: 1.5 }}>
                    You said: {labelOf(r.questionId, r.yourAnswer)}
                  </Typography>
                  <Typography variant="body2" sx={{ lineHeight: 1.5, fontWeight: 700 }}>
                    Correct answer: {labelOf(r.questionId, r.actual)}
                  </Typography>
                </>
              )}
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
};

export default ResultBreakdown;
