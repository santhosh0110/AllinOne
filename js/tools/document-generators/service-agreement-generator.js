import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { ENHANCED_DOC_SCHEMAS } from '../../../templates/documents/enhanced-docs.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, ENHANCED_DOC_SCHEMAS[tool.id]);
}
