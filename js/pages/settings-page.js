import {
  getThemePreference,
  setThemePreference,
  getLookPreference,
  setLookPreference
} from '../theme.js';
import {
  GUIDE_CHARACTER_PROFILES,
  getGuidePreferences,
  saveGuidePreferences
} from '../guide/guide-state.js';
import {
  detectInstallPlatform,
  isAppStandalone,
  openInstallModal
} from '../pwa/install-manager.js';
import { clearRecentFiles } from '../recent-files.js';
import { clearRecentSearches } from '../components/compact-search.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';

export async function initSettingsPage() {
  const host = document.getElementById('settings-host');
  if (!host) return;

  async function inspectServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return { supported: false, status: 'Service Worker unavailable in this browser context.' };
    }
    try {
      const regs = await navigator.serviceWorker.getRegistrations();
      const activeReg = regs.find((r) => r.active || r.waiting || r.installing);
      if (!activeReg) return { supported: true, active: false, status: 'Registered on HTTPS/localhost load (pending activation).' };
      const state = activeReg.active ? activeReg.active.state : (activeReg.installing ? 'installing' : 'waiting');
      return { supported: true, active: true, reg: activeReg, status: `Service Worker active (${state}) · App shell cached offline.` };
    } catch {
      return { supported: false, status: 'Service Worker inspection blocked in current mode.' };
    }
  }

  async function render() {
    clearEl(host);
    const themePref = getThemePreference();
    const lookPref = getLookPreference();
    const guidePrefs = getGuidePreferences();
    const platform = detectInstallPlatform(
      typeof navigator !== 'undefined' ? navigator.userAgent : '',
      typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0,
      isAppStandalone()
    );
    const swInfo = await inspectServiceWorker();

    // 1. Theme & Color Studio Card
    const modeSelect = el('select', { id: 'settings-theme-mode', class: 'select' }, [
      el('option', { value: 'dark', selected: themePref === 'dark', textContent: 'Dark Mode' }),
      el('option', { value: 'light', selected: themePref === 'light', textContent: 'Light Mode' }),
      el('option', { value: 'system', selected: themePref === 'system', textContent: 'Follow System' })
    ]);
    modeSelect.addEventListener('change', () => {
      const resolved = setThemePreference(modeSelect.value);
      showToast(`Appearance set to ${modeSelect.value} (${resolved})`);
    });

    const auroraBtn = el('button', {
      type: 'button',
      class: lookPref === 'aurora' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm',
      'aria-pressed': lookPref === 'aurora' ? 'true' : 'false',
      onClick: () => {
        setLookPreference('aurora');
        showToast('Applied Midnight Aurora palette');
        render();
      }
    }, [icon('Sparkles', { size: 15 }), el('span', { textContent: 'Midnight Aurora (Violet & Teal)' })]);

    const emeraldBtn = el('button', {
      type: 'button',
      class: lookPref === 'studio' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm',
      'aria-pressed': lookPref === 'studio' ? 'true' : 'false',
      onClick: () => {
        setLookPreference('studio');
        showToast('Applied Emerald Sky Studio palette');
        render();
      }
    }, [icon('Palette', { size: 15 }), el('span', { textContent: 'Emerald Sky Studio (Navy & Emerald)' })]);

    const themeCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: 'Theme & Color Studio' }),
      el('p', { textContent: 'Switch dark/light mode and choose EverydayKit’s original Midnight Aurora or Emerald Sky Studio color system.' }),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-theme-mode', class: 'form-label', textContent: 'Appearance Mode' }),
        modeSelect
      ]),
      el('div', { class: 'form-group' }, [
        el('span', { class: 'form-label', textContent: 'Color Palette' }),
        el('div', { class: 'tool-action-bar' }, [auroraBtn, emeraldBtn])
      ])
    ]);

    // 2. Install App (PWA & Offline) Card
    const installCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: 'Install EverydayKit App (PWA)' }),
      el('p', { textContent: `Detected platform: ${platform.label}. Install once to launch standalone and run compatible tools offline.` }),
      el('div', { class: swInfo.active ? 'alert alert-success' : 'alert alert-info', textContent: swInfo.status }),
      el('ol', { class: 'steps-list' }, platform.steps.map((s) => el('li', { textContent: s }))),
      el('div', { class: 'tool-action-bar mt-2' }, [
        el('button', {
          id: 'settings-install-app-btn',
          type: 'button',
          class: 'btn btn-primary btn-sm',
          onClick: openInstallModal
        }, [icon('Download', { size: 15 }), el('span', { textContent: platform.isStandalone ? 'Already Installed' : 'Install App / Guide' })]),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: async () => {
            if (swInfo.reg) {
              await swInfo.reg.update().catch(() => {});
              showToast('Checked for app updates.');
              render();
            } else {
              showToast('Service Worker checks run on HTTP/HTTPS hosting.');
            }
          }
        }, [icon('RefreshCw', { size: 15 }), el('span', { textContent: 'Check Updates' })])
      ])
    ]);

    // 3. AI Guide Character Preferences (Ava & Alex on Right Side)
    const charSel = el('select', { id: 'settings-guide-char', class: 'select' }, [
      el('option', { value: 'ava', selected: guidePrefs.character === 'ava', textContent: `Ava — ${GUIDE_CHARACTER_PROFILES.ava.appearance}` }),
      el('option', { value: 'alex', selected: guidePrefs.character === 'alex', textContent: `Alex — ${GUIDE_CHARACTER_PROFILES.alex.appearance}` })
    ]);
    charSel.addEventListener('change', () => {
      saveGuidePreferences({ character: charSel.value });
      showToast(`Selected ${GUIDE_CHARACTER_PROFILES[charSel.value].name} as your AI guide`);
    });

    const intensitySel = el('select', { id: 'settings-guide-intensity', class: 'select' }, [
      el('option', { value: 'low', selected: guidePrefs.intensity === 'low', textContent: 'Low' }),
      el('option', { value: 'normal', selected: guidePrefs.intensity === 'normal', textContent: 'Normal' }),
      el('option', { value: 'high', selected: guidePrefs.intensity === 'high', textContent: 'High' })
    ]);
    intensitySel.addEventListener('change', () => {
      saveGuidePreferences({ intensity: intensitySel.value });
      showToast(`Animation intensity set to ${intensitySel.value}`);
    });

    const guideEnableCheck = el('input', { type: 'checkbox', checked: guidePrefs.enabled });
    guideEnableCheck.addEventListener('change', () => {
      saveGuidePreferences({ enabled: guideEnableCheck.checked });
      showToast(guideEnableCheck.checked ? 'Virtual AI Guide enabled' : 'Virtual AI Guide disabled');
    });

    const animEnableCheck = el('input', { type: 'checkbox', checked: guidePrefs.animationsEnabled });
    animEnableCheck.addEventListener('change', () => {
      saveGuidePreferences({ animationsEnabled: animEnableCheck.checked });
      showToast(animEnableCheck.checked ? '3D animations enabled' : '3D animations paused');
    });

    const guideCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: '3D AI Guide (Right Corner)' }),
      el('p', { textContent: 'Choose Ava or Alex, toggle walking/skeletal 3D animations, or hide the virtual assistant completely.' }),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-guide-char', class: 'form-label', textContent: 'Guide Character' }),
        charSel
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-guide-intensity', class: 'form-label', textContent: 'Animation Intensity' }),
        intensitySel
      ]),
      el('label', { class: 'checkbox-row' }, [guideEnableCheck, el('span', { textContent: 'Show AI Guide on website' })]),
      el('label', { class: 'checkbox-row' }, [animEnableCheck, el('span', { textContent: 'Enable 3D walking & skeletal animations' })])
    ]);

    // 4. Local Cache & Privacy Maintenance Card
    const storageCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: 'Local Storage & Offline Cache' }),
      el('p', { textContent: 'Your files and tool inputs never leave this browser. Clear local history or refresh cached app files anytime.' }),
      el('div', { class: 'tool-action-bar' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            clearRecentFiles();
            clearRecentSearches();
            showToast('Cleared local recent files & search history');
          }
        }, [icon('Trash2', { size: 15 }), el('span', { textContent: 'Clear Recent History' })]),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: async () => {
            if ('caches' in window) {
              const keys = await caches.keys();
              await Promise.all(keys.map((k) => caches.delete(k)));
              showToast('Cleared offline static cache. Reload to refresh.');
            } else {
              showToast('Cache Storage not available in this context.');
            }
          }
        }, [icon('RotateCcw', { size: 15 }), el('span', { textContent: 'Clear Offline Cache' })])
      ])
    ]);

    host.append(themeCard, installCard, guideCard, storageCard);
  }

  await render();
}
