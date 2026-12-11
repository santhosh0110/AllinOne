import { SECTORS, SUBCATEGORIES, NEW_EXPANSION_SUBCATEGORIES } from './sectors-config.js';
import { EXPANSION_TOOLS } from './expansion-catalog.js';
import { DOCUMENT_TOOLS } from './document-catalog.js';
import { EXPANSION_200_TOOLS } from './expansion-200-catalog.js';
import { SPECIALIZED_104_TOOLS } from './specialized-104-catalog.js';
import { ENHANCED_20_TOOLS } from './enhanced-tools-catalog.js';
import { BATCH7_30_TOOLS } from './batch7-tools-catalog.js';
import { buildPlannedTools } from './planned-catalog.js';

export { SECTORS, SUBCATEGORIES, NEW_EXPANSION_SUBCATEGORIES };

// Preserve v1.0 CATEGORIES alias for backward compatibility
export const CATEGORIES = Object.freeze(SECTORS.slice(0, 7));

const V1_RAW_TOOLS = [
  // 1. Calculators
  {
    id: 'basic-calculator',
    name: 'Basic Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Perform arithmetic operations with decimal precision, keyboard input, and safe division-by-zero checks.',
    keywords: ['math', 'add', 'subtract', 'multiply', 'divide', 'arithmetic', 'calc'],
    path: 'tools/calculators/basic-calculator.html',
    icon: 'Calculator',
    popular: false,
    related: ['percentage-calculator', 'discount-calculator', 'tip-calculator']
  },
  {
    id: 'percentage-calculator',
    name: 'Percentage Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Compute percentage of a number, percentage increase, percentage decrease, and percentage difference.',
    keywords: ['percent', 'increase', 'decrease', 'difference', 'ratio'],
    path: 'tools/calculators/percentage-calculator.html',
    icon: 'Percent',
    popular: false,
    related: ['discount-calculator', 'gst-calculator', 'basic-calculator']
  },
  {
    id: 'age-calculator',
    name: 'Age Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Calculate exact age in years, months, and days with leap-year accuracy and date validation.',
    keywords: ['birthday', 'dob', 'years', 'months', 'days', 'age'],
    path: 'tools/calculators/age-calculator.html',
    icon: 'Cake',
    popular: false,
    related: ['date-difference-calculator', 'timestamp-converter', 'countdown-timer']
  },
  {
    id: 'date-difference-calculator',
    name: 'Date Difference Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Find exact days, weeks, months, and years between two dates with inclusive or exclusive counting.',
    keywords: ['days between', 'duration', 'calendar', 'date diff', 'weeks'],
    path: 'tools/calculators/date-difference-calculator.html',
    icon: 'CalendarRange',
    popular: false,
    related: ['age-calculator', 'countdown-timer', 'loan-emi-calculator']
  },
  {
    id: 'discount-calculator',
    name: 'Discount Calculator',
    category: 'calculators',
    categoryLabel: 'Calculators',
    description: 'Quickly determine discount savings and final sale price from original price and discount percentage.',
    keywords: ['sale', 'offer', 'price', 'savings', 'markdown'],
    path: 'tools/calculators/discount-calculator.html',
    icon: 'Tag',
    popular: false,
    related: ['percentage-calculator', 'gst-calculator', 'tip-calculator']
  },

  // 2. Finance & Money
  {
    id: 'loan-emi-calculator',
    name: 'Loan EMI Calculator',
    category: 'finance',
    categoryLabel: 'Finance & Money',
    description: 'Calculate monthly EMI, total interest, total repayment, and full amortization schedule.',
    keywords: ['emi', 'mortgage', 'loan', 'interest', 'amortization', 'finance'],
    path: 'tools/finance/loan-emi-calculator.html',
    icon: 'Landmark',
    popular: false,
    related: ['savings-calculator', 'gst-calculator', 'salary-calculator']
  },
  {
    id: 'gst-calculator',
    name: 'GST Calculator',
    category: 'finance',
    categoryLabel: 'Finance & Money',
    description: 'Add or remove GST from any amount and view exact tax amount and total price.',
    keywords: ['tax', 'gst', 'vat', 'invoice', 'inclusive', 'exclusive'],
    path: 'tools/finance/gst-calculator.html',
    icon: 'Receipt',
    popular: false,
    related: ['discount-calculator', 'percentage-calculator', 'loan-emi-calculator']
  },
  {
    id: 'salary-calculator',
    name: 'Salary Calculator',
    category: 'finance',
    categoryLabel: 'Finance & Money',
    description: 'Convert between monthly and annual gross salary with configurable deductions for estimated take-home pay.',
    keywords: ['paycheck', 'ctc', 'income', 'deductions', 'take-home', 'annual'],
    path: 'tools/finance/salary-calculator.html',
    icon: 'Wallet',
    popular: false,
    related: ['savings-calculator', 'loan-emi-calculator', 'tip-calculator']
  },
  {
    id: 'savings-calculator',
    name: 'Savings Calculator',
    category: 'finance',
    categoryLabel: 'Finance & Money',
    description: 'Project future savings from an initial deposit, monthly contributions, duration, and optional interest.',
    keywords: ['compound interest', 'deposit', 'investment', 'goal', 'future value'],
    path: 'tools/finance/savings-calculator.html',
    icon: 'PiggyBank',
    popular: false,
    related: ['loan-emi-calculator', 'salary-calculator', 'percentage-calculator']
  },
  {
    id: 'tip-calculator',
    name: 'Tip Calculator',
    category: 'finance',
    categoryLabel: 'Finance & Money',
    description: 'Calculate tip amount, total bill, and fair per-person split for dining or group expenses.',
    keywords: ['bill', 'split', 'restaurant', 'gratuity', 'per person'],
    path: 'tools/finance/tip-calculator.html',
    icon: 'Coins',
    popular: false,
    related: ['percentage-calculator', 'discount-calculator', 'basic-calculator']
  },

  // 3. Text & Writing
  {
    id: 'word-counter',
    name: 'Word Counter',
    category: 'text',
    categoryLabel: 'Text & Writing',
    description: 'Count words, characters with and without spaces, sentences, and paragraphs instantly in your browser.',
    keywords: ['words', 'essay', 'writing', 'sentences', 'paragraphs', 'count'],
    path: 'tools/text/word-counter.html',
    icon: 'FileText',
    popular: true,
    related: ['character-counter', 'case-converter', 'text-formatter']
  },
  {
    id: 'character-counter',
    name: 'Character Counter',
    category: 'text',
    categoryLabel: 'Text & Writing',
    description: 'Track live character counts with or without spaces alongside an optional maximum-length limit indicator.',
    keywords: ['chars', 'limit', 'tweet', 'meta description', 'length'],
    path: 'tools/text/character-counter.html',
    icon: 'Hash',
    popular: false,
    related: ['word-counter', 'case-converter', 'text-formatter']
  },
  {
    id: 'case-converter',
    name: 'Case Converter',
    category: 'text',
    categoryLabel: 'Text & Writing',
    description: 'Transform text between UPPERCASE, lowercase, Title Case, Sentence case, and tOGGLE cASE.',
    keywords: ['uppercase', 'lowercase', 'title case', 'sentence case', 'capitalize'],
    path: 'tools/text/case-converter.html',
    icon: 'CaseSensitive',
    popular: false,
    related: ['text-formatter', 'word-counter', 'remove-duplicate-lines']
  },
  {
    id: 'remove-duplicate-lines',
    name: 'Remove Duplicate Lines',
    category: 'text',
    categoryLabel: 'Text & Writing',
    description: 'Deduplicate lists while preserving first occurrences and reporting how many duplicates were removed.',
    keywords: ['dedupe', 'unique lines', 'list cleanup', 'duplicates'],
    path: 'tools/text/remove-duplicate-lines.html',
    icon: 'ListFilter',
    popular: false,
    related: ['text-formatter', 'case-converter', 'word-counter']
  },
  {
    id: 'text-formatter',
    name: 'Text Formatter',
    category: 'text',
    categoryLabel: 'Text & Writing',
    description: 'Trim whitespace, collapse extra spaces, strip empty lines, sort lines, or reverse line order locally.',
    keywords: ['clean text', 'trim', 'sort lines', 'reverse', 'whitespace'],
    path: 'tools/text/text-formatter.html',
    icon: 'AlignLeft',
    popular: false,
    related: ['remove-duplicate-lines', 'case-converter', 'word-counter']
  },

  // 4. QR & Generators
  {
    id: 'qr-code-generator',
    name: 'QR Code Generator',
    category: 'generators',
    categoryLabel: 'QR & Generators',
    description: 'Create crisp QR codes for URLs, text, email, phone, and Wi-Fi credentials with PNG and SVG downloads.',
    keywords: ['qr', 'barcode', 'wifi qr', 'png', 'svg', 'scan'],
    path: 'tools/generators/qr-code-generator.html',
    icon: 'QrCode',
    popular: true,
    related: ['url-encoder-decoder', 'password-generator', 'uuid-generator']
  },
  {
    id: 'password-generator',
    name: 'Password Generator',
    category: 'generators',
    categoryLabel: 'QR & Generators',
    description: 'Generate strong passwords locally using Web Crypto APIs with length, character sets, and strength meter.',
    keywords: ['security', 'crypto', 'strong password', 'random', 'pass'],
    path: 'tools/generators/password-generator.html',
    icon: 'KeyRound',
    popular: true,
    related: ['uuid-generator', 'random-number-generator', 'base64-encoder-decoder']
  },
  {
    id: 'uuid-generator',
    name: 'UUID/GUID Generator',
    category: 'generators',
    categoryLabel: 'QR & Generators',
    description: 'Generate RFC 4122 v4 UUIDs securely in bulk using Web Crypto APIs with one-click copy and download.',
    keywords: ['uuid', 'guid', 'v4', 'unique id', 'identifier'],
    path: 'tools/generators/uuid-generator.html',
    icon: 'Fingerprint',
    popular: false,
    related: ['password-generator', 'random-number-generator', 'json-formatter']
  },
  {
    id: 'random-number-generator',
    name: 'Random Number Generator',
    category: 'generators',
    categoryLabel: 'QR & Generators',
    description: 'Draw unbiased integer or decimal random numbers within any validated min/max range.',
    keywords: ['rng', 'dice', 'lottery', 'integer', 'decimal', 'random'],
    path: 'tools/generators/random-number-generator.html',
    icon: 'Dices',
    popular: false,
    related: ['uuid-generator', 'password-generator', 'basic-calculator']
  },

  // 5. Developer Tools
  {
    id: 'json-formatter',
    name: 'JSON Formatter & Validator',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    description: 'Pretty-print, minify, and validate JSON payloads with detailed syntax error messages.',
    keywords: ['json', 'beautify', 'minify', 'lint', 'validate', 'parse'],
    path: 'tools/developer/json-formatter.html',
    icon: 'Braces',
    popular: true,
    related: ['base64-encoder-decoder', 'url-encoder-decoder', 'regex-tester']
  },
  {
    id: 'base64-encoder-decoder',
    name: 'Base64 Encoder/Decoder',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    description: 'Encode plain UTF-8 text to Base64 or decode Base64 strings safely with invalid-input detection.',
    keywords: ['base64', 'utf8', 'encode', 'decode', 'btoa', 'atob'],
    path: 'tools/developer/base64-encoder-decoder.html',
    icon: 'Binary',
    popular: true,
    related: ['url-encoder-decoder', 'json-formatter', 'password-generator']
  },
  {
    id: 'url-encoder-decoder',
    name: 'URL Encoder/Decoder',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    description: 'Percent-encode and decode URL components safely for query strings and APIs.',
    keywords: ['uri', 'encodeuricomponent', 'query string', 'percent encoding'],
    path: 'tools/developer/url-encoder-decoder.html',
    icon: 'Link',
    popular: false,
    related: ['base64-encoder-decoder', 'qr-code-generator', 'json-formatter']
  },
  {
    id: 'timestamp-converter',
    name: 'Timestamp Converter',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    description: 'Convert Unix timestamps (seconds or milliseconds) to UTC and local dates, and back.',
    keywords: ['epoch', 'unix', 'utc', 'iso8601', 'milliseconds', 'date'],
    path: 'tools/developer/timestamp-converter.html',
    icon: 'Clock',
    popular: false,
    related: ['date-difference-calculator', 'age-calculator', 'json-formatter']
  },
  {
    id: 'regex-tester',
    name: 'Regex Tester',
    category: 'developer',
    categoryLabel: 'Developer Tools',
    description: 'Test regular expressions with flags, live match highlighting, and built-in backtracking safeguards.',
    keywords: ['regexp', 'pattern', 'match', 'flags', 'highlight'],
    path: 'tools/developer/regex-tester.html',
    icon: 'Regex',
    popular: true,
    related: ['json-formatter', 'text-formatter', 'url-encoder-decoder']
  },

  // 6. Travel & Conversion
  {
    id: 'fuel-cost-calculator',
    name: 'Fuel Cost Calculator',
    category: 'conversion',
    categoryLabel: 'Travel & Conversion',
    description: 'Estimate fuel required and total trip fuel cost with an optional return-journey toggle.',
    keywords: ['gas', 'petrol', 'diesel', 'mileage', 'road trip', 'travel'],
    path: 'tools/conversion/fuel-cost-calculator.html',
    icon: 'Fuel',
    popular: false,
    related: ['distance-converter', 'length-converter', 'tip-calculator']
  },
  {
    id: 'distance-converter',
    name: 'Distance Converter',
    category: 'conversion',
    categoryLabel: 'Travel & Conversion',
    description: 'Convert travel and map distances across kilometers, miles, meters, feet, and yards.',
    keywords: ['km', 'miles', 'meters', 'feet', 'yards', 'travel'],
    path: 'tools/conversion/distance-converter.html',
    icon: 'Route',
    popular: false,
    related: ['length-converter', 'fuel-cost-calculator', 'weight-converter']
  },
  {
    id: 'weight-converter',
    name: 'Weight Converter',
    category: 'conversion',
    categoryLabel: 'Travel & Conversion',
    description: 'Convert mass and weight accurately between kilograms, grams, pounds, and ounces.',
    keywords: ['kg', 'grams', 'lbs', 'pounds', 'ounces', 'mass'],
    path: 'tools/conversion/weight-converter.html',
    icon: 'Scale',
    popular: false,
    related: ['length-converter', 'temperature-converter', 'distance-converter']
  },
  {
    id: 'temperature-converter',
    name: 'Temperature Converter',
    category: 'conversion',
    categoryLabel: 'Travel & Conversion',
    description: 'Convert temperatures across Celsius, Fahrenheit, and Kelvin with absolute-zero validation.',
    keywords: ['celsius', 'fahrenheit', 'kelvin', 'weather', 'heat'],
    path: 'tools/conversion/temperature-converter.html',
    icon: 'Thermometer',
    popular: false,
    related: ['weight-converter', 'length-converter', 'distance-converter']
  },
  {
    id: 'length-converter',
    name: 'Length Converter',
    category: 'conversion',
    categoryLabel: 'Travel & Conversion',
    description: 'Convert measurements across mm, cm, m, km, inches, feet, yards, and miles simultaneously.',
    keywords: ['mm', 'cm', 'inches', 'feet', 'yards', 'meters'],
    path: 'tools/conversion/length-converter.html',
    icon: 'Ruler',
    popular: false,
    related: ['distance-converter', 'weight-converter', 'temperature-converter']
  },

  // 7. Productivity
  {
    id: 'todo-list',
    name: 'To-do List',
    category: 'productivity',
    categoryLabel: 'Productivity',
    description: 'Manage daily tasks locally with add, edit, complete, delete, and clear-completed actions.',
    keywords: ['tasks', 'checklist', 'planner', 'local', 'productivity'],
    path: 'tools/productivity/todo-list.html',
    icon: 'CheckSquare',
    popular: true,
    related: ['daily-notes', 'pomodoro-timer', 'countdown-timer']
  },
  {
    id: 'pomodoro-timer',
    name: 'Pomodoro Timer',
    category: 'productivity',
    categoryLabel: 'Productivity',
    description: 'Stay focused with customizable work, short break, and long break intervals plus optional sound alerts.',
    keywords: ['focus', 'study', 'work timer', 'break', 'pomodoro'],
    path: 'tools/productivity/pomodoro-timer.html',
    icon: 'Timer',
    popular: false,
    related: ['countdown-timer', 'stopwatch', 'todo-list']
  },
  {
    id: 'stopwatch',
    name: 'Stopwatch',
    category: 'productivity',
    categoryLabel: 'Productivity',
    description: 'Precision stopwatch with millisecond display, start/pause/reset controls, and lap history.',
    keywords: ['laps', 'chrono', 'elapsed time', 'timer'],
    path: 'tools/productivity/stopwatch.html',
    icon: 'Clock',
    popular: false,
    related: ['countdown-timer', 'pomodoro-timer', 'timestamp-converter']
  },
  {
    id: 'countdown-timer',
    name: 'Countdown Timer',
    category: 'productivity',
    categoryLabel: 'Productivity',
    description: 'Set hours, minutes, and seconds for a reliable countdown with audio and visual completion alerts.',
    keywords: ['alarm', 'countdown', 'kitchen timer', 'remind'],
    path: 'tools/productivity/countdown-timer.html',
    icon: 'Hourglass',
    popular: false,
    related: ['pomodoro-timer', 'stopwatch', 'date-difference-calculator']
  },
  {
    id: 'daily-notes',
    name: 'Daily Notes',
    category: 'productivity',
    categoryLabel: 'Productivity',
    description: 'Capture, edit, and organize private notes saved automatically in your browser.',
    keywords: ['scratchpad', 'memo', 'notebook', 'autosave', 'journal'],
    path: 'tools/productivity/daily-notes.html',
    icon: 'StickyNote',
    popular: false,
    related: ['todo-list', 'word-counter', 'pomodoro-timer']
  }
];

