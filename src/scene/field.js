/**
 * The page background: real source code from the public repos streaming slowly behind everything, and the
 * portrait. The characters stay on a fixed grid and the photo moves behind it, so scrolling re-samples
 * the face into text, the way a CRT would show it.
 */
import { developPhoto } from './develop';
import { attribute, createProgram, createTexture, getContext, isHandheld, pixelRatio, uploadImage, uploadSheet } from './gl';

const TEXT_WIDTH = 256;
const TEXT_ROWS = 64;

const VERTEX = 'in vec2 corner; void main(){ gl_Position = vec4(corner, 0., 1.); }';

const FRAGMENT = `
uniform sampler2D uSheet, uText, uPhoto, uToned, uSmallSheet;
uniform ivec2 uGlyph, uSmallGlyph;
uniform vec2 uRes, uMouse;
uniform float uTime, uDpr, uReveal, uIntro, uLens, uScan, uVel;
uniform vec3 uGold, uPulse;
uniform vec4 uRect;
out vec4 color;

float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
/** Characters from lightest to heaviest. */
const int RAMP[14] = int[14](32, 46, 44, 58, 59, 105, 49, 116, 102, 67, 71, 56, 48, 64);
int ramp(float v){ return RAMP[int(clamp(v, 0., .999) * 14.)]; }
int scramble(vec2 cell, float rate){ return 33 + int(hash(cell + floor(uTime * rate)) * 90.); }
/** From nothing through gold to cream. Dim gold turns olive on screen, so the shadows are warmed. */
vec3 goldAt(float v){
  vec3 gold = uGold * min(v * 1.75, 1.) * mix(vec3(1.12, .92, .7), vec3(1.), smoothstep(0., .6, v));
  return mix(gold, vec3(1., .94, .79), smoothstep(.54, .98, v));
}

vec3 background(vec2 px){
  vec2 size = vec2(uGlyph);
  vec2 cell = floor(px / size);
  vec2 center = (cell + .5) * size;
  vec3 back = vec3(.043, .078, .086);

  // The original site's soft gold light, one in the corner and one following the pointer.
  float aspect = uRes.x / uRes.y;
  back += uGold * .055 * smoothstep(.55, 0., distance(px / uRes * vec2(aspect, 1.), vec2(.15 * aspect, .12)));
  float toMouse = distance(center, uMouse) / uDpr;
  back += uGold * .045 * exp(-toMouse * toMouse / 120000.) * uLens;
  // The 48px grid from the original hero, snapped to whole characters.
  vec2 rule = step(mod(px, size * vec2(8., 5.)), vec2(uDpr * .5));
  back += vec3(.58, .64, .72) * .028 * max(rule.x, rule.y);

  // Source code, moving one character at a time. Each line keeps its own pace.
  float pace = (hash(vec2(cell.y, 1.)) - .5) * 5.;
  float shift = floor(uTime * pace + uVel * (hash(vec2(cell.y, 2.)) - .5));
  int code = int(texelFetch(uText, ivec2(mod(vec2(cell.x + shift, cell.y), vec2(${TEXT_WIDTH}, ${TEXT_ROWS}))), 0).r * 255. + .5);
  float light = .035 + .10 * smoothstep(.45, .85, noise(cell * vec2(.035, .06) + vec2(uTime * .05, uTime * .02)));
  light += .55 * uIntro * step(hash(cell), .85);
  light += .34 * exp(-toMouse * toMouse / 9000.) * uLens;

  // Commands and clicks send a ring through the text.
  float toRing = distance(center, uPulse.xy) / uDpr - uPulse.z * 1300.;
  float ring = exp(-toRing * toRing / 3600.) * max(0., 1. - uPulse.z / 1.3);
  light += ring * .7;
  if (ring > .15) code = scramble(cell, 24.);

  float ink = glyph(uSheet, uGlyph, code, fract(px / size));
  return back + mix(vec3(.45, .62, .62), uGold, clamp(light * 3., .25, 1.)) * ink * light;
}

vec3 portrait(vec2 px, vec3 behind){
  vec2 size = vec2(uSmallGlyph);
  vec2 cell = floor(px / size);
  vec2 center = (cell + .5) * size;
  vec2 atCell = (center - uRect.xy) / uRect.zw;
  if (atCell != clamp(atCell, 0., 1.)) return behind;
  float luck = hash(cell);

  // Cut out along whole characters. The lower edge breaks up into code instead of ending on a line.
  if (texture(uPhoto, atCell).a < .5 || luck > 1. - smoothstep(.62, .97, atCell.y)) return behind;
  float order = luck * .55 + atCell.y * .45;
  float shown = smoothstep(order, order + .06, uReveal * 1.08);
  float arriving = shown * (1. - shown) * 4.;

  // Each cell picks its character from its own tone. The ink then follows the photo pixel by pixel,
  // which is what keeps the eyes and the smile sharp at this size.
  vec2 atPixel = (px - uRect.xy) / uRect.zw;
  float cellTone = texture(uToned, atCell).r;
  float pixelTone = texture(uToned, atPixel).r;
  float shimmer = (hash(cell + floor(uTime * 3. + luck * 7.)) - .5) * .08;
  int code = arriving > .05 ? scramble(cell, 30.) : ramp(.24 + cellTone * .76 + shimmer);
  float ink = glyph(uSmallSheet, uSmallGlyph, code, fract(px / size));
  vec3 text = behind * .5 + uGold * ink * .10 * (1. - pixelTone) + goldAt(pixelTone) * mix(.42, .98, ink);

  // Under the pointer the characters resolve into the photo they came from.
  float toMouse = distance(center, uMouse) / uDpr;
  float lens = step(toMouse + (luck - .5) * 56., 118. * uLens);
  float scan = step(abs(center.y - uScan) / uDpr + (luck - .5) * 40., 62.);
  vec4 photo = texture(uPhoto, atPixel);
  text = mix(text, photo.rgb, max(lens, scan) * step(.5, photo.a));
  return mix(behind, text, shown);
}

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  color = vec4(portrait(px, background(px)), 1.);
}`;

