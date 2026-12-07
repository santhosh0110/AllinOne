import { SECTORS, SUBCATEGORIES, PUBLIC_TOOLS, getSubcategoryById } from '../../config/tool-registry.js';
import { getUsageCounts } from '../recent-tools.js';
import { resolvePath } from '../router.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from './tool-card.js';

const RECENT_SEARCHES_KEY = 'everydaykit_recent_searches';
const MAX_RECENT_SEARCHES = 6;
const POPULAR_FORMAT_PILLS = ['PDF', 'PNG', 'JPG', 'WebP', 'SVG', 'CSV', 'JSON', 'YAML', 'XML', 'ZIP', 'WAV'];

export function getRecentSearches() {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x.trim()) : [];
  } catch {
    return [];
  }
}

export function recordRecentSearch(query) {
  const clean = String(query || '').trim();
  if (clean.length < 2) return;
  try {
    if (typeof localStorage === 'undefined') return;
    const prev = getRecentSearches().filter((q) => q.toLowerCase() !== clean.toLowerCase());
    const next = [clean, ...prev].slice(0, MAX_RECENT_SEARCHES);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRecentSearches() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // Ignore
  }
}

export function buildHighlightedFragment(text, query) {
  const source = String(text || '');
  const q = String(query || '').trim();
  const frag = document.createDocumentFragment();
  if (!q) {
    frag.appendChild(document.createTextNode(source));
    return frag;
  }

  const tokens = [...new Set(q.split(/\s+/).filter(Boolean))].sort((a, b) => b.length - a.length);
  const lower = source.toLowerCase();
  let cursor = 0;

  while (cursor < source.length) {
    let bestIdx = -1;
    let bestLen = 0;
    for (const tok of tokens) {
      const idx = lower.indexOf(tok.toLowerCase(), cursor);
      if (idx !== -1 && (bestIdx === -1 || idx < bestIdx || (idx === bestIdx && tok.length > bestLen))) {
        bestIdx = idx;
        bestLen = tok.length;
      }
    }
    if (bestIdx === -1) {
      frag.appendChild(document.createTextNode(source.slice(cursor)));
      break;
    }
    if (bestIdx > cursor) {
      frag.appendChild(document.createTextNode(source.slice(cursor, bestIdx)));
    }
    frag.appendChild(el('mark', { class: 'search-mark', textContent: source.slice(bestIdx, bestIdx + bestLen) }));
    cursor = bestIdx + bestLen;
  }
  return frag;
}

function scoreTool(tool, qLower, tokens) {
  if (!qLower) return 1;
  const nameLower = String(tool.name || '').toLowerCase();
  const slugLower = String(tool.slug || tool.id || '').toLowerCase();
  const descLower = String(tool.description || '').toLowerCase();
  const catLower = String(tool.categoryLabel || '').toLowerCase();
  const sub = tool.subcategoryId ? getSubcategoryById(tool.subcategoryId) : null;
  const subLower = sub ? String(sub.name || '').toLowerCase() : '';

  const tagItems = [
    ...(Array.isArray(tool.keywords) ? tool.keywords : []),
    ...(Array.isArray(tool.tags) ? tool.tags : []),
    ...(Array.isArray(tool.inputFormats) ? tool.inputFormats : []),
    ...(Array.isArray(tool.outputFormats) ? tool.outputFormats : [])
  ].map((x) => String(x).toLowerCase());

  const combined = `${nameLower} ${slugLower} ${catLower} ${subLower} ${tagItems.join(' ')} ${descLower}`;

  // Require all whitespace-separated query tokens to match somewhere
  for (const tok of tokens) {
    if (!combined.includes(tok)) return 0;
  }

  let score = 0;
  if (nameLower === qLower || slugLower === qLower) score += 1000;
  else if (nameLower.startsWith(qLower)) score += 600;
  else if (nameLower.includes(qLower)) score += 350;

  for (const tok of tokens) {
    if (nameLower.includes(tok)) score += 140;
    else if (tagItems.some((t) => t === tok)) score += 220;
    else if (tagItems.some((t) => t.includes(tok))) score += 110;
    else if (catLower.includes(tok) || subLower.includes(tok)) score += 80;
    else if (descLower.includes(tok)) score += 40;
  }

  if (tagItems.some((t) => t === qLower)) score += 240;
  if (tool.popular) score += 12;
  if (tool.trending) score += 6;
  return score;
}

