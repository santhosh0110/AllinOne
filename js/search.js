import { PUBLIC_TOOLS } from '../config/tool-registry.js';
import { rankSearchResults, buildHighlightedFragment, recordRecentSearch } from './components/compact-search.js';
import { resolvePath } from './router.js';
import { resolveTheme, toggleTheme } from './theme.js';
import { el, clearEl, showToast } from './utils/dom.js';
import { icon } from './utils/icons.js';

export function filterTools(query = '', sector = 'all', options = {}) {
  const {
    subcategory = 'all',
    view = 'all',
    sortBy = 'default',
    tools = PUBLIC_TOOLS,
    capabilities = [],
    format = 'all',
    usageCounts = null
  } = options;

  return rankSearchResults(query, tools, {
    sector,
    subcategory,
    view,
    sortBy,
    capabilities,
    format,
    usageCounts
  });
}

let modalRoot = null;
let lastFocusedElement = null;

function isTypingTarget(target) {
  if (!target) return false;
  const tag = (target.tagName || '').toLowerCase();
  return tag === 'input' || tag === 'textarea' || tag === 'select' || target.isContentEditable;
}

export function openSearchModal() {
  if (typeof document === 'undefined') return;
  if (modalRoot) return;
  lastFocusedElement = document.activeElement;

  let activeIndex = 0;
  let currentEntries = [];

  const workspaceCommands = [
    {
      kind: 'command',
      id: 'cmd-theme',
      title: `Switch to ${resolveTheme() === 'dark' ? 'Light' : 'Dark'} Theme`,
      desc: 'Toggle dark / light workspace appearance (Shift+T)',
      iconName: resolveTheme() === 'dark' ? 'Sun' : 'Moon',
      badge: 'Action',
      run: () => {
        const next = toggleTheme();
        showToast(`Switched to ${next} theme`);
      }
    },
    {
      kind: 'command',
      id: 'cmd-calculators',
      title: 'Calculators Hub (16 Categories)',
      desc: 'Browse Finance, Business, Math, Health, Construction, Electrical & more',
      iconName: 'Calculator',
      badge: 'Section',
      href: resolvePath('pages/calculators.html')
    },
    {
      kind: 'command',
      id: 'cmd-documents',
      title: 'Dynamic Document Generators',
      desc: 'Invoices, GST Invoices, Quotations, Salary Slips, Resumes, SOPs',
      iconName: 'FileSpreadsheet',
      badge: 'Section',
      href: resolvePath('pages/document-tools.html')
    },
    {
      kind: 'command',
      id: 'cmd-pdf',
      title: 'PDF Tools Workspace',
      desc: 'Merge, split, compress, watermark, number, extract, and convert PDFs',
      iconName: 'FileText',
      badge: 'Section',
      href: resolvePath('pages/pdf-tools.html')
    },
    {
      kind: 'command',
      id: 'cmd-image',
      title: 'Image Tools Studio',
      desc: 'Resize, crop, compress, remove backgrounds, and optimize SVGs',
      iconName: 'Image',
      badge: 'Section',
      href: resolvePath('pages/image-tools.html')
    },
    {
      kind: 'command',
      id: 'cmd-directory',
      title: `Browse All ${PUBLIC_TOOLS.length} Live Tools`,
      desc: 'Open full searchable directory with category, format & sort filters',
      iconName: 'Grid',
      badge: 'Page',
      href: resolvePath('pages/all-tools.html')
    },
    {
      kind: 'command',
      id: 'cmd-favorites',
      title: 'View Saved Favorites & Recent History',
      desc: 'Inspect pinned utilities stored in your browser',
      iconName: 'Star',
      badge: 'Page',
      href: resolvePath('pages/favorites.html')
    }
  ];

  const input = el('input', {
    type: 'search',
    class: 'search-modal-input',
    placeholder: 'Search tools, sectors, or type a command (e.g. invoice, JSON, dark)...',
    'aria-label': 'Command palette search',
    autocomplete: 'off'
  });

  const resultsBox = el('div', {
    class: 'search-modal-results',
    role: 'listbox',
    'aria-label': 'Command palette results'
  });

  const closeBtn = el('button', {
    type: 'button',
    class: 'icon-btn',
    'aria-label': 'Close command palette',
    onClick: closeSearchModal
  }, icon('X', { size: 17 }));

  function buildEntries(query) {
    const q = query.trim().toLowerCase();
    const matchedCmds = q
      ? workspaceCommands.filter((c) => `${c.title} ${c.desc}`.toLowerCase().includes(q))
      : workspaceCommands.slice(0, 2);

    const matchedTools = q
      ? filterTools(q).slice(0, 22)
      : PUBLIC_TOOLS.filter((t) => t.popular).slice(0, 10);

    const toolEntries = matchedTools.map((t) => ({
      kind: 'tool',
      id: t.id,
      title: t.name,
      desc: t.description,
      iconName: t.icon,
      badge: t.categoryLabel,
      href: resolvePath(t.path)
    }));

    return { matchedCmds, toolEntries, all: [...toolEntries, ...matchedCmds] };
  }

  function executeEntry(entry) {
    if (!entry) return;
    if (input.value.trim()) recordRecentSearch(input.value);
    closeSearchModal();
    if (typeof entry.run === 'function') {
      entry.run();
    } else if (entry.href) {
      window.location.href = entry.href;
    }
  }

  function renderResults() {
    clearEl(resultsBox);
    const rawQuery = input.value.trim();
    const { matchedCmds, toolEntries, all } = buildEntries(input.value);
    currentEntries = all;

    if (currentEntries.length === 0) {
      activeIndex = -1;
      resultsBox.appendChild(
        el('div', { class: 'empty-state' }, [
          icon('Search', { size: 24 }),
          el('div', { class: 'empty-state-title', textContent: 'No matching tools or commands' }),
          el('p', { class: 'form-hint', textContent: 'Try keywords like invoice, merge pdf, resize, JSON, BMI, or dark.' })
        ])
      );
      return;
    }

    if (activeIndex < 0 || activeIndex >= currentEntries.length) {
      activeIndex = 0;
    }

    let runningIdx = 0;

    if (toolEntries.length > 0) {
      resultsBox.appendChild(
        el('div', {
          class: 'palette-group-title',
          textContent: rawQuery ? `Tools (${toolEntries.length})` : 'Popular Tools'
        })
      );
      for (const entry of toolEntries) {
        const idx = runningIdx++;
        const item = el('a', {
          href: entry.href,
          class: 'search-result-item',
          role: 'option',
          'aria-selected': idx === activeIndex ? 'true' : 'false',
          onClick: () => {
            if (rawQuery) recordRecentSearch(rawQuery);
          }
        }, [
          el('div', { class: 'search-result-left' }, [
            el('span', { class: 'tool-icon-box' }, icon(entry.iconName, { size: 17 })),
            el('div', {}, [
              el('div', { class: 'search-result-title' }, buildHighlightedFragment(entry.title, rawQuery)),
              el('div', { class: 'search-result-desc' }, buildHighlightedFragment(entry.desc, rawQuery))
            ])
          ]),
          el('span', { class: 'badge', textContent: entry.badge })
        ]);
        resultsBox.appendChild(item);
      }
    }

    if (matchedCmds.length > 0) {
      resultsBox.appendChild(el('div', { class: 'palette-group-title', textContent: 'Workspace Commands' }));
      for (const entry of matchedCmds) {
        const idx = runningIdx++;
        const item = el('button', {
          type: 'button',
          class: 'search-result-item',
          role: 'option',
          'aria-selected': idx === activeIndex ? 'true' : 'false',
          onClick: () => executeEntry(entry)
        }, [
          el('div', { class: 'search-result-left' }, [
            el('span', { class: 'tool-icon-box' }, icon(entry.iconName, { size: 17 })),
            el('div', {}, [
              el('div', { class: 'search-result-title', textContent: entry.title }),
              el('div', { class: 'search-result-desc', textContent: entry.desc })
            ])
          ]),
          el('span', { class: 'badge badge-accent', textContent: entry.badge })
        ]);
        resultsBox.appendChild(item);
      }
    }

    const activeEl = resultsBox.querySelector('[aria-selected="true"]');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  let searchDebounce = null;
  input.addEventListener('input', () => {
    activeIndex = 0;
    renderResults();

    clearTimeout(searchDebounce);
    if (input.value.trim().length >= 2) {
      searchDebounce = setTimeout(() => {
        window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
          detail: { name: 'search_performed', props: { resultCount: currentEntries.length } }
        }));
      }, 600);
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearchModal();
      return;
    }
    const visibleCount = currentEntries.length;
    if (e.key === 'ArrowDown' && visibleCount > 0) {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % visibleCount;
      renderResults();
    } else if (e.key === 'ArrowUp' && visibleCount > 0) {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + visibleCount) % visibleCount;
      renderResults();
    } else if (e.key === 'Enter' && activeIndex >= 0 && currentEntries[activeIndex]) {
      e.preventDefault();
      executeEntry(currentEntries[activeIndex]);
    }
  });

  const footer = el('div', { class: 'palette-footer' }, [
    el('div', { class: 'palette-hints' }, [
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: '↑↓' }), 'Navigate']),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: '↵' }), 'Open']),
      el('span', { class: 'palette-hint-item' }, [el('kbd', { class: 'kbd-hint', textContent: 'Esc' }), 'Close'])
    ]),
    el('span', { class: 'mono-num', textContent: `${PUBLIC_TOOLS.length} tools ready` })
  ]);

  const modal = el('div', {
    class: 'search-modal',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': 'Global command palette'
  }, [
    el('div', { class: 'search-modal-input-row' }, [
      icon('Search', { size: 18 }),
      input,
      closeBtn
    ]),
    resultsBox,
    footer
  ]);

  modalRoot = el('div', {
    class: 'search-modal-backdrop',
    onClick: (e) => {
      if (e.target === modalRoot) closeSearchModal();
    }
  }, modal);

  renderResults();
  document.body.appendChild(modalRoot);
  input.focus();

  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReduced) {
    import('../assets/vendor/gsap.esm.js')
      .then(({ gsap }) => {
        gsap.fromTo(modal, { y: -10, opacity: 0, scale: 0.985 }, { y: 0, opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out', clearProps: 'transform,opacity' });
      })
      .catch(() => {});
  }
}

export function closeSearchModal() {
  if (!modalRoot) return;
  modalRoot.remove();
  modalRoot = null;
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

export function initGlobalSearchShortcut() {
  if (typeof document === 'undefined') return;
  document.addEventListener('keydown', (e) => {
    const key = e.key ? e.key.toLowerCase() : '';
    if ((e.ctrlKey || e.metaKey) && key === 'k') {
      e.preventDefault();
      if (modalRoot) closeSearchModal();
      else openSearchModal();
      return;
    }

    if (e.key === 'Escape' && modalRoot) {
      e.preventDefault();
      closeSearchModal();
      return;
    }

    if (isTypingTarget(e.target) || modalRoot) return;

    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const pageInput = document.getElementById('home-search-input') || document.getElementById('dir-search-input');
      if (pageInput) pageInput.focus();
      else openSearchModal();
    } else if (e.shiftKey && key === 't' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const next = toggleTheme();
      showToast(`Switched to ${next} theme`);
    }
  });
}
