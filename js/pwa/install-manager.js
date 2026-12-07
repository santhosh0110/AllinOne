import { resolvePath } from '../router.js';
import { safeStorage } from '../storage.js';
import { t } from '../i18n/i18n.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

let deferredInstallPrompt = null;
let waitingServiceWorker = null;
let installModalHost = null;

export function shouldBypassSwCache(urlString, method = 'GET') {
  if (String(method).toUpperCase() !== 'GET') return true;
  try {
    const parsed = new URL(urlString, 'https://everydaykit.example/');
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return true;
    if (parsed.pathname.startsWith('/api/') || parsed.pathname.startsWith('/owner/')) return true;
    return false;
  } catch {
    return true;
  }
}

export function detectInstallPlatform(ua = '', maxTouchPoints = 0, displayStandalone = false) {
  const s = String(ua || '');
  const isIOS = /iPad|iPhone|iPod/i.test(s) || (/Macintosh/i.test(s) && maxTouchPoints > 1);
  const isAndroid = /Android/i.test(s);
  const isChromeOS = /CrOS/i.test(s);
  const isWindows = /Windows/i.test(s);
  const isMacOS = /Macintosh/i.test(s) && !isIOS;
  const isFirefox = /Firefox/i.test(s);
  const isSafari = /Safari/i.test(s) && !/Chrome|Chromium|Edg/i.test(s);

  let label = 'Desktop Browser';
  let steps = [
    'Open your browser address bar or ⋮ / ⋯ menu.',
    'Choose "Install EverydayKit" or "Add to Home Screen / Apps".',
    'Launch EverydayKit anytime as a standalone offline-ready app.'
  ];

  if (isIOS) {
    label = 'iOS / iPadOS (Safari)';
    steps = [
      'Tap the Share icon (square with upward arrow) in Safari.',
      'Scroll down and tap "Add to Home Screen".',
      'Tap "Add" — EverydayKit opens full-screen from your Home Screen.'
    ];
  } else if (isAndroid) {
    label = 'Android';
    steps = [
      'Tap the browser ⋮ menu in the top corner.',
      'Tap "Install app" or "Add to Home screen".',
      'Confirm to pin EverydayKit to your app drawer.'
    ];
  } else if (isMacOS && isSafari) {
    label = 'macOS (Safari)';
    steps = [
      'Click File in the macOS menu bar (or the Share button in the toolbar).',
      'Select "Add to Dock...".',
      'Click "Add" to run EverydayKit as a native macOS app window.'
    ];
  } else if (isWindows || isMacOS || isChromeOS) {
    label = isChromeOS ? 'ChromeOS' : (isWindows ? 'Windows' : 'macOS');
    steps = isFirefox
      ? [
          'Firefox desktop does not expose a native Web App prompt by default.',
          'Bookmark EverydayKit or use Edge / Chrome for standalone window install.'
        ]
      : [
          'Click the Install App icon on the right side of the browser address bar.',
          'Confirm "Install" to pin EverydayKit to your Start Menu / Dock / Shelf.'
        ];
  }

  return {
    isStandalone: Boolean(displayStandalone),
    isIOS,
    isAndroid,
    isChromeOS,
    isWindows,
    isMacOS,
    label,
    steps
  };
}

export function isAppStandalone() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true
  );
}

function recordPwaMetric(eventName) {
  window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
    detail: { name: eventName, props: { operation: 'pwa' } }
  }));
  const countKey = eventName === 'pwa_installed' ? 'everydaykit_pwa_installs' : 'everydaykit_pwa_prompts';
  const prev = Number(safeStorage.getItem(countKey, '0')) || 0;
  safeStorage.setItem(countKey, String(prev + 1));

  // Optional non-blocking edge telemetry if deployed behind Worker
  if (typeof navigator !== 'undefined' && navigator.onLine !== false && typeof fetch === 'function') {
    fetch('/api/telemetry/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: eventName }),
      keepalive: true
    }).catch(() => {});
  }
}

export function closeInstallModal() {
  if (installModalHost) {
    installModalHost.remove();
    installModalHost = null;
  }
}

