import { useEffect } from 'react';
import { Link as RouterLink, Outlet, ScrollRestoration, useMatches } from 'react-router';
import { alpha } from '@mui/material/styles';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import WakingUpNotice from './WakingUpNotice.jsx';
import { useServerWake } from '../hooks/useServerWake.js';
import { getMockMode } from '../api/mockMode.js';

const shellSx = { minHeight: '100dvh', display: 'flex', flexDirection: 'column', overflowX: 'clip' };

// Same header treatment as the portfolio: translucent, blurred, thin bottom border.
const appBarSx = (theme) => ({
  bgcolor: alpha(theme.palette.background.default, 0.9),
  backdropFilter: 'blur(10px)',
  boxShadow: 'none',
  borderBottom: '1px solid',
  borderColor: 'divider',
  color: 'text.primary',
});

const toolbarSx = { width: '100%', maxWidth: 480, mx: 'auto', px: { xs: 2, sm: 3 } };

const logoSx = {
  fontWeight: 700,
  color: 'text.primary',
  textDecoration: 'none',
  letterSpacing: 0.5,
  borderRadius: 1,
  '&:focus-visible': { outline: '3px solid', outlineColor: 'text.primary', outlineOffset: 4 },
};

const columnSx = {
  width: '100%',
  maxWidth: 480,
  mx: 'auto',
  px: { xs: 2, sm: 3 },
  pt: 3,
  pb: 'calc(40px + env(safe-area-inset-bottom))',
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
};

const mockChipSx = {
  position: 'fixed',
  left: 8,
  bottom: 8,
  zIndex: 'tooltip',
  fontWeight: 600,
  pointerEvents: 'none',
  opacity: 0.85,
};

const Layout = () => {
  const matches = useMatches();
  const handle = matches.at(-1)?.handle ?? {};
  const wake = useServerWake();
  const mockMode = getMockMode();

  useEffect(() => {
    document.title = handle.title ? `${handle.title} · Bump Bets` : 'Bump Bets';
  }, [handle.title]);

  return (
    <Box sx={shellSx}>
      <ScrollRestoration />
      {handle.fullWidth ? (
        <>
          <WakingUpNotice status={wake.status} onRetry={wake.retry} sx={{ m: 2, mb: 0 }} />
          <Outlet />
        </>
      ) : (
        <>
          <AppBar position="sticky" sx={appBarSx}>
            <Toolbar sx={toolbarSx}>
              <Typography variant="h5" component={RouterLink} to="/" sx={logoSx}>
                BUMP BETS
              </Typography>
            </Toolbar>
          </AppBar>
          <Box sx={columnSx}>
            <WakingUpNotice status={wake.status} onRetry={wake.retry} sx={{ mb: 2 }} />
            <Box component="main" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <Outlet />
            </Box>
          </Box>
        </>
      )}
      {mockMode && (
        <Chip size="small" color="warning" label={`Mock API${mockMode === '1' ? '' : ` (${mockMode})`}`} sx={mockChipSx} />
      )}
    </Box>
  );
};

export default Layout;
