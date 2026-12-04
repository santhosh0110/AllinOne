import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { STRUCTURED_DOC_SCHEMAS } from '../../../templates/documents/structured-docs.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, STRUCTURED_DOC_SCHEMAS[tool.id]);
}
