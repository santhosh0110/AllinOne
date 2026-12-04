/**
 * Pure logic for Subcategory 14: Communication & Writing (10 tools).
 */

function reqNum(val, label, { min = -Infinity, max = Infinity } = {}) {
  const n = Number(val);
  if (val === '' || val === null || val === undefined || !Number.isFinite(n)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (n < min || n > max) throw new Error(`${label} must be between ${min} and ${max}.`);
  return n;
}

export function generateSeoSlug({ title }) {
  const raw = String(title || '').trim();
  if (!raw) throw new Error('Enter a title or phrase to slugify.');
  const slug = raw
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) throw new Error('Enter alphanumeric characters to build a slug.');
  return { slug, length: slug.length };
}

export function calcSpeechDuration({ textOrWords, wpm = 135 }) {
  const rate = reqNum(wpm, 'Speaking pace (WPM)', { min: 60, max: 300 });
  const raw = String(textOrWords || '').trim();
  if (!raw) throw new Error('Enter a word count or paste your speech text.');
  const wordCount = /^\d+$/.test(raw) ? Number(raw) : raw.split(/\s+/).filter(Boolean).length;
  const totalSec = Math.round((wordCount / rate) * 60);
  return {
    wordCount,
    duration: `${Math.floor(totalSec / 60)}m ${totalSec % 60}s`,
    totalMinutes: Number((totalSec / 60).toFixed(1))
  };
}

const SPAM_TRIGGERS = ['free!!!', 'act now', 'guaranteed', 'winner', 'urgent', '100% free', 'click below', 'cash bonus'];

export function analyzeEmailSubject({ subject }) {
  const s = String(subject || '').trim();
  if (!s) throw new Error('Enter an email subject line.');
  const words = s.split(/\s+/).filter(Boolean).length;
  const lower = s.toLowerCase();
  const triggersFound = SPAM_TRIGGERS.filter((t) => lower.includes(t));
  const allCapsWords = s.split(/\s+/).filter((w) => w.length > 2 && w === w.toUpperCase() && /[A-Z]/.test(w)).length;
  const mobileSafe = s.length <= 45 ? 'Fits mobile inbox' : s.length <= 60 ? 'Desktop OK, may truncate on mobile' : 'Likely truncated (>60 chars)';
  return { charCount: s.length, wordCount: words, mobileSafe, triggersFound, allCapsWords };
}

const MINOR_WORDS = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'for', 'nor', 'on', 'at', 'to', 'from', 'by', 'in', 'of', 'with', 'as']);

export function capitalizeHeadline({ headline }) {
  const raw = String(headline || '').trim();
  if (!raw) throw new Error('Enter a headline to capitalize.');
  const words = raw.split(/\s+/);
  const formatted = words.map((w, idx) => {
    const lower = w.toLowerCase();
    if (idx !== 0 && idx !== words.length - 1 && MINOR_WORDS.has(lower)) return lower;
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }).join(' ');
  return { formatted };
}

export function checkPalindromeAnagram({ textA, textB = '' }) {
  const clean = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const a = clean(textA);
  if (!a) throw new Error('Enter text in Field A.');
  const isPalindrome = a === [...a].reverse().join('');
  const b = clean(textB);
  let isAnagram = null;
  if (b) {
    isAnagram = [...a].sort().join('') === [...b].sort().join('');
  }
  return { isPalindrome, isAnagram };
}

const STOP_WORDS = new Set(['the', 'and', 'a', 'an', 'of', 'to', 'in', 'is', 'it', 'for', 'on', 'with', 'as', 'at', 'by', 'that', 'this']);

export function analyzeKeywordDensity({ text, ignoreStopWords = true }) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Enter text to analyze keyword density.');
  const tokens = raw.toLowerCase().match(/[a-z0-9']+/g) || [];
  if (tokens.length === 0) throw new Error('No analyzable words found.');
  const counts = new Map();
  for (const tok of tokens) {
    if (ignoreStopWords && STOP_WORDS.has(tok)) continue;
    counts.set(tok, (counts.get(tok) || 0) + 1);
  }
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count, densityPct: Number(((count / tokens.length) * 100).toFixed(2)) }));
  return { totalWords: tokens.length, top };
}

const MORSE_MAP = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---',
  K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-',
  U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.'
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

export function translateMorse({ input, mode = 'encode' }) {
  const raw = String(input || '').trim();
  if (!raw) throw new Error('Enter text or Morse code.');
  if (mode === 'encode') {
    const encoded = raw.toUpperCase().split(/\s+/).map((word) =>
      [...word].map((ch) => MORSE_MAP[ch] || '').filter(Boolean).join(' ')
    ).filter(Boolean).join(' / ');
    return { output: encoded };
  }
  const decoded = raw.split(/\s*\/\s*/).map((word) =>
    word.trim().split(/\s+/).map((code) => MORSE_REV[code] || '?').join('')
  ).join(' ');
  return { output: decoded };
}

const NATO_MAP = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel',
  I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa',
  Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey',
  X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
  0: 'Zero', 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine'
};

export function convertToNatoPhonetic({ text }) {
  const raw = String(text || '').trim();
  if (!raw) throw new Error('Enter text or a code to spell phonetically.');
  const tokens = [...raw.toUpperCase()].map((ch) => {
    if (ch === ' ') return '[space]';
    return NATO_MAP[ch] || ch;
  });
  return { output: tokens.join(' · ') };
}

const LOREM_SENTENCES = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
  'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.',
  'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.'
];

export function generateLoremIpsum({ paragraphs = 3, sentencesPerParagraph = 4 }) {
  const p = Math.round(reqNum(paragraphs, 'Paragraphs', { min: 1, max: 20 }));
  const s = Math.round(reqNum(sentencesPerParagraph, 'Sentences per paragraph', { min: 1, max: 10 }));
  const out = [];
  for (let i = 0; i < p; i++) {
    const para = [];
    for (let j = 0; j < s; j++) {
      para.push(LOREM_SENTENCES[(i + j) % LOREM_SENTENCES.length]);
    }
    out.push(para.join(' '));
  }
  return { output: out.join('\n\n') };
}

export function batchFindReplace({ text, findText, replaceText = '', caseSensitive = false }) {
  const src = String(text ?? '');
  const needle = String(findText ?? '');
  if (!needle) throw new Error('Enter text to find.');
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = new RegExp(escaped, caseSensitive ? 'g' : 'gi');
  let count = 0;
  const output = src.replace(rx, () => {
    count++;
    return String(replaceText);
  });
  return { output, replacements: count };
}
