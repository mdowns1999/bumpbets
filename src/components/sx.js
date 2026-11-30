// Shared sx snippets.

/** Hidden on screen, still read by screen readers. */
export const visuallyHiddenSx = {
  position: 'absolute',
  width: 1,
  height: 1,
  p: 0,
  m: '-1px',
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/** White card with a thin border (the portfolio's project-card look). */
export const sectionSx = {
  p: { xs: 2.5, sm: 3 },
};

/**
 * A full-bleed band in the portfolio's pale blue, breaking out of the 480px
 * column (like the portfolio's hero). Content stays in the column.
 */
export const bandSx = {
  bgcolor: 'background.paper',
  mx: 'calc(50% - 50vw)',
  px: 'calc(50vw - 50%)',
};

/** Tinted text chip, like the portfolio's skill chips. */
export const tagSx = (tone = 'secondary') => ({
  display: 'inline-block',
  px: 1.25,
  py: 0.25,
  borderRadius: 999,
  fontSize: '0.85rem',
  fontWeight: 600,
  lineHeight: 1.6,
  border: '1px solid',
  ...(tone === 'error'
    ? { bgcolor: '#FDECEC', color: '#9F2F2F', borderColor: '#E9A5A5' }
    : { bgcolor: `${tone}.light`, color: tone === 'secondary' ? 'secondary.dark' : 'text.primary', borderColor: `${tone}.main` }),
});

/** Small uppercase green label above a heading. */
export const eyebrowSx = {
  fontWeight: 600,
  letterSpacing: 1.2,
  textTransform: 'uppercase',
  fontSize: '0.85rem',
  color: 'secondary.main',
};

/** Quiz step heading (the question itself). */
export const promptSx = { outline: 'none', mt: 0.5, fontSize: { xs: '1.75rem', sm: '2rem' }, lineHeight: 1.25 };

/** Keyboard focus ring: navy, so it never reads as pink or blue. */
export const focusRingSx = {
  outline: '3px solid',
  outlineColor: 'text.primary',
  outlineOffset: 2,
};
