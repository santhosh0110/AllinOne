import { resolvePath } from '../router.js';
import { el } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c !== null && c !== undefined) node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

function buildSchematicSvg(variant = 'generic', accent = '#10B981') {
  if (variant === 'compress') {
    return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 85, y: 10, width: 90, height: 22, rx: 4, fill: 'none', stroke: 'currentColor', 'stroke-opacity': '0.35' }),
      svgEl('text', { x: 130, y: 25, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '11', 'font-family': 'monospace', 'text-decoration': 'line-through', opacity: '0.7' }, '12.4 MB'),
      svgEl('text', { x: 130, y: 48, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '13', opacity: '0.8' }, '↓'),
      svgEl('rect', { x: 78, y: 54, width: 104, height: 26, rx: 5, fill: accent, stroke: '#0B1220', 'stroke-width': '1.5' }),
      svgEl('text', { x: 130, y: 71, 'text-anchor': 'middle', fill: '#0B1220', 'font-size': '12', 'font-weight': 'bold', 'font-family': 'monospace' }, '3.2 MB')
    ]);
  }
  if (variant === 'merge') {
    return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 26, y: 20, width: 34, height: 48, rx: 4, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 35, y: 38, fill: '#E2E8F0', 'font-size': '10', 'font-family': 'monospace' }, '1'),
      svgEl('text', { x: 70, y: 48, fill: 'currentColor', 'font-size': '14' }, '+'),
      svgEl('rect', { x: 84, y: 20, width: 34, height: 48, rx: 4, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 93, y: 38, fill: '#E2E8F0', 'font-size': '10', 'font-family': 'monospace' }, '2'),
      svgEl('text', { x: 128, y: 48, fill: 'currentColor', 'font-size': '14' }, '+'),
      svgEl('rect', { x: 142, y: 20, width: 34, height: 48, rx: 4, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 151, y: 38, fill: '#E2E8F0', 'font-size': '10', 'font-family': 'monospace' }, '3'),
      svgEl('text', { x: 184, y: 48, fill: 'currentColor', 'font-size': '13' }, '→'),
      svgEl('rect', { x: 198, y: 16, width: 42, height: 56, rx: 5, fill: '#E0F2FE', stroke: '#0B1220', 'stroke-width': '1.5' }),
      svgEl('text', { x: 208, y: 36, fill: '#0B1220', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace' }, 'PDF')
    ]);
  }
  if (variant === 'pages') {
    return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 64, y: 18, width: 34, height: 48, rx: 4, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 73, y: 36, fill: '#E2E8F0', 'font-size': '10', 'font-family': 'monospace' }, '1'),
      svgEl('rect', { x: 106, y: 24, width: 48, height: 34, rx: 4, fill: accent, stroke: '#0B1220', 'stroke-width': '1.5' }),
      svgEl('text', { x: 126, y: 45, fill: '#0B1220', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace' }, '2'),
      svgEl('rect', { x: 162, y: 18, width: 34, height: 48, rx: 4, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 171, y: 36, fill: '#E2E8F0', 'font-size': '10', 'font-family': 'monospace' }, '3')
    ]);
  }
  if (variant === 'resize') {
    return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 30, y: 14, width: 88, height: 60, rx: 5, fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 3', 'stroke-width': '1.5' }),
      svgEl('text', { x: 74, y: 48, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '10', 'font-family': 'monospace' }, '1920×1080'),
      svgEl('text', { x: 136, y: 48, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '14' }, '→'),
      svgEl('rect', { x: 158, y: 24, width: 68, height: 42, rx: 5, fill: accent, stroke: '#0B1220', 'stroke-width': '1.5' }),
      svgEl('text', { x: 192, y: 49, 'text-anchor': 'middle', fill: '#0B1220', 'font-size': '10', 'font-weight': 'bold', 'font-family': 'monospace' }, '800×600')
    ]);
  }
  if (variant === 'convert') {
    return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
      svgEl('rect', { x: 38, y: 22, width: 68, height: 44, rx: 6, fill: '#0F172A', stroke: 'currentColor', 'stroke-opacity': '0.5' }),
      svgEl('text', { x: 72, y: 48, 'text-anchor': 'middle', fill: '#E2E8F0', 'font-size': '11', 'font-weight': 'bold', 'font-family': 'monospace' }, 'INPUT'),
      svgEl('text', { x: 130, y: 49, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': '16' }, '⇄'),
      svgEl('rect', { x: 154, y: 22, width: 68, height: 44, rx: 6, fill: accent, stroke: '#0B1220', 'stroke-width': '1.5' }),
      svgEl('text', { x: 188, y: 48, 'text-anchor': 'middle', fill: '#0B1220', 'font-size': '11', 'font-weight': 'bold', 'font-family': 'monospace' }, 'EXPORT')
    ]);
  }
  // Document / Calculation studio card
  return svgEl('svg', { viewBox: '0 0 260 90', 'aria-hidden': 'true' }, [
    svgEl('rect', { x: 52, y: 12, width: 156, height: 66, rx: 6, fill: '#F0F7FA', stroke: '#0B1220', 'stroke-width': '1.5' }),
    svgEl('rect', { x: 64, y: 22, width: 52, height: 8, rx: 2, fill: accent }),
    svgEl('rect', { x: 64, y: 38, width: 130, height: 5, rx: 2, fill: '#0B1220', opacity: '0.25' }),
    svgEl('rect', { x: 64, y: 49, width: 108, height: 5, rx: 2, fill: '#0B1220', opacity: '0.25' }),
    svgEl('rect', { x: 64, y: 60, width: 72, height: 6, rx: 2, fill: '#0B1220', opacity: '0.7' })
  ]);
}

export function createFeaturedPreviewCard(tool, { categoryName = 'FEATURED', variant = 'generic', accent = '#10B981' } = {}) {
  return el('a', {
    href: resolvePath(tool.path),
    class: 'featured-schematic-card'
  }, [
    el('div', { class: 'featured-schematic-head' }, [
      el('span', { textContent: categoryName }),
      el('span', { textContent: 'FEATURED' })
    ]),
    el('div', { class: 'featured-schematic-canvas' }, buildSchematicSvg(variant, accent)),
    el('div', { class: 'featured-schematic-body' }, [
      el('div', { class: 'featured-schematic-title-row' }, [
        el('span', { class: 'tool-icon-box' }, icon(tool.icon, { size: 18 })),
        el('h3', { class: 'tool-card-title', textContent: tool.name })
      ]),
      el('p', { class: 'tool-card-desc', textContent: tool.description }),
      el('div', { class: 'featured-schematic-foot', textContent: 'OPEN →' })
    ])
  ]);
}
