import { resolvePath } from '../router.js';
import { isFavorite, toggleFavorite } from '../favorites.js';
import { t } from '../i18n/i18n.js';
import { el, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export function createToolCard(tool) {
  const fav = isFavorite(tool.id);

  const favBtn = el('button', {
    type: 'button',
    class: 'fav-toggle',
    'aria-pressed': fav ? 'true' : 'false',
    'aria-label': fav ? `${t('toolFavorited')}: ${tool.name}` : `${t('toolAddFav')}: ${tool.name}`,
    title: fav ? t('toolFavorited') : t('toolAddFav'),
    onClick: (e) => {
      e.preventDefault();
      e.stopPropagation();
      const { added } = toggleFavorite(tool.id);
      favBtn.setAttribute('aria-pressed', added ? 'true' : 'false');
      favBtn.setAttribute('aria-label', added ? `${t('toolFavorited')}: ${tool.name}` : `${t('toolAddFav')}: ${tool.name}`);
      window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
        detail: { name: added ? 'favorite_added' : 'favorite_removed', props: { toolId: tool.id } }
      }));
      showToast(added ? `${t('toolFavorited')}: ${tool.name}` : `${tool.name}`);
    }
  }, icon('Star', { size: 16 }));

  const titleLink = el('a', {
    href: resolvePath(tool.path),
    class: 'tool-card-link',
    textContent: tool.name
  });

  const tags = Array.isArray(tool.tags) ? tool.tags.slice(0, 3) : [];

  return el('article', { class: 'card card-interactive tool-card', dataset: { toolId: tool.id } }, [
    el('div', { class: 'tool-card-top' }, [
      el('div', { class: 'tool-icon-box' }, icon(tool.icon, { size: 20 })),
      el('div', { class: 'tool-action-bar' }, [
        tool.popular
          ? el('span', { class: 'badge badge-trending', title: t('badgePopular') }, [
              icon('Flame', { size: 12 }),
              el('span', { textContent: t('badgePopular') })
            ])
          : (tool.trending
              ? el('span', { class: 'badge badge-accent', title: t('badgeTrending') }, [
                  icon('TrendingUp', { size: 12 }),
                  el('span', { textContent: t('badgeTrending') })
                ])
              : null),
        favBtn
      ])
    ]),
    el('h3', { class: 'tool-card-title' }, titleLink),
    el('p', { class: 'tool-card-desc', textContent: tool.description }),
    tags.length > 0
      ? el('div', { class: 'tool-card-tags' }, tags.map((tag) => el('span', { class: 'tag-pill', textContent: `#${tag}` })))
      : null,
    el('div', { class: 'tool-card-meta' }, [
      el('span', { class: 'badge', textContent: tool.categoryLabel }),
      el('span', { class: 'hero-trust-item' }, [
        t('cardOpen'),
        icon('ArrowRight', { size: 14 })
      ])
    ])
  ]);
}

export function createToolCardSkeletons(count = 4) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push(
      el('div', { class: 'card skeleton-card', 'aria-hidden': 'true' }, [
        el('div', { class: 'skeleton skeleton-icon' }),
        el('div', { class: 'skeleton skeleton-line-short' }),
        el('div', { class: 'skeleton skeleton-line' }),
        el('div', { class: 'skeleton skeleton-line' })
      ])
    );
  }
  return list;
}
