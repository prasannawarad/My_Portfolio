import { aboutIntro, interests, journey, siteStory } from '../data/about.js';
import { bio, education, experience, technicalJobs, yearsWorked } from '../data/experience.js';
import { stackColumns } from '../data/stack.js';
import { dateRange, monthsIn, monthYear } from '../utils/dates.js';
import { search, termFor } from '../utils/search.js';
import { LINKS, projectList, THINGS } from './things.js';

/**
 * Written answers for the questions most visitors ask, so they don't wait for the AI or use up its
 * quota. They are built from src/data so they can't drift from the page. Anything not matched here
 * goes to the AI, so a pattern should only match when the question can't mean something else.
 *
 * A reply is { text, rows: [{ name, note, link }], links }. See things.js for what a link is.
 */
const job = experience.find((item) => item.current);
const started = monthYear(job.duration.split(' — ')[0]);
const caseStudyRows = projectList.slice(0, 3).map((thing) => ({ name: thing.title, note: thing.note, link: thing.link }));

/** Cricket, pickleball and table tennis share one note ("I play"), so they share one row. */
const interestRows = [...new Set(interests.map((item) => item.note))].map((note) => ({
  name: interests.filter((item) => item.note === note).map((item) => item.name).join(', '),
  note,
}));

const INTENTS = [
  {
    question: 'What do you do now?',
    pattern:
      /^(what do you do( (at|for) (work|a living|fpl|florida power( and)? light))?|what are you (doing|building|working on)( at work)?|where (do you work|are you (working|employed))|who do you work for|((what is|whats) )?your (current |new )?(job|role|position|job title)|current (job|role)|are you (employed|working))$/,
    reply: {
      text: `I’m a ${job.role.toLowerCase()} at ${job.company}, in the ${job.team}. I started in ${started}. ${job.summary}\n\n${job.note}`,
      links: [{ label: 'See this job', target: `x-${job.id}` }, LINKS.about],
    },
  },
  {
    question: 'Show me your best projects',
    pattern:
      /^(((what|which) (is|are) |whats )?(your |the )?(best |top |main )?projects?|your (best |top )?work|what (have you|did you) (built|build|made|make)|what projects have you (built|made|done|worked on)|which project should i (look at|see|open|read)( first)?)$/,
    reply: {
      text: `These are the three I’d show you first. There are ${projectList.length - 3} more on the homepage.`,
      rows: caseStudyRows,
      links: [LINKS.projects],
    },
  },
  {
    question: 'Where have you worked?',
    pattern:
      /^(((what is|whats) )?(your )?(work |job |professional |career )?(experience|history|background)|(where|who) (have you worked|did you work)( for)?|(your )?(past|previous|last) jobs?)$/,
    reply: {
      text: bio.summary,
      rows: technicalJobs.map((item) => ({ name: item.company, note: `${item.role}, ${dateRange(item.duration)}`, link: { target: `x-${item.id}` } })),
      links: [LINKS.resume],
    },
  },
  {
    question: 'How many years of experience do you have?',
    pattern:
      /^(?!.* (with|at|on|for|using|in (?!tech|data|software|the industry)))(how (long|many years|many yrs|much) (.* )?(have you (worked|been working|been an? ((data|software|ai) )*(engineer|developer))|experience|exp)( .*)?|((what is|whats) )?(your )?((total|relevant|professional|work) )*(years|yrs)( of)? (.* )?(experience|exp)( .*)?|((what is|whats) )?(your )?total (.* )?(experience|exp)|how experienced are you)$/,
    reply: {
      text: `More than ${yearsWorked} years in technical roles, counting an internship:`,
      rows: technicalJobs.map((item) => ({
        name: item.company,
        note: `${item.role}, ${item.current ? `since ${started}` : `${monthsIn(item.duration)} months`}`,
        link: { target: `x-${item.id}` },
      })),
      links: [LINKS.experience, LINKS.resume],
    },
  },
  {
    question: 'What are your skills?',
    pattern:
      /^(((what is|what are|whats) )?(your )?((tech|technical) )?(skills?|stack|skill set|tools|technologies)|what (do you know|can you do|are you good at)|what (tools|technologies|languages) do you (use|know))$/,
    reply: {
      text: 'Here’s what I work with. The skills list on the homepage shows which project or job used each one.',
      rows: stackColumns.map((column) => ({ name: column.title, note: column.items.join(', ') })),
      links: [LINKS.skills],
    },
  },
  {
    question: 'Are you open to work?',
    pattern:
      /^(are you (currently |still |actively )?(available|looking|hireable|job hunting|on the market|for hire|((open|looking|available|interested)( to| for| in)?) (a |an |any |other )?(new |full time |freelance |contract )?(work|jobs?|roles?|positions?|offers?|opportunit(y|ies)|hire))|open to (work|roles?|offers?|opportunities)|(can|could|may) (i|we) hire you|(i|we) (want|would like|d like) to hire you|hire you)$/,
    reply: {
      text: `I recently started as a ${job.role.toLowerCase()} at ${job.company}, and I’m always happy to talk. Email is best: ${bio.email}`,
      links: [LINKS.email, LINKS.resume],
    },
  },
  {
    question: 'How do I reach you?',
    pattern:
      /^(how (do|can|could|should) (i|we) (reach|contact|email|message|call|talk to|get in touch with|get hold of) you|(can|could|may) (i|we) (contact|email|message|call|talk to) you|((what is|whats) )?(your )?(contact|contact (info|information|details)|email|email address|phone|phone number|linkedin)|get in touch)$/,
    reply: {
      text: `Email is best: ${bio.email}\nYou can also call me on ${bio.phone}, or find me on LinkedIn.`,
      links: [LINKS.email, LINKS.linkedin, LINKS.contact],
    },
  },
  {
    question: 'What do you do for fun?',
    pattern:
      /^(what do you (do|like to do|like doing) (for fun|outside( of)? work|away from work|after work|in your (free|spare) time)|((what are|do you have) )?(your |any )?(hobbies|interests))$/,
    reply: { text: 'When I’m not working:', rows: interestRows, links: [LINKS.about] },
  },
  {
    question: 'How was this site made?',
    pattern:
      /^(how (was|is) (this|the|your) (site|website|page|portfolio) (made|built)|how did you (make|build|create) (this|the|your) (site|website|page|portfolio)|(who|what) (made|built|designed) (this|the|your) (site|website|page|portfolio)|(how does|how do) (this|the) (site|website|chat|chatbot|ai) work)$/,
    reply: {
      text: `${siteStory}\n\nThis chat answers common questions, like this one, from the page itself. Everything else goes to a small Cloudflare Worker that asks Gemini, with Groq as the backup.`,
      links: [LINKS.source],
    },
  },
  {
    question: 'Tell me about yourself',
    pattern: /^(yourself|about (you|yourself)|who (are you|is prasanna( warad)?)|introduce yourself|your story)$/,
    reply: {
      text: `I’m ${bio.name}, based in ${bio.location}. ${journey}\n\n${aboutIntro[0]}`,
      links: [LINKS.about, LINKS.experience],
    },
  },
  {
    question: 'What did you study?',
    pattern: /^((what|where) did you (study|graduate)|where did you go to (school|college|university)|((what is|whats) )?(your )?(education|degrees?|gpa))$/,
    reply: {
      text: 'Electrical engineering first, then information technology.',
      rows: education.map((item) => ({
        name: item.degree,
        note: `${item.institution}, ${dateRange(item.duration)}. GPA ${item.gpa}`,
        link: { target: `x-${item.id}` },
      })),
      links: [LINKS.resume],
    },
  },
  {
    question: 'Can I see your resume?',
    pattern: /^((can|could|may) i (see|have|get|download|read) your (resume|cv)|(do you have )?(your |a )?(resume|cv))$/,
    reply: { text: 'Of course. You can read it here or download the PDF.', links: [LINKS.resume] },
  },
  {
    question: 'Hi',
    pattern: /^(hi|hey|hello)( there| prasanna)?$/,
    reply: {
      text: 'Hi! Ask me about my work, my projects, or what I do away from them. For example:',
      links: ['What do you do now?', 'Show me your best projects', 'What do you do for fun?'].map((say) => ({ label: say, say })),
    },
  },
];

