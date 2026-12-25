/**
 * What Prasanna does away from work, one drawing per interest. Same contract as pictures.js: lighter is
 * brighter. Every drawing works in a 100 by 100 box and has one slow movement.
 */
import { grey } from './pictures';

const TURN = Math.PI * 2;
const DARK = 0.04;

/** Fills a path, or strokes it when given a thickness. */
function ink(ctx, path, level, thickness) {
  if (thickness) {
    ctx.lineWidth = thickness;
    ctx.strokeStyle = grey(level);
    ctx.stroke(path);
  } else {
    ctx.fillStyle = grey(level);
    ctx.fill(path);
  }
}

function line(ctx, points, level, thickness) {
  const path = new Path2D();
  points.forEach(([x, y]) => path.lineTo(x, y));
  ink(ctx, path, level, thickness);
}

function disc(ctx, x, y, radius, level, thickness) {
  const path = new Path2D();
  path.arc(x, y, radius, 0, TURN);
  ink(ctx, path, level, thickness);
}

function box(ctx, x, y, width, height, corner, level, thickness) {
  const path = new Path2D();
  path.roundRect(x, y, width, height, corner);
  ink(ctx, path, level, thickness);
}

/** Draws something moved to (x, y) and turned. */
function placed(ctx, x, y, angle, draw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  draw();
  ctx.restore();
}

/** A handle with the tape wound around it. */
function grip(ctx, x, y, width, height) {
  box(ctx, x, y, width, height, 2, 0.62);
  for (let wrap = y + 4; wrap < y + height - 1; wrap += 5.5) {
    line(ctx, [[x, wrap + 1.5], [x + width, wrap - 1.5]], DARK, 1.7);
  }
}

function cricket(ctx, time) {
  [13, 25, 37].forEach((x) => box(ctx, x - 2.6, 32, 5.2, 62, 2, 0.6));
  line(ctx, [[12, 28], [24, 28]], 0.95, 3.4);
  line(ctx, [[26, 28], [38, 28]], 0.95, 3.4);
  placed(ctx, 71, 54, 0.36 + Math.sin(time * 0.9) * 0.06, () => {
    grip(ctx, -3.8, -54, 7.6, 30);
    ink(ctx, new Path2D('M-3.8 -25H3.8Q11 -21 11 -13V38Q10 44 0 44T-11 38V-13Q-11 -21 -3.8 -25Z'), 0.78);
    line(ctx, [[0, -17], [0, 40]], 0.36, 2.6);
  });
  const y = 82 - Math.abs(Math.sin(time * 1.5)) * 7;
  disc(ctx, 53, y, 14, DARK);
  disc(ctx, 53, y, 11.5, 1);
  placed(ctx, 53, y, time * 0.6, () => [-2.4, 2.4].forEach((x) => line(ctx, [[x, -11], [x, 11]], 0.2, 1.7)));
}

function pickleball(ctx, time) {
  placed(ctx, 48, 44, 0.42 + Math.sin(time * 0.9) * 0.05, () => {
    grip(ctx, -5.5, 24, 11, 34);
    box(ctx, -25, -38, 50, 64, 15, 0.5);
    box(ctx, -23, -36, 46, 60, 13, 0.92, 4);
    box(ctx, -13, -25, 26, 5, 1, DARK);
  });
  const y = 73 + Math.sin(time * 1.3) * 3;
  disc(ctx, 76, y, 21, DARK);
  disc(ctx, 76, y, 18.5, 1);
  placed(ctx, 76, y, time * 0.35, () => {
    disc(ctx, 0, 0, 2.9, DARK);
    for (let hole = 0; hole < 6; hole += 1) {
      disc(ctx, Math.cos((hole / 6) * TURN) * 11, Math.sin((hole / 6) * TURN) * 11, 2.9, DARK);
    }
  });
}

