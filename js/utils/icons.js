import * as Lucide from '../../assets/vendor/lucide.esm.js';

/**
 * Render a Lucide icon as an accessible decorative SVG element (or labeled if ariaLabel provided).
 */
export function icon(name, { size = 20, className = '', ariaLabel = '' } = {}) {
  const iconNode = Lucide[name] || Lucide.Wrench;
  if (!iconNode || typeof Lucide.createElement !== 'function') {
    const fallback = document.createElement('span');
    fallback.setAttribute('aria-hidden', 'true');
    return fallback;
  }
  const svg = Lucide.createElement(iconNode, {
    width: String(size),
    height: String(size),
    'stroke-width': '2',
    class: className ? `lucide-icon ${className}` : 'lucide-icon'
  });
  if (ariaLabel) {
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', ariaLabel);
  } else {
    svg.setAttribute('aria-hidden', 'true');
  }
  return svg;
}
