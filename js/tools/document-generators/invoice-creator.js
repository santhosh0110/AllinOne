import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { INVOICE_SCHEMA } from '../../../templates/documents/invoice-creator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, INVOICE_SCHEMA);
}
