/**
 * Where the connections of one pipeline lane run, and when the example reaches each step. The steps
 * are ordinary HTML laid out by CSS, so this measures them instead of repeating their positions.
 */
const CELL_WIDTH = 9;
const CELL_HEIGHT = 15;
const STEM = 26; // how far a connection runs before it splits
const LOOP = 34; // how far the way back sits from the steps

// Time is counted in ticks. The example moves one cell per tick.
const REST = 7; // how long a step holds the data before passing it on
const READ = 20; // the same where only one step is on screen, so there is time to read it
const HANDOVER = 9; // how long the step stays lit after passing it on
const LAST_STOP = 26; // how long it stays where there is nowhere further to go
const FINALE = 45; // the pause before the example starts over

/** One point per character cell along a right-angled route. */
function toCells(points) {
  const cells = [];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const count = Math.floor((Math.abs(bx - ax) + Math.abs(by - ay)) / (ax === bx ? CELL_HEIGHT : CELL_WIDTH));
    for (let n = 0; n < count; n++) {
      const t = (n + 0.5) / count;
      cells.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t });
    }
  }
  return cells;
}

/** The middle and length of the longest horizontal stretch, where there is most room for words. */
function longestStretch(points) {
  const stretches = points.slice(1).map(([x, y], i) => ({ x: (x + points[i][0]) / 2, y, length: y === points[i][1] ? Math.abs(x - points[i][0]) : 0 }));
  return stretches.reduce((best, next) => (next.length > best.length ? next : best));
}

export function layOut(track) {
  const origin = track.getBoundingClientRect();
  const steps = [...track.querySelectorAll('.flow__step')].map((step) => [...step.querySelectorAll('.flow__node')]);
  const rest = track.offsetWidth > track.parentElement.clientWidth ? READ : REST;
  const middle = ([a, b]) => Math.round((a + b) / 2) + 0.5;
  const box = (node) => {
    const rect = node.getBoundingClientRect();
    const x = [rect.left - origin.left, rect.right - origin.left].map(Math.round);
    const y = [rect.top - origin.top, rect.bottom - origin.top].map(Math.round);
    return { left: x[0], right: x[1], bottom: y[1], midX: middle(x), midY: middle(y) };
  };

  // A hop is everything that moves at once: one route, or two when the lane forks or rejoins.
  const hops = [];
  const addHop = (pairs, pointsFor) => {
    const routes = pairs.map(([from, to], index) => {
      const points = pointsFor(box(from), box(to));
      const cells = toCells(points);
      const sends = from.dataset.sends?.split('|') ?? [];
      const length = points.slice(1).reduce((sum, [x, y], i) => sum + Math.abs(x - points[i][0]) + Math.abs(y - points[i][1]), 0);
      return { from, to, points, cells, length, stretch: longestStretch(points), text: sends[index % sends.length] ?? '' };
    });
    hops.push({ routes });
  };

  steps.slice(1).forEach((targets, index) => {
    const splits = targets.length > 1;
    // Between two forks only the last branch carries on: in Market Research Copilot the app and
    // the agent both read Lakebase, while the Delta tables are there for analysis.
    const sources = splits ? steps[index].slice(-1) : steps[index];
    const pairs = sources.flatMap((from) => targets.map((to) => [from, to]));
    addHop(pairs, (a, b) => {
      const isStraight = Math.abs(a.midY - b.midY) < 3;
      if (isStraight) return [[a.right, a.midY], [b.left, a.midY]];
      const bend = Math.round(splits ? a.right + STEM : b.left - STEM) + 0.5;
      return [[a.right, a.midY], [bend, a.midY], [bend, b.midY], [b.left, b.midY]];
    });
  });
  if ('loop' in track.dataset) {
    addHop([[steps.at(-1).at(-1), steps.at(-2).at(-1)]], (a, b) => {
      const outside = Math.max(a.bottom, b.bottom) + LOOP + 0.5;
      return [[a.midX, a.bottom], [a.midX, outside], [b.midX, outside], [b.midX, b.bottom]];
    });
  }

  // When data is at each step: from its arrival until just after it has left.
  const stays = new Map(steps.flat().map((node) => [node, []]));
  stays.get(steps[0][0]).push({ from: 0 });
  let time = rest;
  hops.forEach((hop) => {
    hop.start = time;
    hop.routes.forEach((route) => { stays.get(route.from).at(-1).to = time + HANDOVER; });
    new Set(hop.routes.map((route) => route.to)).forEach((node) => {
      const from = time + hop.routes.find((route) => route.to === node).cells.length;
      stays.get(node).push({ from, to: from + LAST_STOP });
    });
    time += Math.max(...hop.routes.map((route) => route.cells.length)) + rest;
  });
  return { hops, stays, duration: time + FINALE };
}
