import { ANALYTICS_CONFIG } from '../config/analytics-config.js';

const ALLOWED_EVENTS = new Set([
  'tool_opened',
  'tool_completed',
  'tool_failed',
  'category_selected',
  'search_performed',
  'conversion_completed',
  'download_completed',
  'favorite_added',
  'favorite_removed',
  'pwa_install_prompted',
  'pwa_installed',
  'donation_popup_displayed',
  'donation_popup_dismissed',
  'donation_link_clicked',
  'assistant_queried'
]);

const eventBuffer = [];

/**
 * Strips any sensitive fields and only emits aggregate metadata props.
 */
export function sanitizeEventProps(props = {}) {
  const safe = {};
  const allowedKeys = ['toolId', 'sectorId', 'subcategoryId', 'filter', 'resultCount', 'operation', 'format'];
  for (const key of allowedKeys) {
    if (props[key] !== undefined && props[key] !== null && props[key] !== '') {
      safe[key] = typeof props[key] === 'number' ? props[key] : String(props[key]).slice(0, 80);
    }
  }
  return safe;
}

export function trackEvent(eventName, props = {}) {
  if (!ALLOWED_EVENTS.has(eventName)) return false;
  const safeProps = sanitizeEventProps(props);

  eventBuffer.push({ name: eventName, props: safeProps, timestamp: Date.now() });
  if (eventBuffer.length > 100) eventBuffer.shift();

  if (!ANALYTICS_CONFIG.enabled) {
    return false;
  }

  if (typeof window !== 'undefined' && typeof window.plausible === 'function') {
    window.plausible(eventName, { props: safeProps });
    return true;
  }
  return false;
}

export function getRecordedAnalyticsBuffer() {
  return [...eventBuffer];
}

export function initAnalytics() {
  if (typeof window === 'undefined') return;

  window.addEventListener('everydaykit:analytics-event', (e) => {
    if (e && e.detail && e.detail.name) {
      trackEvent(e.detail.name, e.detail.props || {});
    }
  });

  if (!ANALYTICS_CONFIG.enabled) return;

  if (typeof document !== 'undefined' && !document.querySelector('script[data-plausible-script]')) {
    const script = document.createElement('script');
    script.defer = true;
    script.dataset.domain = ANALYTICS_CONFIG.domain;
    script.dataset.plausibleScript = 'true';
    script.src = ANALYTICS_CONFIG.scriptSrc;
    document.head.appendChild(script);
  }
}
