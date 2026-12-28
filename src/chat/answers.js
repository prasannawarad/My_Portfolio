import { aboutIntro, interests, journey, siteStory } from '../data/about.js';
import { bio, education, experience, next, technicalJobs, yearsWorked } from '../data/experience.js';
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

/** Words that keep a question about my whole career. "How many years of Java experience" is about Java, so it isn't one. */
const CAREER = '((do|you|have|of|is|your|total|overall|relevant|professional|work|working|technical|industry|full|time) )*';

const INTENTS = [
  {
    question: 'What do you do now?',
    pattern:
      /^(what do you do( (at|for) (work|a living|fpl|florida power( and)? light))?|what are you (doing|building|working on)( at work)?|where (do you work|are you (working|employed))|(who|(what|which) company) do you work for|((what is|whats) )?your (current |new )?(job|role|position|job title)|current (job|role)|job|are you (currently )?(employed|working))$/,
    reply: {
      text: `I’m a ${job.role.toLowerCase()} at ${job.company}, in the ${job.team}. I started in ${started}. ${job.summary}\n\n${job.note}`,
      links: [{ label: 'See this job', target: `x-${job.id}` }, LINKS.about],
    },
  },
  {
    question: 'Show me your best projects',
    pattern:
      /^(((what|which) (is|are) |whats |show )?(your |the )?(best |top |main |favou?rite )?projects?|your (best |top )?work|what (have you|did you) (built|build|made|make)|what projects have you (built|made|done|worked on)|which project should i (look at|see|open|read)( first)?)$/,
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
      new RegExp(
        `^(?!.* (with|at|on|for|using|in (?!tech|data|software|the industry)))(how (long|many years|many yrs|much) ${CAREER}(have you (worked|been working|been an? ((data|software|ai) )*(engineer|developer))|experience|exp)( .*)?|((what is|whats) )?(your )?((total|relevant|professional|work) )*(years|yrs)( of)? ${CAREER}(experience|exp)( .*)?|((what is|whats) )?(your )?total ${CAREER}(experience|exp)|how experienced are you)$`,
      ),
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
      /^(((what is|what are|whats) )?(your )?((tech|technical) )?(skills?|stack|skill set|tools|technologies)|what (do you know|can you do|are you good at)|what (tools|technologies|languages|(tech )?stack) do you (use|know|work with))$/,
    reply: {
      text: 'Here’s what I work with. The skills list on the homepage shows which project or job used each one.',
      rows: stackColumns.map((column) => ({ name: column.title, note: column.items.join(', ') })),
      links: [LINKS.skills],
    },
  },
  {
    question: 'Are you open to new roles?',
    pattern:
      /^(are you (currently |still |actively )?(available|looking|hireable|job hunting|on the market|for hire|((open|looking|available|interested)( to| for| in)?) (a |an |any |other )?((new|full time|freelance|contract|data|ai|ml|machine learning|software|engineer|engineering|developer|and|or) )*(work|jobs?|roles?|positions?|offers?|opportunit(y|ies)|hire))|what (kind |type |sort )?(of )?(work|jobs?|roles?|positions?|opportunit(y|ies)) (are you (looking for|interested in|open to)|do you want|interests? you)|what are you looking for( next)?|open to (work|roles?|offers?|opportunities)|(can|could|may) (i|we) hire you|(i|we) (want|would like|d like) to hire you|hire you)$/,
    reply: {
      text: `Yes. ${next.text} I’m a ${job.role.toLowerCase()} at FPL now. Email me about yours: ${bio.email}`,
      links: [{ ...LINKS.email, href: next.href }, LINKS.resume],
    },
  },
  {
    question: 'How do I reach you?',
    pattern:
      /^(how (do|can|could|should) (i|we) (reach|contact|email|message|call|talk to|get in touch with|get hold of) you|(can|could|may) (i|we) (contact|email|message|call|talk to) you|((what is|whats) )?(your )?(contact|contact (info|information|details)|email|email address|phone|phone number|linkedin)|(how (do|can|could|should) (i|we) )?(get in touch|reach out)( with you| to you)?)$/,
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
      text: `${siteStory}\n\nThis chat answers common questions, like this one, from the page itself. Everything else goes to a small Cloudflare Worker that asks Gemini, with Groq as the backup. If you speak instead of typing, Whisper turns it into text first.`,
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
    pattern: /^((can|could|may) i (see|have|get|download|read) your (resume|cv)|((do you have|send|send me|share|email me|download|see|view|where (can|do) i (find|get|see|download)) )?(your |a |the )?(resume|cv))$/,
    reply: { text: 'Of course. You can read it here or download the PDF.', links: [LINKS.resume] },
  },
  {
    question: 'Hi',
    pattern: /^(hi|hey|hello)( there| prasanna)?$/,
    reply: {
      text: 'Hi! Ask me about my work, my projects, or what I do away from them. For example:',
      links: ['What do you do now?', 'Show me your best projects', 'Are you open to new roles?'].map((say) => ({ label: say, say })),
    },
  },
];

