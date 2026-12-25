/**
 * Runs after `vite build`. GitHub Pages only returns 200 for files that exist, so this writes
 * dist/<route>/index.html for every route, each with its own title, description and canonical.
 * Also generates dist/sitemap.xml from the same list, so the two can't drift.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalUrl, routeMeta } from '../src/config/routeMeta.js';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const template = await readFile(join(dist, 'index.html'), 'utf8');

const escape = (text) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function swap(html, pattern, value) {
  if (!pattern.test(html)) throw new Error(`build-pages: index.html has no match for ${pattern}`);
  return html.replace(pattern, (_, before, after) => `${before}${escape(value)}${after}`);
}

const metaTag = (attr, name) => new RegExp(`(<meta\\s+${attr}="${name}"\\s+content=")[^"]*(")`);

function render(path, { title, description }) {
  let html = swap(template, /(<title>)[^<]*(<\/title>)/, title);
  html = swap(html, metaTag('name', 'description'), description);
  html = swap(html, /(<link rel="canonical" href=")[^"]*(")/, canonicalUrl(path));
  html = swap(html, metaTag('property', 'og:title'), title);
  html = swap(html, metaTag('property', 'og:description'), description);
  html = swap(html, metaTag('property', 'og:url'), canonicalUrl(path));
  html = swap(html, metaTag('name', 'twitter:title'), title);
  return swap(html, metaTag('name', 'twitter:description'), description);
}

for (const [path, meta] of Object.entries(routeMeta)) {
  const file = join(dist, path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, render(path, meta));
}

const today = new Date().toISOString().slice(0, 10);
const urls = Object.keys(routeMeta)
  .map((path) => `  <url>\n    <loc>${canonicalUrl(path)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
  .join('\n');
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);

// Finder leaves these in public/, and the deploy ships dotfiles.
await rm(join(dist, '.DS_Store'), { force: true });

console.log(`build-pages: wrote ${Object.keys(routeMeta).length} pages and sitemap.xml`);