const V1_TOOLS = V1_RAW_TOOLS.map((t) => ({
  ...t,
  slug: t.id,
  sectorId: t.category,
  subcategoryId: `core-${t.category}`,
  tags: t.keywords,
  modulePath: `./tools/${t.category}/${t.id}.js`,
  trending: Boolean(t.popular),
  status: 'Tested',
  createdAt: '2026-12-01',
  updatedAt: '2026-12-04'
}));

const sectorMap = new Map(SECTORS.map((s) => [s.id, s]));

// Populate related tools within each expansion subcategory
const expBySub = new Map();
for (const t of EXPANSION_TOOLS) {
  if (!expBySub.has(t.subcategoryId)) expBySub.set(t.subcategoryId, []);
  expBySub.get(t.subcategoryId).push(t);
}

const ENRICHED_EXPANSION = EXPANSION_TOOLS.map((t) => {
  const siblings = (expBySub.get(t.subcategoryId) || []).filter((s) => s.id !== t.id).slice(0, 3).map((s) => s.id);
  const sector = sectorMap.get(t.sectorId);
  return {
    ...t,
    categoryLabel: sector ? sector.name : t.categoryLabel,
    related: siblings
  };
});

const ENRICHED_SPECIALIZED = SPECIALIZED_104_TOOLS.map((t) => {
  const sector = sectorMap.get(t.sectorId);
  return {
    ...t,
    categoryLabel: sector ? sector.name : t.categoryLabel
  };
});

