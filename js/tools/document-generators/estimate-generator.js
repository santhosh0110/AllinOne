import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { ESTIMATE_SCHEMA } from '../../../templates/documents/estimate-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, ESTIMATE_SCHEMA);
}
