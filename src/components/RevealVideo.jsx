import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { youTubeEmbedUrl } from '../lib/youtube.js';
import { sectionSx } from './sx.js';

const frameBoxSx = {
  position: 'relative',
  aspectRatio: '16 / 9',
  borderRadius: 2,
  overflow: 'hidden',
  bgcolor: '#000',
};

const iframeSx = { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 };

/**
 * The parents' reveal video. The link comes from GET /event, which only sends
 * it after the host presses Reveal, so it never sits in this public repo or
 * bundle. YouTube links are embedded; anything else gets a plain link.
 */
const RevealVideo = ({ url }) => {
  if (!url) return null;
  const embed = youTubeEmbedUrl(url);

  return (
    <Card sx={sectionSx}>
      <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>
        The reveal video
      </Typography>
      {embed ? (
        <Box sx={frameBoxSx}>
          <Box
            component="iframe"
            src={embed}
            title="Bump Bets reveal video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            sx={iframeSx}
          />
        </Box>
      ) : (
        <Button variant="contained" href={url} target="_blank" rel="noreferrer" fullWidth>
          Watch the reveal video
        </Button>
      )}
    </Card>
  );
};

export default RevealVideo;
