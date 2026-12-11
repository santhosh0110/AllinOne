import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENHANCED_20_TOOLS } from '../config/enhanced-tools-catalog.js';
import { BATCH7_30_TOOLS } from '../config/batch7-tools-catalog.js';
import { ENHANCED_DOC_SCHEMAS } from '../templates/documents/enhanced-docs.js';
import { BATCH7_DOC_SCHEMAS } from '../templates/documents/batch7-docs.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  let written = 0;
  const entries = [
    ...ENHANCED_20_TOOLS.map((t) => ({ ...t, batch: 6 })),
    ...BATCH7_30_TOOLS.map((t) => ({ ...t, batch: 7 }))
  ];

  for (const tool of entries) {
    const relPath = tool.modulePath.replace(/^\.\//, 'js/');
    const absPath = path.join(ROOT, relPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });

    let code = '';
    if (tool.engine === 'doc') {
      const schemaVar = tool.batch === 7 ? 'BATCH7_DOC_SCHEMAS' : 'ENHANCED_DOC_SCHEMAS';
      const schemaFile = tool.batch === 7 ? 'batch7-docs.js' : 'enhanced-docs.js';
      const registry = tool.batch === 7 ? BATCH7_DOC_SCHEMAS : ENHANCED_DOC_SCHEMAS;
      if (!registry[tool.id]) {
        throw new Error(`Missing ${schemaVar} entry for ${tool.id}`);
      }
      code = `import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { ${schemaVar} } from '../../../templates/documents/${schemaFile}';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, ${schemaVar}[tool.id]);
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
  console.log(`Generated ${written} enhanced & Batch 7 controller modules cleanly.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
