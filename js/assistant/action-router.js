import { PUBLIC_TOOLS, getToolById } from '../../config/tool-registry.js';
import { rankSearchResults } from '../components/compact-search.js';
import { resolvePath } from '../router.js';

export const ALLOWED_ASSISTANT_ACTIONS = Object.freeze([
  'open_tool',
  'walk_to_nav',
  'guide_form',
  'guide_document',
  'guide_pdf',
  'explain_calculation',
  'none'
]);

const ALLOWLISTED_NAV_SELECTORS = Object.freeze({
  navbar: '#site-header',
  search: '#home-compact-search, #dir-compact-search',
  workspace: '#tool-workspace',
  calculators: '#home-calc-categories-grid, #calc-categories-host',
  documents: '#home-documents-grid, #sec-groups-host'
});

/**
 * Validates AI assistant response strictly against registered tool IDs and allowlisted actions.
 */
export function validateAssistantResponse(raw = {}) {
  const safeReply = String(raw.reply || '').trim().slice(0, 1800);
  const rawIds = Array.isArray(raw.recommendedToolIds) ? raw.recommendedToolIds : [];
  const validatedTools = [];
  const seen = new Set();

  for (const id of rawIds) {
    const cleanId = String(id || '').trim();
    if (!cleanId || seen.has(cleanId)) continue;
    const tool = getToolById(cleanId);
    if (tool) {
      seen.add(cleanId);
      validatedTools.push({
        id: tool.id,
        name: tool.name,
        categoryLabel: tool.categoryLabel,
        description: tool.description,
        path: tool.path,
        requiresUpload: Boolean(tool.requiresUpload)
      });
    }
    if (validatedTools.length >= 4) break;
  }

  let actionType = ALLOWED_ASSISTANT_ACTIONS.includes(raw.actionType) ? raw.actionType : 'none';
  let actionTargetTool = null;
  if (raw.actionToolId) {
    const t = getToolById(String(raw.actionToolId).trim());
    if (t) actionTargetTool = { id: t.id, name: t.name, path: t.path };
  }
  if (actionType === 'open_tool' && !actionTargetTool) {
    actionType = validatedTools[0] ? 'open_tool' : 'none';
    if (validatedTools[0]) actionTargetTool = validatedTools[0];
  }

  const navTargetKey = raw.navTarget && ALLOWLISTED_NAV_SELECTORS[raw.navTarget] ? raw.navTarget : 'workspace';
  const steps = Array.isArray(raw.steps)
    ? raw.steps.map((s) => String(s || '').trim().slice(0, 180)).filter(Boolean).slice(0, 5)
    : [];

  return {
    reply: safeReply || 'Here are verified tools and steps from the EverydayKit catalog.',
    tools: validatedTools,
    action: {
      type: actionType,
      tool: actionTargetTool,
      selector: ALLOWLISTED_NAV_SELECTORS[navTargetKey] || '#tool-workspace',
      requiresConfirmation: actionType === 'open_tool'
    },
    steps
  };
}

/**
 * Honest local fallback when Worker LLM key is unconfigured or user is offline.
 */
export function buildOfflineFallbackResponse(query, currentToolId = '') {
  const cleanQ = String(query || '').trim();
  const currentTool = currentToolId ? getToolById(currentToolId) : null;
  const ranked = cleanQ ? rankSearchResults(cleanQ, PUBLIC_TOOLS).slice(0, 4) : [];

  if (currentTool && /form|fill|help|explain|how|pdf|doc|export|calc/i.test(cleanQ)) {
    const isPdf = currentTool.subcategoryId === 'pdf-tools';
    const isDoc = currentTool.engine === 'doc' || currentTool.subcategoryId === 'document-generators';
    return validateAssistantResponse({
      reply: `Local catalog guide for ${currentTool.name} (Cloud LLM endpoint offline/unconfigured): ${currentTool.description}`,
      recommendedToolIds: [currentTool.id],
      actionType: isPdf ? 'guide_pdf' : (isDoc ? 'guide_document' : 'guide_form'),
      actionToolId: currentTool.id,
      navTarget: 'workspace',
      steps: [
        isPdf
          ? 'Drop or choose your local PDF(s) inside the workspace box.'
          : (isDoc ? 'Fill issuer, party, and line items in the left form panel.' : 'Enter or paste your inputs in the tool fields above.'),
        'Review live validation and previews (processed 100% locally in browser).',
        'Use Download / Export once verified.'
      ]
    });
  }

  if (ranked.length > 0) {
    return validateAssistantResponse({
      reply: `Offline local catalog match for "${cleanQ}" (no cloud LLM needed): ${ranked[0].name} is ready locally. Confirm below to open it.`,
      recommendedToolIds: ranked.map((t) => t.id),
      actionType: 'open_tool',
      actionToolId: ranked[0].id,
      steps: [
        `Open ${ranked[0].name} using the confirmed button below.`,
        'All calculations and conversions stay private in your browser.'
      ]
    });
  }

  return validateAssistantResponse({
    reply: 'No exact local match found for that phrase. Try searching by format or task (e.g. "merge pdf", "invoice", "resize image", "bmi", "json to csv").',
    recommendedToolIds: ['merge-pdf', 'image-resizer', 'invoice-creator', 'json-formatter'],
    actionType: 'walk_to_nav',
    navTarget: 'search',
    steps: []
  });
}

export function executeConfirmedAssistantAction(validatedAction, guideController = null) {
  if (!validatedAction) return false;
  if (validatedAction.type === 'open_tool' && validatedAction.tool && validatedAction.tool.path) {
    window.location.href = resolvePath(validatedAction.tool.path);
    return true;
  }
  if (guideController) {
    if (validatedAction.type === 'guide_document' || validatedAction.type === 'guide_pdf' || validatedAction.type === 'guide_form') {
      guideController.walkToSelector('#tool-workspace', 'Follow the highlighted workspace fields here!');
      return true;
    }
    if (validatedAction.type === 'walk_to_nav' && validatedAction.selector) {
      guideController.walkToSelector(validatedAction.selector, 'Check this section here!');
      return true;
    }
  }
  return false;
}
