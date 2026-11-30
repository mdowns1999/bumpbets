import useMediaQuery from '@mui/material/useMediaQuery';

/** True when the OS asks for less motion. Read on the first render (noSsr). */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)', { noSsr: true });
