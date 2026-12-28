/** How they got here, in one breath. The story scene tells it at length, so only the chat uses this. */
export const journey = 'I learned how power moves, then how data moves, then how to put AI to work. Now I use all three, and I’m open to what’s next.';

const builtWithClaude = 'I built this site with Claude as my junior engineer. I set the direction and decided what shipped.';
/** Shown in the footer. */
export const siteDetails =
  'The portrait is drawn live from text characters, and the code drifting behind the page comes from my own public repos.';
export const siteStory = `${builtWithClaude} ${siteDetails}`;

export const aboutIntro = [
  'In my job now and in my own projects, I usually start from a problem and a blank page. The side projects tend to begin with “this would save me 20 minutes a day” and turn into a full weekend build.',
  builtWithClaude,
];

/** `shape` names a drawing in src/scene/shapes.js. */
export const interests = [
  { shape: 'cricket', name: 'Cricket', note: 'I play' },
  { shape: 'pickleball', name: 'Pickleball', note: 'I play' },
  { shape: 'table-tennis', name: 'Table tennis', note: 'I play' },
  { shape: 'soccer', name: 'Soccer', note: 'I watch every single week' },
  { shape: 'book', name: 'Fiction and philosophy', note: 'What I read' },
  { shape: 'tv', name: 'Suits, Billions, Modern Family', note: 'What I binge' },
  { shape: 'film', name: 'Marvel and anime', note: 'Always watching something' },
];

/** From Prasanna's GitHub profile and job description. Each links to the work that backs it up. */
export const principles = [
  {
    title: 'People first',
    text: 'I sit down with the people who will use the software before I build anything, to learn what slows them down.',
    link: { target: 'x-exp-0', label: 'See my current job' },
  },
  {
    title: 'Simple beats clever',
    text: 'If I can’t explain a design on a whiteboard, it’s too complicated.',
    link: { target: 'w-ragbase', label: 'See a tradeoff I made' },
  },
  {
    title: 'Show the source',
    text: 'Answers come with their sources, and I test whether those sources back them up.',
    link: { target: 'w-sec-filing-intelligence', label: 'See how I tested one' },
  },
  {
    title: 'Math first, then AI',
    text: 'In my stock agent, Spark works out the numbers and the AI only explains them.',
    link: { target: 'w-market-research-copilot', label: 'See how it runs' },
  },
];
