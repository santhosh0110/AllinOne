import { getToolById } from '../../config/tool-registry.js';
import { getFavoriteIds, clearFavorites } from '../favorites.js';
import { getRecentTools, clearRecentTools } from '../recent-tools.js';
import { resolvePath } from '../router.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from '../components/tool-card.js';

export function initFavoritesPage() {
  const favGrid = document.getElementById('fav-tools-grid');
  const recentGrid = document.getElementById('recent-list-grid');
  const clearFavBtn = document.getElementById('clear-favs-btn');
  const clearRecentBtn = document.getElementById('clear-recent-page-btn');

  function renderFavs() {
    if (!favGrid) return;
    clearEl(favGrid);
    const favTools = getFavoriteIds().map((id) => getToolById(id)).filter(Boolean);
    if (favTools.length === 0) {
      favGrid.appendChild(
        el('div', { class: 'empty-state col-span-full' }, [
          icon('Star', { size: 32 }),
          el('div', { class: 'empty-state-title', textContent: 'No favorites saved yet' }),
          el('p', { class: 'form-hint', textContent: 'Click the star icon on any tool card or tool page to pin it here.' }),
          el('a', {
            href: resolvePath('pages/all-tools.html'),
            class: 'btn btn-primary btn-sm mt-4',
            textContent: 'Browse All Tools'
          })
        ])
      );
      return;
    }
    favTools.forEach((tool) => favGrid.appendChild(createToolCard(tool)));
  }

  function renderRecent() {
    if (!recentGrid) return;
    clearEl(recentGrid);
    const recent = getRecentTools().map((r) => getToolById(r.id)).filter(Boolean);
    if (recent.length === 0) {
      recentGrid.appendChild(
        el('div', { class: 'empty-state col-span-full' }, [
          icon('Clock', { size: 32 }),
          el('div', { class: 'empty-state-title', textContent: 'No recently used tools' }),
          el('p', { class: 'form-hint', textContent: 'Tools you open will appear here for quick access.' })
        ])
      );
      return;
    }
    recent.forEach((tool) => recentGrid.appendChild(createToolCard(tool)));
  }

  if (clearFavBtn) {
    clearFavBtn.addEventListener('click', () => {
      clearFavorites();
      renderFavs();
      showToast('Favorites cleared');
    });
  }

  if (clearRecentBtn) {
    clearRecentBtn.addEventListener('click', () => {
      clearRecentTools();
      renderRecent();
      showToast('Recent history cleared');
    });
  }

  window.addEventListener('everydaykit:favorites-changed', renderFavs);
  renderFavs();
  renderRecent();
}
