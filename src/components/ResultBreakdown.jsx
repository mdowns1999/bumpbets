import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { sectionSx, tagSx } from './sx.js';

const rowSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  py: 1.25,
  '&:not(:last-of-type)': { borderBottom: '1px solid', borderColor: 'divider' },
};

/** Right/Wrong per tale. `results` (with `actual`) comes from the server after submit. */
const ResultBreakdown = ({ results, questions }) => {
  if (!results?.length) return null;
  const byId = Object.fromEntries((questions ?? []).map((q) => [q.id, q]));
  const labelOf = (questionId, value) =>
    byId[questionId]?.options.find((o) => o.value === value)?.label ?? value;

  return (
    <Card sx={sectionSx}>
      <Typography variant="h4" component="h2" sx={{ mb: 1 }}>
        Tale by tale
      </Typography>
      <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
        {results.map((r) => (
          <Box component="li" key={r.questionId} sx={rowSx}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontWeight: 700, lineHeight: 1.4 }}>{byId[r.questionId]?.title ?? r.questionId}</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                You: {labelOf(r.questionId, r.yourAnswer)}
                {!r.correct && <> · Actually: {labelOf(r.questionId, r.actual)}</>}
              </Typography>
            </Box>
            <Box component="span" sx={{ ...tagSx(r.correct ? 'secondary' : 'error'), flexShrink: 0 }}>
              {r.correct ? 'Right' : 'Wrong'}
            </Box>
          </Box>
        ))}
      </Box>
    </Card>
  );
};

export default ResultBreakdown;
