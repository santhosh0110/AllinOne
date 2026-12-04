import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeWords,
  analyzeCharacters,
  convertCase,
  removeDuplicateLines,
  formatText
} from '../../js/logic/text.js';

test('Word Counter: counts words, chars, sentences, paragraphs', () => {
  const empty = analyzeWords('   ');
  assert.equal(empty.wordCount, 0);
  assert.equal(empty.sentenceCount, 0);

  const res = analyzeWords('Hello world! How are you?\n\nSecond paragraph here.');
  assert.equal(res.wordCount, 8);
  assert.equal(res.sentenceCount, 3);
  assert.equal(res.paragraphCount, 2);
  assert.equal(res.charNoSpaces, 41);
});

test('Character Counter: spaces and max-length tracking', () => {
  const res = analyzeCharacters('abc def', 5);
  assert.equal(res.withSpaces, 7);
  assert.equal(res.withoutSpaces, 6);
  assert.equal(res.limitInfo.exceeded, true);
  assert.equal(res.limitInfo.remaining, -2);
});

test('Case Converter: all 5 case transformations', () => {
  assert.equal(convertCase('hello world', 'upper'), 'HELLO WORLD');
  assert.equal(convertCase('HELLO WORLD', 'lower'), 'hello world');
  assert.equal(convertCase('hello world-kit', 'title'), 'Hello World-Kit');
  assert.equal(convertCase('hello world. new sentence!', 'sentence'), 'Hello world. New sentence!');
  assert.equal(convertCase('AbC', 'toggle'), 'aBc');
});

test('Remove Duplicate Lines: preserves first occurrence and counts removals', () => {
  const res = removeDuplicateLines('Apple\nbanana\napple\norange', { ignoreCase: true, trimLines: true });
  assert.equal(res.originalCount, 4);
  assert.equal(res.uniqueCount, 3);
  assert.equal(res.removedCount, 1);
  assert.equal(res.output, 'Apple\nbanana\norange');
});

test('Text Formatter: trim, collapse spaces, strip empty, sort, reverse', () => {
  const formatted = formatText('  b   two \n\n  a  one ', {
    trimLines: true,
    collapseSpaces: true,
    removeEmptyLines: true,
    sortLines: true
  });
  assert.equal(formatted, 'a one\nb two');

  const reversed = formatText('first\nsecond', { reverseLines: true });
  assert.equal(reversed, 'second\nfirst');
});
