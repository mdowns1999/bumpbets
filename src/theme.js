import { createTheme } from '@mui/material/styles';
// "Vintage Pastel" palette, on the downs-portfolio type scale and button style.
// Nunito is loaded by the <link> tags in index.html.
//
// Gender-neutral until the reveal: buttons and labels use dark slate. Pink and
// blue (`girl` / `boy`) appear only on the answer tiles, the split bars and the
// reveal. Sage and brick are kept for right / wrong.

const SLATE = { main: '#3D4A57', light: '#ECE8DF', dark: '#2A333D', contrastText: '#FFFFFF' };

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: SLATE,
    secondary: SLATE,
    girl: { main: '#C89091', light: '#EFD4CD', contrastText: '#1A2C42' }, // Rosewood / Cameo
    boy: { main: '#718DA5', light: '#CAD7E0', contrastText: '#1A2C42' }, // Vintage Blue / Fog
    success: { main: '#A5AD91', contrastText: '#1A2C42' }, // Vintage Sage: right
    error: { main: '#A85F5D', contrastText: '#FFFFFF' }, // Vintage Brick: wrong
    background: { default: '#FBF9F5', paper: '#EFEADE' }, // off-white page, Cream bands
    text: { primary: '#1A2C42', secondary: '#5A5F66' },
    divider: '#E3DBCB',
  },
  typography: {
    fontFamily: '"Nunito", "Helvetica Neue", sans-serif',
    h1: { fontWeight: 700, fontSize: '2.75rem' },
    h2: { fontWeight: 700, fontSize: '2rem' },
    h3: { fontWeight: 600, fontSize: '1.625rem' },
    h4: { fontWeight: 600, fontSize: '1.375rem' },
    body1: { fontSize: '1.1rem', lineHeight: 1.7 },
    body2: { fontSize: '1rem' },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: {
      defaultProps: { size: 'large', color: 'secondary' },
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600 },
        sizeLarge: { fontSize: '1rem', padding: '0.6rem 1.5rem' },
      },
    },
    // White cards with a thin warm border.
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { backgroundColor: '#FFFFFF', borderColor: '#E3DBCB' } },
    },
    MuiDialog: { styleOverrides: { paper: { backgroundColor: '#FFFFFF' } } },
    // Alerts keep their tint but drop the leading icon.
    MuiAlert: { defaultProps: { icon: false } },
  },
});
