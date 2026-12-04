import * as logic from '../../logic/expansion/communication-writing.js';
import { mountExpansionTool } from '../expansion-runner.js';

const SPECS = {
  'slug-url-generator': {
    actionLabel: 'Generate Slug',
    fields: [{ name: 'title', label: 'Article Title or Phrase', type: 'text', defaultValue: 'EverydayKit 2.0: 200 New Free Tools!', fullWidth: true }],
    run: (v) => {
      const r = logic.generateSeoSlug(v);
      return { stats: [{ label: 'Slug Length', value: `${r.length} chars` }], outputText: r.slug };
    }
  },
  'speech-duration-calculator': {
    actionLabel: 'Calculate Time',
    fields: [
      { name: 'textOrWords', label: 'Word Count or Full Script', type: 'textarea', defaultValue: 'Welcome everyone to today’s product walkthrough. Our goal is simple: build fast, accessible, privacy-first tools that anyone can use right away.', fullWidth: true },
      { name: 'wpm', label: 'Speaking Speed (WPM)', defaultValue: 135, min: 60, max: 300 }
    ],
    run: (v) => {
      const r = logic.calcSpeechDuration(v);
      return { stats: [{ label: 'Estimated Duration', value: r.duration }, { label: 'Word Count', value: r.wordCount }, { label: 'Minutes', value: r.totalMinutes }] };
    }
  },
  'email-subject-line-analyzer': {
    actionLabel: 'Analyze Subject',
    fields: [{ name: 'subject', label: 'Email Subject Line', type: 'text', defaultValue: 'Your March invoice & summary are ready', fullWidth: true }],
    run: (v) => {
      const r = logic.analyzeEmailSubject(v);
      return { stats: [{ label: 'Characters', value: r.charCount }, { label: 'Words', value: r.wordCount }, { label: 'Display Check', value: r.mobileSafe }, { label: 'Spam Triggers', value: r.triggersFound.length ? r.triggersFound.join(', ') : 'None' }] };
    }
  },
  'headline-capitalization-checker': {
    actionLabel: 'Capitalize Headline',
    fields: [{ name: 'headline', label: 'Headline Text', type: 'text', defaultValue: 'how to build a fast static website in the cloud', fullWidth: true }],
    run: (v) => {
      const r = logic.capitalizeHeadline(v);
      return { outputText: r.formatted };
    }
  },
  'palindrome-anagram-checker': {
    actionLabel: 'Check Text',
    fields: [
      { name: 'textA', label: 'First Word / Phrase', type: 'text', defaultValue: 'listen' },
      { name: 'textB', label: 'Second Phrase (Optional for Anagram)', type: 'text', defaultValue: 'silent' }
    ],
    run: (v) => {
      const r = logic.checkPalindromeAnagram(v);
      return { stats: [{ label: 'Palindrome (Phrase A)', value: r.isPalindrome ? 'Yes' : 'No' }, { label: 'Anagram (A vs B)', value: r.isAnagram === null ? 'Enter Phrase B' : r.isAnagram ? 'Yes — Exact Anagram' : 'No' }] };
    }
  },
  'keyword-density-analyzer': {
    actionLabel: 'Analyze Keywords',
    fields: [
      { name: 'text', label: 'Article or Content Text', type: 'textarea', defaultValue: 'Privacy tools protect user privacy. Browser tools run fast in the browser without uploading private text.', fullWidth: true },
      { name: 'ignoreStopWords', label: 'Exclude common stop words (the, and, of...)', type: 'checkbox', defaultValue: true }
    ],
    run: (v) => {
      const r = logic.analyzeKeywordDensity(v);
      return {
        stats: [{ label: 'Total Words', value: r.totalWords }],
        columns: ['Keyword', 'Count', 'Density %'],
        rows: r.top.map((item) => [item.word, item.count, `${item.densityPct}%`]),
        copyText: r.top.map((i) => `${i.word}: ${i.count} (${i.densityPct}%)`).join('\n')
      };
    }
  },
  'morse-code-translator': {
    actionLabel: 'Translate Morse',
    fields: [
      { name: 'input', label: 'Text or Morse Code (use / between words)', type: 'textarea', defaultValue: 'SOS EVERYDAYKIT', fullWidth: true },
      { name: 'mode', label: 'Direction', type: 'select', defaultValue: 'encode', options: [{ value: 'encode', label: 'Text -> Morse Code' }, { value: 'decode', label: 'Morse Code -> Text' }] }
    ],
    run: (v) => {
      const r = logic.translateMorse(v);
      return { outputText: r.output };
    }
  },
  'nato-phonetic-alphabet-converter': {
    actionLabel: 'Convert to NATO',
    fields: [{ name: 'text', label: 'Code, Name, or Text', type: 'text', defaultValue: 'EK-204', fullWidth: true }],
    run: (v) => {
      const r = logic.convertToNatoPhonetic(v);
      return { outputText: r.output };
    }
  },
  'lorem-ipsum-generator': {
    actionLabel: 'Generate Text',
    downloadFilename: 'lorem-ipsum.txt',
    fields: [
      { name: 'paragraphs', label: 'Paragraphs (1–20)', defaultValue: 3, min: 1, max: 20 },
      { name: 'sentencesPerParagraph', label: 'Sentences / Paragraph (1–10)', defaultValue: 4, min: 1, max: 10 }
    ],
    run: (v) => {
      const r = logic.generateLoremIpsum(v);
      return { outputText: r.output };
    }
  },
  'find-and-replace-batch': {
    actionLabel: 'Run Replace',
    downloadFilename: 'replaced-text.txt',
    fields: [
      { name: 'text', label: 'Source Text', type: 'textarea', defaultValue: 'Hello world! World tools for everyone.', fullWidth: true },
      { name: 'findText', label: 'Find', type: 'text', defaultValue: 'world' },
      { name: 'replaceText', label: 'Replace With', type: 'text', defaultValue: 'EverydayKit' },
      { name: 'caseSensitive', label: 'Case-sensitive match', type: 'checkbox', defaultValue: false }
    ],
    run: (v) => {
      const r = logic.batchFindReplace(v);
      return { stats: [{ label: 'Replacements Made', value: r.replacements }], outputText: r.output };
    }
  }
};

export function initTool(tool) {
  const spec = SPECS[tool.id];
  if (spec) mountExpansionTool(tool.id, spec);
}
