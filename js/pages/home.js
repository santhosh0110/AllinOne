import {
  SECTORS,
  PUBLIC_TOOLS,
  getToolById,
  getPopularTools
} from '../../config/tool-registry.js';
import { CALCULATOR_CATEGORIES } from '../../config/calculator-categories.js';
import { getSectionTools } from '../../config/section-collections.js';
import { openSearchModal } from '../search.js';
import { mountCompactSearchToolbar } from '../components/compact-search.js';
import { mountUniversalDropZone } from '../../shared/universal-drop/universal-drop.js';
import { getRecentFiles, clearRecentFiles } from '../recent-files.js';
import { getFavoriteIds } from '../favorites.js';
import { formatFileSize } from '../../shared/file-engine/file-engine.js';
import { resolvePath } from '../router.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from '../components/tool-card.js';
import { initHero3D } from '../hero-3d.js';

const QUICK_ACTION_ITEMS = [
  { id: 'image-resizer', label: 'Image Resizer', tone: 'tone-image' },
  { id: 'image-compressor', label: 'Image Compressor', tone: 'tone-image' },
  { id: 'image-format-converter', label: 'Image Converter', tone: 'tone-image' },
  { id: 'merge-pdf', label: 'Merge PDFs', tone: 'tone-pdf' },
  { id: 'split-pdf', label: 'Split PDFs', tone: 'tone-pdf' },
  { id: 'compress-pdf', label: 'Compress PDF', tone: 'tone-pdf' },
  { id: 'json-to-csv-converter', label: 'JSON to CSV', tone: 'tone-data' },
  { id: 'json-formatter', label: 'JSON Formatter', tone: 'tone-dev' },
  { id: 'password-generator', label: 'Password Gen', tone: 'tone-dev' },
  { id: 'invoice-creator', label: 'Invoice Creator', tone: 'tone-doc' },
  { id: 'zip-archive-creator', label: 'ZIP Packager', tone: 'tone-file' },
  { id: 'word-counter', label: 'Word Counter', tone: 'tone-text' }
];

const CURATED_TOP_10_IDS = [
  'merge-pdf',
  'compress-pdf',
  'image-resizer',
  'image-compressor',
  'image-format-converter',
  'split-pdf',
  'json-formatter',
  'invoice-creator',
  'resume-builder',
  'regex-tester'
];

