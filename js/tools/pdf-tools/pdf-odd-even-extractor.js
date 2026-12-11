import { mountPdfTool } from '../../../shared/pdf-engine/pdf-workspace.js';

export function initTool(tool) {
  mountPdfTool(tool.id);
}
