import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { EXPENSE_VOUCHER_SCHEMA } from '../../../templates/documents/expense-voucher-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, EXPENSE_VOUCHER_SCHEMA);
}
