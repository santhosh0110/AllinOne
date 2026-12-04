/* Pre-paint theme & look initializer (loaded synchronously in <head>, CSP-safe without inline scripts) */
(function initThemePrePaint() {
  try {
    var saved = window.localStorage ? window.localStorage.getItem('everydaykit_theme') : null;
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var resolved = (saved === 'light' || saved === 'dark') ? saved : (prefersLight && saved === 'system' ? 'light' : 'dark');
    var savedLook = window.localStorage ? window.localStorage.getItem('everydaykit_look') : null;
    var resolvedLook = (savedLook === 'aurora' || savedLook === 'studio') ? savedLook : 'studio';
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-look', resolvedLook);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-look', 'studio');
  }
})();
