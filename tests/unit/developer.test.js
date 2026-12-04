import test from 'node:test';
import assert from 'node:assert/strict';
import {
  processJson,
  encodeBase64Utf8,
  decodeBase64Utf8,
  encodeUrlSafe,
  decodeUrlSafe,
  unixToDate,
  dateToUnix,
  runRegexTest
} from '../../js/logic/developer.js';

test('JSON Formatter: format, minify, validate, and syntax error reporting', () => {
  assert.equal(processJson('{"b":2,"a":1}', 'minify'), '{"b":2,"a":1}');
  assert.equal(processJson('{"a":1}', 'format', 2), '{\n  "a": 1\n}');
  assert.throws(() => processJson('{bad json}', 'format'), /Invalid JSON/i);
});

test('Base64 Encoder/Decoder: UTF-8 roundtrip and invalid input rejection', () => {
  const sample = 'EverydayKit 🚀 日本語';
  const encoded = encodeBase64Utf8(sample);
  assert.equal(decodeBase64Utf8(encoded), sample);
  assert.throws(() => decodeBase64Utf8('not@valid!base64'), /Invalid Base64/i);
});

test('URL Encoder/Decoder: safe roundtrip and malformed escape handling', () => {
  const raw = 'a=1&b=hello world!';
  const enc = encodeUrlSafe(raw);
  assert.equal(decodeUrlSafe(enc), raw);
  assert.throws(() => decodeUrlSafe('%E0%A4%A'), /Invalid percent-encoded/i);
});

test('Timestamp Converter: seconds, milliseconds, and UTC consistency', () => {
  const res = unixToDate(1704067200, 'seconds');
  assert.equal(res.isoUtc, '2024-01-01T00:00:00.000Z');
  assert.equal(res.milliseconds, 1704067200000);

  const back = dateToUnix('2024-01-01T00:00:00.000Z');
  assert.equal(back.seconds, 1704067200);
});

test('Regex Tester: match extraction, invalid regex, and ReDoS safeguards', () => {
  const res = runRegexTest({ pattern: '\\d+', flags: 'g', text: 'item 12 and 345' });
  assert.equal(res.matches.length, 2);
  assert.equal(res.matches[0].value, '12');
  assert.equal(res.matches[1].value, '345');

  const redos = runRegexTest({ pattern: '(a+)+', flags: 'g', text: 'aaa' });
  assert.ok(redos.warning);

  assert.throws(() => runRegexTest({ pattern: '[unclosed', flags: 'g', text: 'abc' }), /Invalid regex/i);
  assert.throws(() => runRegexTest({ pattern: 'a', flags: 'g', text: 'a'.repeat(50001) }), /safety limit/i);
});
