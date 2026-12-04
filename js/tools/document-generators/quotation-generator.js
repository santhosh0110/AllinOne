import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { QUOTATION_SCHEMA } from '../../../templates/documents/quotation-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, QUOTATION_SCHEMA);
}
