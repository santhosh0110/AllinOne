import { SECTORS, SUBCATEGORIES, PUBLIC_TOOLS, getPopularTools, getTrendingTools } from '../../config/tool-registry.js';
import { getFavoriteIds } from '../favorites.js';
import { getRecentTools } from '../recent-tools.js';
import { safeStorage } from '../storage.js';
import { resolvePath } from '../router.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

const SIDEBAR_COLLAPSED_KEY = 'everydaykit_sidebar_collapsed';
const SIDEBAR_SELECTED_KEY = 'everydaykit_selected_category';

export function getSelectedNavState() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const sector = params.get('sector') || params.get('category');
    const subcategory = params.get('subcategory');
    const view = params.get('view');
    if (sector || subcategory || view) {
      return { view: view || '', sector: sector || '', subcategory: subcategory || '' };
    }
  }
  return safeStorage.getJSON(SIDEBAR_SELECTED_KEY, { view: '', sector: '', subcategory: '' });
}

export function saveSelectedNavState(state) {
  safeStorage.setJSON(SIDEBAR_SELECTED_KEY, state);
}

function ensureAppShell() {
  const main = document.getElementById('main-content');
  if (!main) return null;
  if (main.parentElement && main.parentElement.classList.contains('app-shell-main')) {
    return main.parentElement.parentElement;
  }

  const shell = el('div', { class: 'app-shell' });
  const mainWrap = el('div', { class: 'app-shell-main' });
  const parent = main.parentElement;
  parent.insertBefore(shell, main);
  mainWrap.appendChild(main);

  const footer = document.getElementById('site-footer');
  if (footer && footer.parentElement === parent) {
    mainWrap.appendChild(footer);
  }
  shell.appendChild(mainWrap);
  return shell;
}

