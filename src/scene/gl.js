/** WebGL2 helpers shared by the page background (field.js) and the character blocks (block.js). */

/** GLSL both renderers use: a hash for per-character variety, and a lookup into the character sheet. */
export const GLSL = `
precision highp float;
precision highp int;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/** How inked one pixel of a character is. \`at\` runs from 0 to 1 across the cell. */
float glyph(sampler2D sheet, ivec2 size, int code, vec2 at){
  int i = clamp(code, 32, 126) - 32;
  ivec2 corner = ivec2(i % 16, i / 16) * size;
  return texelFetch(sheet, corner + clamp(ivec2(at * vec2(size)), ivec2(0), size - 1), 0).r;
}`;

/** Creates a context, or null where WebGL2 is missing. */
export const getContext = (canvas, alpha) =>
  canvas.getContext('webgl2', { alpha, antialias: false, powerPreference: 'low-power' });

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, `#version 300 es\n${GLSL}\n${source}`);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

/** Links a program and returns a function that finds its uniforms by name. */
export function createProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertex));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragment));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const found = {};
  const uniform = (name) => (found[name] ??= gl.getUniformLocation(program, name));
  return { program, uniform };
}

/** Points a vertex attribute at its own buffer and returns the buffer. */
export function attribute(gl, program, name, size, divisor = 0) {
  const buffer = gl.createBuffer();
  const location = gl.getAttribLocation(program, name);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(location, divisor);
  return buffer;
}

export function createTexture(gl, unit, filter) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

export function uploadImage(gl, unit, image) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
}

/** The mono font at the size that fills a cell. */
export const monoFont = (width, height) => `700 ${Math.min(height * 1.2, width / 0.6)}px "JetBrains Mono", monospace`;

/** Draws printable ASCII into a sheet 16 characters wide, so shaders can look letters up. */
export function uploadSheet(gl, unit, width, height) {
  const sheet = document.createElement('canvas');
  sheet.width = width * 16;
  sheet.height = height * 6;
  const ctx = sheet.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = monoFont(width, height);
  for (let i = 0; i < 95; i += 1) {
    // Clipped, because tall characters would spill into the one below.
    ctx.save();
    ctx.beginPath();
    ctx.rect((i % 16) * width, Math.floor(i / 16) * height, width, height);
    ctx.clip();
    ctx.fillText(String.fromCharCode(32 + i), ((i % 16) + 0.5) * width, (Math.floor(i / 16) + 0.54) * height);
    ctx.restore();
  }
  uploadImage(gl, unit, sheet);
}

/** Waits a moment for the web fonts. If they are slow or blocked, the characters use a system font. */
export const loadFonts = () =>
  Promise.race([
    Promise.allSettled([document.fonts.load('700 20px "JetBrains Mono"'), document.fonts.load('700 80px "Space Grotesk"')]),
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]);

/** Small screens are held close and have few pixels to fill, so they get all of them. */
export const isHandheld = () => window.innerWidth < 600;

/** Capped, because very dense screens cost far more than they show. */
export const pixelRatio = () => {
  const cap = isHandheld() ? 3 : 2;
  return Math.min(window.devicePixelRatio || 1, window.innerWidth > 2200 ? 1.5 : cap);
};
