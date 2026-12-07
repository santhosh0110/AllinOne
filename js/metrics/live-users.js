/**
 * Privacy-first live active user counter.
 * Uses an ephemeral random per-tab token in sessionStorage (zero PII, IPs, or cookies),
 * pings /api/metrics/ping when Cloudflare Worker + D1 is present, and degrades honestly offline.
 */
import { t, formatLocalizedNumber, onLanguageChange } from '../i18n/i18n.js';

const TOKEN_KEY = 'everydaykit_live_session_token';
const PINGED_KEY = 'everydaykit_live_session_pinged';
let lastMetricsSnapshot = { activeUsers: 1, totalSessions: null, mode: 'local' };

function randomToken() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return `${Date.now().toString(36)}_${Math.floor(Math.random() * 1e6).toString(36)}`;
}

function getEphemeralSession() {
  try {
    let token = sessionStorage.getItem(TOKEN_KEY);
    let isNewSession = false;
    if (!token) {
      token = randomToken();
      sessionStorage.setItem(TOKEN_KEY, token);
      isNewSession = true;
    } else if (!sessionStorage.getItem(PINGED_KEY)) {
      isNewSession = true;
    }
    return { token, isNewSession };
  } catch {
    return { token: randomToken(), isNewSession: false };
  }
}

function applyCountsToDom(snapshot) {
  lastMetricsSnapshot = snapshot;
  const { activeUsers, totalSessions, mode } = snapshot;
  const heroCountEl = document.getElementById('live-users-count');
  const heroSubEl = document.getElementById('live-users-sub');
  const footerUsersEl = document.getElementById('footer-live-users');

  const displayActive = Number.isFinite(activeUsers) && activeUsers > 0 ? activeUsers : 1;
  const formattedActive = formatLocalizedNumber(displayActive);
  const hasGlobal = (mode === 'd1-live' || mode === 'do-live') && Number.isFinite(totalSessions);
  const visitWord = totalSessions === 1 ? t('visitSingular') : t('visitPlural');
  const formattedTotal = hasGlobal ? formatLocalizedNumber(totalSessions) : '';

  if (heroCountEl) {
    heroCountEl.textContent = formattedActive;
    heroCountEl.title = hasGlobal
      ? t('liveActiveFooter', { active: formattedActive, total: formattedTotal, visitWord })
      : t('liveLocalUser', { count: formattedActive });
  }
  if (heroSubEl) {
    heroSubEl.textContent = hasGlobal ? `${formattedTotal} ${visitWord}` : t('liveNow');
  }
  if (footerUsersEl) {
    footerUsersEl.textContent = hasGlobal
      ? t('liveActiveFooter', { active: formattedActive, total: formattedTotal, visitWord })
      : t('liveLocalUser', { count: formattedActive });
  }
}

export function initLiveUserCounter() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  onLanguageChange(() => {
    applyCountsToDom(lastMetricsSnapshot);
  });

  async function syncCount() {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      applyCountsToDom({ activeUsers: 1, totalSessions: null, mode: 'offline' });
      return;
    }
    const { token, isNewSession } = getEphemeralSession();
    try {
      const res = await fetch('/api/metrics/ping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionToken: token,
          isNewSession,
          pagePath: window.location.pathname || '/'
        }),
        keepalive: true
      });
      if (!res.ok) {
        applyCountsToDom({ activeUsers: 1, totalSessions: null, mode: 'local-static' });
        return;
      }
      const data = await res.json();
      if (data && (data.mode === 'd1-live' || data.mode === 'do-live')) {
        try {
          sessionStorage.setItem(PINGED_KEY, '1');
        } catch {}
        applyCountsToDom({
          activeUsers: Number(data.activeUsers || 1),
          totalSessions: Number(data.totalSessions || 1),
          mode: data.mode
        });
      } else {
        applyCountsToDom({ activeUsers: 1, totalSessions: null, mode: 'edge-no-db' });
      }
    } catch {
      applyCountsToDom({ activeUsers: 1, totalSessions: null, mode: 'local-static' });
    }
  }

  // Defer initial ping slightly so it never blocks first paint
  setTimeout(syncCount, 250);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncCount();
  });
  setInterval(() => {
    if (document.visibilityState === 'visible') syncCount();
  }, 20000);
}
