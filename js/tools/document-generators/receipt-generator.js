import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { RECEIPT_SCHEMA } from '../../../templates/documents/receipt-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, RECEIPT_SCHEMA);
}