export function openInstallModal() {
  if (typeof document === 'undefined') return;
  closeInstallModal();

  const platform = detectInstallPlatform(
    navigator.userAgent,
    navigator.maxTouchPoints || 0,
    isAppStandalone()
  );

  const canPromptNatively = Boolean(deferredInstallPrompt);
  const actionsRow = el('div', { class: 'tool-action-bar mt-4' });

  if (canPromptNatively && !platform.isStandalone) {
    actionsRow.appendChild(
      el('button', {
        type: 'button',
        class: 'btn btn-primary btn-sm',
        onClick: async () => {
          try {
            recordPwaMetric('pwa_install_prompted');
            await deferredInstallPrompt.prompt();
            const choice = await deferredInstallPrompt.userChoice;
            if (choice && choice.outcome === 'accepted') {
              showToast('Installing EverydayKit app...');
              closeInstallModal();
            }
          } catch {
            showToast('Use your browser install menu to complete installation.');
          } finally {
            deferredInstallPrompt = null;
          }
        }
      }, [icon('Download', { size: 15 }), el('span', { textContent: t('installNowBtn') })])
    );
  }

  actionsRow.appendChild(
    el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      textContent: t('installCloseBtn'),
      onClick: closeInstallModal
    })
  );

  const modal = el('div', {
    class: 'pwa-modal-card card',
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': t('installModalTitle')
  }, [
    el('div', { class: 'pwa-modal-head' }, [
      el('div', { class: 'pwa-modal-title-row' }, [
        el('span', { class: 'tool-icon-box' }, icon('Smartphone', { size: 18 })),
        el('div', {}, [
          el('h2', { class: 'tool-card-title', textContent: t('installModalTitle') }),
          el('p', { class: 'form-hint', textContent: `Detected platform: ${platform.label}` })
        ])
      ]),
      el('button', {
        type: 'button',
        class: 'icon-btn',
        'aria-label': 'Close install dialog',
        onClick: closeInstallModal
      }, icon('X', { size: 16 }))
    ]),
    platform.isStandalone
      ? el('p', { class: 'alert alert-success mt-3', textContent: 'EverydayKit is already installed and running in standalone mode.' })
      : el('div', { class: 'prose-card mt-3' }, [
          el('p', {
            class: 'form-hint',
            textContent: canPromptNatively
              ? 'Your browser supports one-click installation, or you can follow the steps below:'
              : 'Follow these quick steps to install EverydayKit cleanly on this device:'
          }),
          el('ol', { class: 'steps-list' }, platform.steps.map((s) => el('li', { textContent: s }))),
          el('p', {
            class: 'form-hint mt-2',
            textContent: 'Offline strategy: App shell & visited tools stay cached locally. User files are never cached or uploaded.'
          })
        ]),
    actionsRow
  ]);

  installModalHost = el('div', {
    class: 'pwa-modal-backdrop',
    onClick: (e) => {
      if (e.target === installModalHost) closeInstallModal();
    }
  }, modal);

  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeInstallModal();
  });

  document.body.appendChild(installModalHost);
}

function showUpdateBanner(reg) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('pwa-update-toast');
  if (existing) existing.remove();

  waitingServiceWorker = reg.waiting;
  const banner = el('div', {
    id: 'pwa-update-toast',
    class: 'pwa-update-banner card',
    role: 'status',
    'aria-live': 'polite'
  }, [
    el('span', { textContent: 'A new EverydayKit update is ready.' }),
    el('div', { class: 'tool-action-bar' }, [
      el('button', {
        type: 'button',
        class: 'btn btn-primary btn-sm',
        textContent: 'Reload',
        onClick: () => {
          if (waitingServiceWorker) {
            waitingServiceWorker.postMessage({ type: 'SKIP_WAITING' });
          } else {
            window.location.reload();
          }
        }
      }),
      el('button', {
        type: 'button',
        class: 'btn btn-ghost btn-sm',
        textContent: 'Later',
        onClick: () => banner.remove()
      })
    ])
  ]);
  document.body.appendChild(banner);
}

export function initPwaManager() {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    window.dispatchEvent(new CustomEvent('everydaykit:pwa-install-available', { detail: { available: true } }));
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    recordPwaMetric('pwa_installed');
    showToast('EverydayKit installed! Launch anytime from your device.');
    window.dispatchEvent(new CustomEvent('everydaykit:pwa-install-available', { detail: { available: false, installed: true } }));
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register(resolvePath('sw.js'));
        if (reg.waiting) showUpdateBanner(reg);
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing;
          if (!worker) return;
          worker.addEventListener('statechange', () => {
            if (worker.state === 'installed' && navigator.serviceWorker.controller) {
              showUpdateBanner(reg);
            }
          });
        });

        let refreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (refreshing) return;
          refreshing = true;
          window.location.reload();
        });
      } catch {
        // Silent in environments without HTTPS/SW support (e.g. file://)
      }
    });
  }
}
