import {
  CALCULATOR_CATEGORIES,
  getAllCalculators,
  getCalculatorCategoryById,
  getCalculatorsForCategory
} from '../../config/calculator-categories.js';
import { getToolById } from '../../config/tool-registry.js';
import { getFavoriteIds } from '../favorites.js';
import { getRecentTools, clearRecentTools } from '../recent-tools.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from '../components/tool-card.js';

async function animateCards(container) {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !container) return;
  const cards = container.querySelectorAll('.card');
  if (!cards.length) return;
  try {
    const { gsap } = await import('../../assets/vendor/gsap.esm.js');
    gsap.fromTo(cards, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.24, stagger: 0.02, ease: 'power2.out', clearProps: 'transform,opacity' });
  } catch {
    // Progressive enhancement
  }
}

export function initCalculatorsPage() {
  const allCalcs = getAllCalculators();
  const calcIdSet = new Set(allCalcs.map((c) => c.id));

  const searchInput = document.getElementById('calc-search-input');
  const chipsHost = document.getElementById('calc-category-chips');
  const statusEl = document.getElementById('calc-results-count');
  const gridHost = document.getElementById('calc-tools-grid');
  const catCardsHost = document.getElementById('calc-categories-grid');
  const popularHost = document.getElementById('calc-popular-grid');
  const recentAddedHost = document.getElementById('calc-recent-added-grid');
  const recentUsedSection = document.getElementById('calc-recent-used-section');
  const recentUsedHost = document.getElementById('calc-recent-used-grid');
  const clearRecentBtn = document.getElementById('calc-clear-recent-btn');
  const favHost = document.getElementById('calc-favorites-grid');

  if (!gridHost) return;

  const params = new URLSearchParams(window.location.search);
  const initialCat = params.get('cat') || 'all';
  let activeCat = getCalculatorCategoryById(initialCat) ? initialCat : 'all';

  function syncUrl() {
    const url = new URL(window.location.href);
    if (activeCat === 'all') url.searchParams.delete('cat');
    else url.searchParams.set('cat', activeCat);
    window.history.replaceState({}, '', url);
  }

  function renderChips() {
    if (!chipsHost) return;
    clearEl(chipsHost);
    const items = [{ id: 'all', name: `All Calculators (${allCalcs.length})` }, ...CALCULATOR_CATEGORIES];
    for (const item of items) {
      chipsHost.appendChild(
        el('button', {
          type: 'button',
          class: 'chip',
          'aria-pressed': activeCat === item.id ? 'true' : 'false',
          textContent: item.id === 'all' ? item.name : `${item.name} (${item.toolIds.length})`,
          onClick: () => {
            activeCat = item.id;
            syncUrl();
            renderChips();
            renderGrid(true);
          }
        })
      );
    }
  }

  function renderGrid(animate = false) {
    clearEl(gridHost);
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const baseList = activeCat === 'all' ? allCalcs : getCalculatorsForCategory(activeCat).map((t) => ({
      ...t,
      calcCategoryName: getCalculatorCategoryById(activeCat)?.name || t.categoryLabel
    }));

    const matches = q
      ? baseList.filter((t) =>
          [t.name, t.description, t.calcCategoryName, t.categoryLabel, ...(t.tags || []), ...(t.keywords || [])]
            .join(' ')
            .toLowerCase()
            .includes(q)
        )
      : baseList;

    if (statusEl) {
      const scope = activeCat === 'all' ? 'All 16 Categories' : (getCalculatorCategoryById(activeCat)?.name || 'Selected');
      statusEl.textContent = `Showing ${matches.length} ${matches.length === 1 ? 'calculator' : 'calculators'} in ${scope}.`;
    }

    if (matches.length === 0) {
      gridHost.appendChild(
        el('div', { class: 'empty-state col-span-full' }, [
          icon('Search', { size: 28 }),
          el('div', { class: 'empty-state-title', textContent: 'No matching calculators' }),
          el('p', { class: 'form-hint', textContent: 'Try clearing the search query or switching to All Calculators.' }),
          el('button', {
            type: 'button',
            class: 'btn btn-secondary btn-sm mt-4',
            textContent: 'Reset Filters',
            onClick: () => {
              if (searchInput) searchInput.value = '';
              activeCat = 'all';
              syncUrl();
              renderChips();
              renderGrid();
            }
          })
        ])
      );
      return;
    }

    matches.forEach((tool) => {
      const displayTool = activeCat !== 'all'
        ? { ...tool, categoryLabel: getCalculatorCategoryById(activeCat)?.name || tool.categoryLabel }
        : tool;
      gridHost.appendChild(createToolCard(displayTool));
    });
    if (animate) animateCards(gridHost);
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => renderGrid(false));
  }

  // 16 Calculator Category Cards
  if (catCardsHost) {
    clearEl(catCardsHost);
    for (const cat of CALCULATOR_CATEGORIES) {
      catCardsHost.appendChild(
        el('article', { class: 'card card-interactive category-card' }, [
          el('div', { class: 'category-card-head' }, [
            el('div', { class: 'tool-icon-box' }, icon(cat.icon, { size: 20 })),
            el('span', { class: 'badge badge-accent mono-num', textContent: `${cat.toolIds.length} calculators` })
          ]),
          el('h3', { class: 'tool-card-title' },
            el('a', {
              href: `#calc-directory`,
              class: 'tool-card-link',
              textContent: cat.name,
              onClick: (e) => {
                e.preventDefault();
                activeCat = cat.id;
                syncUrl();
                renderChips();
                renderGrid(true);
                const dirEl = document.getElementById('calc-directory');
                if (dirEl) dirEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            })
          ),
          el('p', { class: 'tool-card-desc', textContent: cat.description })
        ])
      );
    }
  }

  // Popular Calculators
  if (popularHost) {
    clearEl(popularHost);
    allCalcs.filter((c) => c.popular).slice(0, 8).forEach((t) => popularHost.appendChild(createToolCard(t)));
  }

  // Recently Added Calculators
  if (recentAddedHost) {
    clearEl(recentAddedHost);
    [...allCalcs]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 8)
      .forEach((t) => recentAddedHost.appendChild(createToolCard(t)));
  }

  // Recently Used Calculators
  function renderRecentUsed() {
    if (!recentUsedSection || !recentUsedHost) return;
    const recent = getRecentTools()
      .map((r) => getToolById(r.id))
      .filter((t) => t && calcIdSet.has(t.id));
    if (recent.length === 0) {
      recentUsedSection.hidden = true;
      return;
    }
    recentUsedSection.hidden = false;
    clearEl(recentUsedHost);
    recent.slice(0, 4).forEach((t) => recentUsedHost.appendChild(createToolCard(t)));
  }

  if (clearRecentBtn) {
    clearRecentBtn.addEventListener('click', () => {
      clearRecentTools();
      renderRecentUsed();
      showToast('Recently used history cleared');
    });
  }
  window.addEventListener('everydaykit:recent-changed', renderRecentUsed);
  renderRecentUsed();

  // Favorite Calculators
  function renderFavs() {
    if (!favHost) return;
    clearEl(favHost);
    const favs = getFavoriteIds()
      .map((id) => getToolById(id))
      .filter((t) => t && calcIdSet.has(t.id));
    if (favs.length === 0) {
      favHost.appendChild(
        el('div', { class: 'empty-state col-span-full' }, [
          icon('Star', { size: 24 }),
          el('div', { class: 'empty-state-title', textContent: 'No favorite calculators pinned yet' }),
          el('p', { class: 'form-hint', textContent: 'Click the star icon on any calculator card to pin it here for one-click access.' })
        ])
      );
      return;
    }
    favs.forEach((t) => favHost.appendChild(createToolCard(t)));
  }

  window.addEventListener('everydaykit:favorites-changed', renderFavs);
  renderFavs();

  renderChips();
  renderGrid(false);
}
