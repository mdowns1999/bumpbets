import { Link as RouterLink } from 'react-router';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';

const NotFoundPage = ({ title = 'This page wandered off', text = "We couldn't find that page." }) => (
  <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', py: 6 }}>
    <Typography variant="h1" sx={{ fontSize: { xs: '2.25rem', sm: '2.75rem' } }}>
      {title}
    </Typography>
    <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
      {text}
    </Typography>
    <Button component={RouterLink} to="/" variant="contained">
      Back to Bump Bets
    </Button>
  </Box>
);

export default NotFoundPage;
