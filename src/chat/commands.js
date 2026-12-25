import { matcher, search } from '../utils/search.js';
import { THEMES } from '../utils/theme.js';
import { aboutMe, instantAnswer } from './answers.js';
import { LINKS, THINGS } from './things.js';

/**
 * The terminal side of the chat. Each command takes the rest of the line and returns a reply (see
 * answers.js), or null if the line isn't really that command: "open ragbase" is one, "open to work?"
 * is a question. A reply can also ask the chat to do something: { go: link }, { theme }, { clear } or { close }.
 */
const PLACES = ['projects', 'experience', 'skills', 'about', 'contact'];

const HELP = [
  ['grep spark', 'search the site and highlight what it finds'],
  ['open ragbase', 'jump to a project, a job or a section'],
  ['ls projects', 'list what’s here'],
  ['whoami', 'the short version'],
  ['resume', 'open my resume'],
  ['theme green', 'change the color: gold, green or ice'],
  ['clear', 'start over'],
  ['exit', 'close the chat'],
];
const sayRow = ([command, note]) => ({ name: command, note, link: { say: command } });
const squash = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');

function open(arg) {
  const wanted = squash(arg);
  if (PLACES.includes(wanted)) return { text: `Opened ${wanted}.`, go: { target: wanted } };
  if (wanted.startsWith('resume')) return resume('');
  const found = wanted.length > 2 && THINGS.find((thing) => thing.names.some((name) => squash(name).includes(wanted)));
  return found ? { text: `Opened ${found.title}.`, go: { target: found.target } } : null;
}

function ls(arg) {
  const place = arg.replace(/\/$/, '');
  if (!place) return { text: '', rows: PLACES.map((name) => sayRow([name === 'about' || name === 'contact' ? `open ${name}` : `ls ${name}`, ''])) };
  if (place === 'projects') return { text: '', rows: THINGS.filter((thing) => thing.code).map((thing) => ({ name: thing.title, note: thing.note, link: thing.link })) };
  return ['experience', 'skills'].includes(place) ? instantAnswer(place) : null;
}

/** Shortens a long line around the match. */
function clip(line, term) {
  const at = line.search(matcher(term));
  if (line.length < 140 || at < 0) return line;
  const start = Math.max(0, line.lastIndexOf(' ', Math.max(0, at - 50)) + 1);
  return `${start ? '…' : ''}${line.slice(start, start + 140).trim()}…`;
}

function grep(arg) {
  const term = arg.replace(/^["']|["']$/g, '');
  if (!term) return { text: 'What should I look for?', rows: [sayRow(['grep spark', 'for example'])] };
  const hits = search(term);
  if (!hits.length) return { text: `Nothing on this site mentions “${term}”.` };
  return {
    text: `${hits.length} ${hits.length === 1 ? 'place mentions' : 'places mention'} “${term}”.`,
    rows: hits.map((hit) => ({ name: hit.name, note: hit.lines[0] ? clip(hit.lines[0], term) : '', link: { target: hit.target }, term })),
  };
}

function theme(arg) {
  const name = arg.toLowerCase();
  if (Object.hasOwn(THEMES, name)) return { text: `The site is ${name} now.`, theme: name };
  return arg ? null : { text: 'Pick a color:', rows: Object.keys(THEMES).map((key) => sayRow([`theme ${key}`, ''])) };
}

const resume = (arg) => (arg ? null : { text: 'Opened my resume.', go: LINKS.resume });

const COMMANDS = {
  help: (arg) => (arg ? null : { text: 'You can just ask in plain English. This is also a small terminal, so these work too:', rows: HELP.map(sayRow) }),
  whoami: () => aboutMe,
  ls,
  open,
  cd: open,
  cat: open,
  grep,
  theme,
  resume,
  clear: (arg) => (arg ? null : { clear: true }),
  exit: (arg) => (arg ? null : { text: 'Closed.', close: true }),
  sudo: () => ({ text: 'Permission denied. You don’t need root here, though: the source code is public.', links: [LINKS.source] }),
};

export function runCommand(line) {
  const [head, ...rest] = line.trim().split(/\s+/);
  const name = head.toLowerCase();
  return Object.hasOwn(COMMANDS, name) ? COMMANDS[name](rest.join(' ')) : null;
}

const ARGUMENTS = {
  open: [...PLACES, 'resume', ...THINGS.map((thing) => squash(thing.names[0]))],
  ls: ['projects', 'experience', 'skills'],
  theme: Object.keys(THEMES),
};
ARGUMENTS.cd = ARGUMENTS.open;
ARGUMENTS.cat = ARGUMENTS.open;

/** Tab completion: the finished line, or null if there is nothing to complete. */
export function complete(line) {
  const [head, ...rest] = line.toLowerCase().split(' ');
  const word = rest.join(' ');
  if (!rest.length) {
    const command = head && Object.keys(COMMANDS).find((name) => name.startsWith(head) && name !== head);
    return command ?? null;
  }
  const match = word && Object.hasOwn(ARGUMENTS, head) && ARGUMENTS[head].find((option) => option.startsWith(word) && option !== word);
  return match ? `${head} ${match}` : null;
}
