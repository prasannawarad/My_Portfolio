/**
 * Title + description for every public URL. Two consumers, so keep this file free of JSX and
 * asset imports, and keep the `.js` extensions (Node needs them):
 *   - src/components/Seo.jsx          updates the tags on client-side navigation
 *   - scripts/build-pages.mjs         writes one static HTML file per route at build time
 */
import { caseStudies } from '../data/caseStudies.js';

export const SITE_URL = 'https://prasannawarad.com';

export const HOME_META = {
  title: 'Prasanna Warad, Software Developer and Data & AI Engineer',
  description:
    'Software developer at FPL, and a data and AI engineer in West Palm Beach. I build software, data pipelines, and the AI that runs on them. Open to new roles.',
};

export const NOT_FOUND_META = {
  title: 'Page not found: Prasanna Warad',
  description: HOME_META.description,
};

export const routeMeta = {
  '/': HOME_META,
  '/projects': {
    title: 'Projects by Prasanna Warad',
    description:
      'Four systems explained in detail (SEC Filing Intelligence, Market Research Copilot, RAGBase and CodeLens AI), plus more software, data and AI projects.',
  },
  '/experience': {
    title: 'Experience: Prasanna Warad',
    description:
      'Software development at FPL (Florida Power & Light), AI engineering at Cloud BC Labs, and data engineering at HCLTech for Dollar General.',
  },
  '/about': {
    title: 'About Prasanna Warad',
    description: 'From power to data to AI. How I work, and what I do away from it.',
  },
  '/contact': {
    title: 'Contact Prasanna Warad',
    description: 'Email, LinkedIn, GitHub and phone for Prasanna Warad, data and AI engineer.',
  },
  '/resume': {
    title: 'Resume: Prasanna Warad',
    description: 'View or download the resume of Prasanna Warad, data and AI engineer.',
  },
  ...Object.fromEntries(
    caseStudies.map((study) => [
      `/work/${study.slug}`,
      { title: `${study.title}: case study by Prasanna Warad`, description: study.summary },
    ]),
  ),
};

/** `/resume/` and `/resume` are the same page: GitHub Pages redirects to the trailing slash. */
export const normalizePath = (pathname) => pathname.replace(/\/+$/, '') || '/';

/** Matches the URL GitHub Pages actually serves, so the canonical never points at a redirect. */
export const canonicalUrl = (path) => (path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}/`);
