import { mountMediaTool } from '../../../shared/media-engine/media-workspace.js';

export function initTool(tool) {
  mountMediaTool(tool.id);
}
