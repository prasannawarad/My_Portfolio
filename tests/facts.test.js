/** The AI has its own copy of the facts (worker/src/prompt.js). These fail when it falls behind the site. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { interests } from '../src/data/about.js';
import { caseStudies } from '../src/data/caseStudies.js';
import { bio, certifications, education, experience } from '../src/data/experience.js';
import { projects } from '../src/data/projects.js';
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

test('the AI knows every hobby', () => {
  interests.flatMap((item) => item.name.split(/, | and /)).forEach(knows);
});