/**
 * Questions about the current job get the written answer and never reach the AI. In testing it padded
 * that answer with plausible details, and this work is private.
 */
const CURRENT_JOB = /\b(fpl|florida power|power delivery|diagnostic center|current (job|role|work|client|employer|company|project))\b/;

/**
 * Visas, pay, contract terms, moving and timing are questions for me, so nothing here guesses at them.
 * These match whole phrases about me, because the same words turn up in questions about what I built
 * ("Did you use salary data?"). A wording they miss goes to the AI, whose prompt also says to email me.
 */
const PAY = '(salary|compensation|comp|ctc|pay|wage|(hourly |day |pay )?rates?)';
const VISA = '(visas?|sponsor(ship)?|h ?1 ?b|f ?1|j ?1|tn|(stem )?opt|cpt|green card|gc|ead|(work|employment) (permit|visa|auth|authori[sz]ation|rights)|(us )?citizen(ship)?|permanent residen(t|cy))';
const END = '(?= (for|to|from|as|at|in|on|or|and|now|right|if|with|status|transfer|holder|do|expire|let|soon)\\b|$)';
const TERMS = [
  // A bare topic: "salary expectations?", "work auth status"
  `^(your )?((current|expected|desired) )?(${PAY}|${VISA}|immigration|notice period|start date|(open to )?(relocation|relocating|remote|hybrid|on ?site)|availability)( sponsorship)?( (expectations?|requirements?|required|needed|range|status))?$`,
  // Visas
  `(?:what|which) ${VISA} (are|do) you|you (now |currently |still |ever |now or in the future |now or later )*(need|require|have|hold|want) (an? |any |kind of |us |employer to |my |visa |work )*${VISA}( you)?${END}`,
  `you (currently |still |now )?(on|have|under) (an? |any |the |your )?${VISA}( visa)?${END}`,
  '(can|could) you (legally )?work in (the )?(us|usa|united states|states|america|canada|uk)$',
  `you an? (us |american |canadian )?(citizen|permanent resident|${VISA} holder)`,
  `you (legally )?(authori[sz]ed|allowed|eligible|permitted|able) to work (in|for|here|without)`,
  `your (current )?(${VISA}|immigration)( status)?${END}`,
  // The contract itself
  'you (an? )?(contract to hire|w ?2|1099|c2c|corp to corp)\\b(?! (form|data))',
  'you (currently )?(on|under) (an? |the )?(w ?2|1099|c2c|corp to corp)',
  // Pay
  `your ((current|expected|desired|target|ideal|minimum|last|previous|base|asking|hourly|day|annual) )*${PAY}( (expectations?|range|requirements?|history))?${END}`,
  `(what|which|how much) ((kind of|sort of) )?${PAY}( range)? (are|do|did|would|will|were) you`,
  'how much (do|did|are|were|would|will) you (make|making|earn|earning|charge|charging|want|asking|cost|expect)(?! (use|sense|progress))',
  'what (do|are|were|would) you (charge|charging|earn|earning)|you (take|accept|consider) (an? )?(pay cut|lower salary)',
  '\\bhow much (does|do|did|is|are) .*\\bpay(ing)? you|what (does|do|did|is) .*\\bpay(ing)? you',
  // Moving, and where I work
  'you .*relocat(e|ing|ion)(?! (the|an?|my|our|your|data)\\b)|you (be |ever )*(open to |willing to |able to |happy to |consider |considering |want to )*(commute|travel) (to|for)\\b(?! between)',
  '(can|could|would|will|do|are|you) you (be |ever )*(open to |willing to |able to |happy to |want to |prefer to |used to |like to )*(work|working|be|come|coming)( from| in| into| to)*( the| an?| our| your)?( \\w+)? (on ?site|office|remote|remotely|hybrid)(?! (search|retrieval|cloud|sensing|teams?|tools?|buildings?)\\b)',
  '(can|could|would|will|do|are) you .*(on ?site|remote|remotely|hybrid|in office) (work|jobs?|roles?|positions?|schedule|days?|\\d)|(remote|hybrid|on ?site) (role|job|position|schedule) (suit|work for) you',
  '(can|could|would|will|do|are) you .*(work|working) (on ?site|remote|remotely|hybrid)',
  // When
  'when (can|could|would|will|are) you (be )?(able to |available to |free to |ready to )?(start|join|begin)( us| work| working| full time)?( (in|at|on|with|for|if)\\b.*)?$',
  'you (open to|ok with|okay with|fine with) (hybrid|remote|on ?site)$',
  'how (soon|quickly|fast) (can|could|would|will|are) you (be )?(able to |available to )?(start|join|begin)',
  '(can|could|would|will) you (be able to )?(start|join|begin)( us| work| working)? ((in|on) (january|february|march|april|may|june|july|august|september|october|november|december|\\w+ (weeks?|months?|days?)|monday)|immediately|asap|right away|tomorrow|next|this|within)',
  '(what is|whats) your ((earliest|available|possible|preferred) )*start date|(what is|whats|have|long is) (an? |your )?notice period|how much notice|you (be )?available (immediately|to start|to join|now|from|for (work|hire))',
  // Leaving, and why I'm looking
  'why (are|r) (you|u) (still |already |now )*(looking|searching|job hunting|open to|interviewing|applying)',
  'you (thinking (of|about) |planning (on|to) |want to |wanting to |considering |looking to )*(leaving|leave|quit|quitting) (fpl|florida power|your (current )?(company|employer|job|role))',
].map((phrase) => new RegExp(`(^| )(${phrase})`));
/** Who formally employs me is on the resume only, so that is where these go. Whole phrases again, for the same reason. */
const EMPLOYER = new RegExp(`(^| )(${[
  'you (an? )?(contractor|consultant|contract (employee|worker)|direct (hire|employee))\\b(?! (form|data))',
  'you (currently )?(on|under) (an? |the )?contract',
  'you (formally |legally |directly )?(employed|hired|paid) (directly|formally|legally|through|by|via)',
  'you (work|working|employed|hired|with|are) (through|via|for|with) (an? |the |your )?(staffing |consulting |contracting |recruiting )?(agency|vendor|middleman|contractor|staffing (firm|company))(?= (or|at|for|right|now)\\b|$)',
  '(staffing|consulting|contracting|recruiting|which|what|your) (agency|vendor) (are you|do you work|employs|pays|hired|placed)',
  'your employer or (your )?client',
  'who (employs you|is your (actual |real |current |legal )?employer)',
  'insight ?global',
  '(fpl|florida power( and)?( light)?) (your (actual |real )?(employer|client)|(directly )?(employ|pay|hire) you)',
  'you (an? )?(actual |real |permanent |full time |fpl )*(employee|contractor|vendor|fte)( (of|at|for)\\b|$)',
  'you (permanent|full time|fte|temporary)( (at|with|for)\\b.*)?$',
  '(directly for|direct with|directly by) (fpl|florida power)|for (fpl|florida power( and)?( light)?) directly',
  '(contractor|contract|fte) or (an? )?(fte|full time|permanent|employee|contractor|contract)',
].join('|')})`);
/** One word on its own can only be about me. */
const BARE_EMPLOYER = /^(contractor|contract|fte|full time employee)$/;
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

