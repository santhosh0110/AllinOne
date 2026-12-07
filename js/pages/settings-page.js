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
import { createLanguageSelectorPanel } from '../components/language-modal.js';
import { t, getCurrentLanguageMeta, onLanguageChange } from '../i18n/i18n.js';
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

  let renderSeq = 0;

  async function render() {
    const seq = ++renderSeq;
    const themePref = getThemePreference();
    const lookPref = getLookPreference();
    const guidePrefs = getGuidePreferences();
    const platform = detectInstallPlatform(
      typeof navigator !== 'undefined' ? navigator.userAgent : '',
      typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0,
      isAppStandalone()
    );
    const swInfo = await inspectServiceWorker();
    if (seq !== renderSeq) return;
    clearEl(host);

    // 0. Language & Region Selector Card
    const langMeta = getCurrentLanguageMeta();
    const langCard = el('article', { id: 'settings-language-card', class: 'card prose-card col-span-full' }, [
      el('div', { class: 'section-header' }, [
        el('div', {}, [
          el('h2', { textContent: t('settingsLangTitle') }),
          el('p', { textContent: t('settingsLangDesc') })
        ]),
        el('span', { class: 'badge badge-accent', textContent: `${t('settingsLangCurrent')}: ${langMeta.name} (${langMeta.shortCode})` })
      ]),
      createLanguageSelectorPanel({
        onSelect: () => {
          render();
        }
      })
    ]);

    // 1. Theme & Color Studio Card
    const darkModeBtn = el('button', {
      type: 'button',
      class: themePref === 'dark' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm',
      'aria-pressed': themePref === 'dark' ? 'true' : 'false',
      onClick: () => {
        setThemePreference('dark');
        showToast('Switched to Dark Mode');
        render();
      }
    }, [icon('Moon', { size: 15 }), el('span', { textContent: t('settingsDarkMode') })]);

    const lightModeBtn = el('button', {
      type: 'button',
      class: themePref === 'light' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm',
      'aria-pressed': themePref === 'light' ? 'true' : 'false',
      onClick: () => {
        setThemePreference('light');
        showToast('Switched to Light Mode');
        render();
      }
    }, [icon('Sun', { size: 15 }), el('span', { textContent: t('settingsLightMode') })]);

    const modeSelect = el('select', { id: 'settings-theme-mode', class: 'select' }, [
      el('option', { value: 'dark', selected: themePref === 'dark', textContent: t('settingsDarkMode') }),
      el('option', { value: 'light', selected: themePref === 'light', textContent: t('settingsLightMode') }),
      el('option', { value: 'system', selected: themePref === 'system', textContent: t('settingsFollowSystem') })
    ]);
    modeSelect.addEventListener('change', () => {
      const resolved = setThemePreference(modeSelect.value);
      showToast(`Appearance set to ${modeSelect.value} (${resolved})`);
      render();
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
      el('h2', { textContent: t('settingsThemeTitle') }),
      el('p', { textContent: t('settingsThemeDesc') }),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-theme-mode', class: 'form-label', textContent: t('settingsAppearanceLabel') }),
        el('div', { class: 'tool-action-bar' }, [darkModeBtn, lightModeBtn]),
        modeSelect
      ]),
      el('div', { class: 'form-group' }, [
        el('span', { class: 'form-label', textContent: t('settingsPaletteLabel') }),
        el('div', { class: 'tool-action-bar' }, [auroraBtn, emeraldBtn])
      ])
    ]);

    // 2. Install App (PWA & Offline) Card
    const installCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: t('settingsInstallTitle') }),
      el('p', { textContent: `${platform.label}` }),
      el('div', { class: swInfo.active ? 'alert alert-success' : 'alert alert-info', textContent: swInfo.status }),
      el('ol', { class: 'steps-list' }, platform.steps.map((s) => el('li', { textContent: s }))),
      el('div', { class: 'tool-action-bar mt-2' }, [
        el('button', {
          id: 'settings-install-app-btn',
          type: 'button',
          class: 'btn btn-primary btn-sm',
          onClick: openInstallModal
        }, [icon('Download', { size: 15 }), el('span', { textContent: platform.isStandalone ? t('settingsAlreadyInstalled') : t('settingsInstallBtn') })]),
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
        }, [icon('RefreshCw', { size: 15 }), el('span', { textContent: t('settingsCheckUpdates') })])
      ])
    ]);

    // 3. AI Guide Character Preferences (Nila & Santo on Right Side)
    const charSel = el('select', { id: 'settings-guide-char', class: 'select' }, [
      el('option', { value: 'nila', selected: guidePrefs.character === 'nila', textContent: `Nila — ${GUIDE_CHARACTER_PROFILES.nila.appearance}` }),
      el('option', { value: 'santo', selected: guidePrefs.character === 'santo', textContent: `Santo — ${GUIDE_CHARACTER_PROFILES.santo.appearance}` })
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
      el('h2', { textContent: t('settingsGuideTitle') }),
      el('p', { textContent: t('settingsGuideDesc') }),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-guide-char', class: 'form-label', textContent: t('settingsGuideChar') }),
        charSel
      ]),
      el('div', { class: 'form-group' }, [
        el('label', { for: 'settings-guide-intensity', class: 'form-label', textContent: t('settingsGuideIntensity') }),
        intensitySel
      ]),
      el('label', { class: 'checkbox-row' }, [guideEnableCheck, el('span', { textContent: t('settingsGuideShow') })]),
      el('label', { class: 'checkbox-row' }, [animEnableCheck, el('span', { textContent: t('settingsGuideAnim') })])
    ]);

    // 4. Local Cache & Privacy Maintenance Card
    const storageCard = el('article', { class: 'card prose-card' }, [
      el('h2', { textContent: t('settingsStorageTitle') }),
      el('p', { textContent: t('settingsStorageDesc') }),
      el('div', { class: 'tool-action-bar' }, [
        el('button', {
          type: 'button',
          class: 'btn btn-secondary btn-sm',
          onClick: () => {
            clearRecentFiles();
            clearRecentSearches();
            showToast('Cleared local recent files & search history');
          }
        }, [icon('Trash2', { size: 15 }), el('span', { textContent: t('settingsClearRecent') })]),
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
        }, [icon('RotateCcw', { size: 15 }), el('span', { textContent: t('settingsClearCache') })])
      ])
    ]);

    host.append(langCard, themeCard, installCard, guideCard, storageCard);
  }

  onLanguageChange(() => {
    render();
  });

  await render();
}
