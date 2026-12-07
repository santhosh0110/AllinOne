import { SITE_CONFIG } from '../../config/site-config.js';
import { PUBLIC_TOOLS, getPopularTools } from '../../config/tool-registry.js';
import { resolvePath } from '../router.js';
import { t } from '../i18n/i18n.js';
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
      textContent: t('footerBrandDesc', { count: PUBLIC_TOOLS.length })
    })
  ]);

  const sectionsCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: t('footerSections') }),
    el('ul', { class: 'footer-links' }, [
      el('li', {}, el('a', { href: resolvePath('pages/calculators.html'), textContent: t('navCalculators') })),
      el('li', {}, el('a', { href: resolvePath('pages/converters.html'), textContent: t('navConverters') })),
      el('li', {}, el('a', { href: resolvePath('pages/document-tools.html'), textContent: t('navDocumentTools') })),
      el('li', {}, el('a', { href: resolvePath('pages/pdf-tools.html'), textContent: t('navPdfTools') })),
      el('li', {}, el('a', { href: resolvePath('pages/image-tools.html'), textContent: t('navImageTools') })),
      el('li', {}, el('a', { href: resolvePath('pages/business-tools.html'), textContent: t('navBusinessTools') })),
      el('li', {}, el('a', { href: resolvePath('pages/productivity.html'), textContent: t('navProductivity') })),
      el('li', {}, el('a', { href: resolvePath('pages/all-tools.html'), textContent: t('navAllTools') }))
    ])
  ]);

  const popularCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: t('footerPopular') }),
    el('ul', { class: 'footer-links' },
      popular.map((tool) =>
        el('li', {}, el('a', { href: resolvePath(tool.path), textContent: tool.name }))
      )
    )
  ]);

  const infoCol = el('div', {}, [
    el('h2', { class: 'footer-heading', textContent: SITE_CONFIG.name }),
    el('ul', { class: 'footer-links' }, [
      el('li', {}, el('a', { href: resolvePath('pages/favorites.html'), textContent: t('navFavorites') })),
      el('li', {}, el('a', { href: resolvePath('pages/settings.html'), textContent: t('navSettingsFull') })),
      el('li', {}, el('a', { href: resolvePath('pages/sponsors.html'), textContent: t('navSponsors') })),
      el('li', {}, el('a', { href: resolvePath('pages/about.html'), textContent: 'About' })),
      el('li', {}, el('a', { href: resolvePath('pages/privacy.html'), textContent: 'Privacy Policy' })),
      el('li', {}, el('a', { href: resolvePath('pages/contact.html'), textContent: 'Contact & Feedback' })),
      el('li', {}, el('a', { href: resolvePath('pages/support.html'), textContent: t('navSupport') }))
    ])
  ]);

  const bottom = el('div', { class: 'footer-bottom' }, [
    el('p', {}, [
      el('span', { textContent: t('footerCopyright', { year: SITE_CONFIG.copyrightYear, name: SITE_CONFIG.name }) }),
      el('span', { id: 'footer-live-users', class: 'mono-num', textContent: t('liveLocalUser', { count: 1 }) })
    ]),
    el('div', { class: 'footer-shortcuts' }, [
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: 'Ctrl+K' }), t('footerGlobalSearch')]),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: '/' }), t('footerQuickFilter')]),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: 'Shift+T' }), t('footerTheme')])
    ])
  ]);

  host.appendChild(
    el('div', { class: 'container' }, [
      el('div', { class: 'footer-grid' }, [brandCol, sectionsCol, popularCol, infoCol]),
      bottom
    ])
  );
}
