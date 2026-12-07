import { mountExpansionTool } from './expansion-runner.js';
import { SPECS_PART_A } from './specialized-specs-a.js';
import { SPECS_PART_B } from './specialized-specs-b.js';

export const SPECIALIZED_TOOL_SPECS = {
  ...SPECS_PART_A,
  ...SPECS_PART_B
};

export function mountSpecializedTool(toolId) {
  const spec = SPECIALIZED_TOOL_SPECS[toolId];
  if (!spec) return;
  mountExpansionTool(toolId, spec);
}
