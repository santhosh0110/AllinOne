import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SPECIALIZED_104_TOOLS } from '../config/specialized-104-catalog.js';
import { SPECIALIZED_TOOL_SPECS } from '../js/tools/specialized-runner.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  const missing = SPECIALIZED_104_TOOLS.filter((t) => !SPECIALIZED_TOOL_SPECS[t.id]).map((t) => t.id);
  if (missing.length > 0) {
    console.error('Missing specialized specs for:', missing);
    process.exitCode = 1;
    return;
  }

  let written = 0;
  for (const tool of SPECIALIZED_104_TOOLS) {
    const relPath = tool.modulePath.replace(/^\.\//, 'js/');
    const absPath = path.join(ROOT, relPath);
    await fs.mkdir(path.dirname(absPath), { recursive: true });
    const code = `import { mountSpecializedTool } from '../../specialized-runner.js';

export function initTool(tool) {
  mountSpecializedTool(tool.id);
}
`;
    await fs.writeFile(absPath, code, 'utf8');
    written += 1;
  }
  console.log(`Generated ${written} specialized controller modules cleanly.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
