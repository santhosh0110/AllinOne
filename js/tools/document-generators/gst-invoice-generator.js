import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { GST_INVOICE_SCHEMA } from '../../../templates/documents/gst-invoice-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, GST_INVOICE_SCHEMA);
}
