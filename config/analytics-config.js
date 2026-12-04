/**
 * Configurable Plausible Analytics integration (disabled by default for $0/month operation).
 * Set enabled: true and update domain/scriptSrc when Plausible Cloud or self-hosted CE is active.
 */
export const ANALYTICS_CONFIG = Object.freeze({
  enabled: false,
  domain: 'everydaykit.example',
  scriptSrc: 'https://plausible.io/js/script.js',
  apiEndpoint: 'https://plausible.io/api/event',
  trackEvents: Object.freeze({
    toolOpened: true,
    toolCompleted: true,
    categorySelected: true,
    searchPerformed: true,
    favoriteChanged: true
  })
});
