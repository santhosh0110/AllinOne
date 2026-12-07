import {
  SECTORS,
  SUBCATEGORIES,
  ALL_TOOLS,
  PUBLIC_TOOLS,
  detectDuplicateTools,
  getRegistryStats
} from '../../config/tool-registry.js';
import { getUsageCounts } from '../recent-tools.js';
import { getGuidePreferences, saveGuidePreferences } from '../guide/guide-state.js';
import { updateDonationRuntimeConfig } from '../components/donation-popup.js';
import { safeStorage } from '../storage.js';
import { DONATION_CONFIG } from '../../config/donation-config.js';
import { el, clearEl, showToast } from '../utils/dom.js';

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
  const localPwaInstalls = Number(safeStorage.getItem('everydaykit_pwa_installs', '0')) || 0;
  const pwaInstallsVal = remoteOverview && typeof remoteOverview.pwaInstalls === 'number'
    ? remoteOverview.pwaInstalls
    : localPwaInstalls;
  [
    { label: 'Total Registered Tools', val: stats.total.toLocaleString() },
    { label: 'Completed / Tested Tools', val: stats.completed.toLocaleString() },
    { label: 'Pending / Planned Tools', val: stats.pending.toLocaleString() },
    { label: 'Catalogue Completion', val: `${stats.completionPercent}%` },
    { label: 'Subcategories', val: String(SUBCATEGORIES.length) },
    { label: 'PWA Installations (Measured)', val: String(pwaInstallsVal) },
    { label: 'Live Active Users', val: remoteOverview && typeof remoteOverview.activeUsers === 'number' ? String(remoteOverview.activeUsers) : '1 (Local)' },
    { label: 'Total Visits (D1)', val: remoteOverview && typeof remoteOverview.totalSessions === 'number' ? remoteOverview.totalSessions.toLocaleString() : 'Local' }
  ].forEach((k) => {
    kpiHost.appendChild(
      el('div', { class: 'stat-card' }, [
        el('div', { class: 'stat-label', textContent: k.label }),
        el('div', { class: 'stat-value', textContent: k.val })
      ])
    );
  });

  // 1b. Owner Platform Controls Form (AI, 3D Guide, PWA & Donations)
  const settingsHost = document.getElementById('owner-settings-host');
  const saveBtn = document.getElementById('owner-save-settings-btn');
  const settingsStatus = document.getElementById('owner-settings-status');
  if (settingsHost) {
    clearEl(settingsHost);
    const localGuide = getGuidePreferences();
    const initial = (remoteOverview && remoteOverview.settings) || {
      aiEnabled: true,
      aiProvider: 'gemini',
      aiModel: 'gemini-2.0-flash',
      aiDailyLimit: 250,
      guideEnabled: localGuide.enabled,
      defaultGuide: localGuide.character,
      animationsEnabled: localGuide.animationsEnabled,
      guideIntensity: localGuide.intensity,
      donationEnabled: Boolean(DONATION_CONFIG.buyMeACoffee?.enabled),
      donationCooldownHours: 24,
      buyMeACoffeeUrl: DONATION_CONFIG.buyMeACoffee?.url || 'https://buymeacoffee.com/santhosh01l'
    };

    const aiEnabledIn = el('input', { type: 'checkbox', checked: Boolean(initial.aiEnabled) });
    const aiProviderIn = el('select', { class: 'select' }, [
      el('option', { value: 'gemini', selected: initial.aiProvider === 'gemini', textContent: 'Google Gemini (Worker Secret)' }),
      el('option', { value: 'openai', selected: initial.aiProvider === 'openai', textContent: 'OpenAI (Worker Secret)' }),
      el('option', { value: 'workers-ai', selected: initial.aiProvider === 'workers-ai', textContent: 'Cloudflare Workers AI Binding' })
    ]);
    const aiModelIn = el('input', { type: 'text', class: 'input input-mono', value: initial.aiModel || 'gemini-2.0-flash' });
    const aiLimitIn = el('input', { type: 'number', class: 'input input-mono', value: String(initial.aiDailyLimit || 250) });

    const guideEnabledIn = el('input', { type: 'checkbox', checked: Boolean(initial.guideEnabled) });
    const defaultGuideIn = el('select', { class: 'select' }, [
      el('option', { value: 'nila', selected: initial.defaultGuide === 'nila' || initial.defaultGuide === 'ava', textContent: 'Nila' }),
      el('option', { value: 'santo', selected: initial.defaultGuide === 'santo' || initial.defaultGuide === 'alex', textContent: 'Santo' })
    ]);
    const animEnabledIn = el('input', { type: 'checkbox', checked: Boolean(initial.animationsEnabled) });
    const intensityIn = el('select', { class: 'select' }, [
      el('option', { value: 'low', selected: initial.guideIntensity === 'low', textContent: 'Low' }),
      el('option', { value: 'normal', selected: initial.guideIntensity === 'normal', textContent: 'Normal' }),
      el('option', { value: 'high', selected: initial.guideIntensity === 'high', textContent: 'High' })
    ]);

    const donationEnabledIn = el('input', { type: 'checkbox', checked: Boolean(initial.donationEnabled) });
    const cooldownIn = el('input', { type: 'number', class: 'input input-mono', value: String(initial.donationCooldownHours || 24) });
    const coffeeUrlIn = el('input', { type: 'url', class: 'input', value: initial.buyMeACoffeeUrl || '' });

    settingsHost.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'AI Provider' }), aiProviderIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'AI Model ID' }), aiModelIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Daily AI Request Budget' }), aiLimitIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Default 3D Guide' }), defaultGuideIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Guide Animation Intensity' }), intensityIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Donation Cooldown (Hours)' }), cooldownIn]),
      el('div', { class: 'form-group col-span-full' }, [el('label', { class: 'form-label', textContent: 'Buy Me a Coffee URL (HTTPS)' }), coffeeUrlIn]),
      el('label', { class: 'checkbox-row' }, [aiEnabledIn, el('span', { textContent: 'Enable AI Assistant endpoint' })]),
      el('label', { class: 'checkbox-row' }, [guideEnabledIn, el('span', { textContent: 'Enable Santo & Nila 3D Guide' })]),
      el('label', { class: 'checkbox-row' }, [animEnabledIn, el('span', { textContent: 'Enable 3D guide animations' })]),
      el('label', { class: 'checkbox-row' }, [donationEnabledIn, el('span', { textContent: 'Enable Top-Right Donation Popup' })])
    );

    if (saveBtn) {
      saveBtn.addEventListener('click', async () => {
        const payload = {
          aiEnabled: aiEnabledIn.checked,
          aiProvider: aiProviderIn.value,
          aiModel: aiModelIn.value.trim(),
          aiDailyLimit: Number(aiLimitIn.value) || 250,
          guideEnabled: guideEnabledIn.checked,
          defaultGuide: defaultGuideIn.value,
          animationsEnabled: animEnabledIn.checked,
          guideIntensity: intensityIn.value,
          donationEnabled: donationEnabledIn.checked,
          donationCooldownHours: Number(cooldownIn.value) || 24,
          buyMeACoffeeUrl: coffeeUrlIn.value.trim()
        };
        saveGuidePreferences({
          character: payload.defaultGuide,
          enabled: payload.guideEnabled,
          animationsEnabled: payload.animationsEnabled,
          intensity: payload.guideIntensity
        });
        updateDonationRuntimeConfig(payload);

        try {
          const res = await fetch('/api/owner/settings', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(payload)
          });
          if (res.ok) {
            if (settingsStatus) settingsStatus.textContent = 'Saved to Cloudflare D1 & local browser preview.';
            showToast('Owner configuration saved to D1');
            return;
          }
        } catch {}
        if (settingsStatus) settingsStatus.textContent = 'Applied locally (deploy behind Cloudflare Access + D1 for edge persistence).';
        showToast('Settings applied locally');
      });
    }
  }

  // 1c. AI Usage & Failed Tool Operations Tables
  const aiBody = document.getElementById('owner-ai-tbody');
  if (aiBody) {
    clearEl(aiBody);
    const aiRows = (remoteOverview && remoteOverview.aiMetrics) || [];
    if (aiRows.length === 0) {
      aiBody.appendChild(el('tr', {}, [el('td', { colSpan: 5, textContent: 'No remote AI requests recorded yet (or running in offline static mode).' })]));
    } else {
      aiRows.forEach((r) => {
        aiBody.appendChild(el('tr', {}, [
          el('td', { textContent: r.day_key }),
          el('td', { textContent: `${r.provider} / ${r.model}` }),
          el('td', { textContent: String(r.request_count) }),
          el('td', { textContent: String(r.estimated_tokens) }),
          el('td', { textContent: `$${Number(r.estimated_cost_usd || 0).toFixed(4)}` })
        ]));
      });
    }
  }

  const failBody = document.getElementById('owner-failures-tbody');
  if (failBody) {
    clearEl(failBody);
    const failRows = (remoteOverview && remoteOverview.failedOperations) || [];
    if (failRows.length === 0) {
      failBody.appendChild(el('tr', {}, [el('td', { colSpan: 3, textContent: '0 failed tool operations logged.' })]));
    } else {
      failRows.forEach((f) => {
        failBody.appendChild(el('tr', {}, [
          el('td', { textContent: f.tool_id || 'unknown' }),
          el('td', { textContent: String(f.failures) }),
          el('td', { textContent: f.last_seen || '' })
        ]));
      });
    }
  }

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
