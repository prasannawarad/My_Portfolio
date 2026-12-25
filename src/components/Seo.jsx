import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { canonicalUrl, normalizePath, NOT_FOUND_META, routeMeta } from '../config/routeMeta.js';

const set = (selector, attribute, value) => document.head.querySelector(selector)?.setAttribute(attribute, value);

/**
 * Updates the tags already in index.html on client-side navigation. It edits them in place on
 * purpose: adding a second set left every page with two canonicals, one pointing at the homepage.
 */
function Seo() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = normalizePath(pathname);
    const { title, description } = routeMeta[path] ?? NOT_FOUND_META;
    const url = canonicalUrl(path);

    document.title = title;
    set('meta[name="description"]', 'content', description);
    set('link[rel="canonical"]', 'href', url);
    set('meta[property="og:title"]', 'content', title);
    set('meta[property="og:description"]', 'content', description);
    set('meta[property="og:url"]', 'content', url);
    set('meta[name="twitter:title"]', 'content', title);
    set('meta[name="twitter:description"]', 'content', description);
  }, [pathname]);

  return null;
}

export default Seo;
