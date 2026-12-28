import { caseStudies, homeId, isLive } from '../data/caseStudies.js';
import { bio, experience } from '../data/experience.js';
import { projects } from '../data/projects.js';
import { escapeRegExp } from '../utils/search.js';

/**
 * Every project and job a visitor can ask about, with the ways people write its name and the link
 * that takes them to it. A link is one of:
 *   { label, target }  an element on the homepage        { label, to }   a route
 *   { label, href }    another site or a mailto          { label, say }  a question or command to run
 */
export const LINKS = {
  projects: { label: 'See all projects', target: 'projects' },
  experience: { label: 'See my experience', target: 'experience' },
  skills: { label: 'See all my skills', target: 'skills' },
  about: { label: 'More about me', target: 'about' },
  contact: { label: 'All the ways to reach me', target: 'contact' },
  resume: { label: 'Open my resume', to: '/resume' },
  email: { label: 'Write me an email', href: `mailto:${bio.email}` },
  linkedin: { label: 'LinkedIn', href: bio.linkedin },
  source: { label: 'Read the source code', href: bio.siteRepo },
};

/** "CodeLens AI" is also written "CodeLens". */
const namesOf = (title) => [title, title.replace(/ (AI|Pro)$/, '')];

const caseStudyThings = caseStudies.map((item) => ({
  title: item.title,
  names: namesOf(item.title),
  target: homeId(item),
  link: { label: `How ${item.title} works`, to: `/work/${item.slug}` },
  note: item.summary,
  text: `${item.summary} ${item.teaser}`,
  live: isLive(item) ? item.liveUrl : null,
  code: item.codeUrl,
}));

const projectThings = projects.map((item) => ({
  title: item.title,
  names: namesOf(item.title),
  target: `p-${item.id}`,
  link: { label: `See ${item.title}`, target: `p-${item.id}` },
  note: item.description,
  text: [item.description, item.award && `${item.award}.`].filter(Boolean).join(' '),
  live: isLive(item) ? item.liveUrl : null,
  code: item.projectUrl,
}));

const ALIASES = { 'exp-0': ['FPL', 'Florida Power & Light', 'Florida Power and Light'], 'exp-1': ['Cloud BC'], 'exp-4': ['HCL'] };

/** "HCLTech, for Dollar General" answers to both names, and a link to it says the client's. */
const jobThings = experience
  .filter((item) => item.category === 'technical')
  .map((item) => {
    const names = item.company.split(', for ');
    return {
      title: item.company,
      names: [...names, ...(ALIASES[item.id] ?? [])],
      target: `x-${item.id}`,
      link: { label: names[1] ? `My work for ${names[1].replace(/ \(.*/, '')}` : `My job at ${names[0]}`, target: `x-${item.id}` },
      note: item.role,
      text: [`${item.role}, ${item.company}. ${item.summary}`, item.note].filter(Boolean).join('\n\n'),
      results: item.results,
    };
  });

export const projectList = [...caseStudyThings, ...projectThings];
export const THINGS = [...projectList, ...jobThings];

const wordPattern = (names) => new RegExp(`\\b(?:${names.map(escapeRegExp).join('|')})\\b`, 'i');

const MENTIONS = [
  ...THINGS.map((thing) => ({ pattern: wordPattern(thing.names), link: thing.link })),
  { pattern: /\b(resume|cv)\b/i, link: LINKS.resume },
  { pattern: new RegExp(`\\bemail\\b|${escapeRegExp(bio.email)}`, 'i'), link: LINKS.email },
  { pattern: /\blinkedin\b/i, link: LINKS.linkedin },
];

/** Links for whatever an answer talks about, in the order it brings them up. */
export function linksFor(text, most = 4) {
  return MENTIONS.map(({ pattern, link }) => ({ link, at: text.search(pattern) }))
    .filter(({ at }) => at >= 0)
    .sort((a, b) => a.at - b.at)
    .slice(0, most)
    .map(({ link }) => link);
}