const ENRICHED_ENHANCED = ENHANCED_20_TOOLS.map((t) => {
  const sector = sectorMap.get(t.sectorId);
  return {
    ...t,
    categoryLabel: sector ? sector.name : t.categoryLabel
  };
});

const ENRICHED_BATCH7 = BATCH7_30_TOOLS.map((t) => {
  const sector = sectorMap.get(t.sectorId);
  return {
    ...t,
    categoryLabel: sector ? sector.name : t.categoryLabel
  };
});

const usedIds = new Set([...V1_TOOLS, ...ENRICHED_EXPANSION, ...DOCUMENT_TOOLS, ...EXPANSION_200_TOOLS, ...ENRICHED_SPECIALIZED, ...ENRICHED_ENHANCED, ...ENRICHED_BATCH7].map((t) => t.id));
const usedSlugs = new Set([...V1_TOOLS, ...ENRICHED_EXPANSION, ...DOCUMENT_TOOLS, ...EXPANSION_200_TOOLS, ...ENRICHED_SPECIALIZED, ...ENRICHED_ENHANCED, ...ENRICHED_BATCH7].map((t) => t.slug));
const PLANNED_TOOLS = buildPlannedTools(usedIds, usedSlugs, 800);

export const ALL_TOOLS = Object.freeze([...V1_TOOLS, ...ENRICHED_EXPANSION, ...DOCUMENT_TOOLS, ...EXPANSION_200_TOOLS, ...ENRICHED_SPECIALIZED, ...ENRICHED_ENHANCED, ...ENRICHED_BATCH7, ...PLANNED_TOOLS]);

