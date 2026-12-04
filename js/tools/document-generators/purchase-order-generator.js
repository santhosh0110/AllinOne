import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { PO_SCHEMA } from '../../../templates/documents/purchase-order-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, PO_SCHEMA);
}