export function rankSearchResults(query = '', tools = PUBLIC_TOOLS, options = {}) {
  const {
    sector = 'all',
    subcategory = 'all',
    view = 'all',
    sortBy = 'default',
    capabilities = [],
    format = 'all',
    usageCounts = null
  } = options;

  const qLower = String(query || '').trim().toLowerCase();
  const tokens = qLower ? qLower.split(/\s+/).filter(Boolean) : [];
  const capSet = new Set(Array.isArray(capabilities) ? capabilities : [...(capabilities || [])]);
  const formatUpper = String(format || 'all').toUpperCase();

  const scored = [];
  for (const tool of tools) {
    if (view === 'popular' && !tool.popular) continue;
    if (view === 'trending' && !tool.trending && !tool.popular) continue;
    if (sector && sector !== 'all' && tool.sectorId !== sector && tool.category !== sector) continue;
    if (subcategory && subcategory !== 'all' && tool.subcategoryId !== subcategory) continue;

    if (capSet.has('upload') && !tool.requiresUpload) continue;
    if (capSet.has('download') && !tool.supportsDownload) continue;
    // Free, No Registration, Browser-Based apply universally across public client-side tools
    if (formatUpper && formatUpper !== 'ALL') {
      const fmts = [
        ...(Array.isArray(tool.inputFormats) ? tool.inputFormats : []),
        ...(Array.isArray(tool.outputFormats) ? tool.outputFormats : [])
      ].map((f) => String(f).toUpperCase());
      if (!fmts.includes(formatUpper)) continue;
    }

    const score = scoreTool(tool, qLower, tokens);
    if (score <= 0) continue;
    scored.push({ tool, score });
  }

  let counts = usageCounts;
  if (sortBy === 'most-used' && !counts) {
    try {
      counts = getUsageCounts();
    } catch {
      counts = {};
    }
  }

  scored.sort((a, b) => {
    if (sortBy === 'az') return a.tool.name.localeCompare(b.tool.name);
    if (sortBy === 'za') return b.tool.name.localeCompare(a.tool.name);
    if (sortBy === 'recent') return String(b.tool.updatedAt || b.tool.createdAt || '').localeCompare(String(a.tool.updatedAt || a.tool.createdAt || '')) || b.score - a.score;
    if (sortBy === 'popular') return Number(Boolean(b.tool.popular)) - Number(Boolean(a.tool.popular)) || b.score - a.score || a.tool.name.localeCompare(b.tool.name);
    if (sortBy === 'most-used') return (Number((counts || {})[b.tool.id]) || 0) - (Number((counts || {})[a.tool.id]) || 0) || b.score - a.score || a.tool.name.localeCompare(b.tool.name);
    // Default: weighted relevance first when searching, then popular & alphabetical
    return b.score - a.score || Number(Boolean(b.tool.popular)) - Number(Boolean(a.tool.popular)) || a.tool.name.localeCompare(b.tool.name);
  });

  return scored.map((entry) => entry.tool);
}

let activeOpenDropdownCloser = null;

export function createCompactDropdown({ id, label, iconName, renderPanel }) {
  const root = el('div', { class: 'compact-dd' });
  const panelId = `${id}-panel`;

  const labelEl = el('span', { class: 'compact-dd-label' }, [
    icon(iconName, { size: 15 }),
    el('span', { textContent: label })
  ]);

  const chevron = el('span', { class: 'compact-dd-chevron', 'aria-hidden': 'true' }, icon('ChevronDown', { size: 14 }));

  const trigger = el('button', {
    id,
    type: 'button',
    class: 'compact-dd-trigger',
    'aria-haspopup': 'true',
    'aria-expanded': 'false',
    'aria-controls': panelId
  }, [labelEl, chevron]);

  const panel = el('div', {
    id: panelId,
    class: 'compact-dd-panel',
    hidden: true
  });

  function close() {
    root.classList.remove('is-open');
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (activeOpenDropdownCloser === close) activeOpenDropdownCloser = null;
  }

  function open() {
    if (activeOpenDropdownCloser && activeOpenDropdownCloser !== close) {
      activeOpenDropdownCloser();
    }
    clearEl(panel);
    renderPanel(panel, close);
    root.classList.add('is-open');
    panel.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    activeOpenDropdownCloser = close;
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (panel.hidden) open();
    else close();
  });

  panel.addEventListener('click', (e) => e.stopPropagation());

  root.appendChild(trigger);
  root.appendChild(panel);

  function setLabel(nextText, isActive = false) {
    const span = labelEl.querySelector('span:last-child');
    if (span) span.textContent = nextText;
    trigger.classList.toggle('has-active', Boolean(isActive));
  }

  return { root, trigger, panel, open, close, setLabel };
}