// Public directory exposes ONLY Completed & Tested functional tools
export const PUBLIC_TOOLS = Object.freeze(
  ALL_TOOLS.filter((t) => t.status === 'Completed' || t.status === 'Tested')
);

// Preserve v1.0 TOOLS export pointing to live public tools
export const TOOLS = PUBLIC_TOOLS;

const toolIndex = new Map(ALL_TOOLS.map((t) => [t.id, t]));
const slugIndex = new Map(ALL_TOOLS.map((t) => [t.slug, t]));

export function getToolById(id) {
  return toolIndex.get(id) || null;
}

export function getToolBySlug(slug) {
  return slugIndex.get(slug) || null;
}

export function getCategoryById(id) {
  return sectorMap.get(id) || null;
}

export function getSectorById(id) {
  return sectorMap.get(id) || null;
}

export function getSubcategoryById(id) {
  return SUBCATEGORIES.find((s) => s.id === id) || null;
}

export function getPublicTools() {
  return PUBLIC_TOOLS;
}

export function getToolsByCategory(categoryId, includePlanned = false) {
  const source = includePlanned ? ALL_TOOLS : PUBLIC_TOOLS;
  return source.filter((t) => t.category === categoryId || t.sectorId === categoryId);
}

export function getToolsBySector(sectorId, includePlanned = false) {
  return getToolsByCategory(sectorId, includePlanned);
}