/**
 * Questions about the current job get the written answer and never reach the AI. In testing it padded
 * that answer with plausible details, and this work is private.
 */
const CURRENT_JOB = /\b(fpl|florida power|power delivery|diagnostic center|current (job|role|work|client|employer|company|project))\b/;

/**
 * Who employs me, visas, pay, moving and timing are questions for me, so nothing here guesses at them.
 * These match whole phrases about me, because the same words turn up in questions about what I built
 * ("Did you use salary data?"). A wording they miss goes to the AI, whose prompt also says to email me.
 */
const PAY = '(salary|compensation|comp|ctc|pay|wage|(hourly |day |pay )?rates?)';
const VISA = '(visas?|sponsor(ship)?|h ?1 ?b|f ?1|j ?1|tn|(stem )?opt|cpt|green card|gc|ead|(work|employment) (permit|visa|auth|authori[sz]ation|rights)|(us )?citizen(ship)?|permanent residen(t|cy))';
const END = '(?= (for|to|from|as|at|in|on|or|and|now|right|if|with|status|transfer|holder|do|expire|let|soon)\\b|$)';
const TERMS = [
  // A bare topic: "salary expectations?", "work auth status"
  `^(your )?((current|expected|desired) )?(${PAY}|${VISA}|immigration|notice period|start date|relocation|availability)( sponsorship)?( (expectations?|requirements?|required|needed|range|status))?$`,
  // Visas
  `you (now |currently |still )?(need|require|have|hold|want) (an? |any |kind of |us |employer to |my |visa |work )*${VISA}( you)?${END}`,
  `you (currently |still |now )?(on|have|under) (an? |any |the |your )?${VISA}${END}`,
  `you an? (us |american |canadian )?(citizen|permanent resident|${VISA} holder)`,
  `you (legally )?(authori[sz]ed|allowed|eligible|permitted|able) to work (in|for|here|without)`,
  `your (current )?(${VISA}|immigration)( status)?${END}`,
  // Who employs me
  'you (an? )?(contractor|consultant|contract (employee|worker|to hire)|w ?2|1099|c2c|corp to corp|direct (hire|employee))\\b(?! (form|data))',
  'you (currently )?(on|under) (an? |the )?(contract|w ?2|1099|c2c|corp to corp)',
  'you (formally |legally |directly )?(employed|hired|paid) (directly|formally|legally|through|by|via)',
  'you (work|working|employed|hired|with|are) (through|via|for|with) (an? |the |your )?(staffing |consulting |contracting |recruiting )?(agency|vendor|middleman|contractor|staffing (firm|company))(?= (or|at|for|right|now)\\b|$)',
  '(staffing|consulting|contracting|recruiting|which|what|your) (agency|vendor) (are you|do you work|employs|pays|hired|placed)',
  'your employer or (your )?client',
  // Pay
  `your ((current|expected|desired|target|ideal|minimum|last|previous|base|asking|hourly|day|annual) )*${PAY}( (expectations?|range|requirements?|history))?${END}`,
  `(what|which|how much) ((kind of|sort of) )?${PAY}( range)? (are|do|did|would|will|were) you`,
  'how much (do|did|are|were|would|will) you (make|making|earn|earning|charge|charging|want|asking|cost|expect)(?! (use|sense|progress))',
  'what (do|are|were|would) you (charge|charging|earn|earning)|you (take|accept|consider) (an? )?(pay cut|lower salary)',
  // Moving, and where I work
  'you .*relocat(e|ing|ion)(?! (the|an?|my|our|your|data)\\b)|you (be |ever )*(open to |willing to |able to |happy to |consider |considering |want to )*(commute|travel) (to|for)\\b(?! between)',
  '(can|could|would|will|do|are|you) you (be |ever )*(open to |willing to |able to |happy to |want to |prefer to |used to |like to )*(work|working|be|come|coming)( from| in| into| to)*( the| an?| our| your)?( \\w+)? (on ?site|office|remote|remotely|hybrid)',
  '(can|could|would|will|do|are) you .*(on ?site|remote|remotely|hybrid|in office) (work|jobs?|roles?|positions?|schedule|days?|\\d)|(remote|hybrid|on ?site) (role|job|position|schedule) (suit|work for) you',
  '(can|could|would|will|do|are) you .*(work|working) (on ?site|remote|remotely|hybrid)',
  // When
  'when (can|could|would|will|are) you (be )?(able to |available to |free to |ready to )?(start|join|begin)( us| work| working| full time)?( (in|at|on|with|for|if)\\b.*)?$',
  'you (open to|ok with|okay with|fine with) (hybrid|remote|on ?site)$',
  'how (soon|quickly|fast) (can|could|would|will|are) you (be )?(able to |available to )?(start|join|begin)',
  '(can|could|would|will) you (be able to )?(start|join|begin)( us| work| working)? ((in|on) (january|february|march|april|may|june|july|august|september|october|november|december|\\w+ (weeks?|months?|days?)|monday)|immediately|asap|right away|tomorrow|next|this|within)',
  '(what is|whats) your ((earliest|available|possible|preferred) )*start date|(what is|whats|have|long is) (an? |your )?notice period|how much notice|you (be )?available (immediately|to start|to join|now|from|for (work|hire))',
  // Leaving
  'you (thinking (of|about) |planning (on|to) |want to |wanting to |considering |looking to )*(leaving|leave|quit|quitting) (fpl|florida power|your (current )?(company|employer|job|role))',
].map((phrase) => new RegExp(`(^| )(${phrase})`));
const isAboutTerms = (text) => TERMS.some((phrase) => phrase.test(text)) || isAboutMoving(text);
/** "Would you move to Seattle?" is about me. "Would you move to Postgres?" is not. */
const MOVE = /^(?!what|which|how|why).*\b(can|could|would|will|are|be) you (be |ever )*((open|willing|able|happy|ready) to |consider |considering )*(move|moving) to (?!.*\bfrom\b)(.+)$/;
function isAboutMoving(text) {
  const place = text.match(MOVE)?.at(-1);
  return Boolean(place) && !SKILLS.some((skill) => skill.spellings.some((name) => place.startsWith(name)));
}
const TERMS_REPLY = {
  text: `That’s one to ask me directly, so you get a real answer instead of a guess. Email is best: ${bio.email}`,
  links: [LINKS.email],
};

