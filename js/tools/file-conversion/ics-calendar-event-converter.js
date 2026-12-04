import { mountFileSpecTool } from '../../../shared/file-engine/file-specs.js';

export function initTool(tool) {
  mountFileSpecTool(tool.id);
}
