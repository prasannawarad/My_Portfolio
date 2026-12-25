/**
 * A row of transmission towers in one-point perspective, with the current running along the lines.
 * Sizes are in metres and roughly those of a real double-circuit tower: three arms a side, one
 * phase per arm, so each side carries the same three waves the story opens with.
 */
import { grey, PHASES } from './pictures';

const PEAK = 52;
const ARMS = [
  { y: 46, reach: 8 },
  { y: 39, reach: 11 },
  { y: 32, reach: 9 },
];
const INSULATOR = 3.4;
const SAG = 8;
const EYE = 7;
const TOWERS = 6;
const STAND_BACK = 1.7; // how far the viewer is from the first tower, counted in towers
const WAVES_PER_SPAN = 0.9;

/** Half the width of the tower body at each height, foot to peak. */
const BODY = [[0, 6.2], [9, 4.9], [17, 3.7], [24, 2.7], [30, 1.9], [34, 1.7], [39, 1.5], [43, 1.3], [47, 1.1]];

function towerLines() {
  const lines = [];
  BODY.slice(1).forEach(([top, narrow], i) => {
    const [bottom, wide] = BODY[i];
    lines.push([-wide, bottom, -narrow, top], [wide, bottom, narrow, top]); // legs
    lines.push([-wide, bottom, narrow, top], [wide, bottom, -narrow, top]); // cross bracing
    lines.push([-narrow, top, narrow, top]);
  });
  const [shoulder, half] = BODY.at(-1);
  lines.push([-half, shoulder, 0, PEAK], [half, shoulder, 0, PEAK]);
  ARMS.forEach(({ y, reach }) => {
    for (const side of [-1, 1]) {
      lines.push([side * 1.5, y, side * reach, y], [side * 1.3, y + 3, side * reach, y]);
      lines.push([side * reach * 0.55, y, side * reach * 0.5, y + 1.7]);
    }
  });
  return lines;
}
const TOWER = towerLines();

export function powerLines(ctx, width, height, time) {
  const tall = height > width * 0.75;
  const vanish = { x: width * 1.05, y: height * 0.87 };
  // Sized so the first tower fills the height of the block.
  const scale = (vanish.y - height * 0.04) / (PEAK - EYE);
  const offset = (width * (tall ? 0.33 : 0.19) - vanish.x) / scale;

  /** From metres across, up and along the line (counted in towers) to a place in the block. */
  const project = (x, y, along) => {
    const near = STAND_BACK / (STAND_BACK + along);
    return [vanish.x + (offset + x) * scale * near, vanish.y - (y - EYE) * scale * near];
  };
  /** Strokes any number of lines, given as pairs of points. */
  const stroke = (lines, level, thickness) => {
    ctx.strokeStyle = grey(level);
    ctx.lineWidth = thickness;
    ctx.beginPath();
    lines.forEach(([a, b]) => {
      ctx.moveTo(...a);
      ctx.lineTo(...b);
    });
    ctx.stroke();
  };

  // Where things overlap, the brighter one wins.
  ctx.globalCompositeOperation = 'lighten';
  ctx.lineCap = 'round';
  stroke([[[0, vanish.y], [width, vanish.y]]], 0.2, 1.4);

  for (let n = 0; n < TOWERS; n += 1) {
    const near = STAND_BACK / (STAND_BACK + n);
    const steps = Math.ceil(30 * near);
    stroke(TOWER.map(([x1, y1, x2, y2]) => [project(x1, y1, n), project(x2, y2, n)]), 0.28 + 0.5 * near, Math.max(0.8, 1.5 * near));

    for (const side of [-1, 1]) {
      ARMS.forEach(({ y, reach }, arm) => {
        const hang = y - INSULATOR;
        stroke([[project(side * reach, y, n), project(side * reach, hang, n)]], 0.78, 1.7 * near);

        // The wires on the viewer's side of this tower.
        let last = project(side * reach, hang, n);
        for (let step = 1; step <= steps && last[0] > 0; step += 1) {
          const back = step / steps;
          const along = n - back;
          const point = project(side * reach, hang - SAG * 4 * back * (1 - back), along);
          const current = Math.max(0, Math.sin(along * WAVES_PER_SPAN * 2 * Math.PI - time * 2.2 - PHASES[arm])) ** 3;
          if (current > 0.3) stroke([[last, point]], 0.3 * current, 5 * near + 1);
          stroke([[last, point]], 0.46 + 0.54 * current, Math.max(0.9, (1.6 + current) * near));
          last = point;
        }
      });
    }
  }
}
