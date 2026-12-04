import { SITE_CONFIG } from '../../config/site-config.js';
import { PUBLIC_TOOLS, getPopularTools } from '../../config/tool-registry.js';
import { resolvePath } from '../router.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export function mountFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  clearEl(host);

  const popular = getPopularTools().slice(0, 6);

  const brandCol = el('div', {}, [
    el('a', { href: resolvePath('index.html'), class: 'brand-link' }, [
      el('span', { class: 'brand-mark' }, icon('Sparkles', { size: 17 })),
      el('span', { textContent: SITE_CONFIG.name })
    ]),
    el('p', {
      class: 'section-subtitle',
      textContent: `Free, fast, privacy-first utility workspace with ${PUBLIC_TOOLS.length} browser-local tools. Zero accounts, zero paywalls.`
    })
  ]);

  const sectionsCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: 'Sections' }),
    el('ul', { class: 'footer-links' }, [
      el('li', {}, el('a', { href: resolvePath('pages/calculators.html'), textContent: 'Calculators (16 Categories)' })),
      el('li', {}, el('a', { href: resolvePath('pages/converters.html'), textContent: 'Converters' })),
      el('li', {}, el('a', { href: resolvePath('pages/document-tools.html'), textContent: 'Document Tools' })),
      el('li', {}, el('a', { href: resolvePath('pages/business-tools.html'), textContent: 'Business Tools' })),
      el('li', {}, el('a', { href: resolvePath('pages/productivity.html'), textContent: 'Productivity' })),
      el('li', {}, el('a', { href: resolvePath('pages/all-tools.html'), textContent: `All ${PUBLIC_TOOLS.length} Live Tools` }))
    ])
  ]);

  const popularCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: 'Popular Tools' }),
    el('ul', { class: 'footer-links' },
      popular.map((tool) =>
        el('li', {}, el('a', { href: resolvePath(tool.path), textContent: tool.name }))
      )
    )
  ]);

  const infoCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: 'EverydayKit' }),
    el('ul', { class: 'footer-links' }, [
      el('li', {}, el('a', { href: resolvePath('pages/favorites.html'), textContent: 'Favorites & Recent' })),
      el('li', {}, el('a', { href: resolvePath('pages/about.html'), textContent: 'About' })),
      el('li', {}, el('a', { href: resolvePath('pages/privacy.html'), textContent: 'Privacy Policy' })),
      el('li', {}, el('a', { href: resolvePath('pages/contact.html'), textContent: 'Contact & Feedback' })),
      el('li', {}, el('a', { href: resolvePath('pages/support.html'), textContent: 'Support Us (Optional)' }))
    ])
  ]);

  const bottom = el('div', { class: 'footer-bottom' }, [
    el('p', { textContent: `© ${SITE_CONFIG.copyrightYear} ${SITE_CONFIG.name}. Local-first browser processing.` }),
    el('div', { class: 'footer-shortcuts' }, [
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: 'Ctrl+K' }), 'Global Search']),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: '/' }), 'Quick Filter']),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: 'Shift+T' }), 'Theme'])
    ])
  ]);

  host.appendChild(
    el('div', { class: 'container' }, [
      el('div', { class: 'footer-grid' }, [brandCol, sectionsCol, popularCol, infoCol]),
      bottom
    ])
  );
}
