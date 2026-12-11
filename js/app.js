import { initThemeListener } from './theme.js';
import { initI18n, onLanguageChange, applyDocumentTranslations } from './i18n/i18n.js';
import { initGlobalSearchShortcut } from './search.js';
import { initAnalytics, trackEvent } from './analytics.js';
import { initPwaManager } from './pwa/install-manager.js';
import { initLiveUserCounter } from './metrics/live-users.js';
import { initDonationPopupSystem } from './components/donation-popup.js';
import { mountHeader } from './components/header.js';
import { mountFooter } from './components/footer.js';
import { initCustomSelects } from './components/custom-select.js';
import { createToolCardSkeletons } from './components/tool-card.js';
import { clearEl } from './utils/dom.js';
import { getToolById } from '../config/tool-registry.js';

async function initGuideExperience(toolId = '') {
  try {
    const [{ initGuideStage }, { mountAssistantPanel }] = await Promise.all([
      import('./guide/guide-stage.js'),
      import('./assistant/assistant-client.js')
    ]);
    let assistantCtrl = null;
    const guideCtrl = initGuideStage({
      onOpenAssistant: () => {
        if (assistantCtrl) assistantCtrl.toggle();
      }
    });
    assistantCtrl = mountAssistantPanel({ guideController: guideCtrl, toolId });
  } catch {
    // Progressive enhancement: never block tool operation
  }
}

async function bootstrap() {
  initThemeListener();
  initI18n();
  initGlobalSearchShortcut();
  initAnalytics();
  initPwaManager();
  initLiveUserCounter();

  const pageType = document.body.dataset.page || '';
  const toolId = document.body.dataset.toolId || '';
  mountHeader(pageType);
  mountFooter();
  initCustomSelects();

  onLanguageChange(() => {
    mountHeader(pageType);
    mountFooter();
    applyDocumentTranslations();
  });

  if (pageType !== 'owner') {
    initDonationPopupSystem({ pageType, toolId });
    initGuideExperience(toolId);
  }

  if (pageType === 'home') {
    const { initHomePage } = await import('./pages/home.js');
    initHomePage();
    return;
  }

  if (pageType === 'calculators') {
    const { initCalculatorsPage } = await import('./pages/calculators-page.js');
    initCalculatorsPage();
    return;
  }

  if (['converters', 'document-tools', 'pdf-tools', 'image-tools', 'business-tools', 'productivity'].includes(pageType)) {
    const { initSectionPage } = await import('./pages/section-page.js');
    initSectionPage(pageType);
    return;
  }

  if (pageType === 'all-tools') {
    const { initAllToolsPage } = await import('./pages/all-tools.js');
    initAllToolsPage();
    return;
  }

  if (pageType === 'favorites') {
    const { initFavoritesPage } = await import('./pages/favorites-page.js');
    initFavoritesPage();
    return;
  }

  if (pageType === 'settings') {
    const { initSettingsPage } = await import('./pages/settings-page.js');
    initSettingsPage();
    return;
  }

  if (pageType === 'support') {
    const { initSupportPage } = await import('./donations.js');
    initSupportPage();
    return;
  }

  if (pageType === 'sponsors') {
    const { initSponsorsPage } = await import('./pages/sponsors-page.js');
    initSponsorsPage();
    return;
  }

  if (pageType === 'privacy') {
    const { initPrivacyPage } = await import('./pages/privacy-page.js');
    initPrivacyPage();
    return;
  }

  if (pageType === 'contact') {
    const { initContactPage } = await import('./pages/contact-page.js');
    initContactPage();
    return;
  }

  if (pageType === 'owner') {
    const { initOwnerDashboard } = await import('./pages/owner-dashboard.js');
    initOwnerDashboard();
    return;
  }

  if (pageType === 'tool') {
    const toolId = document.body.dataset.toolId;
    const tool = toolId ? getToolById(toolId) : null;
    if (tool && tool.modulePath) {
      const workspace = document.getElementById('tool-workspace');
      if (workspace) {
        clearEl(workspace);
        createToolCardSkeletons(2).forEach((sk) => workspace.appendChild(sk));
      }
      trackEvent('tool_opened', {
        toolId: tool.id,
        sectorId: tool.sectorId,
        subcategoryId: tool.subcategoryId
      });
      const mod = await import(tool.modulePath);
      if (workspace) clearEl(workspace);
      if (typeof mod.initTool === 'function') {
        mod.initTool(tool);
      }
    }
  }
}

bootstrap();
