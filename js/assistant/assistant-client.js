import { getToolById } from '../../config/tool-registry.js';
import { resolvePath } from '../router.js';
import { t, onLanguageChange } from '../i18n/i18n.js';
import { el, clearEl, showToast } from '../utils/dom.js';
import { icon } from '../utils/icons.js';
import { GUIDE_CHARACTER_PROFILES, getGuidePreferences, saveGuidePreferences } from '../guide/guide-state.js';
import {
  validateAssistantResponse,
  buildOfflineFallbackResponse,
  executeConfirmedAssistantAction
} from './action-router.js';

let panelHost = null;
let isOpen = false;
let cloudAvailable = null;

async function checkPublicConfig() {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    cloudAvailable = false;
    return { aiEnabled: false, reason: 'offline' };
  }
  try {
    const res = await fetch('/api/settings/public', { cache: 'no-store' });
    if (!res.ok) {
      cloudAvailable = false;
      return { aiEnabled: false };
    }
    const data = await res.json();
    cloudAvailable = Boolean(data && data.aiEnabled);
    return data || { aiEnabled: false };
  } catch {
    cloudAvailable = false;
    return { aiEnabled: false };
  }
}

export function mountAssistantPanel({ guideController = null, toolId = '' } = {}) {
  if (typeof document === 'undefined') return null;
  if (panelHost) return { open: openPanel, close: closePanel, toggle: togglePanel };

  let showSettings = false;
  let useCloudAiConfirmed = false;
  const messages = [];

  panelHost = el('aside', {
    id: 'guide-assistant-panel',
    class: 'guide-assistant-panel card',
    role: 'dialog',
    'aria-label': 'EverydayKit AI Guide & Assistant',
    hidden: true
  });

  const bodyScroll = el('div', { class: 'assistant-messages' });
  const settingsWrap = el('div', { class: 'assistant-settings', hidden: true });
  const statusChip = el('span', { class: 'badge', textContent: t('assistantLocalMode') });
  const titleNameEl = el('strong', { textContent: 'Nila · Guide' });

  const queryInput = el('input', {
    type: 'text',
    class: 'input assistant-input',
    placeholder: t('assistantPlaceholder'),
    'aria-label': t('assistantPlaceholder')
  });

  function syncHeader() {
    const prefs = getGuidePreferences();
    const prof = GUIDE_CHARACTER_PROFILES[prefs.character] || GUIDE_CHARACTER_PROFILES.nila;
    titleNameEl.textContent = `${prof.name} · ${prof.role}`;
    statusChip.textContent = navigator.onLine === false
      ? t('assistantOfflineMode')
      : (cloudAvailable ? t('assistantCloudReady') : t('assistantLocalMode'));
    queryInput.placeholder = t('assistantPlaceholder');
    queryInput.setAttribute('aria-label', t('assistantPlaceholder'));
  }

  onLanguageChange(() => syncHeader());

  function renderSettings() {
    clearEl(settingsWrap);
    const prefs = getGuidePreferences();

    const charSelect = el('select', { class: 'select' }, [
      el('option', { value: 'nila', selected: prefs.character === 'nila', textContent: 'Nila (Brown hair, round glasses)' }),
      el('option', { value: 'santo', selected: prefs.character === 'santo', textContent: 'Santo (Dark styled hair, glasses)' })
    ]);
    charSelect.addEventListener('change', () => {
      saveGuidePreferences({ character: charSelect.value });
      syncHeader();
      if (guideController) guideController.playState('greet', `Hi, I'm ${GUIDE_CHARACTER_PROFILES[charSelect.value].name}!`);
    });

    const intensitySelect = el('select', { class: 'select' }, [
      el('option', { value: 'low', selected: prefs.intensity === 'low', textContent: 'Low Intensity' }),
      el('option', { value: 'normal', selected: prefs.intensity === 'normal', textContent: 'Normal Intensity' }),
      el('option', { value: 'high', selected: prefs.intensity === 'high', textContent: 'High Intensity' })
    ]);
    intensitySelect.addEventListener('change', () => saveGuidePreferences({ intensity: intensitySelect.value }));

    const animCheck = el('input', { type: 'checkbox', checked: prefs.animationsEnabled });
    animCheck.addEventListener('change', () => saveGuidePreferences({ animationsEnabled: animCheck.checked }));

    const enableCheck = el('input', { type: 'checkbox', checked: prefs.enabled });
    enableCheck.addEventListener('change', () => {
      saveGuidePreferences({ enabled: enableCheck.checked });
      if (!enableCheck.checked) closePanel();
    });

    const cloudCheck = el('input', { type: 'checkbox', checked: useCloudAiConfirmed });
    cloudCheck.addEventListener('change', () => {
      useCloudAiConfirmed = cloudCheck.checked;
      showToast(useCloudAiConfirmed ? 'External AI query consent enabled for this session.' : 'Using local catalog routing only.');
    });

    settingsWrap.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Choose 3D Guide' }), charSelect]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Animation Intensity' }), intensitySelect]),
      el('label', { class: 'checkbox-row' }, [animCheck, el('span', { textContent: 'Enable 3D walking & skeletal animations' })]),
      el('label', { class: 'checkbox-row' }, [enableCheck, el('span', { textContent: 'Show virtual guide on screen' })]),
      el('label', { class: 'checkbox-row' }, [cloudCheck, el('span', { textContent: 'Allow sending assistant prompt to Worker AI' })])
    );
  }

  function appendMessage(role, contentNode) {
    messages.push({ role });
    const bubble = el('div', { class: `assistant-msg assistant-msg-${role}` }, contentNode);
    bodyScroll.appendChild(bubble);
    bodyScroll.scrollTop = bodyScroll.scrollHeight;
  }

  function renderValidatedAnswer(validated, sourceLabel = 'Local Catalog') {
    const nodes = [
      el('div', { class: 'assistant-msg-meta', textContent: sourceLabel }),
      el('p', { textContent: validated.reply })
    ];

    if (validated.steps && validated.steps.length > 0) {
      nodes.push(
        el('ol', { class: 'steps-list mt-2' }, validated.steps.map((s) => el('li', { textContent: s })))
      );
    }

    if (validated.tools && validated.tools.length > 0) {
      nodes.push(
        el('div', { class: 'assistant-tool-chips mt-2' },
          validated.tools.map((t) =>
            el('a', {
              href: resolvePath(t.path),
              class: 'badge badge-accent',
              textContent: `Open ${t.name} →`
            })
          )
        )
      );
    }

    if (validated.action && validated.action.type !== 'none') {
      const btnLabel = validated.action.type === 'open_tool' && validated.action.tool
        ? `Confirm: Open ${validated.action.tool.name}`
        : 'Confirm: Point in Workspace';
      nodes.push(
        el('div', { class: 'mt-2' },
          el('button', {
            type: 'button',
            class: 'btn btn-primary btn-sm',
            textContent: btnLabel,
            onClick: () => executeConfirmedAssistantAction(validated.action, guideController)
          })
        )
      );
    }

    appendMessage('bot', el('div', {}, nodes));
  }

  async function submitPrompt(rawPrompt) {
    const prompt = String(rawPrompt || '').trim();
    if (!prompt) return;
    appendMessage('user', el('p', { textContent: prompt }));
    if (guideController) guideController.playState('think', 'Thinking...');

    window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', {
      detail: { name: 'assistant_queried', props: { toolId: toolId || 'home', operation: 'query' } }
    }));

    // Require explicit consent before sending text outside local browser to Worker AI
    if (cloudAvailable && useCloudAiConfirmed && navigator.onLine !== false) {
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt, currentToolId: toolId || null })
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.response) {
            const validated = validateAssistantResponse(data.response);
            if (guideController) guideController.playState('talk', validated.reply.slice(0, 95));
            renderValidatedAnswer(validated, `${data.provider || 'Cloud AI'} Verified`);
            return;
          }
        }
      } catch {
        // Clean local fallback below
      }
    }

    const fallback = buildOfflineFallbackResponse(prompt, toolId);
    const reasonHint = cloudAvailable && !useCloudAiConfirmed
      ? 'Local Catalog (enable Worker AI consent in Settings for cloud LLM)'
      : 'Local Catalog Mode';
    if (guideController) guideController.playState('talk', fallback.reply.slice(0, 95));
    renderValidatedAnswer(fallback, reasonHint);
  }

  const currentTool = toolId ? getToolById(toolId) : null;
  const quickSuggestions = currentTool
    ? [`Guide me with ${currentTool.name}`, 'Explain output & privacy', 'Recommend related tool']
    : ['Compress or merge PDF', 'Create GST invoice', 'Resize image locally'];

  const quickBar = el('div', { class: 'assistant-quick-row' },
    quickSuggestions.map((txt) =>
      el('button', {
        type: 'button',
        class: 'chip',
        textContent: txt,
        onClick: () => submitPrompt(txt)
      })
    )
  );

  const form = el('form', {
    class: 'assistant-form',
    onSubmit: (e) => {
      e.preventDefault();
      const val = queryInput.value;
      queryInput.value = '';
      submitPrompt(val);
    }
  }, [
    queryInput,
    el('button', { type: 'submit', class: 'btn btn-primary btn-sm', 'aria-label': 'Send message' }, icon('Send', { size: 15 }))
  ]);

  const header = el('div', { class: 'assistant-header' }, [
    el('div', { class: 'assistant-title-group' }, [
      icon('Bot', { size: 17 }),
      el('div', {}, [titleNameEl, el('div', { class: 'mt-1' }, statusChip)])
    ]),
    el('div', { class: 'tool-action-bar' }, [
      el('button', {
        type: 'button',
        class: 'icon-btn',
        'aria-label': 'Guide preferences',
        title: 'Character & animation settings',
        onClick: () => {
          showSettings = !showSettings;
          settingsWrap.hidden = !showSettings;
          if (showSettings) renderSettings();
        }
      }, icon('Sliders', { size: 15 })),
      el('button', {
        type: 'button',
        class: 'icon-btn',
        'aria-label': 'Close assistant',
        onClick: closePanel
      }, icon('X', { size: 16 }))
    ])
  ]);

  panelHost.append(header, settingsWrap, bodyScroll, quickBar, form);
  document.body.appendChild(panelHost);

  // Welcome message
  const initPrefs = getGuidePreferences();
  const initProf = GUIDE_CHARACTER_PROFILES[initPrefs.character] || GUIDE_CHARACTER_PROFILES.nila;
  appendMessage('bot', el('p', {
    textContent: currentTool
      ? `${t('guideWelcome', { name: initProf.name })} (${currentTool.name})`
      : t('guideWelcome', { name: initProf.name })
  }));

  function openPanel() {
    isOpen = true;
    panelHost.hidden = false;
    syncHeader();
    checkPublicConfig().then(syncHeader);
    queryInput.focus();
  }

  function closePanel() {
    isOpen = false;
    panelHost.hidden = true;
  }

  function togglePanel() {
    if (isOpen) closePanel();
    else openPanel();
  }

  return { open: openPanel, close: closePanel, toggle: togglePanel };
}
