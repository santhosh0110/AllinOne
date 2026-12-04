import {
  SECTORS,
  SUBCATEGORIES,
  ALL_TOOLS,
  PUBLIC_TOOLS,
  detectDuplicateTools,
  getRegistryStats
} from '../../config/tool-registry.js';
import { getUsageCounts } from '../recent-tools.js';
import { el, clearEl } from '../utils/dom.js';

export async function initOwnerDashboard() {
  const kpiHost = document.getElementById('owner-kpi-grid');
  const dupHost = document.getElementById('owner-duplicate-status');
  const sectorBody = document.getElementById('owner-sector-tbody');
  const subBody = document.getElementById('owner-sub-tbody');
  const mostUsedBody = document.getElementById('owner-most-used-tbody');
  const recentBody = document.getElementById('owner-recent-tbody');
  const statusFilter = document.getElementById('owner-status-filter');
  const toolCatalogBody = document.getElementById('owner-catalog-tbody');
  const apiBanner = document.getElementById('owner-api-status');
  if (!kpiHost) return;

  const stats = getRegistryStats(ALL_TOOLS);
  const duplicates = detectDuplicateTools(ALL_TOOLS);
  const localUsage = getUsageCounts();

  // Attempt optional live Cloudflare Worker + D1 sync (graceful fallback in static/local mode)
  let remoteOverview = null;
  try {
    const res = await fetch('/api/owner/overview', { credentials: 'same-origin' });
    if (res.ok) {
      const json = await res.json();
      if (json && json.ok) remoteOverview = json;
    }
  } catch {
    // Local static preview without Worker
  }

  if (apiBanner) {
    apiBanner.textContent = remoteOverview
      ? `Connected to Cloudflare Access + D1 (${remoteOverview.ownerEmail}).`
      : 'Running in local static registry inspection mode (deploy behind Cloudflare Access + D1 binding for live edge sync).';
  }

  // 1. KPI Summary Cards
  clearEl(kpiHost);
  [
    { label: 'Total Registered Tools', val: stats.total.toLocaleString() },
    { label: 'Completed / Tested Tools', val: stats.completed.toLocaleString() },
    { label: 'Pending / Planned Tools', val: stats.pending.toLocaleString() },
    { label: 'Catalogue Completion', val: `${stats.completionPercent}%` },
    { label: 'Main Sectors', val: String(stats.sectorsCount) },
    { label: 'Expansion Subcategories', val: String(stats.expansionSubcategoriesCount) }
  ].forEach((k) => {
    kpiHost.appendChild(
      el('div', { class: 'stat-card' }, [
        el('div', { class: 'stat-label', textContent: k.label }),
        el('div', { class: 'stat-value', textContent: k.val })
      ])
    );
  });

  // 2. Duplicate Detection Report
  if (dupHost) {
    dupHost.className = duplicates.length === 0 ? 'alert alert-success' : 'alert alert-error';
    dupHost.textContent = duplicates.length === 0
      ? `Duplicate Check Passed: 0 duplicate IDs, slugs, or names across all ${ALL_TOOLS.length.toLocaleString()} registered tools.`
      : `Detected ${duplicates.length} duplicate entries: ${duplicates.map((d) => `${d.type}:${d.value}`).join(', ')}`;
  }

  // 3. Tools by Sector (40 sectors)
  if (sectorBody) {
    clearEl(sectorBody);
    SECTORS.forEach((sec) => {
      const allSec = ALL_TOOLS.filter((t) => t.sectorId === sec.id);
      const doneSec = allSec.filter((t) => t.status === 'Completed' || t.status === 'Tested');
      const pendSec = allSec.length - doneSec.length;
      const pct = allSec.length ? `${((doneSec.length / allSec.length) * 100).toFixed(0)}%` : '0%';
      sectorBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: sec.name }),
          el('td', { textContent: sec.group }),
          el('td', { textContent: String(allSec.length) }),
          el('td', { textContent: String(doneSec.length) }),
          el('td', { textContent: String(pendSec) }),
          el('td', { textContent: pct })
        ])
      );
    });
  }

  // 4. Tools by Subcategory (focus on all 20 expansion + core)
  if (subBody) {
    clearEl(subBody);
    SUBCATEGORIES.forEach((sub) => {
      const allSub = ALL_TOOLS.filter((t) => t.subcategoryId === sub.id);
      const doneSub = allSub.filter((t) => t.status === 'Completed' || t.status === 'Tested');
      subBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: sub.name }),
          el('td', { textContent: sub.isExpansion ? 'Everyday Expansion' : 'Core / Specialized' }),
          el('td', { textContent: String(allSub.length) }),
          el('td', { textContent: String(doneSub.length) })
        ])
      );
    });
  }

  // 5. Most-Used Tools (from D1 or local usage counts)
  if (mostUsedBody) {
    clearEl(mostUsedBody);
    const ranked = (remoteOverview && remoteOverview.mostUsed && remoteOverview.mostUsed.length > 0)
      ? remoteOverview.mostUsed
      : [...PUBLIC_TOOLS]
          .map((t) => ({ id: t.id, name: t.name, sector_id: t.sectorId, usage_count: Number(localUsage[t.id]) || 0, status: t.status }))
          .sort((a, b) => b.usage_count - a.usage_count || a.name.localeCompare(b.name))
          .slice(0, 10);

    ranked.forEach((t) => {
      mostUsedBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: t.name }),
          el('td', { textContent: t.sector_id }),
          el('td', { textContent: String(t.usage_count) }),
          el('td', { textContent: t.status })
        ])
      );
    });
  }

  // 6. Recently Added Tools
  if (recentBody) {
    clearEl(recentBody);
    const recent = [...ALL_TOOLS]
      .filter((t) => t.status === 'Tested' || t.status === 'Completed')
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .slice(0, 12);
    recent.forEach((t) => {
      recentBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: t.name }),
          el('td', { textContent: t.categoryLabel }),
          el('td', { textContent: t.createdAt }),
          el('td', { textContent: t.status })
        ])
      );
    });
  }

  // 7. Filterable Implementation Status Table
  function renderStatusTable() {
    if (!toolCatalogBody) return;
    clearEl(toolCatalogBody);
    const filterVal = statusFilter ? statusFilter.value : 'Tested';
    const list = filterVal === 'ALL' ? ALL_TOOLS.slice(0, 150) : ALL_TOOLS.filter((t) => t.status === filterVal).slice(0, 150);
    list.forEach((t) => {
      toolCatalogBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: t.id }),
          el('td', { textContent: t.name }),
          el('td', { textContent: t.sectorId }),
          el('td', { textContent: t.subcategoryId }),
          el('td', { textContent: t.status })
        ])
      );
    });
  }

  if (statusFilter) {
    statusFilter.addEventListener('change', renderStatusTable);
  }
  renderStatusTable();
}
