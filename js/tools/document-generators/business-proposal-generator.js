import { mountDocumentGenerator } from '../../../shared/document-engine/document-workspace.js';
import { BUSINESS_PROPOSAL_SCHEMA } from '../../../templates/documents/business-proposal-generator.js';

export function initTool(tool) {
  mountDocumentGenerator(tool.id, BUSINESS_PROPOSAL_SCHEMA);
}
