import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import SplitBar from './SplitBar.jsx';
import { sectionSx } from './sx.js';

/** "15 guessed girl · 8 guessed boy", from GET /event stats. */
const CrowdSplit = ({ stats, title = 'What the crowd guessed', size = 'normal', card = true }) => {
  if (!stats) return null;
  const { girlGuesses = 0, boyGuesses = 0 } = stats;
  const big = size === 'large';

  const body = (
    <>
      <Typography
        color="text.secondary"
        sx={{ fontWeight: 700, mb: 1.5, fontSize: big ? '1.75rem' : undefined }}
      >
        {title}
      </Typography>
      <SplitBar
        girl={girlGuesses}
        boy={boyGuesses}
        girlLabel={`${girlGuesses} guessed girl`}
        boyLabel={`${boyGuesses} guessed boy`}
        height={big ? 40 : 16}
        fontSize={big ? '1.6rem' : '0.95rem'}
      />
    </>
  );

  return card ? <Card sx={sectionSx}>{body}</Card> : body;
};

export default CrowdSplit;
