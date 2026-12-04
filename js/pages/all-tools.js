import { SECTORS, SUBCATEGORIES, PUBLIC_TOOLS } from '../../config/tool-registry.js';
import { mountCompactSearchToolbar } from '../components/compact-search.js';
import { saveSelectedNavState } from '../components/sidebar.js';

export function initAllToolsPage() {
  const toolbarHost = document.getElementById('dir-compact-search');
  const gridHost = document.getElementById('dir-tools-grid');
  const countEl = document.getElementById('dir-results-count');
  if (!toolbarHost || !gridHost) return;

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q') || '';
  const initialSector = params.get('sector') || params.get('category') || 'all';
  const initialSub = params.get('subcategory') || 'all';
  const initialView = params.get('view') || 'all';

  const validSector = SECTORS.some((s) => s.id === initialSector) ? initialSector : 'all';
  const validSub = SUBCATEGORIES.some((s) => s.id === initialSub) ? initialSub : 'all';
  const validView = ['popular', 'trending'].includes(initialView) ? initialView : 'all';

  const controller = mountCompactSearchToolbar({
    toolbarHost,
    resultsGrid: gridHost,
    statusEl: countEl,
    tools: PUBLIC_TOOLS,
    initialQuery,
    initialSector: validSector,
    initialSubcategory: validSub,
    initialView: validView,
    placeholder: `Search ${PUBLIC_TOOLS.length} tools by name, keyword, or format (e.g. merge pdf, csv, invoice)...`,
    pageSize: 24,
    onStateChange: (state) => {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.delete('category');
      if (!state.query || !state.query.trim()) nextUrl.searchParams.delete('q');
      else nextUrl.searchParams.set('q', state.query.trim());

      if (state.sector === 'all') nextUrl.searchParams.delete('sector');
      else nextUrl.searchParams.set('sector', state.sector);

      if (state.subcategory === 'all') nextUrl.searchParams.delete('subcategory');
      else nextUrl.searchParams.set('subcategory', state.subcategory);

      if (state.view === 'all') nextUrl.searchParams.delete('view');
      else nextUrl.searchParams.set('view', state.view);

      window.history.replaceState({}, '', nextUrl);
      saveSelectedNavState({
        view: state.view === 'all' ? '' : state.view,
        sector: state.sector === 'all' ? '' : state.sector,
        subcategory: state.subcategory === 'all' ? '' : state.subcategory
      });
    }
  });

  window.addEventListener('everydaykit:sidebar-select', (e) => {
    e.preventDefault();
    const detail = e.detail || {};
    if (controller) {
      controller.setCategory(detail.sector || 'all', detail.subcategory || 'all');
    }
  });
}
