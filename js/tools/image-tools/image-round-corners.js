import { mountImageTool } from '../../../shared/image-engine/image-workspace.js';

export function initTool(tool) {
  mountImageTool(tool.id);
}
