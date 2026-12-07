import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import {
  LANGUAGE_REGIONS,
  getCurrentLanguage,
  getLanguagesByRegion,
  detectBrowserLanguage,
  setLanguage,
  t
} from '../i18n/i18n.js';

let modalBackdrop = null;

export function createLanguageSelectorPanel({ onSelect = null } = {}) {
  let query = '';

  const searchInput = el('input', {
    type: 'search',
    class: 'input lang-search-input',
    placeholder: t('langSearchPlaceholder'),
    'aria-label': t('langSearchPlaceholder'),
    autocomplete: 'off'
  });

  const detectBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    onClick: () => {
      const detected = detectBrowserLanguage();
      const meta = setLanguage(detected);
      showToast(t('langDetectedToast', { name: meta.name }));
      renderRegions();
      if (typeof onSelect === 'function') onSelect(meta);
    }
  }, [icon('Sparkles', { size: 14 }), el('span', { textContent: t('langAutoDetect') })]);

  const resetBtn = el('button', {
    type: 'button',
    class: 'btn btn-ghost btn-sm',
    onClick: () => {
      const meta = setLanguage('en');
      showToast(t('langSwitchedToast', { name: meta.name }));
      renderRegions();
      if (typeof onSelect === 'function') onSelect(meta);
    }
  }, el('span', { textContent: t('langResetEnglish') }));

  const regionsHost = el('div', { class: 'lang-regions-stack' });

  function renderRegions() {
    clearEl(regionsHost);
    const activeCode = getCurrentLanguage();
    const qLower = query.trim().toLowerCase();
    let totalShown = 0;

    for (const region of LANGUAGE_REGIONS) {
      const langs = getLanguagesByRegion(region.id).filter((item) => {
        if (!qLower) return true;
        return (
          item.name.toLowerCase().includes(qLower) ||
          item.englishName.toLowerCase().includes(qLower) ||
          item.code.toLowerCase().includes(qLower) ||
          item.shortCode.toLowerCase().includes(qLower)
        );
      });

      if (langs.length === 0) continue;
      totalShown += langs.length;

      const grid = el('div', { class: 'lang-options-grid' },
        langs.map((item) => {
          const isActive = item.code === activeCode;
          return el('button', {
            type: 'button',
            class: 'lang-option-btn',
            'aria-pressed': isActive ? 'true' : 'false',
            dataset: { langCode: item.code },
            onClick: () => {
              const meta = setLanguage(item.code);
              showToast(t('langSwitchedToast', { name: meta.name }));
              renderRegions();
              if (typeof onSelect === 'function') onSelect(meta);
            }
          }, [
            el('div', { class: 'lang-option-top' }, [
              el('span', { class: 'lang-option-native', textContent: item.name }),
              el('span', { class: 'lang-option-badges' }, [
                item.dir === 'rtl' ? el('span', { class: 'badge badge-accent', textContent: t('langRtlBadge') }) : null,
                el('span', { class: 'lang-code-pill', textContent: item.shortCode })
              ])
            ]),
            el('span', {
              class: 'lang-option-sub',
              textContent: isActive ? `${item.englishName} · ${t('langCurrentBadge')}` : item.englishName
            })
          ]);
        })
      );

      regionsHost.appendChild(
        el('div', { class: 'lang-region-group' }, [
          el('h3', { class: 'lang-region-heading', textContent: t(region.labelKey) }),
          grid
        ])
      );
    }

    if (totalShown === 0) {
      regionsHost.appendChild(el('p', { class: 'form-hint', textContent: t('langNoMatches') }));
    }
  }

  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    renderRegions();
  });

  renderRegions();

  return el('div', { class: 'lang-selector-panel' }, [
    el('div', { class: 'lang-toolbar' }, [searchInput, detectBtn, resetBtn]),
    regionsHost
  ]);
}

export function closeLanguageModal() {
  if (modalBackdrop) {
    modalBackdrop.remove();
    modalBackdrop = null;
  }
}

export function openLanguageModal() {
  if (typeof document === 'undefined') return;
  closeLanguageModal();

  const closeBtn = el('button', {
    type: 'button',
    class: 'icon-btn',
    'aria-label': t('navMenuClose'),
    onClick: closeLanguageModal
  }, icon('X', { size: 17 }));

  const panel = createLanguageSelectorPanel({
    onSelect: () => {
      closeLanguageModal();
    }
  });

  const card = el('div', {
    class: 'lang-modal-card',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'lang-modal-title'
  }, [
    el('div', { class: 'lang-modal-head' }, [
      el('div', { class: 'lang-modal-title-row' }, [
        icon('Globe', { size: 22 }),
        el('div', {}, [
          el('h2', { id: 'lang-modal-title', textContent: t('langModalTitle') }),
          el('p', { class: 'section-subtitle', textContent: t('langModalSubtitle') })
        ])
      ]),
      closeBtn
    ]),
    panel
  ]);

  modalBackdrop = el('div', {
    id: 'language-modal-backdrop',
    class: 'lang-modal-backdrop',
    onClick: (e) => {
      if (e.target === modalBackdrop) closeLanguageModal();
    }
  }, card);

  modalBackdrop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLanguageModal();
  });

  document.body.appendChild(modalBackdrop);
  closeBtn.focus();
}
