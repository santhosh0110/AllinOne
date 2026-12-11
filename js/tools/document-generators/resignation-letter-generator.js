import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { BATCH7_DOC_SCHEMAS } from '../../../templates/documents/batch7-docs.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, BATCH7_DOC_SCHEMAS[tool.id]);
}
