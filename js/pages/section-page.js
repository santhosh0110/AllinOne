import { SECTION_DEFINITIONS, getSectionTools } from '../../config/section-collections.js';
import { getToolById } from '../../config/tool-registry.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { createToolCard } from '../components/tool-card.js';
import { createFeaturedPreviewCard } from '../components/featured-preview-card.js';

const SECTION_STUDIO_META = Object.freeze({
  'pdf-tools': {
    num: '01',
    bannerTone: 'banner-tone-pdf',
    accent: '#E07368',
    featured: [
      { id: 'compress-pdf', variant: 'compress' },
      { id: 'merge-pdf', variant: 'merge' },
      { id: 'reorder-pdf-pages', variant: 'pages' }
    ]
  },
  'image-tools': {
    num: '02',
    bannerTone: 'banner-tone-image',
    accent: '#7D98F6',
    featured: [
      { id: 'image-resizer', variant: 'resize' },
      { id: 'image-compressor', variant: 'compress' },
      { id: 'image-format-converter', variant: 'convert' }
    ]
  },
  converters: {
    num: '03',
    bannerTone: 'banner-tone-converters',
    accent: '#A3C952',
    featured: [
      { id: 'json-to-csv-converter', variant: 'convert' },
      { id: 'yaml-to-json-file-converter', variant: 'convert' },
      { id: 'zip-archive-creator', variant: 'merge' }
    ]
  },
  'document-tools': {
    num: '04',
    bannerTone: 'banner-tone-document-tools',
    accent: '#D8B74B',
    featured: [
      { id: 'invoice-creator', variant: 'doc' },
      { id: 'gst-invoice-generator', variant: 'doc' },
      { id: 'resume-builder', variant: 'doc' }
    ]
  },
  'business-tools': {
    num: '05',
    bannerTone: 'banner-tone-business-tools',
    accent: '#6EE7B7',
    featured: [
      { id: 'profit-margin-markup-calculator', variant: 'doc' },
      { id: 'inventory-reorder-point-calculator', variant: 'doc' },
      { id: 'break-even-units-calculator', variant: 'doc' }
    ]
  },
  productivity: {
    num: '06',
    bannerTone: 'banner-tone-productivity',
    accent: '#C4B5FD',
    featured: [
      { id: 'todo-list', variant: 'doc' },
      { id: 'pomodoro-timer', variant: 'doc' },
      { id: 'eisenhower-matrix-sorter', variant: 'doc' }
    ]
  }
});