const EMPLOYER_REPLY = {
  text: `My resume has the formal details. For anything it doesn’t cover, email me: ${bio.email}`,
  links: [LINKS.resume, LINKS.email],
};

/**
 * Who wrote the code. Left to itself the AI claimed I wrote every line alone, and my public commits
 * credit Claude, so this is the answer. Phrases about my work, not about AI inside a project.
 */
const AI_TOOL = '(ai|an? ai|chat ?gpt|gpt|claude( code)?|copilot|cursor|gemini|llms?|ai (coding )?(tools?|assistants?))';
const MY_CODE = '(all |all of |most of |any of )?((the )?code (for|in|behind|of) )?(your|this|these|those) (own )?(\\w+ )?(code|projects?|work|apps?|site|website|portfolio|repos?)';
const AUTHORSHIP = new RegExp(`(^| )(${[
  `you (really |actually |personally )?(write|wrote|code|coded|build|built|make|made|do|did) (${MY_CODE}|it all|everything|this|these|those|them|it) (all )?(yourself|by yourself|by hand|alone|on your own|with ${AI_TOOL})`,
  `${AI_TOOL} (really |actually |just )?(write|wrote|writes|written|generate|generated|build|built|code|coded|make|made|do|did) (${MY_CODE}|everything|it all|all of it)`,
  `you (ever )?(use|used|using) ${AI_TOOL} (to|for|when|while) (help )?(you )?(write|writing|code|coding|build|building|program|programming|develop|developing)`,
  `your (code|projects?|work) (is |are |was |were )?(all |just |mostly )?(ai|chatgpt|gpt|claude) (generated|written|made)`,
  'you (just )?vibe ?cod(e|ed|ing)',
].join('|')})`);
const AUTHORSHIP_REPLY = {
  text: `I use AI coding tools, mostly Claude, and many of my public commits credit it. I decide what gets built and what ships. InvestIQ was a team project. To go through any of the code with me, email me: ${bio.email}`,
  links: [{ label: 'See my GitHub', href: bio.github }, LINKS.email],
};