/** The source text as a texture of character codes. */
function uploadText(gl, unit, source) {
  const codes = new Uint8Array(TEXT_WIDTH * TEXT_ROWS);
  source.trimEnd().split('\n').slice(0, TEXT_ROWS).forEach((row, y) => {
    for (let x = 0; x < TEXT_WIDTH; x += 1) codes[y * TEXT_WIDTH + x] = row.charCodeAt(x) || 32;
  });
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, TEXT_WIDTH, TEXT_ROWS, 0, gl.RED, gl.UNSIGNED_BYTE, codes);
}

export function createField(canvas, { source, photo }) {
  const gl = getContext(canvas, false);
  if (!gl) return null;
  const { program, uniform } = createProgram(gl, VERTEX, FRAGMENT);
  attribute(gl, program, 'corner', 2);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  ['uSheet', 'uText', 'uPhoto', 'uToned', 'uSmallSheet'].forEach((name, unit) => {
    createTexture(gl, unit, name === 'uPhoto' || name === 'uToned' ? gl.LINEAR : gl.NEAREST);
    gl.uniform1i(uniform(name), unit);
  });
  uploadText(gl, 1, source);
  uploadImage(gl, 2, photo);
  uploadImage(gl, 3, developPhoto(photo));

  let dpr = 1;
  const resize = () => {
    dpr = pixelRatio();
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform('uRes'), canvas.width, canvas.height);
    gl.uniform1f(uniform('uDpr'), dpr);
    const page = [Math.round(6 * dpr), Math.round(10 * dpr)];
    // The face needs more characters than the page, and packed closer so the rows don't show as stripes.
    const [width, height] = isHandheld() ? [3, 4.34] : [4.6, 6.6];
    const small = [Math.round(width * dpr), Math.round(height * dpr)];
    uploadSheet(gl, 0, ...page);
    uploadSheet(gl, 4, ...small);
    gl.uniform2i(uniform('uGlyph'), ...page);
    gl.uniform2i(uniform('uSmallGlyph'), ...small);
  };
  resize();

  return {
    resize,
    draw({ time, mouse, lens, rect, reveal, intro, scan, pulse, vel, gold }) {
      gl.uniform1f(uniform('uTime'), time);
      gl.uniform2f(uniform('uMouse'), mouse[0] * dpr, mouse[1] * dpr);
      gl.uniform1f(uniform('uLens'), lens);
      gl.uniform4f(uniform('uRect'), rect.left * dpr, rect.top * dpr, rect.width * dpr, rect.height * dpr);
      gl.uniform1f(uniform('uReveal'), reveal);
      gl.uniform1f(uniform('uIntro'), intro);
      gl.uniform1f(uniform('uScan'), scan * dpr);
      gl.uniform3f(uniform('uPulse'), pulse[0] * dpr, pulse[1] * dpr, pulse[2]);
      gl.uniform1f(uniform('uVel'), vel);
      gl.uniform3fv(uniform('uGold'), gold);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