export function mountSidebar({ onSelectFilter } = {}) {
  const shell = ensureAppShell();
  if (!shell) return null;

  let sidebar = document.getElementById('site-sidebar');
  if (sidebar) sidebar.remove();

  let isCollapsed = safeStorage.getItem(SIDEBAR_COLLAPSED_KEY, 'false') === 'true';
  const expandedSectors = new Set();
  let filterQuery = '';
  let activeState = getSelectedNavState();

  if (activeState.sector) {
    expandedSectors.add(activeState.sector);
  }

  sidebar = el('aside', {
    id: 'site-sidebar',
    class: `site-sidebar${isCollapsed ? ' is-collapsed' : ''}`,
    'aria-label': 'Sector and tool navigation'
  });

  const collapseBtn = el('button', {
    type: 'button',
    class: 'icon-btn',
    'aria-label': isCollapsed ? 'Expand sidebar' : 'Collapse sidebar',
    title: isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'
  }, icon(isCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose', { size: 17 }));

  const filterInput = el('input', {
    type: 'search',
    class: 'sidebar-filter-input',
    placeholder: 'Filter 40 sectors...',
    'aria-label': 'Filter sectors in sidebar'
  });

  const scrollArea = el('div', { class: 'sidebar-scroll' });

  let mobileBackdrop = null;

  function closeMobileDrawer() {
    sidebar.classList.remove('is-mobile-open');
    if (mobileBackdrop) {
      mobileBackdrop.remove();
      mobileBackdrop = null;
    }
  }

  function openMobileDrawer() {
    sidebar.classList.remove('is-collapsed');
    sidebar.classList.add('is-mobile-open');
    mobileBackdrop = el('div', {
      class: 'sidebar-mobile-backdrop',
      onClick: closeMobileDrawer
    });
    document.body.appendChild(mobileBackdrop);
    filterInput.focus();
  }

  window.addEventListener('everydaykit:toggle-mobile-sidebar', () => {
    if (sidebar.classList.contains('is-mobile-open')) closeMobileDrawer();
    else openMobileDrawer();
  });

  sidebar.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('is-mobile-open')) {
      closeMobileDrawer();
    }
  });

  function toggleCollapseDesktop() {
    isCollapsed = !isCollapsed;
    safeStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(isCollapsed));
    sidebar.classList.toggle('is-collapsed', isCollapsed);
    clearEl(collapseBtn);
    collapseBtn.appendChild(icon(isCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose', { size: 17 }));
    collapseBtn.setAttribute('aria-label', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
    collapseBtn.title = isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)';
  }

  collapseBtn.addEventListener('click', () => {
    if (sidebar.classList.contains('is-mobile-open')) {
      closeMobileDrawer();
      return;
    }
    toggleCollapseDesktop();
  });

  window.addEventListener('everydaykit:toggle-sidebar-collapse', () => {
    if (window.innerWidth >= 1024) toggleCollapseDesktop();
    else if (sidebar.classList.contains('is-mobile-open')) closeMobileDrawer();
    else openMobileDrawer();
  });

  function handleSelection(nextState, fallbackUrl) {
    activeState = nextState;
    saveSelectedNavState(nextState);
    if (nextState.sector) expandedSectors.add(nextState.sector);
    renderScroll();
    closeMobileDrawer();

    // Update without full reload if current page registered a live filter handler
    if (typeof onSelectFilter === 'function') {
      onSelectFilter(nextState);
      return;
    }

    const evt = new CustomEvent('everydaykit:sidebar-select', {
      cancelable: true,
      detail: nextState
    });
    const notPrevented = window.dispatchEvent(evt);
    if (notPrevented) {
      window.location.href = fallbackUrl;
    }
  }

  async function animateSublist(sublist, open) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      sublist.hidden = !open;
      return;
    }
    try {
      const { gsap } = await import('../../assets/vendor/gsap.esm.js');
      if (open) {
        sublist.hidden = false;
        gsap.fromTo(sublist, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.22, ease: 'power2.out', clearProps: 'height' });
      } else {
        gsap.to(sublist, {
          height: 0,
          opacity: 0,
          duration: 0.18,
          ease: 'power2.in',
          onComplete: () => {
            sublist.hidden = true;
            sublist.style.height = '';
            sublist.style.opacity = '';
          }
        });
      }
    } catch {
      sublist.hidden = !open;
    }
  }

  function renderScroll() {
    clearEl(scrollArea);

    const favCount = getFavoriteIds().length;
    const recentCount = getRecentTools().length;
    const popularCount = getPopularTools().length;
    const trendingCount = getTrendingTools().length;

    const quickItems = [
      { id: 'all', label: 'All Tools', iconName: 'Grid', count: PUBLIC_TOOLS.length, state: { view: 'all', sector: '', subcategory: '' }, url: resolvePath('pages/all-tools.html') },
      { id: 'popular', label: 'Popular Tools', iconName: 'Flame', count: popularCount, state: { view: 'popular', sector: '', subcategory: '' }, url: `${resolvePath('pages/all-tools.html')}?view=popular` },
      { id: 'trending', label: 'Trending Tools', iconName: 'TrendingUp', count: trendingCount, state: { view: 'trending', sector: '', subcategory: '' }, url: `${resolvePath('pages/all-tools.html')}?view=trending` },
      { id: 'recent', label: 'Recently Used', iconName: 'Clock', count: recentCount, state: { view: 'recent', sector: '', subcategory: '' }, url: resolvePath('pages/favorites.html'), direct: true },
      { id: 'favorites', label: 'My Favorites', iconName: 'Star', count: favCount, state: { view: 'favorites', sector: '', subcategory: '' }, url: resolvePath('pages/favorites.html'), direct: true }
    ];

    const quickList = el('div', { class: 'sidebar-list' },
      quickItems.map((item) => {
        const isAct = activeState.view === item.id && !activeState.sector;
        return el('a', {
          href: item.url,
          class: `sidebar-item${isAct ? ' is-active' : ''}`,
          title: item.label,
          onClick: (e) => {
            if (item.direct) {
              saveSelectedNavState(item.state);
              return;
            }
            e.preventDefault();
            handleSelection(item.state, item.url);
          }
        }, [
          el('span', { class: 'sidebar-item-left' }, [
            icon(item.iconName, { size: 17 }),
            el('span', { class: 'sidebar-label', textContent: item.label })
          ]),
          el('span', { class: 'sidebar-count', textContent: String(item.count) })
        ]);
      })
    );

    scrollArea.appendChild(
      el('section', {}, [
        el('div', { class: 'sidebar-section-title', textContent: 'Discover' }),
        quickList
      ])
    );

    // 40 Main Sectors + nested Subcategories
    const q = filterQuery.trim().toLowerCase();
    const filteredSectors = SECTORS.filter((sec) => {
      if (!q) return true;
      const subs = SUBCATEGORIES.filter((s) => s.sectorId === sec.id);
      return (
        sec.name.toLowerCase().includes(q) ||
        subs.some((s) => s.name.toLowerCase().includes(q))
      );
    });

    const sectorsList = el('div', { class: 'sidebar-list' });
    filteredSectors.forEach((sec) => {
      const subs = SUBCATEGORIES.filter((s) => s.sectorId === sec.id);
      const count = PUBLIC_TOOLS.filter((t) => t.sectorId === sec.id).length;
      const isExpanded = expandedSectors.has(sec.id) || Boolean(q);
      const isSecActive = activeState.sector === sec.id && !activeState.subcategory;

      const sublist = el('div', { class: 'sidebar-sublist', hidden: !isExpanded },
        subs.map((sub) => {
          const subCount = PUBLIC_TOOLS.filter((t) => t.subcategoryId === sub.id).length;
          const isSubActive = activeState.subcategory === sub.id;
          const subUrl = `${resolvePath('pages/all-tools.html')}?sector=${encodeURIComponent(sec.id)}&subcategory=${encodeURIComponent(sub.id)}`;
          return el('a', {
            href: subUrl,
            class: `sidebar-item${isSubActive ? ' is-active' : ''}`,
            onClick: (e) => {
              e.preventDefault();
              handleSelection({ view: '', sector: sec.id, subcategory: sub.id }, subUrl);
            }
          }, [
            el('span', { class: 'sidebar-item-left' }, [
              icon(sub.icon, { size: 15 }),
              el('span', { class: 'sidebar-label', textContent: sub.name })
            ]),
            el('span', { class: 'sidebar-count', textContent: String(subCount) })
          ]);
        })
      );

      const expandBtn = el('button', {
        type: 'button',
        class: 'sidebar-expand-btn',
        'aria-expanded': isExpanded ? 'true' : 'false',
        'aria-label': `Toggle ${sec.name} subcategories`,
        onClick: (e) => {
          e.stopPropagation();
          const open = !expandedSectors.has(sec.id);
          if (open) expandedSectors.add(sec.id);
          else expandedSectors.delete(sec.id);
          expandBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
          animateSublist(sublist, open);
        }
      }, icon('ChevronRight', { size: 15, className: 'sidebar-chevron' }));

      const secUrl = `${resolvePath('pages/all-tools.html')}?sector=${encodeURIComponent(sec.id)}`;
      const secBtn = el('a', {
        href: secUrl,
        class: `sidebar-sector-btn${isSecActive ? ' is-active' : ''}`,
        title: `${sec.name} (${count} live tools)`,
        onClick: (e) => {
          e.preventDefault();
          handleSelection({ view: '', sector: sec.id, subcategory: '' }, secUrl);
        }
      }, [
        el('span', { class: 'sidebar-item-left' }, [
          icon(sec.icon, { size: 17 }),
          el('span', { class: 'sidebar-label', textContent: sec.name })
        ]),
        el('span', { class: 'sidebar-count', textContent: String(count) })
      ]);

      sectorsList.appendChild(
        el('div', {}, [
          el('div', { class: 'sidebar-sector-row' }, [expandBtn, secBtn]),
          sublist
        ])
      );
    });

    scrollArea.appendChild(
      el('section', {}, [
        el('div', { class: 'sidebar-section-title', textContent: `40 Main Sectors (${filteredSectors.length})` }),
        sectorsList
      ])
    );

    const footerLinks = el('div', { class: 'sidebar-list' }, [
      el('a', { href: resolvePath('pages/about.html'), class: 'sidebar-item' }, [
        el('span', { class: 'sidebar-item-left' }, [
          icon('Info', { size: 17 }),
          el('span', { class: 'sidebar-label', textContent: 'About EverydayKit' })
        ])
      ]),
      el('a', { href: resolvePath('pages/contact.html'), class: 'sidebar-item' }, [
        el('span', { class: 'sidebar-item-left' }, [
          icon('MessageSquare', { size: 17 }),
          el('span', { class: 'sidebar-label', textContent: 'Feedback' })
        ])
      ])
    ]);

    scrollArea.appendChild(
      el('section', {}, [
        el('div', { class: 'sidebar-section-title', textContent: 'Platform' }),
        footerLinks
      ])
    );
  }

  filterInput.addEventListener('input', () => {
    filterQuery = filterInput.value;
    renderScroll();
  });

  sidebar.append(
    el('div', { class: 'sidebar-top' }, [
      el('span', { class: 'sidebar-section-title', textContent: 'Navigation' }),
      collapseBtn
    ]),
    el('div', { class: 'sidebar-filter-wrap' }, filterInput),
    scrollArea
  );

  shell.insertBefore(sidebar, shell.firstChild);
  renderScroll();

  window.addEventListener('everydaykit:favorites-changed', renderScroll);
  window.addEventListener('everydaykit:recent-changed', renderScroll);

  return { sidebar, closeMobileDrawer, openMobileDrawer, refresh: renderScroll };
}
