/**
 * Prepares the portrait for being drawn in a few thousand characters, the way a darkroom would: skin is
 * held back from white, small features get extra contrast, and a rim of light separates the dark suit and
 * hair from the dark page. Without it the shaded eyes merge into dark patches at this resolution.
 * The photo file itself is untouched.
 */
const WIDTH = 580; // plenty for the characters, whatever the size of the photo
const SHRINK = 18; // how coarse the "surroundings" are: about the width of an eye socket
const CONTRAST = 1.9;
const SKIN = 0.66; // how bright a well lit area ends up, leaving room above it for detail
const RIM = 0.34;

const smoothstep = (from, to, value) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** The photo's pixels, optionally blurred by shrinking it and stretching it back. */
function pixels(photo, width, height, shrink) {
  const draw = (image, w, h) => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, w, h);
    return ctx;
  };
  const small = draw(photo, Math.round(width / shrink), Math.round(height / shrink));
  return draw(small.canvas, width, height).getImageData(0, 0, width, height);
}

/** Light on blue, so the navy suit stays dark behind the headline. */
const lightness = (data, i) => (data[i] * 0.42 + data[i + 1] * 0.46 + data[i + 2] * 0.12) / 255;

export function developPhoto(photo) {
  const width = WIDTH;
  const height = Math.round((WIDTH * photo.naturalHeight) / photo.naturalWidth);
  const image = pixels(photo, width, height, 1);
  const { data: surroundings } = pixels(photo, width, height, SHRINK);
  const { data } = image;
  for (let i = 0; i < data.length; i += 4) {
    const around = Math.sqrt(lightness(surroundings, i));
    const detail = Math.sqrt(lightness(data, i)) - around;
    const down = i / data.length;
    const rim = (1 - surroundings[i + 3] / 255) * RIM * (1 - smoothstep(0.5, 0.8, down));
    // Below the face it sinks back, because the headline crosses it.
    const fade = 1 - 0.4 * smoothstep(0.38, 0.65, down);
    const level = (SKIN * smoothstep(0.24, 0.74, around) + detail * CONTRAST + rim) * fade;
    data.fill(Math.max(0, Math.min(1, level)) * 255, i, i + 3);
  }
  return image;
}
