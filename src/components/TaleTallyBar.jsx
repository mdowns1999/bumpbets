import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import SplitBar from './SplitBar.jsx';
import { sectionSx } from './sx.js';

/** "The old wives' tales say… GIRL (7–4)". `tally` comes from the server. */
const TaleTallyBar = ({ tally, showNote = true }) => {
  if (!tally) return null;
  const { girl, boy, verdict } = tally;
  const high = Math.max(girl, boy);
  const low = Math.min(girl, boy);

  return (
    <Card sx={sectionSx}>
      <Typography color="text.secondary" sx={{ fontWeight: 600 }}>
        The old wives&apos; tales say…
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 0.5, mb: 2 }}>
        <Typography variant="h2" component="p">
          {verdict === 'girl' ? 'Girl' : 'Boy'}
        </Typography>
        <Typography variant="h4" component="p" color="text.secondary">
          ({high}–{low})
        </Typography>
      </Box>
      <SplitBar girl={girl} boy={boy} girlLabel={`${girl} girl`} boyLabel={`${boy} boy`} />
      {showNote && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
          That&apos;s what the tales predict, not the real answer. Wait for the reveal!
        </Typography>
      )}
    </Card>
  );
};

export default TaleTallyBar;