function tableTennis(ctx, time) {
  placed(ctx, 44, 42, 0.62 + Math.sin(time * 1.1) * 0.06, () => {
    // Wood first, then the rubber, which stops short of the handle.
    ink(ctx, new Path2D('M-9 24H9L6.5 36V62H-6.5V36Z'), 0.92);
    [-2.2, 2.2].forEach((x) => line(ctx, [[x, 38], [x, 60]], 0.3, 1.5));
    disc(ctx, 0, 0, 33, 0.92);
    ctx.save();
    ctx.clip(new Path2D('M-40 -40H40V20Q0 27 -40 20Z'));
    disc(ctx, 0, 0, 30.5, 0.46);
    ctx.restore();
    line(ctx, [[-30, 20], [-12, 23.5], [12, 23.5], [30, 20]], DARK, 1.8);
  });
  const y = 26 + Math.sin(time * 1.7) * 6;
  disc(ctx, 86, y, 11, DARK);
  disc(ctx, 86, y, 9, 1);
}

/** The twelve corners of an icosahedron. Cutting each one off gives a soccer ball its black pentagons. */
const GOLDEN = (1 + Math.sqrt(5)) / 2;
const CORNERS = [-1, 1].flatMap((a) => [-GOLDEN, GOLDEN].flatMap((b) => [[0, a, b], [a, b, 0], [b, 0, a]]));
const isNeighbour = (a, b) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - 2) < 0.01;

function soccer(ctx, time) {
  const radius = 44;
  const [spin, tilt] = [time * 0.35, 0.5];
  const turned = CORNERS.map(([x, y, z]) => {
    const [x1, z1] = [x * Math.cos(spin) + z * Math.sin(spin), z * Math.cos(spin) - x * Math.sin(spin)];
    return [x1, y * Math.cos(tilt) - z1 * Math.sin(tilt), y * Math.sin(tilt) + z1 * Math.cos(tilt)];
  });
  /** A point a third of the way from one corner to another, pushed out onto the ball. */
  const third = (a, b) => {
    const point = a.map((value, i) => (value * 2 + b[i]) / 3);
    const length = Math.hypot(...point);
    return point.map((value) => (value / length) * radius);
  };

  placed(ctx, 50, 50, 0, () => {
    disc(ctx, 0, 0, radius, 0.86);
    ctx.lineCap = 'round';
    turned.forEach((corner) => {
      const patch = turned.filter((other) => isNeighbour(corner, other)).map((other) => ({ mine: third(corner, other), theirs: third(other, corner) }));
      patch.forEach(({ mine, theirs }) => {
        if (mine[2] > 0 && theirs[2] > 0) line(ctx, [mine, theirs], 0.16, 2.2);
      });
      if (corner[2] < 0.1) return;
      // Neighbours come in no particular order, so go around the patch by angle.
      const centre = corner.map((value) => (value / Math.hypot(...corner)) * radius);
      const angle = ({ mine }) => Math.atan2(mine[1] - centre[1], mine[0] - centre[0]);
      const outline = new Path2D();
      patch.sort((a, b) => angle(a) - angle(b)).forEach(({ mine }) => outline.lineTo(mine[0], mine[1]));
      ink(ctx, outline, DARK);
    });
    disc(ctx, 0, 0, radius - 1, 0.6, 2.4);
  });
}

function book(ctx, time) {
  const page = (side, lift) => {
    const x = (value) => 50 + side * value;
    ink(ctx, new Path2D(`M50 24Q${x(18)} ${12 - lift} ${x(44)} ${19 - lift}V${74 - lift}Q${x(18)} ${67 - lift} 50 80Z`), 0.86);
    for (let row = 0; row < 6; row += 1) {
      const y = 29 + row * 7.4;
      const end = row === 5 ? 24 : 38;
      ink(ctx, new Path2D(`M${x(7)} ${y - 2 - lift * 0.3}Q${x(20)} ${y - 9 - lift} ${x(end)} ${y - 6 - lift}`), 0.12, 2.3);
    }
  };
  // The cover shows as an edge below the pages.
  ink(ctx, new Path2D('M50 88Q30 76 2 82V26H98V82Q70 76 50 88Z'), 0.42);
  ink(ctx, new Path2D('M50 83Q30 71 5 77V22H95V77Q70 71 50 83Z'), DARK);
  page(-1, 0);
  page(1, 0);
  // One page turns, over and over.
  const swing = Math.cos(Math.min(1, (time * 0.28) % 1.6) * Math.PI);
  const tip = 50 + swing * 44;
  const rise = Math.sqrt(1 - swing * swing) * 20;
  if (rise > 0.5) {
    ink(ctx, new Path2D(`M50 24Q${50 + swing * 14} ${12 - rise} ${tip} ${19 - rise}V${74 - rise}Q${50 + swing * 14} ${67 - rise} 50 80Z`), 0.62);
    line(ctx, [[tip, 19 - rise], [tip, 74 - rise]], 1, 2);
  }
  line(ctx, [[50, 24], [50, 80]], DARK, 2);
}