const byQuestion = (question) => INTENTS.find((item) => item.question === question).reply;
export const aboutMe = byQuestion('Tell me about yourself');

/** Lowercase words only, so "What’s your job?" and "whats your job" are the same question. */
const tidy = (text) => text.toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const OPENER = /^((hi|hey|hello|ok|okay|so|and|please) |((can|could|would) you )?(please )?(tell|show|give) me (more )?(about )?)+/;
const CLOSER = /( (please|now|right now|today|currently|these days|before))+$/;

const SKILLS = stackColumns.flatMap((column) => column.items).map((item) => ({
  name: item,
  term: termFor(item),
  spellings: [item, termFor(item)].map(tidy),
}));
const SKILL_QUESTION =
  /^(?:(?:do|did|have|can|are) you (?:ever )?(?:use|used|know|work|worked|worked much|write|written)(?: with| in)?|(?:what|where) have you (?:built|made|used|done)(?: with| in| using)?|your experience (?:with|in)) (.+)$/;
const THING_QUESTION = /^(?:(?:what is|whats|what did you do at|what do you do at) )?(?:your |the )?(.+?)(?: project| job)?$/;

function skillReply(text) {
  const wanted = text.match(SKILL_QUESTION)?.[1] ?? text;
  const skill = SKILLS.find((item) => item.spellings.includes(wanted));
  const hits = skill ? search(skill.term) : [];
  if (!hits.length) return null;
  return {
    text: hits.length === 1 ? `Yes, I’ve worked with ${skill.name}. You can see it here:` : `Yes, I’ve worked with ${skill.name}. It comes up in ${hits.length} places on this site:`,
    rows: hits.slice(0, 6).map((hit) => ({ name: hit.name, link: { target: hit.target } })),
    links: [LINKS.skills],
  };
}

