/**
 * Root-relative path & route helper for static MPA hosting (root or subpath like GitHub Pages).
 */
export function getRootPrefix() {
  if (typeof document === 'undefined') return '.';
  return document.documentElement.getAttribute('data-root') || '.';
}

export function resolvePath(relativePath) {
  const clean = String(relativePath || '').replace(/^\/+/, '');
  const root = getRootPrefix().replace(/\/+$/, '');
  if (!clean) return root === '.' ? './' : `${root}/`;
  return `${root}/${clean}`;
}

export function getCurrentPagePath() {
  if (typeof window === 'undefined') return '';
  return window.location.pathname;
}