export function mountCompactSearchToolbar({
  toolbarHost,
  resultsGrid,
  statusEl = null,
  tools = PUBLIC_TOOLS,
  initialQuery = '',
  initialSector = 'all',
  initialSubcategory = 'all',
  initialView = 'all',
  initialSort = 'default',
  initialFormat = 'all',
  initialCapabilities = [],
  placeholder = `Search ${PUBLIC_TOOLS.length} tools by name, keyword, or format (e.g. merge pdf, json, invoice)...`,
  collapsedMaxCards = 0,
  pageSize = 24,
  onStateChange = null
}) {
  if (!toolbarHost || !resultsGrid) return null;

  const state = {
    query: initialQuery,
    sector: initialSector,
    subcategory: initialSubcategory,
    view: initialView,
    sortBy: initialSort,
    format: initialFormat,
    capabilities: new Set(initialCapabilities),
    visibleLimit: collapsedMaxCards > 0 ? collapsedMaxCards : pageSize
  };

  let debounceTimer = null;
  let suggestIndex = -1;
  let currentSuggestItems = [];

  clearEl(toolbarHost);

  const searchInput = el('input', {
    id: `${toolbarHost.id || 'search'}-input`,
    type: 'search',
    class: 'compact-search-input',
    placeholder,
    value: state.query,
    'aria-label': 'Search tools',
    autocomplete: 'off'
  });

  const clearBtn = el('button', {
    type: 'button',
    class: 'compact-search-clear',
    'aria-label': 'Clear search',
    hidden: !state.query,
    onClick: () => {
      state.query = '';
      searchInput.value = '';
      clearBtn.hidden = true;
      hideSuggestions();
      resetPaginationAndRender();
      searchInput.focus();
    }
  }, icon('X', { size: 15 }));

  const searchField = el('div', { class: 'compact-search-field' }, [
    el('span', { class: 'compact-search-icon', 'aria-hidden': 'true' }, icon('Search', { size: 16 })),
    searchInput,
    clearBtn,
    el('kbd', { class: 'kbd-hint', textContent: '/' })
  ]);

  const suggestBox = el('div', {
    class: 'compact-search-suggest',
    role: 'listbox',
    'aria-label': 'Search suggestions',
    hidden: true
  });

  function hideSuggestions() {
    suggestBox.hidden = true;
    suggestIndex = -1;
    currentSuggestItems = [];
  }

  // Build counts per sector & subcategory once
  const sectorCounts = new Map();
  const subCounts = new Map();
  for (const t of tools) {
    sectorCounts.set(t.sectorId, (sectorCounts.get(t.sectorId) || 0) + 1);
    if (t.subcategoryId) subCounts.set(t.subcategoryId, (subCounts.get(t.subcategoryId) || 0) + 1);
  }
  const activeSectors = SECTORS.filter((s) => (sectorCounts.get(s.id) || 0) > 0);
  const activeSubs = SUBCATEGORIES.filter((s) => (subCounts.get(s.id) || 0) > 0);

  // Dropdown 1: Category (Sector / Subcategory)
  const categoryDd = createCompactDropdown({
    id: `${toolbarHost.id || 'dir'}-cat-dd`,
    label: 'Category',
    iconName: 'Layers',
    renderPanel: (panel, close) => {
      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: 'Categories & Views' }));
      const makeOpt = (text, count, selected, iconName, onPick) => el('button', {
        type: 'button',
        class: 'compact-dd-option',
        'aria-selected': selected ? 'true' : 'false',
        onClick: () => {
          onPick();
          close();
          syncDropdownLabels();
          resetPaginationAndRender();
        }
      }, [
        el('span', { class: 'compact-dd-option-main' }, [
          icon(iconName || 'Grid', { size: 14 }),
          el('span', { textContent: text })
        ]),
        el('span', { class: 'compact-dd-count', textContent: String(count) })
      ]);

      panel.appendChild(makeOpt('All Categories', tools.length, state.sector === 'all' && state.subcategory === 'all' && state.view === 'all', 'Grid', () => {
        state.sector = 'all';
        state.subcategory = 'all';
        state.view = 'all';
      }));
      panel.appendChild(makeOpt('Popular Tools', tools.filter((t) => t.popular).length, state.view === 'popular', 'Flame', () => {
        state.view = 'popular';
        state.sector = 'all';
        state.subcategory = 'all';
      }));

      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: '15+ Specialty Groups' }));
      for (const sub of activeSubs) {
        panel.appendChild(makeOpt(sub.name, subCounts.get(sub.id) || 0, state.subcategory === sub.id, sub.icon || 'Folder', () => {
          state.subcategory = sub.id;
          state.sector = 'all';
          state.view = 'all';
        }));
      }

      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: 'Sectors' }));
      for (const sec of activeSectors) {
        panel.appendChild(makeOpt(sec.name, sectorCounts.get(sec.id) || 0, state.sector === sec.id && state.subcategory === 'all', sec.icon || 'Folder', () => {
          state.sector = sec.id;
          state.subcategory = 'all';
          state.view = 'all';
        }));
      }
    }
  });

  // Dropdown 2: Sort
  const SORT_OPTIONS = [
    { value: 'default', label: 'Recommended', icon: 'Sparkles' },
    { value: 'az', label: 'A–Z', icon: 'ArrowUpAZ' },
    { value: 'za', label: 'Z–A', icon: 'ArrowDownZA' },
    { value: 'recent', label: 'Recently Added', icon: 'Clock' },
    { value: 'most-used', label: 'Most Used', icon: 'TrendingUp' },
    { value: 'popular', label: 'Popular First', icon: 'Flame' }
  ];

  const sortDd = createCompactDropdown({
    id: `${toolbarHost.id || 'dir'}-sort-dd`,
    label: 'Sort',
    iconName: 'ArrowUpDown',
    renderPanel: (panel, close) => {
      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: 'Sort Order' }));
      for (const opt of SORT_OPTIONS) {
        panel.appendChild(el('button', {
          type: 'button',
          class: 'compact-dd-option',
          'aria-selected': state.sortBy === opt.value ? 'true' : 'false',
          onClick: () => {
            state.sortBy = opt.value;
            close();
            syncDropdownLabels();
            resetPaginationAndRender();
          }
        }, [
          el('span', { class: 'compact-dd-option-main' }, [
            icon(opt.icon, { size: 14 }),
            el('span', { textContent: opt.label })
          ])
        ]));
      }
    }
  });

  // Dropdown 3: Capabilities & Format Filter
  const CAPABILITY_OPTIONS = [
    { id: 'free', label: 'Free (100%)' },
    { id: 'no-reg', label: 'No Registration' },
    { id: 'browser', label: 'Browser-Based' },
    { id: 'upload', label: 'File Upload Required' },
    { id: 'download', label: 'Download Available' }
  ];

  const filterDd = createCompactDropdown({
    id: `${toolbarHost.id || 'dir'}-filter-dd`,
    label: 'Filter',
    iconName: 'SlidersHorizontal',
    renderPanel: (panel) => {
      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: 'Capabilities' }));
      for (const cap of CAPABILITY_OPTIONS) {
        const checkbox = el('input', {
          type: 'checkbox',
          checked: state.capabilities.has(cap.id)
        });
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) state.capabilities.add(cap.id);
          else state.capabilities.delete(cap.id);
          syncDropdownLabels();
          resetPaginationAndRender();
        });
        panel.appendChild(el('label', { class: 'compact-dd-check-row' }, [
          checkbox,
          el('span', { textContent: cap.label })
        ]));
      }

      panel.appendChild(el('div', { class: 'compact-dd-section-title', textContent: 'Format' }));
      const fmtGrid = el('div', { class: 'compact-dd-format-grid' });
      const fmtList = ['all', ...POPULAR_FORMAT_PILLS];
      for (const fmt of fmtList) {
        const isCurrent = state.format.toUpperCase() === fmt.toUpperCase();
        fmtGrid.appendChild(el('button', {
          type: 'button',
          class: 'compact-format-btn',
          'aria-pressed': isCurrent ? 'true' : 'false',
          textContent: fmt === 'all' ? 'All' : fmt,
          onClick: () => {
            state.format = fmt === 'all' ? 'all' : fmt;
            clearEl(panel);
            filterDd.open();
            syncDropdownLabels();
            resetPaginationAndRender();
          }
        }));
      }
      panel.appendChild(fmtGrid);
    }
  });

  const ddGroup = el('div', { class: 'compact-dd-group' }, [
    categoryDd.root,
    sortDd.root,
    filterDd.root
  ]);

  const barRow = el('div', { class: 'compact-search-bar' }, [
    searchField,
    ddGroup
  ]);

  const activePillsEl = el('div', { class: 'compact-active-pills' });
  const internalStatusEl = statusEl || el('p', { class: 'form-hint', 'aria-live': 'polite' });
  const statusRow = el('div', { class: 'compact-status-row' }, [
    internalStatusEl,
    activePillsEl
  ]);

  const wrap = el('div', { class: 'compact-search-wrap' }, [
    barRow,
    suggestBox,
    statusRow
  ]);
  toolbarHost.appendChild(wrap);

  // Pagination host right after resultsGrid
  const paginationWrap = el('div', { class: 'compact-show-more-wrap', hidden: true });
  resultsGrid.insertAdjacentElement('afterend', paginationWrap);

  function syncDropdownLabels() {
    if (state.view === 'popular') {
      categoryDd.setLabel('Popular', true);
    } else if (state.subcategory !== 'all') {
      const sub = getSubcategoryById(state.subcategory);
      categoryDd.setLabel(sub ? sub.name : 'Category', true);
    } else if (state.sector !== 'all') {
      const sec = SECTORS.find((s) => s.id === state.sector);
      categoryDd.setLabel(sec ? sec.name : 'Category', true);
    } else {
      categoryDd.setLabel('Category', false);
    }

    const activeSort = SORT_OPTIONS.find((o) => o.value === state.sortBy);
    sortDd.setLabel(activeSort && activeSort.value !== 'default' ? `Sort: ${activeSort.label}` : 'Sort', state.sortBy !== 'default');

    const filterCount = state.capabilities.size + (state.format !== 'all' ? 1 : 0);
    filterDd.setLabel(filterCount > 0 ? `Filter (${filterCount})` : 'Filter', filterCount > 0);
  }

  function renderActivePills() {
    clearEl(activePillsEl);
    const pills = [];
    if (state.sector !== 'all') {
      const sec = SECTORS.find((s) => s.id === state.sector);
      pills.push({ label: sec ? sec.name : state.sector, clear: () => { state.sector = 'all'; } });
    }
    if (state.subcategory !== 'all') {
      const sub = getSubcategoryById(state.subcategory);
      pills.push({ label: sub ? sub.name : state.subcategory, clear: () => { state.subcategory = 'all'; } });
    }
    if (state.view !== 'all') {
      pills.push({ label: `View: ${state.view}`, clear: () => { state.view = 'all'; } });
    }
    if (state.format !== 'all') {
      pills.push({ label: `Format: ${state.format}`, clear: () => { state.format = 'all'; } });
    }
    for (const capId of state.capabilities) {
      const cap = CAPABILITY_OPTIONS.find((c) => c.id === capId);
      pills.push({ label: cap ? cap.label : capId, clear: () => { state.capabilities.delete(capId); } });
    }

    for (const p of pills) {
      activePillsEl.appendChild(el('button', {
        type: 'button',
        class: 'compact-active-pill',
        title: `Remove filter ${p.label}`,
        onClick: () => {
          p.clear();
          syncDropdownLabels();
          resetPaginationAndRender();
        }
      }, [
        el('span', { textContent: p.label }),
        icon('X', { size: 12 })
      ]));
    }

    if (pills.length > 0 || state.query.trim()) {
      activePillsEl.appendChild(el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        textContent: 'Reset',
        onClick: () => {
          state.query = '';
          searchInput.value = '';
          clearBtn.hidden = true;
          state.sector = 'all';
          state.subcategory = 'all';
          state.view = 'all';
          state.sortBy = 'default';
          state.format = 'all';
          state.capabilities.clear();
          syncDropdownLabels();
          hideSuggestions();
          resetPaginationAndRender();
        }
      }));
    }
  }

  function renderSuggestions() {
    clearEl(suggestBox);
    const q = state.query.trim();
    if (!q) {
      const recent = getRecentSearches();
      if (recent.length === 0) {
        hideSuggestions();
        return;
      }
      suggestBox.appendChild(el('div', { class: 'compact-suggest-header' }, [
        el('span', { textContent: 'Recent Searches' }),
        el('button', {
          type: 'button',
          class: 'btn btn-ghost btn-sm',
          textContent: 'Clear',
          onClick: () => {
            clearRecentSearches();
            hideSuggestions();
          }
        })
      ]));
      currentSuggestItems = recent.map((term) => ({ type: 'recent', term }));
      currentSuggestItems.forEach((entry, idx) => {
        suggestBox.appendChild(el('button', {
          type: 'button',
          class: `compact-suggest-item${idx === suggestIndex ? ' is-highlighted' : ''}`,
          onClick: () => {
            state.query = entry.term;
            searchInput.value = entry.term;
            clearBtn.hidden = false;
            hideSuggestions();
            resetPaginationAndRender();
          }
        }, [
          el('span', { class: 'compact-suggest-item-main' }, [
            icon('Clock', { size: 14 }),
            el('span', { class: 'compact-suggest-title', textContent: entry.term })
          ]),
          el('span', { class: 'compact-suggest-meta', textContent: 'Recent' })
        ]));
      });
      suggestBox.hidden = false;
      return;
    }

    const matches = rankSearchResults(q, tools, {
      sector: state.sector,
      subcategory: state.subcategory,
      view: state.view,
      sortBy: 'default',
      capabilities: state.capabilities,
      format: state.format
    }).slice(0, 6);

    if (matches.length === 0) {
      hideSuggestions();
      return;
    }

    suggestBox.appendChild(el('div', { class: 'compact-suggest-header' }, [
      el('span', { textContent: 'Top Matches' }),
      el('span', { textContent: 'Enter to open' })
    ]));

    currentSuggestItems = matches.map((tool) => ({ type: 'tool', tool }));
    currentSuggestItems.forEach((entry, idx) => {
      const t = entry.tool;
      const fmtTag = Array.isArray(t.outputFormats) && t.outputFormats.length ? t.outputFormats[0] : '';
      suggestBox.appendChild(el('a', {
        href: resolvePath(t.path),
        class: `compact-suggest-item${idx === suggestIndex ? ' is-highlighted' : ''}`,
        onClick: () => recordRecentSearch(q)
      }, [
        el('span', { class: 'compact-suggest-item-main' }, [
          icon(t.icon, { size: 15 }),
          el('span', { class: 'compact-suggest-title' }, buildHighlightedFragment(t.name, q))
        ]),
        el('span', { class: 'compact-suggest-meta' }, [
          fmtTag ? el('span', { class: 'badge', textContent: fmtTag }) : null,
          el('span', { textContent: t.categoryLabel })
        ])
      ]));
    });
    suggestBox.hidden = false;
  }

  function renderResults() {
    clearEl(resultsGrid);
    clearEl(paginationWrap);
    renderActivePills();

    const matches = rankSearchResults(state.query, tools, {
      sector: state.sector,
      subcategory: state.subcategory,
      view: state.view,
      sortBy: state.sortBy,
      capabilities: state.capabilities,
      format: state.format
    });

    const isDefaultUnfiltered = !state.query.trim() && state.sector === 'all' && state.subcategory === 'all' && state.view === 'all' && state.format === 'all' && state.capabilities.size === 0 && state.sortBy === 'default';
    const cap = isDefaultUnfiltered && collapsedMaxCards > 0 ? collapsedMaxCards : state.visibleLimit;
    const shown = matches.slice(0, cap);

    if (internalStatusEl) {
      if (isDefaultUnfiltered && collapsedMaxCards > 0) {
        internalStatusEl.textContent = `Showing ${shown.length} featured of ${tools.length} live utilities — search or filter anytime.`;
      } else {
        internalStatusEl.textContent = `Showing ${shown.length} of ${matches.length} matching ${matches.length === 1 ? 'utility' : 'utilities'}.`;
      }
    }

    if (typeof onStateChange === 'function') {
      onStateChange({ ...state, capabilities: [...state.capabilities] }, matches.length);
    }

    if (shown.length === 0) {
      paginationWrap.hidden = true;
      resultsGrid.appendChild(
        el('div', { class: 'empty-state col-span-full' }, [
          icon('Search', { size: 28 }),
          el('div', { class: 'empty-state-title', textContent: 'No matching utilities found' }),
          el('p', { class: 'form-hint', textContent: 'Try another keyword, remove a format filter, or reset filters.' })
        ])
      );
      return;
    }

    for (const tool of shown) {
      resultsGrid.appendChild(createToolCard(tool));
    }

    const remaining = matches.length - shown.length;
    if (remaining > 0 && !(isDefaultUnfiltered && collapsedMaxCards > 0)) {
      paginationWrap.hidden = false;
      paginationWrap.appendChild(el('button', {
        type: 'button',
        class: 'btn btn-secondary',
        textContent: `Show More (${Math.min(pageSize, remaining)} of ${remaining} remaining)`,
        onClick: () => {
          state.visibleLimit += pageSize;
          renderResults();
        }
      }));
    } else {
      paginationWrap.hidden = true;
    }
  }

  function resetPaginationAndRender() {
    state.visibleLimit = collapsedMaxCards > 0 ? collapsedMaxCards : pageSize;
    renderResults();
  }

  // Events
  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    clearBtn.hidden = !state.query;
    suggestIndex = -1;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      renderSuggestions();
      resetPaginationAndRender();
    }, 110);
  });

  searchInput.addEventListener('focus', () => {
    renderSuggestions();
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!suggestBox.hidden) {
        e.stopPropagation();
        hideSuggestions();
      } else if (state.query) {
        state.query = '';
        searchInput.value = '';
        clearBtn.hidden = true;
        resetPaginationAndRender();
      }
      return;
    }
    if (e.key === 'ArrowDown' && !suggestBox.hidden && currentSuggestItems.length > 0) {
      e.preventDefault();
      suggestIndex = (suggestIndex + 1) % currentSuggestItems.length;
      renderSuggestions();
      return;
    }
    if (e.key === 'ArrowUp' && !suggestBox.hidden && currentSuggestItems.length > 0) {
      e.preventDefault();
      suggestIndex = (suggestIndex - 1 + currentSuggestItems.length) % currentSuggestItems.length;
      renderSuggestions();
      return;
    }
    if (e.key === 'Enter' && !suggestBox.hidden && suggestIndex >= 0 && currentSuggestItems[suggestIndex]) {
      e.preventDefault();
      const chosen = currentSuggestItems[suggestIndex];
      if (chosen.type === 'recent') {
        state.query = chosen.term;
        searchInput.value = chosen.term;
        clearBtn.hidden = false;
        hideSuggestions();
        resetPaginationAndRender();
      } else if (chosen.tool) {
        recordRecentSearch(state.query);
        window.location.href = resolvePath(chosen.tool.path);
      }
    } else if (e.key === 'Enter' && state.query.trim()) {
      recordRecentSearch(state.query);
      hideSuggestions();
    }
  });

  if (typeof document !== 'undefined') {
    const onDocClick = (e) => {
      if (!wrap.contains(e.target)) {
        hideSuggestions();
        if (activeOpenDropdownCloser) activeOpenDropdownCloser();
      }
    };
    document.addEventListener('click', onDocClick);
  }

  syncDropdownLabels();
  renderResults();

  return {
    getState: () => ({ ...state }),
    setCategory: (sector, subcategory = 'all') => {
      state.sector = sector;
      state.subcategory = subcategory;
      syncDropdownLabels();
      resetPaginationAndRender();
    },
    destroy: () => {
      clearTimeout(debounceTimer);
    }
  };
}