export function getToolsBySubcategory(subcategoryId, includePlanned = false) {
  const source = includePlanned ? ALL_TOOLS : PUBLIC_TOOLS;
  return source.filter((t) => t.subcategoryId === subcategoryId);
}

const FEATURED_POPULAR_PRIORITY = [
  'merge-pdf',
  'compress-pdf',
  'sign-stamp-pdf',
  'image-compressor',
  'image-background-remover',
  'invoice-creator',
  'resume-builder',
  'qr-code-generator',
  'password-generator',
  'json-formatter',
  'pdf-to-images',
  'images-to-pdf',
  'image-resizer',
  'image-collage-grid-maker',
  'credit-note-generator',
  'rent-receipt-generator',
  'proforma-invoice-generator',
  'offer-letter-generator',
  'rental-agreement-generator',
  'pdf-metadata-editor',
  'image-mockup-framer',
  'curl-to-fetch-converter'
];

export function getPopularTools() {
  const rank = new Map(FEATURED_POPULAR_PRIORITY.map((id, idx) => [id, idx]));
  return PUBLIC_TOOLS
    .filter((t) => t.popular)
    .sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id) : 9999;
      const rb = rank.has(b.id) ? rank.get(b.id) : 9999;
      if (ra !== rb) return ra - rb;
      return a.name.localeCompare(b.name);
    });
}