/** The words "FPL" and "current job" also turn up in questions about everything else I've done. */
const NOW = '(fpl|florida power( and)?( light)?|(your |the |this )?current (job|role|work|company|employer|position))';
const BEFORE_NOW = new RegExp(`\\b(before|prior to) (you )?((joining|joined|starting|started|working|at) )*${NOW}\\b`);
const BESIDES_NOW = new RegExp(`\\bprojects?\\b.* (besides|outside( of)?|other than|apart from|aside from) (work at |your work at )?${NOW}\\b`);

const byQuestion = (question) => INTENTS.find((item) => item.question === question).reply;
export const aboutMe = byQuestion('Tell me about yourself');

/** Lowercase words only, so "What’s your job?" and "whats your job" are the same question, and "FP&L" is "FPL". */
const tidy = (text) => text.toLowerCase().replace(/['’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().replace(/\bf ?p l\b/g, 'fpl');
const OPENER = /^((hi|hey|hello|ok|okay|so|and|please)( there| prasanna)? |((can|could|would) you )?(please )?(tell|show|give) me (more )?(about )?)+/;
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
    links: [thing.link, thing.live && { label: 'Open the live app', href: thing.live }, thing.code && { label: 'Code on GitHub', href: thing.code }].filter(Boolean),
  };
}

/** A written reply, or null when only the AI can answer. */
export function instantAnswer(question) {
  const whole = tidy(question);
  const core = whole.replace(OPENER, '').replace(CLOSER, '');
  const intent = INTENTS.find((item) => tidy(item.question) === whole || item.pattern.test(whole) || item.pattern.test(core));
  if (intent) return intent.reply;
  if (isAboutTerms(whole)) return TERMS_REPLY;
  if (EMPLOYER.test(whole) || BARE_EMPLOYER.test(whole)) return EMPLOYER_REPLY;
  if (AUTHORSHIP.test(whole)) return AUTHORSHIP_REPLY;
  if (BEFORE_NOW.test(whole)) return byQuestion('Where have you worked?');
  if (BESIDES_NOW.test(whole)) return byQuestion('Show me your best projects');
  if (CURRENT_JOB.test(whole)) return byQuestion('What do you do now?');
  return thingReply(core) ?? skillReply(core);
}

export const SUGGESTIONS = ['What do you do now?', 'Show me your best projects', 'Are you open to new roles?', 'What do you do for fun?'];
export const HERO_SUGGESTIONS = SUGGESTIONS.slice(0, 3);
/** Typed into the empty dock one after another, to show what it is for. Each has a written answer. */
export const EXAMPLES = ['What do you do now?', 'Are you open to new roles?', 'Show me your best projects', 'Have you used Spark?', 'How do I reach you?'];
