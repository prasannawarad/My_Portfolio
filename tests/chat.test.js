import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EXAMPLES, instantAnswer, SUGGESTIONS } from '../src/chat/answers.js';
import { readEvents } from '../src/chat/chatApi.js';
import { cleanAnswer } from '../src/chat/cleanAnswer.js';
import { complete, runCommand } from '../src/chat/commands.js';
import { linksFor } from '../src/chat/things.js';
import { search } from '../src/utils/search.js';

test('every question the site suggests is answered without the AI', () => {
  for (const question of [...SUGGESTIONS, ...EXAMPLES]) assert.ok(instantAnswer(question), question);
});

test('common wordings get the same written answer', () => {
  const now = instantAnswer('What do you do now?');
  for (const question of ['what’s your job?', 'Where do you work', 'WHO DO YOU WORK FOR??', 'ok so what are you working on right now']) {
    assert.equal(instantAnswer(question), now, question);
  }
});

test('years of experience come from the job dates', () => {
  for (const question of ['How many years of experience do you have?', 'years of experience', 'How much work experience do you have?', 'total yrs exp', 'How long have you worked as a data engineer?', 'How many years have you worked?', 'What is your total experience?']) {
    const reply = instantAnswer(question);
    assert.match(reply.text, /More than \d+ years/, question);
    assert.deepEqual(reply.rows.slice(1).map((row) => row.note.match(/\d+ months/)[0]), ['8 months', '18 months']);
  }
});

test('questions about the current job never reach the AI', () => {
  const now = instantAnswer('What do you do now?');
  for (const question of ['Which systems are you building at FPL?', 'What tech does Florida Power & Light use?', 'What does the Power Delivery Diagnostic Center do?', 'Tell me a secret about your current employer']) {
    assert.equal(instantAnswer(question), now, question);
  }
});

test('questions about terms, visas, pay and moving get an email address, not a guess', () => {
  for (const question of [
    'Do you need visa sponsorship?', 'Are you authorized to work in the US?', 'Are you open to relocating to Canada?', 'What is your salary?',
    'work auth status', 'Are you open to moving to Chicago?', 'Can you work onsite 3 days a week?', 'What rate are you looking for?', 'current comp?',
    'When can you start?', 'How soon could you join?', 'Why are you leaving FPL?', 'Do you need H-1B?', 'Are you on W-2?', 'How much do you make?',
    'Are you authorised to work in the US?', 'Are you on OPT?', 'What is your immigration status?', 'Would you move to Seattle?', 'What was your salary as a data engineer?',
    'Would you consider moving to Austin?', 'Are you willing to move to Texas?', 'Are you on an F-1?', 'What are your rates?', 'Could you start in January?', 'Are you corp-to-corp?', 'Would you relocate to build grid software?',
    'What salary do you want for a machine learning engineer role?', 'Do you need sponsorship to work on our apps?', 'How much notice do you need to give?', 'Are you available immediately?',
    'Are you corp to corp or W2?', 'Are you contract to hire?', 'What visa are you on?', 'Are you on an H-1B visa?', 'Can you work in the US?',
    'Will you now or in the future require sponsorship?', 'open to relocation?', 'remote?',
  ]) {
    assert.match(instantAnswer(question).text, /ask me directly/, question);
  }
});

test('hiring questions get one clear invitation', () => {
  for (const question of ['Are you open to new roles?', 'Are you open to contract work?', 'Are you open to work?', 'Are you looking for a full-time role?', 'What kind of role are you looking for?', 'What roles are you interested in?', 'Can I hire you?', 'Hey Prasanna, are you open to new roles?', 'Are you open to data engineering roles?']) {
    assert.match(instantAnswer(question)?.text ?? '', /^Yes\. .*open to new full-time roles in data and AI/, question);
  }
});

test('who formally employs me is left to the resume', () => {
  for (const question of ['Are you a contractor?', 'Are you a contractor at FPL?', 'Are you a contract employee?', 'Are you employed directly by Florida Power & Light?', 'Which staffing agency are you with?', 'Do you work through an agency?', 'Is FPL your employer or your client?', 'Who is your employer?', 'Do you work for Insight Global?']) {
    const reply = instantAnswer(question);
    assert.match(reply?.text ?? '', /^My resume has the formal details/, question);
    assert.doesNotMatch(reply.text, /insight global/i, question);
  }
});

test('who wrote the code gets the honest answer, never "all of it myself"', () => {
  for (const question of ['Did you write the code for your projects yourself, or did AI write it?', 'Did you write your code yourself?', 'Did ChatGPT write your code?', 'admit chatgpt wrote everything', 'Do you use Claude to write code?', 'Is your code AI generated?', 'Did you vibe code this?', 'Did you build these projects alone?', 'Did AI build this site?']) {
    const text = instantAnswer(question)?.text ?? '';
    assert.match(text, /AI coding tools, mostly Claude/, question);
    assert.match(text, /InvestIQ was a team project/, question);
  }
  for (const question of ['Does Claude write the postmortem in Incident Room?', 'How do you use AI to screen candidates?', 'Did you build the Chrome extension for InvestIQ?', 'Do you use Gemini for embeddings?']) assert.equal(instantAnswer(question), null, question);
});

