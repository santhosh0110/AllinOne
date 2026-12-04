import { getToolById } from '../../config/tool-registry.js';
import { resolvePath } from '../router.js';
import { isFavorite, toggleFavorite } from '../favorites.js';
import { recordRecentTool } from '../recent-tools.js';
import { shareToolUrl } from '../utils/clipboard.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from './tool-card.js';

export function mountToolShell(toolId, { exampleText = '', steps = [], disclaimer = '' } = {}) {
  const tool = getToolById(toolId);
  if (!tool) return null;

  recordRecentTool(tool.id);

  const headerHost = document.getElementById('tool-header');
  if (headerHost) {
    clearEl(headerHost);
    const fav = isFavorite(tool.id);

    const favBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      'aria-pressed': fav ? 'true' : 'false',
      onClick: () => {
        const { added } = toggleFavorite(tool.id);
        favBtn.setAttribute('aria-pressed', added ? 'true' : 'false');
        clearEl(favBtn);
        favBtn.append(
          icon('Star', { size: 16 }),
          el('span', { textContent: added ? 'Favorited' : 'Add to Favorites' })
        );
        showToast(added ? `Added ${tool.name} to Favorites` : `Removed ${tool.name} from Favorites`);
      }
    }, [
      icon('Star', { size: 16 }),
      el('span', { textContent: fav ? 'Favorited' : 'Add to Favorites' })
    ]);

    const shareBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      onClick: () => shareToolUrl({
        title: `${tool.name} — EverydayKit`,
        text: tool.description,
        url: window.location.href
      })
    }, [
      icon('Share2', { size: 16 }),
      el('span', { textContent: 'Share' })
    ]);

    const backCategoryUrl = `${resolvePath('pages/all-tools.html')}?sector=${encodeURIComponent(tool.sectorId || tool.category)}`;
    const backBtn = el('a', {
      href: backCategoryUrl,
      class: 'btn btn-ghost btn-sm'
    }, [
      icon('ArrowLeft', { size: 16 }),
      el('span', { textContent: 'Back to Category' })
    ]);

    const breadcrumbs = el('nav', { class: 'breadcrumbs', 'aria-label': 'Breadcrumb' }, [
      el('a', { href: resolvePath('index.html'), textContent: 'Home' }),
      icon('ChevronRight', { size: 14 }),
      el('a', {
        href: backCategoryUrl,
        textContent: tool.categoryLabel
      }),
      icon('ChevronRight', { size: 14 }),
      el('span', { 'aria-current': 'page', textContent: tool.name })
    ]);

    const offlineBadge = el('span', {
      class: 'badge badge-accent',
      title: 'Runs 100% locally in your browser (works offline once cached)'
    }, [
      icon('ShieldCheck', { size: 14 }),
      el('span', { textContent: 'Offline Ready' })
    ]);

    headerHost.appendChild(
      el('div', { class: 'container' }, [
        breadcrumbs,
        el('div', { class: 'tool-title-row' }, [
          el('div', {}, [
            el('h1', { class: 'tool-page-title', textContent: tool.name }),
            el('p', { class: 'tool-page-desc', textContent: tool.description })
          ]),
          el('div', { class: 'tool-header-actions' }, [offlineBadge, backBtn, favBtn, shareBtn])
        ])
      ])
    );
  }

  const infoHost = document.getElementById('tool-info');
  if (infoHost) {
    clearEl(infoHost);

    const howToCard = el('div', { class: 'card prose-card' }, [
      el('h2', { textContent: 'How to Use' }),
      el('ol', { class: 'steps-list' },
        (steps.length ? steps : [
          'Enter or paste your values into the input fields above.',
          'Adjust any options or units as needed.',
          'Review the instant results, then copy, clear, or download your output.'
        ]).map((step) => el('li', { textContent: step }))
      ),
      exampleText
        ? el('div', { class: 'alert alert-info' }, [
            icon('Info', { size: 18 }),
            el('div', {}, [
              el('strong', { textContent: 'Example: ' }),
              el('span', { textContent: exampleText })
            ])
          ])
        : null,
      disclaimer
        ? el('div', { class: 'alert alert-warning' }, [
            icon('AlertCircle', { size: 18 }),
            el('span', { textContent: disclaimer })
          ])
        : null
    ]);

    const privacyCard = el('div', { class: 'card prose-card' }, [
      el('h2', { textContent: 'Privacy Guarantee' }),
      el('p', {
        textContent: 'This tool runs 100% locally in your browser using client-side JavaScript. Your inputs are never uploaded to external servers or logged.'
      }),
      el('a', {
        href: resolvePath('pages/privacy.html'),
        class: 'btn btn-secondary btn-sm',
        textContent: 'Read Privacy Policy'
      })
    ]);

    infoHost.appendChild(
      el('div', { class: 'container tool-info-grid' }, [howToCard, privacyCard])
    );
  }

  const relatedHost = document.getElementById('related-tools');
  if (relatedHost) {
    clearEl(relatedHost);
    const relatedTools = (tool.related || [])
      .map((id) => getToolById(id))
      .filter(Boolean);

    if (relatedTools.length > 0) {
      relatedHost.appendChild(
        el('div', { class: 'container' }, [
          el('div', { class: 'section-header' }, [
            el('div', {}, [
              el('h2', { class: 'section-title', textContent: 'Related Tools' }),
              el('p', { class: 'section-subtitle', textContent: 'More free utilities you might find helpful right now.' })
            ])
          ]),
          el('div', { class: 'grid grid-3' }, relatedTools.map((rt) => createToolCard(rt)))
        ])
      );
    }
  }

  return tool;
}

export function createErrorBanner(message = '') {
  return el('div', {
    class: 'alert alert-error',
    role: 'alert',
    'aria-live': 'assertive',
    hidden: !message
  }, [
    icon('AlertCircle', { size: 18 }),
    el('span', { class: 'error-text', textContent: message })
  ]);
}

export function setErrorBanner(banner, message) {
  if (!banner) return;
  const span = banner.querySelector('.error-text');
  if (span) span.textContent = message || '';
  banner.hidden = !message;
}
