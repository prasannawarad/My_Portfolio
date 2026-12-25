/**
 * The pictures behind the story, painted at one pixel per character. See block.js for the contract:
 * (ctx, width, height, time), where black is background and lighter is brighter.
 */
export const grey = (level) => `rgb(${Array(3).fill(Math.round(level * 255))})`;

/** Three-phase power: three equal waves, each a third of a turn (120 degrees) behind the last. */
export const PHASES = [0, 1, 2].map((n) => (n * 2 * Math.PI) / 3);

export function waves(ctx, width, height, time) {
  const middle = height / 2;
  const amplitude = height * 0.38;
  const wavelength = Math.min(height * 1.35, width * 0.8);
  ctx.lineWidth = Math.max(2.4, height * 0.034);
  ctx.lineJoin = 'round';
  PHASES.forEach((phase, i) => {
    ctx.strokeStyle = grey([0.42, 0.62, 1][i]);
    ctx.beginPath();
    for (let x = -2; x <= width + 2; x += 1) {
      ctx.lineTo(x, middle - amplitude * Math.sin((x / wavelength) * 2 * Math.PI - time * 0.9 - phase));
    }
    ctx.stroke();
  });
}
