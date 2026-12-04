import { DONATION_CONFIG } from '../../config/donation-config.js';
import { isSafeExternalUrl } from '../donations.js';
import { safeStorage } from '../storage.js';
import { el } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

const DISMISS_KEY = 'everydaykit_donation_dismissed_at';
const FIRST_TOOL_KEY = 'everydaykit_first_tool_seen';
const DEFAULT_COOLDOWN_HOURS = 24;

let activePopupEl = null;
let shownThisOperation = false;
let downloadActive = false;

let runtimeSettings = {
  enabled: Boolean(DONATION_CONFIG.buyMeACoffee && DONATION_CONFIG.buyMeACoffee.enabled),
  cooldownHours: DEFAULT_COOLDOWN_HOURS,
  buyMeACoffeeUrl: (DONATION_CONFIG.buyMeACoffee && DONATION_CONFIG.buyMeACoffee.url) || ''
};

export function setDonationDownloadLock(locked) {
  downloadActive = Boolean(locked);
}

export function updateDonationRuntimeConfig(cfg = {}) {
  if (typeof cfg.donationEnabled === 'boolean') runtimeSettings.enabled = cfg.donationEnabled;
  if (Number(cfg.donationCooldownHours) >= 1) runtimeSettings.cooldownHours = Number(cfg.donationCooldownHours);
  if (cfg.buyMeACoffeeUrl && isSafeExternalUrl(cfg.buyMeACoffeeUrl, ['https:'])) {
    runtimeSettings.buyMeACoffeeUrl = cfg.buyMeACoffeeUrl;
  }
}

export function isDonationPopupEligible({
  storage = safeStorage,
  now = Date.now(),
  config = runtimeSettings,
  isDownloading = downloadActive,
  alreadyShownThisOp = shownThisOperation,
  domPopupPresent = Boolean(activePopupEl)
} = {}) {
  if (!config.enabled) return false;
  if (!isSafeExternalUrl(config.buyMeACoffeeUrl, ['https:'])) return false;
  if (isDownloading || alreadyShownThisOp || domPopupPresent) return false;

  const dismissedAt = Number(storage.getItem(DISMISS_KEY, '0')) || 0;
  const cooldownMs = Math.max(1, Number(config.cooldownHours || DEFAULT_COOLDOWN_HOURS)) * 3600 * 1000;
  if (dismissedAt > 0 && (now - dismissedAt) < cooldownMs) {
    return false;
  }
  return true;
}

export function dismissDonationPopup(storage = safeStorage, now = Date.now()) {
  storage.setItem(DISMISS_KEY, String(now));
  if (activePopupEl) {
    activePopupEl.remove();
    activePopupEl = null;
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
      detail: { name: 'donation_popup_dismissed', props: { operation: 'donation' } }
    }));
  }
}

export function showDonationPopup({ toolId = '', reason = 'completion', storage = safeStorage } = {}) {
  if (typeof document === 'undefined') return false;
  if (!isDonationPopupEligible({ storage })) return false;

  shownThisOperation = true;

  const closeBtn = el('button', {
    type: 'button',
    class: 'icon-btn donation-popup-close',
    'aria-label': 'Close support prompt',
    onClick: () => dismissDonationPopup(storage)
  }, icon('X', { size: 15 }));

  const coffeeLink = el('a', {
    href: runtimeSettings.buyMeACoffeeUrl,
    target: '_blank',
    rel: 'noopener noreferrer',
    class: 'btn btn-primary btn-sm',
    textContent: 'Buy Me a Coffee ☕',
    onClick: () => {
      storage.setItem(DISMISS_KEY, String(Date.now()));
      window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
        detail: { name: 'donation_link_clicked', props: { toolId, operation: reason } }
      }));
      if (activePopupEl) {
        activePopupEl.remove();
        activePopupEl = null;
      }
    }
  });

  const laterBtn = el('button', {
    type: 'button',
    class: 'btn btn-ghost btn-sm',
    textContent: 'Maybe later',
    onClick: () => dismissDonationPopup(storage)
  });

  const popup = el('aside', {
    id: 'donation-corner-popup',
    class: 'donation-corner-popup card',
    role: 'region',
    'aria-label': 'Support EverydayKit'
  }, [
    el('div', { class: 'donation-popup-head' }, [
      el('div', { class: 'donation-popup-title-wrap' }, [
        icon('Coffee', { size: 16 }),
        el('strong', { textContent: 'Enjoying EverydayKit?' })
      ]),
      closeBtn
    ]),
    el('p', {
      class: 'donation-popup-body',
      textContent: 'If this tool made your work easier, consider supporting its development. Every coffee helps us build more useful tools.'
    }),
    el('div', { class: 'donation-popup-actions' }, [coffeeLink, laterBtn])
  ]);

  activePopupEl = popup;
  document.body.appendChild(popup);

  window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
    detail: { name: 'donation_popup_displayed', props: { toolId, operation: reason } }
  }));
  return true;
}

export function initDonationPopupSystem({ pageType = '', toolId = '' } = {}) {
  if (typeof window === 'undefined') return;
  shownThisOperation = false;

  // Optionally sync owner donation preferences in background without blocking
  if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
    fetch('/api/settings/public', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) updateDonationRuntimeConfig(data);
      })
      .catch(() => {});
  }

  // Trigger 1: Visitor opens a tool for the first time
  if (pageType === 'tool') {
    const seenFirst = safeStorage.getItem(FIRST_TOOL_KEY, '');
    if (!seenFirst) {
      safeStorage.setItem(FIRST_TOOL_KEY, '1');
      setTimeout(() => {
        showDonationPopup({ toolId, reason: 'first_tool_open' });
      }, 2800);
    }
  }

  // Track active downloads to strictly suppress prompt mid-download
  window.addEventListener('everydaykit:download-start', () => setDonationDownloadLock(true));
  window.addEventListener('everydaykit:download-end', () => {
    setTimeout(() => setDonationDownloadLock(false), 600);
  });

  // Trigger 2: Visitor completes a tool operation cleanly
  window.addEventListener('everydaykit:analytics-event', (e) => {
    if (!e || !e.detail) return;
    if (e.detail.name === 'tool_completed' || e.detail.name === 'conversion_completed') {
      setTimeout(() => {
        showDonationPopup({ toolId: e.detail.props?.toolId || toolId, reason: e.detail.name });
      }, 900);
    }
  });
}
