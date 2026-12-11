import { SITE_CONFIG } from '../../config/site-config.js';
import { PUBLIC_TOOLS } from '../../config/tool-registry.js';
import { getFavoriteIds } from '../favorites.js';
import { resolvePath } from '../router.js';
import { openSearchModal } from '../search.js';
import { openLanguageModal } from './language-modal.js';
import { t, getCurrentLanguageMeta } from '../i18n/i18n.js';
import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

let headerAbortController = null;

export function mountHeader(activeNav = '') {
  const host = document.getElementById('site-header');
  if (!host) return;
  if (headerAbortController) {
    headerAbortController.abort();
  }
  headerAbortController = new AbortController();
  const { signal } = headerAbortController;

  clearEl(host);

  const langMeta = getCurrentLanguageMeta();

  const navItems = [
    { id: 'home', label: t('navHome'), href: resolvePath('index.html'), iconName: 'Home' },
    {
      id: 'calculators',
      label: t('navCalculators'),
      href: resolvePath('pages/calculators.html'),
      iconName: 'Calculator',
      children: [
        { label: 'Finance Calculators', href: `${resolvePath('pages/calculators.html')}?cat=finance-calculators`, iconName: 'Landmark' },
        { label: 'Business Calculators', href: `${resolvePath('pages/calculators.html')}?cat=business-calculators`, iconName: 'Briefcase' },
        { label: 'Math & Statistics', href: `${resolvePath('pages/calculators.html')}?cat=math-calculators`, iconName: 'Percent' },
        { label: 'Health & Fitness', href: `${resolvePath('pages/calculators.html')}?cat=health-fitness-calculators`, iconName: 'HeartPulse' },
        { label: 'Construction & Electrical', href: `${resolvePath('pages/calculators.html')}?cat=construction-calculators`, iconName: 'Hammer' },
        { label: 'All 16 Categories →', href: resolvePath('pages/calculators.html'), iconName: 'Grid', isFooter: true }
      ]
    },
    {
      id: 'converters',
      label: t('navConverters'),
      href: resolvePath('pages/converters.html'),
      iconName: 'ArrowLeftRight',
      children: [
        { label: 'Unit Converters', href: `${resolvePath('pages/converters.html')}#unit-converters`, iconName: 'Scale' },
        { label: 'Currency & Tax Converters', href: `${resolvePath('pages/converters.html')}#currency-converters`, iconName: 'Coins' },
        { label: 'File & Data Converters', href: `${resolvePath('pages/converters.html')}#data-converters`, iconName: 'Database' },
        { label: 'Text & Case Converters', href: `${resolvePath('pages/converters.html')}#text-converters`, iconName: 'CaseSensitive' }
      ]
    },
    {
      id: 'document-tools',
      label: t('navDocumentTools'),
      href: resolvePath('pages/document-tools.html'),
      iconName: 'FileSpreadsheet',
      children: [
        { label: 'Invoice & GST Generators', href: resolvePath('tools/document-generators/invoice-creator.html'), iconName: 'FileCheck' },
        { label: 'Quotation, Estimate & PO', href: resolvePath('tools/document-generators/quotation-generator.html'), iconName: 'FileText' },
        { label: 'Resume & Cover Letter', href: resolvePath('tools/document-generators/resume-builder.html'), iconName: 'UserCheck' },
        { label: 'SOP, Policy & Tech Docs', href: resolvePath('tools/document-generators/sop-generator.html'), iconName: 'BookOpen' },
        { label: 'Meeting Minutes & Reports', href: resolvePath('tools/document-generators/meeting-minutes-creator.html'), iconName: 'ClipboardList' },
        { label: 'All 28 Document Tools →', href: resolvePath('pages/document-tools.html'), iconName: 'Layers', isFooter: true }
      ]
    },
    {
      id: 'pdf-tools',
      label: t('navPdfTools'),
      href: resolvePath('pages/pdf-tools.html'),
      iconName: 'FileText',
      children: [
        { label: 'Merge & Split PDFs', href: resolvePath('tools/pdf-tools/merge-pdf.html'), iconName: 'Merge' },
        { label: 'Compress & Rotate PDF', href: resolvePath('tools/pdf-tools/compress-pdf.html'), iconName: 'Minimize2' },
        { label: 'Reorder, Extract & Crop', href: resolvePath('tools/pdf-tools/extract-pdf-pages.html'), iconName: 'Scissors' },
        { label: 'Watermark & Page Numbers', href: resolvePath('tools/pdf-tools/watermark-pdf.html'), iconName: 'Stamp' },
        { label: 'PDF to Images & Images to PDF', href: resolvePath('tools/pdf-tools/pdf-to-images.html'), iconName: 'FileImage' },
        { label: 'All 16 PDF Tools →', href: resolvePath('pages/pdf-tools.html'), iconName: 'FileText', isFooter: true }
      ]
    },
    {
      id: 'image-tools',
      label: t('navImageTools'),
      href: resolvePath('pages/image-tools.html'),
      iconName: 'Image',
      children: [
        { label: 'Resize, Crop & Compress', href: resolvePath('tools/image-tools/image-resizer.html'), iconName: 'Maximize2' },
        { label: 'Image Format Converter', href: resolvePath('tools/image-tools/image-format-converter.html'), iconName: 'ArrowLeftRight' },
        { label: 'Remove Background & Watermark', href: resolvePath('tools/image-tools/image-background-remover.html'), iconName: 'Eraser' },
        { label: 'EXIF Viewer & Passport Photo', href: resolvePath('tools/image-tools/image-metadata-viewer.html'), iconName: 'Eye' },
        { label: 'SVG Optimizer & Favicon Pack', href: resolvePath('tools/image-tools/svg-sanitizer-previewer.html'), iconName: 'Sparkles' },
        { label: 'All 16 Image Tools →', href: resolvePath('pages/image-tools.html'), iconName: 'Image', isFooter: true }
      ]
    },
    {
      id: 'business-tools',
      label: t('navBusinessTools'),
      href: resolvePath('pages/business-tools.html'),
      iconName: 'Store',
      children: [
        { label: 'Inventory & Stock', href: `${resolvePath('pages/business-tools.html')}#inventory-stock`, iconName: 'Package' },
        { label: 'Profit & Margin', href: `${resolvePath('pages/business-tools.html')}#profit-margin`, iconName: 'TrendingUp' },
        { label: 'Pricing & Discounts', href: `${resolvePath('pages/business-tools.html')}#pricing-tools`, iconName: 'Tag' },
        { label: 'Expense & Sales Operations', href: `${resolvePath('pages/business-tools.html')}#expense-sales`, iconName: 'Receipt' }
      ]
    },
    {
      id: 'productivity',
      label: t('navProductivity'),
      href: resolvePath('pages/productivity.html'),
      iconName: 'CheckSquare',
      children: [
        { label: 'Task & Priority Planners', href: `${resolvePath('pages/productivity.html')}#task-planner`, iconName: 'CheckSquare' },
        { label: 'Habit & Focus Trackers', href: `${resolvePath('pages/productivity.html')}#habit-tracker`, iconName: 'Flame' },
        { label: 'Time & Pomodoro Trackers', href: `${resolvePath('pages/productivity.html')}#time-tracker`, iconName: 'Clock' },
        { label: 'Meeting & Schedule Planners', href: `${resolvePath('pages/productivity.html')}#meeting-schedule`, iconName: 'CalendarRange' }
      ]
    },
    { id: 'all-tools', label: t('navAllTools'), href: resolvePath('pages/all-tools.html'), iconName: 'Grid' }
  ];

  const brand = el('a', {
    href: resolvePath('index.html'),
    class: 'brand-link',
    'aria-label': `${SITE_CONFIG.name} Home`
  }, [
    el('span', { class: 'brand-mark' }, icon('Sparkles', { size: 17 })),
    el('span', { textContent: SITE_CONFIG.name })
  ]);

  let openDropdownWrap = null;
  let openDropdownPanel = null;
  let openChevronBtn = null;

  function closeActiveDropdown() {
    if (openDropdownWrap) openDropdownWrap.classList.remove('is-open');
    if (openDropdownPanel) openDropdownPanel.hidden = true;
    if (openChevronBtn) openChevronBtn.setAttribute('aria-expanded', 'false');
    openDropdownWrap = null;
    openDropdownPanel = null;
    openChevronBtn = null;
  }

  function openDropdown(wrap, panel, btn) {
    if (openDropdownPanel === panel) {
      closeActiveDropdown();
      return;
    }
    closeActiveDropdown();
    wrap.classList.add('is-open');
    panel.classList.remove('nav-dropdown-panel--end');
    panel.hidden = false;
    const rect = panel.getBoundingClientRect();
    if (rect.right > (window.innerWidth || 1280) - 12) {
      panel.classList.add('nav-dropdown-panel--end');
    }
    btn.setAttribute('aria-expanded', 'true');
    openDropdownWrap = wrap;
    openDropdownPanel = panel;
    openChevronBtn = btn;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      import('../../assets/vendor/gsap.esm.js')
        .then(({ gsap }) => {
          gsap.fromTo(panel, { y: -6, opacity: 0 }, { y: 0, opacity: 1, duration: 0.16, ease: 'power2.out', clearProps: 'transform,opacity' });
        })
        .catch(() => {});
    }
  }

  document.addEventListener('click', (e) => {
    if (openDropdownWrap && !openDropdownWrap.contains(e.target)) {
      closeActiveDropdown();
    }
  }, { signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openDropdownWrap) {
      const btnToFocus = openChevronBtn;
      closeActiveDropdown();
      if (btnToFocus) btnToFocus.focus();
    }
  }, { signal });

  const desktopNav = el('nav', { class: 'nav-desktop', 'aria-label': 'Primary navigation' },
    navItems.map((item) => {
      const link = el('a', {
        href: item.href,
        class: 'nav-link',
        'aria-current': activeNav === item.id ? 'page' : null,
        textContent: item.label
      });

      if (!item.children || item.children.length === 0) {
        return link;
      }

      const wrap = el('div', { class: 'nav-item-wrap' });
      const panel = el('div', {
        class: 'nav-dropdown-panel',
        hidden: true,
        role: 'menu',
        'aria-label': `${item.label} menu`
      },
      item.children.map((child) =>
        el('a', {
          href: child.href,
          class: `nav-dropdown-item${child.isFooter ? ' nav-dropdown-footer' : ''}`,
          role: 'menuitem',
          onClick: () => closeActiveDropdown()
        }, [
          el('span', { class: 'nav-dropdown-left' }, [
            icon(child.iconName || 'ArrowRight', { size: 15 }),
            el('span', { textContent: child.label })
          ])
        ])
      ));

      const chevronBtn = el('button', {
        type: 'button',
        class: 'nav-chevron-btn',
        'aria-haspopup': 'true',
        'aria-expanded': 'false',
        'aria-label': `Toggle ${item.label} submenu`,
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          openDropdown(wrap, panel, chevronBtn);
        }
      }, icon('ChevronDown', { size: 14 }));

      let hoverCloseTimer = null;
      wrap.addEventListener('mouseenter', () => {
        clearTimeout(hoverCloseTimer);
        if (openDropdownPanel !== panel) openDropdown(wrap, panel, chevronBtn);
      });
      wrap.addEventListener('mouseleave', () => {
        hoverCloseTimer = setTimeout(() => {
          if (openDropdownPanel === panel) closeActiveDropdown();
        }, 120);
      });

      wrap.append(link, chevronBtn, panel);
      return wrap;
    })
  );

  const searchTrigger = el('button', {
    type: 'button',
    class: 'header-search-trigger',
    'aria-label': `${t('heroSearchCta')} (Ctrl+K)`,
    title: `${t('heroSearchCta')} ${PUBLIC_TOOLS.length} (Ctrl+K)`,
    onClick: openSearchModal
  }, [
    icon('Search', { size: 16 }),
    el('span', { class: 'header-search-label', textContent: t('navSearchBtn') }),
    el('kbd', { class: 'kbd-hint', textContent: 'Ctrl+K' })
  ]);

  const langBtn = el('button', {
    id: 'header-lang-btn',
    type: 'button',
    class: 'header-lang-btn',
    'aria-label': `${t('langButtonLabel')}: ${langMeta.name} (${langMeta.shortCode})`,
    title: `${t('langModalTitle')} (${langMeta.name})`,
    onClick: openLanguageModal
  }, [
    icon('Globe', { size: 15 }),
    el('span', { class: 'header-lang-code', textContent: langMeta.shortCode })
  ]);

  const favCountEl = el('span', { class: 'header-fav-count', textContent: String(getFavoriteIds().length) });
  const favLink = el('a', {
    href: resolvePath('pages/favorites.html'),
    class: 'header-fav-btn',
    'aria-current': activeNav === 'favorites' ? 'page' : null,
    'aria-label': t('navFavorites'),
    title: t('navFavorites')
  }, [
    icon('Star', { size: 15 }),
    favCountEl
  ]);
  window.addEventListener('everydaykit:favorites-changed', () => {
    favCountEl.textContent = String(getFavoriteIds().length);
  }, { signal });

  const settingsLink = el('a', {
    id: 'header-settings-link',
    href: resolvePath('pages/settings.html'),
    class: 'icon-btn',
    'aria-current': activeNav === 'settings' ? 'page' : null,
    'aria-label': t('navSettingsFull'),
    title: t('navSettingsFull')
  }, icon('Settings', { size: 17 }));

  let drawerBackdrop = null;
  let drawer = null;

  function closeMobileMenu() {
    if (drawerBackdrop) drawerBackdrop.remove();
    if (drawer) drawer.remove();
    drawerBackdrop = null;
    drawer = null;
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.focus();
  }

  function openMobileMenu() {
    if (drawer) return;
    menuBtn.setAttribute('aria-expanded', 'true');

    const closeBtn = el('button', {
      type: 'button',
      class: 'icon-btn',
      'aria-label': 'Close menu',
      onClick: closeMobileMenu
    }, icon('X', { size: 18 }));

    drawerBackdrop = el('div', {
      class: 'mobile-nav-backdrop',
      onClick: closeMobileMenu
    });

    drawer = el('nav', {
      class: 'mobile-nav-drawer',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Mobile navigation'
    }, [
      el('div', { class: 'mobile-nav-header' }, [
        el('span', { class: 'brand-link', textContent: SITE_CONFIG.name }),
        closeBtn
      ]),
      el('div', { class: 'mobile-nav-list' }, [
        ...navItems.map((item) => {
          if (!item.children || item.children.length === 0) {
            return el('a', {
              href: item.href,
              class: 'mobile-nav-link',
              'aria-current': activeNav === item.id ? 'page' : null
            }, [
              icon(item.iconName, { size: 17 }),
              el('span', { textContent: item.label })
            ]);
          }

          const sublist = el('div', { class: 'mobile-nav-sublist', hidden: true },
            item.children.map((child) =>
              el('a', {
                href: child.href,
                class: 'mobile-nav-sublink',
                textContent: child.label,
                onClick: () => closeMobileMenu()
              })
            )
          );
          const expandBtn = el('button', {
            type: 'button',
            class: 'icon-btn',
            'aria-expanded': 'false',
            'aria-label': `Toggle ${item.label} links`,
            onClick: () => {
              const nextOpen = sublist.hidden;
              sublist.hidden = !nextOpen;
              expandBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
            }
          }, icon('ChevronDown', { size: 16 }));

          return el('div', { class: 'mobile-nav-group' }, [
            el('div', { class: 'mobile-nav-row' }, [
              el('a', {
                href: item.href,
                class: 'mobile-nav-link',
                'aria-current': activeNav === item.id ? 'page' : null
              }, [
                icon(item.iconName, { size: 17 }),
                el('span', { textContent: item.label })
              ]),
              expandBtn
            ]),
            sublist
          ]);
        }),
        el('a', {
          href: resolvePath('pages/favorites.html'),
          class: 'mobile-nav-link',
          'aria-current': activeNav === 'favorites' ? 'page' : null
        }, [
          icon('Star', { size: 17 }),
          el('span', { textContent: `${t('navFavorites')} (${getFavoriteIds().length})` })
        ]),
        el('button', {
          type: 'button',
          class: 'mobile-nav-link',
          onClick: () => {
            closeMobileMenu();
            openLanguageModal();
          }
        }, [
          icon('Globe', { size: 17 }),
          el('span', { textContent: `${t('langButtonLabel')}: ${langMeta.name}` })
        ]),
        el('a', {
          href: resolvePath('pages/settings.html'),
          class: 'mobile-nav-link',
          'aria-current': activeNav === 'settings' ? 'page' : null
        }, [
          icon('Settings', { size: 17 }),
          el('span', { textContent: t('navSettingsFull') })
        ]),
        el('a', {
          href: resolvePath('pages/sponsors.html'),
          class: 'mobile-nav-link',
          'aria-current': activeNav === 'sponsors' ? 'page' : null
        }, [
          icon('Building2', { size: 17 }),
          el('span', { textContent: t('navSponsors') })
        ]),
        el('a', {
          href: resolvePath('pages/support.html'),
          class: 'mobile-nav-link',
          'aria-current': activeNav === 'support' ? 'page' : null
        }, [
          icon('Heart', { size: 17 }),
          el('span', { textContent: t('navSupport') })
        ])
      ])
    ]);

    drawer.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMobileMenu();
    });

    document.body.appendChild(drawerBackdrop);
    document.body.appendChild(drawer);
    closeBtn.focus();
  }

  const menuBtn = el('button', {
    id: 'mobile-menu-btn',
    type: 'button',
    class: 'icon-btn mobile-menu-btn',
    'aria-label': t('navMenuOpen'),
    'aria-expanded': 'false',
    onClick: openMobileMenu
  }, icon('Menu', { size: 18 }));

  const inner = el('div', { class: 'container header-inner' }, [
    brand,
    desktopNav,
    el('div', { class: 'header-actions' }, [
      searchTrigger,
      langBtn,
      favLink,
      settingsLink,
      menuBtn
    ])
  ]);

  host.appendChild(inner);

  // Mobile Bottom Quick Bar (< 768px) inspired by mobile utility workbench
  const existingBottomBar = document.getElementById('mobile-bottom-bar');
  if (existingBottomBar) existingBottomBar.remove();
  if (typeof document !== 'undefined' && document.body) {
    const bottomBar = el('nav', {
      id: 'mobile-bottom-bar',
      class: 'mobile-bottom-bar',
      'aria-label': 'Mobile quick navigation'
    }, [
      el('a', {
        href: resolvePath('index.html'),
        class: 'mobile-bottom-item',
        'aria-current': activeNav === 'home' ? 'page' : null
      }, [
        el('span', { class: 'mobile-bottom-icon' }, icon('Home', { size: 18 })),
        el('span', { textContent: t('navHome') })
      ]),
      el('a', {
        href: resolvePath('pages/all-tools.html'),
        class: 'mobile-bottom-item',
        'aria-current': activeNav === 'all-tools' ? 'page' : null
      }, [
        el('span', { class: 'mobile-bottom-icon' }, icon('Grid', { size: 18 })),
        el('span', { textContent: t('navBrowse') })
      ]),
      el('button', {
        type: 'button',
        class: 'mobile-bottom-item is-primary',
        'aria-label': t('heroSearchCta'),
        onClick: openSearchModal
      }, [
        el('span', { class: 'mobile-bottom-icon' }, icon('Search', { size: 18 })),
        el('span', { textContent: t('heroSearchCta') })
      ]),
      el('a', {
        href: resolvePath('pages/pdf-tools.html'),
        class: 'mobile-bottom-item',
        'aria-current': activeNav === 'pdf-tools' ? 'page' : null
      }, [
        el('span', { class: 'mobile-bottom-icon' }, icon('FileText', { size: 18 })),
        el('span', { textContent: t('navPdfShort') })
      ]),
      el('a', {
        href: resolvePath('pages/favorites.html'),
        class: 'mobile-bottom-item',
        'aria-current': activeNav === 'favorites' ? 'page' : null
      }, [
        el('span', { class: 'mobile-bottom-icon' }, icon('Star', { size: 18 })),
        el('span', { textContent: t('navSaved') })
      ])
    ]);
    document.body.appendChild(bottomBar);
  }
}
