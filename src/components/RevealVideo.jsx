import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import VideoFrame from './VideoFrame.jsx';
import { sectionSx } from './sx.js';

/**
 * The parents' reveal video on Results, for watching again after the reveal.
 * The link comes from GET /event, which only sends it after the host presses
 * Reveal, so it never sits in this public repo or bundle.
 */
const RevealVideo = ({ url }) => {
  if (!url) return null;
  return (
    <Card sx={sectionSx}>
      <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>
        The reveal video
      </Typography>
      <VideoFrame url={url} />
    </Card>
  );
};

export default RevealVideo;
