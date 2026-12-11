import { mountEnhancedTool } from '../enhanced-runner.js';

export function initTool(tool) {
  mountEnhancedTool(tool.id);
}
