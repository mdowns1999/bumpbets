import { createTheme } from '@mui/material/styles';
// Palette, type scale and button style follow the downs-portfolio light theme.
// Nunito is loaded by the <link> tags in index.html.
//
// Gender-neutral until the reveal: actions use the portfolio's green
// (secondary), not its blue. Pink and blue (`girl` / `boy`) appear only on the
// answer options, the split bars and the reveal itself.

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#2F7EC8', light: '#EEF4FB', dark: '#1A5E99' },
    secondary: { main: '#3E7E5F', light: '#EBF5EF', dark: '#295C43' },
    background: { default: '#FFFFFF', paper: '#F0F7FF' },
    text: { primary: '#1A2C42', secondary: '#4A6882' },
    divider: '#DDE7EF',
    girl: { main: '#E88FB0', light: '#FCE4EE', contrastText: '#1A2C42' },
    boy: { main: '#6FAEDB', light: '#E3F1FB', contrastText: '#1A2C42' },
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
    // White cards with a thin border, like the portfolio's project cards.
    MuiCard: {
      defaultProps: { variant: 'outlined' },
      styleOverrides: { root: { backgroundColor: '#FFFFFF', borderColor: '#DDE7EF' } },
    },
    MuiDialog: { styleOverrides: { paper: { backgroundColor: '#FFFFFF' } } },
    // Alerts keep their tint but drop the leading icon.
    MuiAlert: { defaultProps: { icon: false } },
  },
});