export async function initHomePage() {
  // 1. Hero Lazy 3D & GSAP Entrance
  initHero3D(document.getElementById('hero-visual'));

  const heroPaletteBtn = document.getElementById('hero-palette-btn');
  if (heroPaletteBtn) {
    heroPaletteBtn.addEventListener('click', openSearchModal);
  }

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    try {
      const { gsap } = await import('../../assets/vendor/gsap.esm.js');
      gsap.from('.hero-stagger', {
        y: 14,
        opacity: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform,opacity'
      });
    } catch {
      // Progressive enhancement
    }
  }

  // 2. Universal Compact Single-Row Search Toolbar
  const toolbarHost = document.getElementById('home-compact-search');
  const resultsGrid = document.getElementById('home-search-results');
  const resultsStatus = document.getElementById('home-search-status');

  const activeSectorsWithTools = SECTORS.filter((s) =>
    PUBLIC_TOOLS.some((t) => t.sectorId === s.id)
  );

  // 1b. Universal Drop Zone + Quick Actions + Recent Files + Pinned Favorites + Most Used Leaderboard
  const dropHost = document.getElementById('home-universal-drop');
  const recentFilesHost = document.getElementById('home-recent-files');
  const clearRecentBtn = document.getElementById('home-clear-recent-files');
  const pinnedFavHost = document.getElementById('home-pinned-favorites');

  function renderRecentFiles() {
    if (!recentFilesHost) return;
    clearEl(recentFilesHost);
    const items = getRecentFiles();
    if (clearRecentBtn) clearRecentBtn.hidden = items.length === 0;
    if (items.length === 0) {
      recentFilesHost.appendChild(el('strong', { textContent: 'NOTHING HERE YET' }));
      recentFilesHost.appendChild(el('p', {
        class: 'form-hint',
        textContent: 'Files you drop or test show up here so you can reopen matching tools quickly. Only file names & sizes stay in this browser.'
      }));
      return;
    }
    for (const item of items.slice(0, 4)) {
      recentFilesHost.appendChild(el('div', { class: 'recent-file-row' }, [
        el('div', { class: 'recent-file-meta' }, [
          el('span', { class: 'badge', textContent: item.kind }),
          el('span', { class: 'recent-file-name', textContent: item.name }),
          item.sizeBytes ? el('span', { class: 'form-hint mono-num', textContent: formatFileSize(item.sizeBytes) }) : null
        ]),
        item.toolPath
          ? el('a', { href: resolvePath(item.toolPath), class: 'btn btn-secondary btn-sm', textContent: item.toolName || 'Open' })
          : null
      ]));
    }
  }

  function renderPinnedFavorites() {
    if (!pinnedFavHost) return;
    clearEl(pinnedFavHost);
    const favTools = getFavoriteIds().map((id) => getToolById(id)).filter(Boolean);
    if (favTools.length === 0) {
      pinnedFavHost.appendChild(el('div', { class: 'mb-1' }, icon('Star', { size: 20 })));
      pinnedFavHost.appendChild(el('strong', { textContent: 'PIN YOUR FAVORITES' }));
      pinnedFavHost.appendChild(el('p', {
        class: 'form-hint',
        textContent: 'Click the star icon on any tool card to pin it here. Saved locally in this browser.'
      }));
      return;
    }
    for (const t of favTools.slice(0, 4)) {
      pinnedFavHost.appendChild(el('div', { class: 'recent-file-row' }, [
        el('div', { class: 'recent-file-meta' }, [
          icon(t.icon, { size: 15 }),
          el('span', { class: 'recent-file-name', textContent: t.name })
        ]),
        el('a', { href: resolvePath(t.path), class: 'btn btn-secondary btn-sm', textContent: 'Open' })
      ]));
    }
  }

  if (clearRecentBtn) {
    clearRecentBtn.addEventListener('click', () => {
      clearRecentFiles();
      renderRecentFiles();
    });
  }
  window.addEventListener('everydaykit:recent-files-changed', renderRecentFiles);
  window.addEventListener('everydaykit:favorites-changed', renderPinnedFavorites);

  if (dropHost) {
    mountUniversalDropZone(dropHost, { onDetected: renderRecentFiles });
  }
  renderRecentFiles();
  renderPinnedFavorites();

  const quickActionsHost = document.getElementById('home-quick-actions');
  if (quickActionsHost) {
    clearEl(quickActionsHost);
    for (const qa of QUICK_ACTION_ITEMS) {
      const tool = getToolById(qa.id);
      if (!tool) continue;
      quickActionsHost.appendChild(
        el('a', { href: resolvePath(tool.path), class: 'quick-action-tile' }, [
          el('span', { class: `quick-action-icon ${qa.tone}`, 'aria-hidden': 'true' }, icon(tool.icon, { size: 17 })),
          el('span', { textContent: qa.label })
        ])
      );
    }
  }

  const leaderboardHost = document.getElementById('home-most-used-leaderboard');
  if (leaderboardHost) {
    clearEl(leaderboardHost);
    CURATED_TOP_10_IDS.forEach((id, idx) => {
      const tool = getToolById(id);
      if (!tool) return;
      leaderboardHost.appendChild(
        el('a', { href: resolvePath(tool.path), class: 'leaderboard-item' }, [
          el('span', { class: 'leaderboard-rank', textContent: String(idx + 1).padStart(2, '0') }),
          el('span', { class: 'tool-icon-box' }, icon(tool.icon, { size: 17 })),
          el('div', {}, [
            el('div', { class: 'leaderboard-name', textContent: tool.name }),
            el('div', { class: 'leaderboard-cat', textContent: tool.categoryLabel })
          ])
        ])
      );
    });
  }

  if (toolbarHost && resultsGrid) {
    mountCompactSearchToolbar({
      toolbarHost,
      resultsGrid,
      statusEl: resultsStatus,
      tools: PUBLIC_TOOLS,
      placeholder: `Search ${PUBLIC_TOOLS.length} tools by name, keyword, or format (e.g. merge pdf, csv, resize, invoice)...`,
      collapsedMaxCards: 8,
      pageSize: 24
    });
  }

  // 3. Popular Tools
  const popularGrid = document.getElementById('popular-tools-grid');
  if (popularGrid) {
    clearEl(popularGrid);
    getPopularTools().slice(0, 8).forEach((tool) => popularGrid.appendChild(createToolCard(tool)));
  }

  // 4. Calculator Categories (all 16 categories)
  const calcCatsGrid = document.getElementById('home-calc-categories-grid');
  if (calcCatsGrid) {
    clearEl(calcCatsGrid);
    CALCULATOR_CATEGORIES.forEach((cat) => {
      calcCatsGrid.appendChild(
        el('article', { class: 'card card-interactive category-card' }, [
          el('div', { class: 'category-card-head' }, [
            el('div', { class: 'tool-icon-box' }, icon(cat.icon, { size: 20 })),
            el('span', { class: 'badge badge-accent mono-num', textContent: `${cat.toolIds.length} tools` })
          ]),
          el('h3', { class: 'tool-card-title' },
            el('a', {
              href: `${resolvePath('pages/calculators.html')}?cat=${encodeURIComponent(cat.id)}`,
              class: 'tool-card-link',
              textContent: cat.name
            })
          ),
          el('p', { class: 'tool-card-desc', textContent: cat.description })
        ])
      );
    });
  }

  // 5. Document Generators
  const docsGrid = document.getElementById('home-documents-grid');
  if (docsGrid) {
    clearEl(docsGrid);
    getSectionTools('document-tools').slice(0, 8).forEach((tool) => docsGrid.appendChild(createToolCard(tool)));
  }

  // 6. Business Utilities
  const businessGrid = document.getElementById('home-business-grid');
  if (businessGrid) {
    clearEl(businessGrid);
    getSectionTools('business-tools').slice(0, 8).forEach((tool) => businessGrid.appendChild(createToolCard(tool)));
  }

  // 7. Productivity Tools
  const productivityGrid = document.getElementById('home-productivity-grid');
  if (productivityGrid) {
    clearEl(productivityGrid);
    getSectionTools('productivity').slice(0, 8).forEach((tool) => productivityGrid.appendChild(createToolCard(tool)));
  }

  // 8. Recently Added Tools
  const recentAddedGrid = document.getElementById('home-recent-added-grid');
  if (recentAddedGrid) {
    clearEl(recentAddedGrid);
    [...PUBLIC_TOOLS]
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
      .slice(0, 8)
      .forEach((tool) => recentAddedGrid.appendChild(createToolCard(tool)));
  }

  // 9. Browse All Categories (all populated sectors)
  const categoriesGrid = document.getElementById('categories-grid');
  if (categoriesGrid) {
    clearEl(categoriesGrid);
    activeSectorsWithTools.forEach((sec) => {
      const count = PUBLIC_TOOLS.filter((t) => t.sectorId === sec.id).length;
      categoriesGrid.appendChild(
        el('article', { class: 'card card-interactive category-card' }, [
          el('div', { class: 'category-card-head' }, [
            el('div', { class: 'tool-icon-box' }, icon(sec.icon, { size: 20 })),
            el('span', { class: 'badge badge-accent mono-num', textContent: `${count} tools` })
          ]),
          el('h3', { class: 'tool-card-title' },
            el('a', {
              href: `${resolvePath('pages/all-tools.html')}?sector=${encodeURIComponent(sec.id)}`,
              class: 'tool-card-link',
              textContent: sec.name
            })
          ),
          el('p', { class: 'tool-card-desc', textContent: sec.description })
        ])
      );
    });
  }

  // Sync favorite stars across all homepage sections when toggled
  window.addEventListener('everydaykit:favorites-changed', () => {
    const favSet = new Set(getFavoriteIds());
    document.querySelectorAll('.tool-card').forEach((card) => {
      const id = card.dataset.toolId;
      const btn = card.querySelector('.fav-toggle');
      if (id && btn) {
        btn.setAttribute('aria-pressed', favSet.has(id) ? 'true' : 'false');
      }
    });
  });
}
