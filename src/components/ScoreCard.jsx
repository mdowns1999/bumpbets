import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { sectionSx } from './sx.js';
import { scoreLabel } from '../content/labels.js';

const ScoreCard = ({ name, talesScore, maxTalesScore, rank, players, final = false }) => (
  <Card sx={{ ...sectionSx, textAlign: 'center' }}>
    <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
      {name ? `${name}, you got` : 'You got'}
    </Typography>
    <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 1, my: 0.5 }}>
      <Typography component="p" sx={{ fontSize: '4rem', fontWeight: 700, lineHeight: 1.1 }}>
        {talesScore}
      </Typography>
      <Typography component="p" sx={{ fontSize: '2rem', fontWeight: 700, color: 'text.secondary' }}>
        / {maxTalesScore}
      </Typography>
    </Box>
    <Typography variant="h4" component="p" sx={{ color: 'secondary.main' }}>
      {scoreLabel(talesScore, maxTalesScore)}
    </Typography>
    {rank ? (
      <Typography color="text.secondary" sx={{ mt: 1 }}>
        {final ? 'You finished' : 'You’re'} #{rank}
        {players ? ` of ${players}` : ''}
        {final ? ' with the gut bonus' : ' so far'}
      </Typography>
    ) : null}
  </Card>
);

export default ScoreCard;
