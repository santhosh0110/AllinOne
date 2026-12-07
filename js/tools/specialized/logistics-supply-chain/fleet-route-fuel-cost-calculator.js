import { mountSpecializedTool } from '../../specialized-runner.js';

export function initTool(tool) {
  mountSpecializedTool(tool.id);
}
