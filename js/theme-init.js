/* Pre-paint theme, look & language/RTL initializer (loaded synchronously in <head>, CSP-safe without inline scripts) */
(function initThemePrePaint() {
  try {
    var saved = window.localStorage ? window.localStorage.getItem('everydaykit_theme') : null;
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    var resolved = (saved === 'light' || saved === 'dark') ? saved : (prefersLight && saved === 'system' ? 'light' : 'dark');
    var savedLook = window.localStorage ? window.localStorage.getItem('everydaykit_look') : null;
    var resolvedLook = (savedLook === 'studio' || savedLook === 'aurora') ? savedLook : 'aurora';
    document.documentElement.setAttribute('data-theme', resolved);
    document.documentElement.setAttribute('data-look', resolvedLook);

    var savedLang = window.localStorage ? window.localStorage.getItem('everydaykit_language') : null;
    if (savedLang && /^[a-z]{2}(-[a-z]{2})?$/i.test(savedLang)) {
      var cleanLang = savedLang.toLowerCase();
      document.documentElement.lang = cleanLang;
      document.documentElement.dir = (cleanLang === 'ar' || cleanLang === 'he' || cleanLang === 'fa') ? 'rtl' : 'ltr';
    }
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.setAttribute('data-look', 'aurora');
  }
})();
