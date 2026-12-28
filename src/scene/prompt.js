/**
 * The end of the story: an open terminal prompt, typing out what could come next. It fills the block
 * with two lines of type, so it reads just as well on a phone.
 */
import { grey } from './pictures';

/** Two lines each. The first is what a still picture shows. */
const GUESSES = ['what’s\nnext?', 'data\nengineer?', 'AI\nengineer?', 'your\nteam?'];
const LONGEST = 'engineer?'.length;
const LETTER = 0.6; // how wide a letter of JetBrains Mono is, next to its size
const LEADING = 1.08;
const HOLD = 2.4; // seconds
const TYPE = 0.1;
const ERASE = 0.045;

/** What is on the prompt at a moment: held, rubbed out, then the next guess typed in. */
const steps = GUESSES.map((guess, i) => ({ guess, following: GUESSES[(i + 1) % GUESSES.length] }));
const lengthOf = ({ guess, following }) => HOLD + guess.length * ERASE + following.length * TYPE;
const CYCLE = steps.reduce((sum, step) => sum + lengthOf(step), 0);

function typed(time) {
  let at = time % CYCLE;
  const step = steps.find((item) => {
    if (at < lengthOf(item)) return true;
    at -= lengthOf(item);
    return false;
  }) ?? steps[0];
  if (at < HOLD) return { text: step.guess, idle: true };
  at -= HOLD;
  const rubbingOut = step.guess.length * ERASE;
  if (at < rubbingOut) return { text: step.guess.slice(0, -Math.ceil(at / ERASE) || undefined) };
  return { text: step.following.slice(0, Math.floor((at - rubbingOut) / TYPE)) };
}

export function prompt(ctx, width, height, time) {
  // Two letters' width for the ❯, one for the cursor.
  const size = Math.min((width * 0.9) / ((LONGEST + 3) * LETTER), (height * 0.86) / (LEADING * 2));
  const letter = size * LETTER;
  const left = Math.max(width * 0.046, (width - letter * (LONGEST + 3)) / 2);
  const middle = (line) => height / 2 + (line - 0.5) * size * LEADING;

  ctx.lineWidth = size * 0.15;
  ctx.strokeStyle = grey(0.5);
  ctx.beginPath();
  ctx.moveTo(left + letter * 0.15, middle(0) - size * 0.3);
  ctx.lineTo(left + letter * 0.75, middle(0));
  ctx.lineTo(left + letter * 0.15, middle(0) + size * 0.3);
  ctx.stroke();

  const { text, idle } = typed(time);
  const lines = text.split('\n');
  ctx.font = `700 ${size}px "JetBrains Mono", monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = grey(0.82);
  lines.forEach((line, i) => ctx.fillText(line, left + letter * 2, middle(i)));

  // It blinks while it waits, and stays lit while it types.
  if (idle && time % 1.06 > 0.62) return;
  ctx.fillStyle = grey(1);
  ctx.fillRect(left + letter * (2.12 + lines.at(-1).length), middle(lines.length - 1) - size * 0.46, letter * 0.8, size * 0.88);
}
