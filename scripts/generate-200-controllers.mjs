import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXPANSION_200_TOOLS } from '../config/expansion-200-catalog.js';
import { STRUCTURED_DOC_SCHEMAS } from '../templates/documents/structured-docs.js';
import { PDF_TOOL_SPECS } from '../shared/pdf-engine/pdf-workspace.js';
import { FILE_TOOL_SPECS } from '../shared/file-engine/file-specs.js';
import { IMAGE_SPECS } from '../shared/image-engine/image-workspace.js';
import { TEXTDEV_200_SPECS } from '../js/tools/expansion200-runner.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function buildControllerCode(tool) {
  switch (tool.engine) {
    case 'doc':
      return `import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { STRUCTURED_DOC_SCHEMAS } from '../../../templates/documents/structured-docs.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, STRUCTURED_DOC_SCHEMAS[tool.id]);
}
`;
    case 'pdf':
      return `import { mountPdfTool } from '../../../shared/pdf-engine/pdf-workspace.js';

export function initTool(tool) {
  mountPdfTool(tool.id);
}
`;
    case 'file':
      return `import { mountFileSpecTool } from '../../../shared/file-engine/file-specs.js';

export function initTool(tool) {
  mountFileSpecTool(tool.id);
}
`;
    case 'image':
      return `import { mountImageTool } from '../../../shared/image-engine/image-workspace.js';

export function initTool(tool) {
  mountImageTool(tool.id);
}
`;
    case 'media':
      return `import { mountMediaTool } from '../../../shared/media-engine/media-workspace.js';

export function initTool(tool) {
  mountMediaTool(tool.id);
}
`;
    case 'textdev':
      return `import { mountTextDev200Tool } from '../expansion200-runner.js';

export function initTool(tool) {
  mountTextDev200Tool(tool.id);
}
`;
    default:
      throw new Error(`Unsupported engine "${tool.engine}" for ${tool.id}`);
  }
}

async function main() {
  const mediaSrc = await fs.readFile(path.join(ROOT, 'shared/media-engine/media-workspace.js'), 'utf8');
  const missing = [];
  const counts = {};

  for (const t of EXPANSION_200_TOOLS) {
    counts[t.engine] = (counts[t.engine] || 0) + 1;
    let ok = false;
    if (t.engine === 'doc') ok = Boolean(STRUCTURED_DOC_SCHEMAS[t.id]);
    else if (t.engine === 'pdf') ok = Boolean(PDF_TOOL_SPECS[t.id]);
    else if (t.engine === 'file') ok = Boolean(FILE_TOOL_SPECS[t.id]);
    else if (t.engine === 'image') ok = Boolean(IMAGE_SPECS[t.id]);
    else if (t.engine === 'media') ok = mediaSrc.includes(`'${t.id}'`);
    else if (t.engine === 'textdev') ok = Boolean(TEXTDEV_200_SPECS[t.id]);
    if (!ok) missing.push({ id: t.id, engine: t.engine });
  }

  console.log('Total:', EXPANSION_200_TOOLS.length, 'By engine:', counts, 'Missing specs:', missing);
  if (missing.length > 0) {
    process.exitCode = 1;
    return;
  }

  let written = 0;
  for (const tool of EXPANSION_200_TOOLS) {
    const relPath = tool.modulePath.replace(/^\.\//, 'js/');
    const absPath = path.join(ROOT, relPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    await fs.writeFile(absPath, buildControllerCode(tool), 'utf8');
    written += 1;
  }
  console.log(`Generated ${written} thin controller modules.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
