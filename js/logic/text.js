/**
 * Pure logic for Category 3: Text & Writing (Zero DOM dependencies).
 */

export function analyzeWords(text) {
  const str = String(text || '');
  const trimmed = str.trim();

  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const charCount = str.length;
  const charNoSpaces = str.replace(/\s/g, '').length;

  const sentences = trimmed
    ? trimmed.split(/[.!?]+(?:\s|$)/).map((s) => s.trim()).filter(Boolean)
    : [];

  const paragraphs = trimmed
    ? trimmed.split(/\n\s*\n+/).map((p) => p.trim()).filter(Boolean)
    : [];

  const normalizedWords = words
    .map((w) => w.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, ''))
    .filter(Boolean);
  const uniqueWords = new Set(normalizedWords).size;
  const totalWordChars = normalizedWords.reduce((sum, w) => sum + w.length, 0);
  const avgWordLength = normalizedWords.length ? Number((totalWordChars / normalizedWords.length).toFixed(1)) : 0;

  const freq = new Map();
  const STOP_WORDS = new Set(['the', 'and', 'for', 'that', 'with', 'this', 'you', 'are', 'from', 'have', 'was', 'your', 'not', 'but', 'all', 'can', 'will']);
  for (const w of normalizedWords) {
    if (w.length < 3 || STOP_WORDS.has(w)) continue;
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  const topKeywords = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  return {
    wordCount: words.length,
    charCount,
    charNoSpaces,
    sentenceCount: sentences.length,
    paragraphCount: paragraphs.length,
    uniqueWords,
    avgWordLength,
    readingMinutes: words.length ? Math.max(1, Math.ceil(words.length / 200)) : 0,
    speakingMinutes: words.length ? Math.max(1, Math.ceil(words.length / 130)) : 0,
    topKeywords
  };
}

export function analyzeCharacters(text, maxLength = null) {
  const str = String(text || '');
  const withSpaces = str.length;
  const withoutSpaces = str.replace(/\s/g, '').length;
  const lines = str ? str.split(/\r?\n/).length : 0;

  let limitInfo = null;
  if (maxLength !== null && maxLength !== '' && Number.isFinite(Number(maxLength)) && Number(maxLength) > 0) {
    const limit = Math.floor(Number(maxLength));
    const remaining = limit - withSpaces;
    limitInfo = {
      limit,
      remaining,
      exceeded: remaining < 0
    };
  }

  return { withSpaces, withoutSpaces, lines, limitInfo };
}

export function convertCase(text, mode) {
  const str = String(text || '');
  switch (mode) {
    case 'upper':
      return str.toUpperCase();
    case 'lower':
      return str.toLowerCase();
    case 'title':
      return str
        .toLowerCase()
        .replace(/(^|[\s\-_/])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
    case 'sentence':
      return str
        .toLowerCase()
        .replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, prefix, ch) => prefix + ch.toUpperCase());
    case 'toggle':
      return Array.from(str)
        .map((ch) => (ch === ch.toUpperCase() ? ch.toLowerCase() : ch.toUpperCase()))
        .join('');
    default:
      throw new Error('Unsupported case conversion mode.');
  }
}

export function removeDuplicateLines(text, { ignoreCase = false, trimLines = false } = {}) {
  const raw = String(text || '');
  if (!raw) return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };

  const lines = raw.split(/\r?\n/);
  const seen = new Set();
  const unique = [];

  for (const line of lines) {
    const normalizedLine = trimLines ? line.trim() : line;
    const key = ignoreCase ? normalizedLine.toLowerCase() : normalizedLine;
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(normalizedLine);
    }
  }

  return {
    output: unique.join('\n'),
    originalCount: lines.length,
    uniqueCount: unique.length,
    removedCount: lines.length - unique.length
  };
}

export function formatText(text, {
  trimLines = false,
  collapseSpaces = false,
  removeEmptyLines = false,
  sortLines = false,
  reverseLines = false
} = {}) {
  let lines = String(text || '').split(/\r?\n/);

  if (trimLines) {
    lines = lines.map((l) => l.trim());
  }
  if (collapseSpaces) {
    lines = lines.map((l) => l.replace(/[ \t]{2,}/g, ' '));
  }
  if (removeEmptyLines) {
    lines = lines.filter((l) => l.trim() !== '');
  }
  if (sortLines) {
    lines = [...lines].sort((a, b) => a.localeCompare(b));
  }
  if (reverseLines) {
    lines = [...lines].reverse();
  }

  return lines.join('\n');
}
