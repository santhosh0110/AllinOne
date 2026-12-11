import { el, clearEl } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

let activeInstance = null;
let globalListenersAttached = false;
let observerInstance = null;

function closeAllCustomSelects(except = null) {
  if (activeInstance && activeInstance !== except) {
    activeInstance.close(false);
  }
}

export function enhanceSelectElement(selectEl) {
  if (
    !selectEl ||
    selectEl.tagName !== 'SELECT' ||
    selectEl.multiple ||
    selectEl.dataset.nativeSelect === 'true' ||
    selectEl.dataset.ekEnhanced === '1' ||
    selectEl.closest('.ek-select')
  ) {
    return null;
  }

  selectEl.dataset.ekEnhanced = '1';

  const isCompact =
    selectEl.classList.contains('doc-studio-archive-select') ||
    selectEl.classList.contains('doc-zoom-select');

  const wrap = el('div', {
    class: `ek-select${isCompact ? ' ek-select--sm' : ''}`
  });

  const parent = selectEl.parentNode;
  if (!parent) return null;
  parent.insertBefore(wrap, selectEl);
  selectEl.classList.add('ek-select-native');
  selectEl.setAttribute('tabindex', '-1');
  selectEl.setAttribute('aria-hidden', 'true');
  wrap.appendChild(selectEl);

  const labelSpan = el('span', { class: 'ek-select-value' });
  const chevronSpan = el('span', { class: 'ek-select-chevron' }, icon('ChevronDown', { size: 15 }));
  const triggerBtn = el('button', {
    type: 'button',
    class: 'ek-select-trigger',
    role: 'combobox',
    'aria-haspopup': 'listbox',
    'aria-expanded': 'false',
    'aria-label': selectEl.getAttribute('aria-label') || 'Select option',
    disabled: selectEl.disabled
  }, [labelSpan, chevronSpan]);

  const panelId = `ek-dd-${Math.random().toString(36).slice(2, 9)}`;
  triggerBtn.setAttribute('aria-controls', panelId);

  const searchInput = el('input', {
    type: 'search',
    class: 'ek-select-search',
    placeholder: 'Filter options...',
    'aria-label': 'Filter dropdown options'
  });
  const searchWrap = el('div', { class: 'ek-select-search-wrap', hidden: true }, searchInput);
  const optionsList = el('div', { class: 'ek-select-options', role: 'listbox', id: panelId });
  const panel = el('div', { class: 'ek-select-panel', hidden: true }, [searchWrap, optionsList]);

  wrap.append(triggerBtn, panel);

  let isOpen = false;
  let optionButtons = [];

  function syncTriggerText() {
    const opts = Array.from(selectEl.options);
    const chosen = opts[selectEl.selectedIndex] || opts.find((o) => o.value === selectEl.value) || opts[0];
    labelSpan.textContent = chosen ? chosen.textContent : 'Select...';
    triggerBtn.disabled = Boolean(selectEl.disabled);
    wrap.classList.toggle('is-disabled', Boolean(selectEl.disabled));
    for (const btn of optionButtons) {
      const selected = btn.dataset.value === selectEl.value;
      btn.setAttribute('aria-selected', selected ? 'true' : 'false');
      btn.classList.toggle('is-selected', selected);
    }
  }

  function buildOptionButtons(filterText = '') {
    clearEl(optionsList);
    optionButtons = [];
    const q = String(filterText || '').trim().toLowerCase();
    const opts = Array.from(selectEl.options);
    searchWrap.hidden = opts.length < 12;

    let visibleCount = 0;
    for (const opt of opts) {
      const text = String(opt.textContent || '');
      if (q && !text.toLowerCase().includes(q)) continue;
      const isSelected = opt.value === selectEl.value;
      const btn = el('button', {
        type: 'button',
        role: 'option',
        class: `ek-select-option${isSelected ? ' is-selected' : ''}`,
        'data-value': opt.value,
        'aria-selected': isSelected ? 'true' : 'false',
        disabled: opt.disabled,
        onClick: () => {
          if (selectEl.value !== opt.value) {
            selectEl.value = opt.value;
            selectEl.dispatchEvent(new Event('change', { bubbles: true }));
          }
          syncTriggerText();
          api.close(true);
        }
      }, [
        el('span', { class: 'ek-select-option-label', textContent: text }),
        el('span', { class: 'ek-select-option-check' }, icon('Check', { size: 14 }))
      ]);
      optionButtons.push(btn);
      optionsList.appendChild(btn);
      visibleCount++;
    }

    if (visibleCount === 0) {
      optionsList.appendChild(el('div', { class: 'ek-select-empty', textContent: 'No matching option' }));
    }
  }

  function positionPanel() {
    wrap.classList.remove('is-dropup', 'is-align-end');
    const rect = triggerBtn.getBoundingClientRect();
    const winH = window.innerHeight || 800;
    const winW = window.innerWidth || 1200;
    if (winH - rect.bottom < 250 && rect.top > 250) {
      wrap.classList.add('is-dropup');
    }
    if (rect.left + 260 > winW - 12 && rect.right > 240) {
      wrap.classList.add('is-align-end');
    }
  }

  const api = {
    open() {
      if (selectEl.disabled) return;
      closeAllCustomSelects(api);
      isOpen = true;
      activeInstance = api;
      searchInput.value = '';
      buildOptionButtons('');
      positionPanel();
      panel.hidden = false;
      wrap.classList.add('is-open');
      triggerBtn.setAttribute('aria-expanded', 'true');
      const selectedBtn = optionsList.querySelector('.ek-select-option.is-selected');
      if (selectedBtn && typeof selectedBtn.scrollIntoView === 'function') {
        selectedBtn.scrollIntoView({ block: 'nearest' });
      }
      if (!searchWrap.hidden) {
        setTimeout(() => searchInput.focus(), 10);
      }
    },
    close(restoreFocus = false) {
      if (!isOpen) return;
      isOpen = false;
      if (activeInstance === api) activeInstance = null;
      panel.hidden = true;
      wrap.classList.remove('is-open', 'is-dropup', 'is-align-end');
      triggerBtn.setAttribute('aria-expanded', 'false');
      if (restoreFocus) triggerBtn.focus();
    }
  };

  triggerBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isOpen) api.close(false);
    else api.open();
  });

  triggerBtn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!isOpen) {
        api.open();
      } else {
        const first = optionsList.querySelector('.ek-select-option:not(:disabled)');
        if (first) first.focus();
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      api.close(true);
    }
  });

  panel.addEventListener('keydown', (e) => {
    const focusable = Array.from(optionsList.querySelectorAll('.ek-select-option:not(:disabled)'));
    const idx = focusable.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = focusable[Math.min(focusable.length - 1, idx + 1)] || focusable[0];
      if (next) next.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (idx <= 0 && !searchWrap.hidden) searchInput.focus();
      else {
        const prev = focusable[Math.max(0, idx - 1)];
        if (prev) prev.focus();
      }
    } else if (e.key === 'Home' && focusable[0]) {
      e.preventDefault();
      focusable[0].focus();
    } else if (e.key === 'End' && focusable.length > 0) {
      e.preventDefault();
      focusable[focusable.length - 1].focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      api.close(true);
    }
  });

  searchInput.addEventListener('input', () => buildOptionButtons(searchInput.value));
  searchInput.addEventListener('click', (e) => e.stopPropagation());

  selectEl.addEventListener('change', syncTriggerText);
  selectEl.addEventListener('focus', () => triggerBtn.focus());

  const optObserver = new MutationObserver(() => {
    syncTriggerText();
    if (isOpen) buildOptionButtons(searchInput.value);
  });
  optObserver.observe(selectEl, { childList: true, attributes: true, subtree: true });

  syncTriggerText();
  return api;
}

export function enhanceAllSelects(root = document) {
  if (!root || typeof root.querySelectorAll !== 'function') return;
  const selects = root.querySelectorAll('select.select');
  for (const sel of selects) {
    enhanceSelectElement(sel);
  }
}

export function initCustomSelects() {
  if (typeof document === 'undefined') return;
  enhanceAllSelects(document);

  if (!globalListenersAttached) {
    globalListenersAttached = true;
    document.addEventListener('click', (e) => {
      if (activeInstance && !e.target.closest('.ek-select.is-open')) {
        closeAllCustomSelects();
      }
    });
    window.addEventListener('resize', () => closeAllCustomSelects());
  }

  if (!observerInstance && typeof MutationObserver !== 'undefined' && document.body) {
    observerInstance = new MutationObserver((mutations) => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches && node.matches('select.select')) {
            enhanceSelectElement(node);
          } else if (node.querySelectorAll) {
            enhanceAllSelects(node);
          }
        }
      }
    });
    observerInstance.observe(document.body, { childList: true, subtree: true });
  }
}