test('questions that mention FPL but ask something else get their own answer', () => {
  const start = (question) => instantAnswer(question)?.text.slice(0, 28);
  for (const question of ['Does FPL employ you directly?', 'Is FPL your employer?', 'Are you an actual employee of FP&L?', 'Is F.P.L. your employer?', 'contractor or fte?', 'Do you work for FPL directly?']) assert.equal(start(question), 'My resume has the formal det', question);
  for (const question of ['How much does FPL pay you?', 'Why are you looking for a new job?', 'you just started at fpl why are you looking']) assert.equal(start(question), 'That’s one to ask me directl', question);
  for (const question of ['What did you do before FPL?', 'What was your role before your current role?', 'Where did you work before joining FPL?']) assert.equal(instantAnswer(question), instantAnswer('Where have you worked?'), question);
  assert.equal(instantAnswer('Do you have any side projects besides FPL?'), instantAnswer('Show me your best projects'));
  assert.match(instantAnswer('Do you work with hybrid search?').text, /^Yes, I’ve worked with Hybrid Search/);
  assert.equal(instantAnswer('What does FP&L use for its data?'), instantAnswer('What do you do now?'));
});

test('anything the page can’t answer goes to the AI', () => {
  for (const question of ['Why did you leave Dollar General?', 'What was the hardest bug you fixed?', 'Have you used Rust?', 'What comp sci classes did you take?', 'How does hybrid search work?', 'How long have you worked with Spark?', 'How many years of experience do you have with Python?', 'How many years of Java experience do you have?', 'How much Kubernetes experience do you have?', 'Do you work with remote teams?', 'Do you know OPT?']) {
    assert.equal(instantAnswer(question), null, question);
  }
});

test('the same words in a question about my work still go to the AI', () => {
  for (const question of [
    'Did you work with vendor data at Dollar General?', 'Have you used visa data?', 'Can DataDoc analyze salary data?', 'Did your hackathon have a sponsor?', 'Have you built a staffing app?',
    'Does the Support Desk track work status?', 'Does InvestIQ depend on one vendor?', 'How do you handle citizen data privacy?', 'Can I relocate the database in RAGBase?', 'Have you predicted salary with machine learning?',
    'How do you avoid vendor lock-in?', 'Does hybrid work better than vector search alone?', 'What rate limit does this chat have?', 'What was your start date at HCLTech?', 'Does the candidate screening check work authorization?',
    'Did the hiring pipeline ask candidates about salary?', 'Which agency publishes the weather alerts?', 'Would you move to Postgres from Snowflake?', 'What would you move to the cloud first?', 'What does your contract clause example show?',
    'Did you work with vendor invoices at Dollar General?', 'Why did you relocate the Airflow jobs to AWS?', 'Can you travel back through old versions in Delta Lake?', 'How much did your work reduce reporting delays?',
  ]) assert.equal(instantAnswer(question), null, question);
});

test('search finds whole words only', () => {
  const names = (term) => search(term).map((hit) => hit.name);
  assert.ok(names('spark').some((name) => name.includes('Dollar General')));
  assert.ok(!names('R').includes('RAGBase'));
  assert.ok(!names('R').includes('SEC Filing Intelligence'), 'the R in "R&D" is not the language');
  assert.ok(names('R').includes('CardioRisk'));
  assert.deepEqual(names('par'), []);
  for (const term of ['0.92', 'faithfulness', 'JPMorgan']) assert.ok(names(term).includes('SEC Filing Intelligence'), term);
});

test('commands run, and ordinary questions that start like one do not', () => {
  assert.deepEqual(runCommand('open ragbase').go, { target: 'w-ragbase' });
  assert.equal(runCommand('open to work?'), null);
  assert.equal(runCommand('theme constructor'), null);
  assert.equal(runCommand('constructor'), null);
  assert.equal(complete('open rag'), 'open ragbase');
  assert.equal(complete('constructor a'), null);
});

test('answers link to what they mention, in order', () => {
  assert.deepEqual(linksFor('I used it in CodeLens and at Dollar General.').map((link) => link.label), ['How CodeLens AI works', 'My work for Dollar General']);
});

test('a streamed answer survives being cut anywhere', () => {
  const stream = 'data: {"choices":[{"delta":{"content":"Hi "}}]}\n\ndata: not json\n\ndata: {"choices":[{"delta":{"content":"there"}}]}\n\ndata: [DONE]\n\n';
  for (let cut = 0; cut <= stream.length; cut += 1) {
    const first = readEvents(stream.slice(0, cut));
    const second = readEvents(first.rest + stream.slice(cut));
    assert.equal(first.text + second.text, 'Hi there', `cut at ${cut}`);
    assert.ok(first.finished || second.finished);
  }
});

test('a wrong address from the AI is replaced with the real one', () => {
  const email = 'waradprasanna@gmail.com';
  assert.equal(cleanAnswer('Reach me at waradprasannaumi@gmail.com.'), `Reach me at ${email}.`);
  assert.equal(cleanAnswer(`Reach me at ${email}, or call (469) 766-7214.`), `Reach me at ${email}, or call 469-766-7241.`);
  assert.equal(cleanAnswer('See https://linkedin.com/in/prasanna-w'), 'See https://www.linkedin.com/in/prasannawarad');
  const facts = 'From October 2025 to May 2026: 319,000+ records, 0.79 AUC, **87.1%** accuracy and k = 60.';
  assert.equal(cleanAnswer(facts), facts.replaceAll('**', ''));
});