export function initSectionPage(sectionId) {
  const def = SECTION_DEFINITIONS[sectionId];
  if (!def) return;

  const searchInput = document.getElementById('sec-search-input');
  const chipsHost = document.getElementById('sec-group-chips');
  const statusEl = document.getElementById('sec-results-count');
  const groupsHost = document.getElementById('sec-groups-host');
  if (!groupsHost) return;

  if (searchInput && def.searchPlaceholder) {
    searchInput.placeholder = def.searchPlaceholder;
  }

  const allSectionTools = getSectionTools(sectionId);
  const studioMeta = SECTION_STUDIO_META[sectionId];

  // Upgrade plain page-hero with Jellykit-inspired Color-Coded Category Studio Banner + Featured Schematics
  const pageHero = document.querySelector('main .page-hero');
  if (pageHero && studioMeta) {
    clearEl(pageHero);
    pageHero.appendChild(
      el('div', { class: 'container' }, [
        el('div', { class: `category-studio-banner ${studioMeta.bannerTone}` }, [
          el('div', { class: 'category-banner-kicker' }, [
            el('span', { class: 'category-banner-num', textContent: studioMeta.num }),
            el('span', { textContent: 'CATEGORY' })
          ]),
          el('h1', { class: 'category-banner-title', textContent: def.title }),
          el('p', { class: 'category-banner-desc', textContent: def.subtitle }),
          el('div', { class: 'category-banner-meta' }, [
            el('span', { class: 'category-banner-count', textContent: `${allSectionTools.length} TOOLS` }),
            el('span', { class: 'hero-status-pill' }, [
              el('span', { class: 'hero-status-dot', 'aria-hidden': 'true' }),
              el('span', { textContent: 'EVERYTHING RUNS LOCALLY' })
            ])
          ])
        ])
      ])
    );

    // Insert Featured 3-Card Schematic Grid right below hero if tools exist
    const featuredCards = (studioMeta.featured || [])
      .map((item) => {
        const t = getToolById(item.id);
        return t ? createFeaturedPreviewCard(t, { categoryName: def.title, variant: item.variant, accent: studioMeta.accent }) : null;
      })
      .filter(Boolean);

    if (featuredCards.length > 0 && pageHero.parentNode) {
      const featuredSection = el('section', { class: 'section', 'aria-label': `Featured ${def.title}` }, [
        el('div', { class: 'container' }, [
          el('div', { class: 'studio-panel-title-row' }, [
            el('h2', { class: 'studio-heading-caps', textContent: 'Featured' })
          ]),
          el('div', { class: 'featured-schematic-grid' }, featuredCards)
        ])
      ]);
      pageHero.insertAdjacentElement('afterend', featuredSection);
    }
  }

  let activeGroup = 'all';
  let sortMode = 'default';

  function renderChips() {
    if (!chipsHost) return;
    clearEl(chipsHost);
    const items = [{ id: 'all', name: `All (${allSectionTools.length})` }, ...def.groups];
    for (const item of items) {
      chipsHost.appendChild(
        el('button', {
          type: 'button',
          class: 'chip',
          'aria-pressed': activeGroup === item.id ? 'true' : 'false',
          textContent: item.name,
          onClick: () => {
            activeGroup = item.id;
            renderChips();
            renderGroups();
          }
        })
      );
    }

    const sortOptions = [
      { id: 'default', label: 'Recommended' },
      { id: 'az', label: 'A–Z' },
      { id: 'za', label: 'Z–A' }
    ];
    for (const s of sortOptions) {
      chipsHost.appendChild(
        el('button', {
          type: 'button',
          class: 'chip',
          'aria-pressed': sortMode === s.id ? 'true' : 'false',
          textContent: `Sort: ${s.label}`,
          onClick: () => {
            sortMode = s.id;
            renderChips();
            renderGroups();
          }
        })
      );
    }
  }

  function renderGroups() {
    clearEl(groupsHost);
    const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
    const visibleGroups = activeGroup === 'all'
      ? def.groups
      : def.groups.filter((g) => g.id === activeGroup);

    let totalMatches = 0;

    for (const grp of visibleGroups) {
      let grpTools = grp.toolIds
        .map((id) => getToolById(id))
        .filter(Boolean)
        .filter((t) => {
          if (!q) return true;
          return [t.name, t.description, grp.name, t.categoryLabel, ...(t.tags || []), ...(t.keywords || [])]
            .join(' ')
            .toLowerCase()
            .includes(q);
        });

      if (sortMode === 'az') grpTools = [...grpTools].sort((a, b) => a.name.localeCompare(b.name));
      else if (sortMode === 'za') grpTools = [...grpTools].sort((a, b) => b.name.localeCompare(a.name));

      if (grpTools.length === 0) continue;
      totalMatches += grpTools.length;

      groupsHost.appendChild(
        el('section', { id: grp.id, class: 'section', 'aria-labelledby': `${grp.id}-heading` }, [
          el('div', { class: 'container' }, [
            el('div', { class: 'section-header' }, [
              el('div', {}, [
                el('h2', { id: `${grp.id}-heading`, class: 'section-title', textContent: grp.name }),
                el('p', { class: 'section-subtitle', textContent: grp.description })
              ]),
              el('span', { class: 'badge badge-accent mono-num', textContent: `${grpTools.length} tools` })
            ]),
            el('div', { class: 'grid grid-4' }, grpTools.map((t) => createToolCard(t)))
          ])
        ])
      );
    }

    if (statusEl) {
      statusEl.textContent = `Showing ${totalMatches} ${totalMatches === 1 ? 'utility' : 'utilities'} in ${def.title}.`;
    }

    if (totalMatches === 0) {
      groupsHost.appendChild(
        el('div', { class: 'container section' }, [
          el('div', { class: 'empty-state' }, [
            icon('Search', { size: 28 }),
            el('div', { class: 'empty-state-title', textContent: 'No matching tools found' }),
            el('p', { class: 'form-hint', textContent: 'Try clearing the filter or switching back to All.' })
          ])
        ])
      );
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', renderGroups);
  }

  renderChips();
  renderGroups();
}
