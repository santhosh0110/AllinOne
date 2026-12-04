import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPANSION_15_GROUPS, EXPANSION_200_TOOLS } from '../../../config/expansion-200-catalog.js';
import { ALL_TOOLS, detectDuplicateTools } from '../../../config/tool-registry.js';
import { STRUCTURED_DOC_SCHEMAS } from '../../../templates/documents/structured-docs.js';
import { PDF_TOOL_SPECS } from '../../../shared/pdf-engine/pdf-workspace.js';
import { FILE_TOOL_SPECS } from '../../../shared/file-engine/file-specs.js';
import { IMAGE_SPECS } from '../../../shared/image-engine/image-workspace.js';
import { TEXTDEV_200_SPECS } from '../../../js/tools/expansion200-runner.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

test('EXPANSION_200_TOOLS has exactly 200 unique tools across 15 groups and 1,400 total tools with 0 duplicates', () => {
  assert.equal(EXPANSION_15_GROUPS.length, 15);
  assert.equal(EXPANSION_200_TOOLS.length, 200);
  assert.equal(ALL_TOOLS.length, 1400);
  const dups = detectDuplicateTools(ALL_TOOLS);
  assert.deepEqual(dups, []);
});

test('Every one of the 200 tools has valid metadata, an engine spec, and an existing controller module', async () => {
  const mediaSrc = await fs.readFile(path.join(ROOT, 'shared/media-engine/media-workspace.js'), 'utf8');

  for (const tool of EXPANSION_200_TOOLS) {
    assert.ok(tool.id && typeof tool.id === 'string', `Missing id`);
    assert.ok(tool.name && typeof tool.name === 'string', `Missing name for ${tool.id}`);
    assert.ok(tool.slug && typeof tool.slug === 'string', `Missing slug for ${tool.id}`);
    assert.ok(Array.isArray(tool.tags) && tool.tags.length > 0, `Missing tags for ${tool.id}`);
    assert.ok(Array.isArray(tool.inputFormats) && tool.inputFormats.length > 0, `Missing inputFormats for ${tool.id}`);
    assert.ok(Array.isArray(tool.outputFormats) && tool.outputFormats.length > 0, `Missing outputFormats for ${tool.id}`);
    assert.equal(typeof tool.requiresUpload, 'boolean', `Missing boolean requiresUpload for ${tool.id}`);
    assert.equal(typeof tool.supportsDownload, 'boolean', `Missing boolean supportsDownload for ${tool.id}`);

    let hasSpec = false;
    if (tool.engine === 'doc') hasSpec = Boolean(STRUCTURED_DOC_SCHEMAS[tool.id]);
    else if (tool.engine === 'pdf') hasSpec = Boolean(PDF_TOOL_SPECS[tool.id]);
    else if (tool.engine === 'file') hasSpec = Boolean(FILE_TOOL_SPECS[tool.id]);
    else if (tool.engine === 'image') hasSpec = Boolean(IMAGE_SPECS[tool.id]);
    else if (tool.engine === 'media') hasSpec = mediaSrc.includes(`'${tool.id}'`);
    else if (tool.engine === 'textdev') hasSpec = Boolean(TEXTDEV_200_SPECS[tool.id]);
    assert.ok(hasSpec, `Missing engine spec for ${tool.id} (engine=${tool.engine})`);

    const controllerRel = tool.modulePath.replace(/^\.\//, 'js/');
    const controllerAbs = path.join(ROOT, controllerRel);
    const stat = await fs.stat(controllerAbs);
    assert.ok(stat.isFile(), `Controller file missing at ${controllerRel}`);
    const code = await fs.readFile(controllerAbs, 'utf8');
    assert.match(code, /export function initTool/, `Missing initTool export in ${controllerRel}`);
  }
});
