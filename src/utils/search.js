import { caseStudies, homeId } from '../data/caseStudies.js';
import { certifications, education, experience } from '../data/experience.js';
import { projects } from '../data/projects.js';

/**
 * Words people search for that the page copy phrases differently ("both rankings" is RAG with
 * hybrid search). Each was checked against that project's repo or the resume bullet on 2026-12-24.
 */
const ALSO = {
  'sec-filing-intelligence': 'RAG, RAGAS evaluation, MMR retrieval, Python, GitHub Actions',
  ragbase: 'RAG, hybrid search, reciprocal rank fusion, PostgreSQL, GitHub Actions',
  'market-research-copilot': 'ETL, pandas, data modeling, Python, SQL',
  'codelens-ai': 'PostgreSQL, Docker, GitHub Actions',
  'home-8': 'TypeScript, Supabase',
  'incident-room': 'React',
  'home-4': 'pandas, NumPy, classification',
  'home-7': 'classification',
  'exp-1': 'data modeling, PostgreSQL, Docker',
  'exp-4': 'ETL, query optimization, data quality',
};
const also = (id) => (ALSO[id] ? [`Uses ${ALSO[id]}`] : []);

/** One searchable record per thing on the page. `target` is the element id to jump to. */
const RECORDS = [
  ...caseStudies.map((item) => ({
    target: homeId(item),
    name: item.title,
    lines: [
      item.summary,
      item.teaser,
      item.demoIntro,
      item.scores?.label,
      item.stack.join(', '),
      ...item.lanes.flatMap((lane) => lane.steps.flat().map((step) => `${step.name}: ${step.note}`)),
      ...item.sections.flatMap((section) => [...section.body, ...(section.results ?? []).map((result) => `${result.value} ${result.text}`)]),
      ...also(item.slug),
    ].filter(Boolean),
  })),
  ...projects.map((item) => ({
    target: `p-${item.id}`,
    name: item.title,
    lines: [item.description, item.tags.join(', '), item.award, ...also(item.id)].filter(Boolean),
  })),
  ...experience.map((item) => ({
    target: `x-${item.id}`,
    name: `${item.role}, ${item.company}`,
    lines: [item.summary, ...item.points, ...also(item.id)].filter(Boolean),
  })),
  ...education.map((item) => ({
    target: `x-${item.id}`,
    name: item.degree,
    lines: [item.institution, item.distinction, item.extra].filter(Boolean),
  })),
  ...certifications.map((item) => ({
    target: 'certs',
    name: `${item.title} ${item.subtitle}`,
    lines: [item.detail].filter(Boolean),
  })),
];

export const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Whole words only, so "R" doesn't match every line, or the R in "R&D". One-letter terms are case-sensitive too.
 * Captures the character before the word, then the word. (Safari before 16.4 has no lookbehind.)
 */
export const matcher = (term) =>
  new RegExp(`(^|[^A-Za-z0-9])(${escapeRegExp(term)})(?!&?[A-Za-z0-9])`, term.length === 1 ? '' : 'i');

export function search(term) {
  const pattern = matcher(term);
  return RECORDS.map((record) => {
    const lines = record.lines.filter((line) => pattern.test(line));
    return lines.length || pattern.test(record.name) ? { ...record, lines } : null;
  }).filter(Boolean);
}

/** What to search for when a skill's label isn't the word people would write. */
const TERMS = {
  'ETL / ELT': 'ETL',
  'Apache Spark': 'Spark',
  'Apache Airflow': 'Airflow',
  'Delta Lake / Unity Catalog': 'Delta',
  'Lakehouse Architecture': 'Lakehouse',
  'Data Quality Validation': 'data quality',
  'Model Evaluation': 'ROC-AUC',
  'DeepFace & MediaPipe': 'DeepFace',
  'Databricks Lakebase': 'Lakebase',
};
export const termFor = (skill) => TERMS[skill] ?? skill;
