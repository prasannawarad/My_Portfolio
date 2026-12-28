import { monthsIn } from '../utils/dates.js';

export const bio = {
  name: 'Prasanna Kailash Warad',
  shortName: 'Prasanna Warad',
  headline: 'I build software, data pipelines, and the AI that runs on them.',
  now: 'Software developer at FPL (Florida Power & Light), and a data and AI engineer. I build new power delivery apps around a lot of electrical data, and I’m open to what’s next.',
  location: 'West Palm Beach, Florida',
  /** Shown on the first screen after the years of experience: what a recruiter looks for first. */
  facts: ['MS, UT Dallas', 'Python, SQL, Spark, React'],
  summary:
    'I’m a software developer at FPL, and a data and AI engineer. Before this I built an AI hiring system at Cloud BC Labs, and worked on data pipelines for Dollar General.',
  phone: '469-766-7241',
  email: 'waradprasanna@gmail.com',
  linkedin: 'https://www.linkedin.com/in/prasannawarad',
  github: 'https://github.com/prasannawarad',
  siteRepo: 'https://github.com/prasannawarad/My_Portfolio',
};

/** What comes after the current job. Everywhere the site says it, it uses these words. */
export const next = {
  status: 'open to new roles',
  text: 'I’m open to new full-time roles in data and AI.',
  href: `mailto:${bio.email}?subject=${encodeURIComponent('A data or AI role')}`,
};

/**
 * `rail` is how the row is drawn on the experience timeline, which reads like a git history. Jobs done
 * for a client are written "employer, for client", which the chat relies on. `during` puts a role inside
 * the degree it was held alongside.
 */
export const experience = [
  {
    id: 'exp-0',
    rail: 'head',
    duration: '2026-11 — Present',
    company: 'FPL (Florida Power & Light)',
    team: 'Power Delivery Diagnostic Center',
    role: 'Software Developer',
    summary:
      'I build new, scalable apps for power delivery, the lines and substations that bring electricity to people. That means working with a lot of electrical data.',
    // Keep this general. No systems, projects, numbers or names.
    points: [
      'Start with the requirements, and find out what slows people down.',
      'Design and build something new that fixes it, including the logic around the data.',
      'Use AI where it helps someone make a better decision or skip routine work.',
    ],
    note: 'That’s as much as I can share publicly.',
    current: true,
    category: 'technical',
  },
  {
    id: 'exp-1',
    rail: 'trunk',
    duration: '2025-10 — 2026-05',
    company: 'Cloud BC Labs',
    place: 'Reston, VA',
    role: 'Software Engineer Intern, AI & Data Engineering',
    summary: 'Built the first version of an AI system that screens job candidates, from the job description onward. No real candidates have used it.',
    results: [
      { value: '<2 min', text: 'for the automated steps, from a new job description to the emails going out' },
      { value: '4', text: 'AI services running as one pipeline: face check, scoring, transcription and proctoring' },
      { value: '6', text: 'containers in one Docker Compose deployment, on a self-hosted server' },
    ],
    points: [
      'Automated the hand-offs with n8n and a Groq LLM: each new job description leads to role-specific questions and emails to the candidates.',
      'Connected DeepFace for identity, Groq for scoring, Whisper for transcription and MediaPipe for proctoring, with nobody moving files between them.',
      'Designed the PostgreSQL schema from scratch, so every score, flag and decision can be traced.',
      'Built the FastAPI, Flask and Node.js/Express REST APIs, with JWT sign-in, behind the React dashboard.',
    ],
    current: false,
    category: 'technical',
  },
  {
    id: 'exp-2',
    during: 'edu-1',
    duration: '2025-01 — 2025-10',
    company: 'The University of Texas at Dallas',
    role: 'Student Services & Operations Manager',
    points: [
      'Ran student services day to day, and used process tracking to make things simpler for students and smoother between teams.',
    ],
    current: false,
    category: 'leadership',
  },
  {
    id: 'exp-3',
    during: 'edu-1',
    duration: '2025-01 — 2025-09',
    company: 'UTD Infinity Lions Club',
    team: 'student organization',
    role: 'Vice President',
    points: [
      'Planned and ran the club’s events from start to finish with several student teams, to bring members in and reach the community.',
    ],
    current: false,
    category: 'leadership',
  },
  {
    id: 'exp-4',
    rail: 'fork',
    duration: '2023-02 — 2024-07',
    company: 'HCLTech, for Dollar General',
    place: 'Noida, India',
    role: 'Data Engineer',
    summary: 'Optimized the Spark and Airflow pipelines behind Dollar General’s retail analytics.',
    results: [
      { value: '−28%', text: 'reporting latency, which my partition pruning and query caching contributed to' },
      { value: '2M+', text: 'transaction records checked for errors that were skewing inventory forecasts' },
      { value: '−25%', text: 'incident response time, with help from a model I built' },
    ],
    points: [
      'Tuned the pipelines with partition pruning and query caching, across an analytics stack serving 19,000+ stores.',
      'Checked transaction records with Python and SQL anomaly detection, and fixed the data gaps that made inventory forecasts less accurate.',
      'Trained a downtime forecasting model with scikit-learn on AWS CloudWatch logs, to flag what is likely to fail before it does.',
    ],
    current: false,
    category: 'technical',
  },
];

export const technicalJobs = experience.filter((item) => item.category === 'technical');
/** Whole years in those jobs, internship included. */
export const yearsWorked = Math.floor(technicalJobs.reduce((sum, item) => sum + monthsIn(item.duration), 0) / 12);

export const education = [
  {
    id: 'edu-1',
    rail: 'merge',
    degree: 'Master of Science, Information Technology & Management',
    institution: 'The University of Texas at Dallas',
    duration: '2024-08 — 2026-05',
    distinction: 'Dean’s Excellence Scholar',
    extra: 'Graduate Certificate: Business Analytics & Data Mining',
    gpa: '3.88/4.0',
  },
  {
    id: 'edu-2',
    rail: 'root',
    degree: 'Bachelor of Engineering, Electrical',
    institution: 'Savitribai Phule Pune University',
    duration: '2018-08 — 2022-05',
    gpa: '3.80/4.0',
  },
];

export const certifications = [
  {
    id: 'cert-5',
    title: 'DataExpert.io',
    subtitle: 'AI Data Engineer',
    // `detail` is searchable but not shown on the page.
    detail:
      'One-week intensive bootcamp run by DataExpert.io Academy (Zachary Wilson), issued Aug 2026, credential DE-2026-0807. Attended all three live sessions, completed all three assignments, and delivered the capstone, covering Databricks, Lakehouse architecture, data engineering, and generative AI. The assignments and the capstone are public repos: Lakebase Support Desk (day 1), Weather Intelligence Retrieval (day 2), Weather Prediction MCP Agent (day 3), and Market Research Copilot (capstone).',
  },
  {
    id: 'cert-4',
    title: 'Snowflake',
    subtitle: 'SnowPro Platform Associate',
  },
  {
    id: 'cert-1',
    title: 'Salesforce Certified',
    subtitle: 'AI Associate',
  },
  {
    id: 'cert-2',
    title: 'KNIME Analytics',
    subtitle: 'Basic Proficiency',
  },
  {
    id: 'cert-3',
    title: 'HIPAA',
    subtitle: 'Awareness',
  },
];
