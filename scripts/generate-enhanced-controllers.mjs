import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENHANCED_20_TOOLS } from '../config/enhanced-tools-catalog.js';
import { ENHANCED_DOC_SCHEMAS } from '../templates/documents/enhanced-docs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  let written = 0;
  for (const tool of ENHANCED_20_TOOLS) {
    const relPath = tool.modulePath.replace(/^\.\//, 'js/');
    const absPath = path.join(ROOT, relPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });

    let code = '';
    if (tool.engine === 'doc') {
      if (!ENHANCED_DOC_SCHEMAS[tool.id]) {
        throw new Error(`Missing ENHANCED_DOC_SCHEMAS entry for ${tool.id}`);
      }
      code = `import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { ENHANCED_DOC_SCHEMAS } from '../../../templates/documents/enhanced-docs.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, ENHANCED_DOC_SCHEMAS[tool.id]);
}
`;
    } else if (tool.engine === 'pdf') {
      code = `import { mountPdfTool } from '../../../shared/pdf-engine/pdf-workspace.js';

export function initTool(tool) {
  mountPdfTool(tool.id);
}
`;
    } else if (tool.engine === 'image') {
      code = `import { mountImageTool } from '../../../shared/image-engine/image-workspace.js';

export function initTool(tool) {
  mountImageTool(tool.id);
}
`;
    } else {
      code = `import { mountEnhancedTool } from '../enhanced-runner.js';

export function initTool(tool) {
  mountEnhancedTool(tool.id);
}
`;
    }
    await fs.writeFile(absPath, code, 'utf8');
    written += 1;
  }
  console.log(`Generated ${written} enhanced controller modules cleanly.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
