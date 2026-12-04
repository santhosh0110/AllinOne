import test from 'node:test';
import assert from 'node:assert/strict';
import { STRUCTURED_DOC_SCHEMAS, validateStructuredSchemas } from '../../../templates/documents/structured-docs.js';

test('All 10 structured document generator schemas validate cleanly & produce preview output', () => {
  const results = validateStructuredSchemas();
  assert.equal(results.length, 10);
  for (const r of results) {
    assert.equal(r.valid, true, `${r.id} validation failed: ${JSON.stringify(r.errors)}`);
    const schema = STRUCTURED_DOC_SCHEMAS[r.id];
    if (schema.kind === 'structured-doc') {
      assert.ok(schema.buildSections(schema.defaults).length >= 2);
    } else if (schema.kind === 'letter') {
      assert.ok(schema.buildLetterParagraphs(schema.defaults).length >= 3);
    }
  }
});
