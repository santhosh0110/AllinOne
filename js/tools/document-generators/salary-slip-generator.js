import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { SALARY_SLIP_SCHEMA } from '../../../templates/documents/salary-slip-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, SALARY_SLIP_SCHEMA);
}
