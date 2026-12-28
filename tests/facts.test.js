/** The AI has its own copy of the facts (worker/src/prompt.js). These fail when it falls behind the site. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { interests } from '../src/data/about.js';
import { caseStudies, isLive } from '../src/data/caseStudies.js';
import { bio, certifications, education, experience } from '../src/data/experience.js';
import { projects } from '../src/data/projects.js';
import { QUESTIONS, TOWERS } from '../src/figures/library.js';
import { SYSTEM_PROMPT } from '../worker/src/prompt.js';

const knows = (text) => assert.ok(SYSTEM_PROMPT.toLowerCase().includes(text.toLowerCase()), `the prompt doesn't mention "${text}"`);
const everyProject = [...caseStudies, ...projects];
const paragraphOn = (title) => SYSTEM_PROMPT.split('\n').find((line) => line.startsWith(title)) ?? '';

test('the AI knows every job, degree, certificate and way to get in touch', () => {
  [bio.email, bio.phone, bio.linkedin, bio.github, bio.location].forEach(knows);
  experience.flatMap((job) => job.company.replace('The ', '').split(', for ')).forEach(knows);
  experience.filter((job) => job.team).forEach((job) => knows(job.team));
  education.forEach((degree) => { knows(degree.institution); knows(degree.gpa.split('/')[0]); });
  certifications.forEach((item) => knows(item.subtitle));
});

test('the AI knows every number shown for a job', () => {
  const numbers = experience.flatMap((job) => job.results ?? []).map((result) => result.value.replace(/[−<+]/g, '').replace(' min', ''));
  numbers.forEach(knows);
});

test('the AI knows every project and where its code is', () => {
  for (const item of everyProject) {
    const paragraph = paragraphOn(item.title);
    assert.ok(paragraph, `no paragraph starts with "${item.title}"`);
    const url = item.codeUrl ?? item.projectUrl;
    assert.ok(paragraph.toLowerCase().includes(`[${url.split('/').at(-1).toLowerCase()}]`), `${item.title}: wrong or missing repo name`);
  }
});

test('the site and the AI agree about which demos are down', () => {
  for (const item of everyProject.filter((project) => project.liveUrl)) {
    const paragraph = paragraphOn(item.title);
    assert.equal(paragraph.includes('Demo offline'), Boolean(item.demoOffline), item.title);
    assert.equal(paragraph.includes(new URL(item.liveUrl).host), !item.demoOffline, item.title);
  }
});

test('the AI’s list of live projects is the site’s', () => {
  const listed = paragraphOn('Live to try now: ').match(/: (.+?)\. /)[1].split(', ');
  assert.deepEqual(listed.sort(), everyProject.filter(isLive).map((item) => item.title).sort());
});

test('the search figure shows the passages it says it does', () => {
  assert.equal(TOWERS.reduce((sum, tower) => sum + tower.letters.length, 0), 1934);
  for (const { label, one, each } of QUESTIONS) {
    assert.equal(one.length, 5, label);
    assert.ok(each.length <= 8, label);
    for (const [ticker, position] of [...one, ...each]) assert.ok(TOWERS.find((tower) => tower.ticker === ticker).letters[position], `${label}: ${ticker} ${position}`);
  }
  const from = (hits, ticker) => hits.filter(([where]) => where === ticker).length;
  const [china, research, buybacks] = QUESTIONS;
  assert.deepEqual([from(china.one, 'NVDA'), new Set(china.one.map(([where]) => where)).size, new Set(china.each.map(([where]) => where)).size], [4, 2, 8]);
  assert.deepEqual([from(research.one, 'TSLA'), from(research.each, 'AAPL'), from(research.each, 'MSFT')], [2, 3, 3]);
  assert.deepEqual([new Set(buybacks.one.map(([where]) => where)).size, new Set(buybacks.each.map(([where]) => where)).size], [4, 8]);
});

test('the AI knows every hobby', () => {
  interests.flatMap((item) => item.name.split(/, | and /)).forEach(knows);
});