function thingReply(text) {
  const name = text.match(THING_QUESTION)?.[1];
  const thing = THINGS.find((item) => item.names.some((option) => tidy(option) === name));
  if (!thing) return null;
  return {
    text: thing.text,
    rows: thing.results?.map((result) => ({ name: result.value, note: result.text })),
    links: [thing.link, thing.code && { label: 'Code on GitHub', href: thing.code }].filter(Boolean),
  };
}

/** A written reply, or null when only the AI can answer. */
export function instantAnswer(question) {
  const whole = tidy(question);
  const core = whole.replace(OPENER, '').replace(CLOSER, '');
  const intent = INTENTS.find((item) => tidy(item.question) === whole || item.pattern.test(whole) || item.pattern.test(core));
  if (intent) return intent.reply;
  if (isAboutTerms(whole)) return TERMS_REPLY;
  if (CURRENT_JOB.test(whole)) return byQuestion('What do you do now?');
  return thingReply(core) ?? skillReply(core);
}

export const SUGGESTIONS = ['What do you do now?', 'Show me your best projects', 'Where have you worked?', 'What do you do for fun?'];
export const HERO_SUGGESTIONS = SUGGESTIONS.filter((question) => question !== 'Where have you worked?');
/** Typed into the empty dock one after another, to show what it is for. Each has a written answer. */
export const EXAMPLES = ['What do you do now?', 'Have you used Spark?', 'Show me your best projects', 'How was this site made?', 'How do I reach you?'];
