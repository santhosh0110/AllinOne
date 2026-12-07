/**
 * EverydayKit 2.0 Supported Languages & Regional Catalog
 * Covers Global (English), Asian, Middle East (including RTL), and European languages.
 */

export const LANGUAGE_REGIONS = Object.freeze([
  { id: 'global', labelKey: 'regionGlobal', defaultLabel: 'Global' },
  { id: 'asian', labelKey: 'regionAsian', defaultLabel: 'Asian Languages' },
  { id: 'middle-east', labelKey: 'regionMiddleEast', defaultLabel: 'Middle East Languages' },
  { id: 'european', labelKey: 'regionEuropean', defaultLabel: 'European Languages' }
]);

export const SUPPORTED_LANGUAGES = Object.freeze([
  // Global
  { code: 'en', name: 'English', englishName: 'English', shortCode: 'EN', dir: 'ltr', region: 'global' },

  // Asian Languages
  { code: 'hi', name: 'हिन्दी', englishName: 'Hindi', shortCode: 'HI', dir: 'ltr', region: 'asian' },
  { code: 'ta', name: 'தமிழ்', englishName: 'Tamil', shortCode: 'TA', dir: 'ltr', region: 'asian' },
  { code: 'zh', name: '简体中文', englishName: 'Chinese (Simplified)', shortCode: 'ZH', dir: 'ltr', region: 'asian' },
  { code: 'ja', name: '日本語', englishName: 'Japanese', shortCode: 'JA', dir: 'ltr', region: 'asian' },
  { code: 'ko', name: '한국어', englishName: 'Korean', shortCode: 'KO', dir: 'ltr', region: 'asian' },
  { code: 'id', name: 'Bahasa Indonesia', englishName: 'Indonesian', shortCode: 'ID', dir: 'ltr', region: 'asian' },
  { code: 'th', name: 'ไทย', englishName: 'Thai', shortCode: 'TH', dir: 'ltr', region: 'asian' },
  { code: 'vi', name: 'Tiếng Việt', englishName: 'Vietnamese', shortCode: 'VI', dir: 'ltr', region: 'asian' },

  // Middle East Languages (RTL + Turkish)
  { code: 'ar', name: 'العربية', englishName: 'Arabic', shortCode: 'AR', dir: 'rtl', region: 'middle-east' },
  { code: 'he', name: 'עברית', englishName: 'Hebrew', shortCode: 'HE', dir: 'rtl', region: 'middle-east' },
  { code: 'fa', name: 'فارسی', englishName: 'Persian', shortCode: 'FA', dir: 'rtl', region: 'middle-east' },
  { code: 'tr', name: 'Türkçe', englishName: 'Turkish', shortCode: 'TR', dir: 'ltr', region: 'middle-east' },

  // European Languages
  { code: 'es', name: 'Español', englishName: 'Spanish', shortCode: 'ES', dir: 'ltr', region: 'european' },
  { code: 'fr', name: 'Français', englishName: 'French', shortCode: 'FR', dir: 'ltr', region: 'european' },
  { code: 'de', name: 'Deutsch', englishName: 'German', shortCode: 'DE', dir: 'ltr', region: 'european' },
  { code: 'it', name: 'Italiano', englishName: 'Italian', shortCode: 'IT', dir: 'ltr', region: 'european' },
  { code: 'pt', name: 'Português', englishName: 'Portuguese', shortCode: 'PT', dir: 'ltr', region: 'european' },
  { code: 'nl', name: 'Nederlands', englishName: 'Dutch', shortCode: 'NL', dir: 'ltr', region: 'european' },
  { code: 'pl', name: 'Polski', englishName: 'Polish', shortCode: 'PL', dir: 'ltr', region: 'european' },
  { code: 'ru', name: 'Русский', englishName: 'Russian', shortCode: 'RU', dir: 'ltr', region: 'european' }
]);

export const RTL_LANGUAGE_CODES = Object.freeze(['ar', 'he', 'fa']);

const LANGUAGE_MAP = new Map(SUPPORTED_LANGUAGES.map((item) => [item.code, item]));

export function normalizeLanguageCode(raw) {
  if (!raw || typeof raw !== 'string') return 'en';
  const clean = raw.trim().toLowerCase().replace('_', '-');
  if (LANGUAGE_MAP.has(clean)) return clean;
  const primary = clean.split('-')[0];
  if (LANGUAGE_MAP.has(primary)) return primary;
  return 'en';
}

export function getLanguageMeta(code) {
  const norm = normalizeLanguageCode(code);
  return LANGUAGE_MAP.get(norm) || SUPPORTED_LANGUAGES[0];
}

export function getLanguagesByRegion(regionId) {
  return SUPPORTED_LANGUAGES.filter((l) => l.region === regionId);
}

export function detectBrowserLanguage(navigatorLike = typeof navigator !== 'undefined' ? navigator : null) {
  if (!navigatorLike) return 'en';
  const candidates = [];
  if (Array.isArray(navigatorLike.languages)) candidates.push(...navigatorLike.languages);
  if (navigatorLike.language) candidates.push(navigatorLike.language);

  for (const cand of candidates) {
    const clean = String(cand || '').trim().toLowerCase().replace('_', '-');
    const primary = clean.split('-')[0];
    if (LANGUAGE_MAP.has(clean)) return clean;
    if (LANGUAGE_MAP.has(primary)) return primary;
  }
  return 'en';
}
