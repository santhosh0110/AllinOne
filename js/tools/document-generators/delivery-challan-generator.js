import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { DELIVERY_CHALLAN_SCHEMA } from '../../../templates/documents/delivery-challan-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, DELIVERY_CHALLAN_SCHEMA);
}