function tv(ctx, time) {
  line(ctx, [[30, 4], [47, 25], [70, 2]], 0.7, 2.6);
  disc(ctx, 30, 4, 2.8, 1);
  disc(ctx, 70, 2.8, 2.8, 1);
  line(ctx, [[24, 82], [17, 97]], 0.7, 4);
  line(ctx, [[76, 82], [83, 97]], 0.7, 4);
  box(ctx, 3, 24, 94, 60, 9, 0.5);
  box(ctx, 9, 30, 65, 48, 8, DARK);
  // The picture: a play sign, with a bright band rolling down the tube.
  ctx.save();
  const screen = new Path2D();
  screen.roundRect(11, 32, 61, 44, 7);
  ctx.clip(screen);
  ink(ctx, screen, 0.26);
  ctx.fillStyle = grey(0.42);
  ctx.fillRect(11, 26 + ((time * 9) % 56), 61, 7);
  ctx.restore();
  ink(ctx, new Path2D('M34 41L55 54L34 67Z'), 1);
  disc(ctx, 85.5, 39, 5, 0.95);
  disc(ctx, 85.5, 53, 5, 0.95);
  [65, 70, 75].forEach((y) => line(ctx, [[80, y], [91, y]], DARK, 2));
}

function film(ctx, time) {
  // The stick lifts slowly and snaps shut.
  const beat = (time * 0.35) % 1;
  const open = beat < 0.8 ? Math.sin((beat / 0.8) * Math.PI * 0.5) : Math.max(0, 1 - (beat - 0.8) * 16);
  const stripes = (y) => {
    box(ctx, 0, y, 88, 13, 2, 0.95);
    for (let x = 6; x < 88; x += 21) ink(ctx, new Path2D(`M${x} ${y}h10l-7 13h-10Z`), DARK);
  };
  placed(ctx, 6, 36, -0.08 - open * 0.3, () => stripes(-13));
  placed(ctx, 6, 37, 0, () => {
    stripes(0);
    box(ctx, 0, 14, 88, 46, 3, 0.44);
    line(ctx, [[5, 29], [83, 29]], 0.95, 1.8);
    line(ctx, [[5, 44], [83, 44]], 0.95, 1.8);
    line(ctx, [[31, 45], [31, 57]], 0.95, 1.8);
    line(ctx, [[57, 45], [57, 57]], 0.95, 1.8);
    line(ctx, [[8, 22], [50, 22]], 0.95, 3);
    line(ctx, [[8, 37], [36, 37]], 0.95, 3);
  });
}

/** Turns a drawing into a picture: centred, and as big as the block allows. */
const fitted = (draw) => (ctx, width, height, time) => {
  const scale = Math.min(width, height) / 104;
  ctx.translate((width - 100 * scale) / 2, (height - 100 * scale) / 2);
  ctx.scale(scale, scale);
  draw(ctx, time);
};

/** Every drawing here is made for this many characters. */
export const SHAPE_GRIDS = [[96, 60]];

export const shapes = {
  cricket: { label: 'Cricket bat, ball and stumps', picture: fitted(cricket) },
  pickleball: { label: 'Pickleball paddle and ball', picture: fitted(pickleball) },
  'table-tennis': { label: 'Table tennis bat and ball', picture: fitted(tableTennis) },
  soccer: { label: 'Soccer ball', picture: fitted(soccer) },
  book: { label: 'Open book', picture: fitted(book) },
  tv: { label: 'Television set', picture: fitted(tv) },
  film: { label: 'Clapperboard', picture: fitted(film) },
};
