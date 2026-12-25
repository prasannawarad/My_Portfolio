/** Accent colours for the `theme` command. Gold is the brand default. */
export const THEMES = { gold: '#D4AF37', green: '#5FD38D', ice: '#8FC7E8' };

const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
let accent = toRgb(THEMES.gold);

/** Current accent as [r, g, b] from 0 to 1. The canvases read it every frame. */
export const accentRgb = () => accent;

export function setTheme(name) {
  accent = toRgb(THEMES[name]);
  document.documentElement.style.setProperty('--gold', THEMES[name]);
  window.dispatchEvent(new Event('accentchange')); // For pictures that are drawn once, not every frame.
}
