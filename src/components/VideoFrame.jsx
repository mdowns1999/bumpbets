import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { youTubeEmbedUrl } from '../lib/youtube.js';

// 16:9 box with the iframe filling it (same setup as jami-downs-portfolio).
const boxSx = {
  position: 'relative',
  width: '100%',
  pb: '56.25%',
  height: 0,
  overflow: 'hidden',
  borderRadius: 2,
  bgcolor: '#000',
  boxShadow: 3,
};

const iframeSx = { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' };

/**
 * A YouTube video in a 16:9 frame. Non-YouTube links become a plain button.
 * `autoplay` asks the player to start on its own; phones and some browsers
 * still need a tap on play when the video has sound.
 */
const VideoFrame = ({ url, autoplay = false, title = 'Bump Bets reveal video', sx }) => {
  if (!url) return null;
  const embed = youTubeEmbedUrl(url, { autoplay });

  if (!embed) {
    return (
      <Button variant="contained" href={url} target="_blank" rel="noreferrer" fullWidth sx={sx}>
        Watch the reveal video
      </Button>
    );
  }
  return (
    <Box sx={{ ...boxSx, ...sx }}>
      <Box
        component="iframe"
        src={embed}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        sx={iframeSx}
      />
    </Box>
  );
};

export default VideoFrame;
