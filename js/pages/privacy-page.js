import { safeStorage } from '../storage.js';
import { applyTheme } from '../theme.js';
import { showToast } from '../utils/dom.js';

export function initPrivacyPage() {
  const clearBtn = document.getElementById('clear-all-local-data-btn');
  const statusEl = document.getElementById('clear-local-status');
  if (!clearBtn) return;

  let armed = false;

  clearBtn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      clearBtn.textContent = 'Click again to permanently clear all EverydayKit local data';
      setTimeout(() => {
        armed = false;
        clearBtn.textContent = 'Clear All Local EverydayKit Data';
      }, 4500);
      return;
    }
    armed = false;
    safeStorage.clearAppKeys();
    applyTheme('system');
    clearBtn.textContent = 'Clear All Local EverydayKit Data';
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = 'All EverydayKit favorites, history, tasks, notes, and preferences have been cleared from this browser.';
    }
    showToast('All local EverydayKit data cleared');
  });
}
