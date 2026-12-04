import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { BILL_SCHEMA } from '../../../templates/documents/bill-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, BILL_SCHEMA);
}
