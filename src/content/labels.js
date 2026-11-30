export const GENDER_LABEL = { girl: 'Girl', boy: 'Boy' };

/** Fun label by tales score, scaled to the number of tales (10–11, 7–9, 4–6, 0–3 of 11). */
export function scoreLabel(score, max) {
  const ratio = max ? score / max : 0;
  if (ratio >= 10 / 11) return 'Certified Old Wife';
  if (ratio >= 7 / 11) return 'Great intuition';
  if (ratio >= 4 / 11) return 'Coin flipper';
  return 'Bless your heart';
}