export function getTrendingTools() {
  return PUBLIC_TOOLS.filter((t) => t.trending);
}

export function detectDuplicateTools(toolsList = ALL_TOOLS) {
  const seenIds = new Map();
  const seenSlugs = new Map();
  const seenNames = new Map();
  const duplicates = [];

  for (const tool of toolsList) {
    if (seenIds.has(tool.id)) {
      duplicates.push({ type: 'id', value: tool.id, first: seenIds.get(tool.id), duplicate: tool.id });
    } else {
      seenIds.set(tool.id, tool.id);
    }
    if (seenSlugs.has(tool.slug)) {
      duplicates.push({ type: 'slug', value: tool.slug, first: seenSlugs.get(tool.slug), duplicate: tool.id });
    } else {
      seenSlugs.set(tool.slug, tool.id);
    }
    const normName = tool.name.trim().toLowerCase();
    if (seenNames.has(normName)) {
      duplicates.push({ type: 'name', value: tool.name, first: seenNames.get(normName), duplicate: tool.id });
    } else {
      seenNames.set(normName, tool.id);
    }
  }
  return duplicates;
}

export function getRegistryStats(toolsList = ALL_TOOLS) {
  const total = toolsList.length;
  const completed = toolsList.filter((t) => t.status === 'Completed' || t.status === 'Tested').length;
  const inDevelopment = toolsList.filter((t) => t.status === 'In Development').length;
  const planned = toolsList.filter((t) => t.status === 'Planned').length;
  const pending = total - completed;
  const completionPercent = total > 0 ? Number(((completed / total) * 100).toFixed(1)) : 0;

  return {
    total,
    completed,
    inDevelopment,
    planned,
    pending,
    completionPercent,
    sectorsCount: SECTORS.length,
    subcategoriesCount: SUBCATEGORIES.length,
    expansionSubcategoriesCount: NEW_EXPANSION_SUBCATEGORIES.length
  };
}
