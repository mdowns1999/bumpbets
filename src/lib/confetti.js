import confetti from 'canvas-confetti';

// Vintage Pastel: Rosewood / Cameo or Vintage Blue / Fog, with Cream.
const COLORS = {
  girl: ['#C89091', '#EFD4CD', '#E0B4B1', '#EFEADE'],
  boy: ['#718DA5', '#CAD7E0', '#9DB2C5', '#EFEADE'],
};

/**
 * A few bursts in the revealed color. `disableForReducedMotion` makes it a
 * no-op for people who ask for less motion. Returns a cleanup function.
 */
export function celebrate(gender) {
  const base = { colors: COLORS[gender] ?? COLORS.girl, disableForReducedMotion: true, zIndex: 2000 };
  const bursts = [
    [0, { particleCount: 140, spread: 90, startVelocity: 45, origin: { y: 0.6 } }],
    [350, { particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }],
    [600, { particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }],
    [1100, { particleCount: 120, spread: 130, startVelocity: 35, origin: { y: 0.35 } }],
  ];
  const timers = bursts.map(([delay, opts]) => setTimeout(() => confetti({ ...base, ...opts }), delay));
  return () => {
    timers.forEach(clearTimeout);
    confetti.reset();
  };
}
