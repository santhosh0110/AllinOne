import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { EMPLOYEE_DOCUMENT_SCHEMA } from '../../../templates/documents/employee-document-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, EMPLOYEE_DOCUMENT_SCHEMA);
}
