import { initThemeListener } from './theme.js';
import { initGlobalSearchShortcut } from './search.js';
import { initAnalytics, trackEvent } from './analytics.js';
import { mountHeader } from './components/header.js';
import { mountFooter } from './components/footer.js';
import { createToolCardSkeletons } from './components/tool-card.js';
import { clearEl } from './utils/dom.js';
import { getToolById } from '../config/tool-registry.js';

async function bootstrap() {
  initThemeListener();
  initGlobalSearchShortcut();
  initAnalytics();

  const pageType = document.body.dataset.page || '';
  mountHeader(pageType);
  mountFooter();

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

  if (pageType === 'support') {
    const { initSupportPage } = await import('./donations.js');
    initSupportPage();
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
