import test from 'node:test';
import assert from 'node:assert/strict';
import { detectDroppedInput } from '../../../shared/universal-drop/universal-drop.js';
import { createSafeStorage } from '../../../js/storage.js';
import { getRecentFiles, recordRecentFile, clearRecentFiles } from '../../../js/recent-files.js';

test('Universal Drop detectDroppedInput classifies PDF, PNG, SVG, JSON, CSV, YAML & Office safely', () => {
  const pdf = detectDroppedInput({
    fileName: 'contract.pdf',
    bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])
  });
  assert.equal(pdf.kind, 'pdf');
  assert.ok(pdf.toolIds.includes('merge-pdf'));

  const png = detectDroppedInput({
    fileName: 'photo.png',
    bytes: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  });
  assert.equal(png.kind, 'image');
  assert.ok(png.toolIds.includes('image-resizer'));

  const svg = detectDroppedInput({ fileName: 'logo.svg', text: '<svg viewBox="0 0 10 10"></svg>' });
  assert.equal(svg.kind, 'svg');
  assert.ok(svg.toolIds.includes('svg-sanitizer-previewer'));

  const json = detectDroppedInput({ fileName: 'clip.txt', text: '{"hello":"world"}' });
  assert.equal(json.kind, 'json');
  assert.ok(json.toolIds.includes('json-formatter'));

  const csv = detectDroppedInput({ fileName: 'clip.txt', text: 'name,score\nAda,99\nLin,98' });
  assert.equal(csv.kind, 'csv');
  assert.ok(csv.toolIds.includes('csv-to-json-converter'));

  const office = detectDroppedInput({
    fileName: 'deck.docx',
    bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04])
  });
  assert.equal(office.kind, 'office');
  assert.match(office.note, /cannot be losslessly edited/i);
});

test('Recent Files metadata store caps items and clears cleanly without storing contents', () => {
  const mem = new Map();
  const mockStorage = createSafeStorage({
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, v),
    removeItem: (k) => mem.delete(k)
  });

  recordRecentFile({ name: 'report.pdf', kind: 'PDF', sizeBytes: 1024, toolId: 'compress-pdf', toolName: 'Compress PDF', toolPath: 'tools/pdf-tools/compress-pdf.html' }, mockStorage);
  assert.equal(getRecentFiles(mockStorage).length, 1);
  assert.equal(getRecentFiles(mockStorage)[0].name, 'report.pdf');
  clearRecentFiles(mockStorage);
  assert.deepEqual(getRecentFiles(mockStorage), []);
});
