import { SITE_CONFIG } from '../../../config/site-config.js';
import { safeStorage } from '../../storage.js';
import { formatSecondsClock } from '../../logic/productivity.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { el, clearEl, showToast } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

const PREF_KEY = SITE_CONFIG.storageKeys.pomodoro;

function playGentleChime() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.42);
    });
  } catch {
    // Ignore audio errors
  }
}

export function initTool() {
  mountToolShell('pomodoro-timer', {
    exampleText: 'Classic Pomodoro: 25 min Focus -> 5 min Short Break -> repeat 4 rounds -> 15 min Long Break.',
    steps: [
      'Customize your Work, Short Break, and Long Break durations if desired.',
      'Enable Sound Alerts if you want a chime when an interval finishes.',
      'Click Start to begin, Pause to hold, or Reset to restart the current phase.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const saved = safeStorage.getJSON(PREF_KEY, { work: 25, shortBreak: 5, longBreak: 15, sound: true });

  const workIn = el('input', { id: 'pomo-work', type: 'number', min: '1', max: '120', class: 'input', value: String(saved.work || 25) });
  const shortIn = el('input', { id: 'pomo-short', type: 'number', min: '1', max: '60', class: 'input', value: String(saved.shortBreak || 5) });
  const longIn = el('input', { id: 'pomo-long', type: 'number', min: '1', max: '90', class: 'input', value: String(saved.longBreak || 15) });
  const soundChk = el('input', { type: 'checkbox', checked: Boolean(saved.sound) });

  const errorBanner = createErrorBanner();
  const phaseBadge = el('span', { class: 'badge' }, 'Focus Session');
  const readout = el('div', { class: 'timer-readout', 'aria-live': 'off' }, '25:00');
  const cycleEl = el('p', { class: 'form-hint', 'aria-live': 'polite' }, 'Completed focus sessions: 0');

  let mode = 'work'; // 'work' | 'short' | 'long'
  let remaining = (Number(workIn.value) || 25) * 60;
  let timerId = null;
  let completedWorkSessions = 0;

  function getMinutes(m) {
    if (m === 'work') return Math.min(120, Math.max(1, Math.round(Number(workIn.value) || 25)));
    if (m === 'short') return Math.min(60, Math.max(1, Math.round(Number(shortIn.value) || 5)));
    return Math.min(90, Math.max(1, Math.round(Number(longIn.value) || 15)));
  }

  function savePrefs() {
    safeStorage.setJSON(PREF_KEY, {
      work: getMinutes('work'),
      shortBreak: getMinutes('short'),
      longBreak: getMinutes('long'),
      sound: soundChk.checked
    });
  }

  function syncUI() {
    const labels = { work: 'Focus Session', short: 'Short Break', long: 'Long Break' };
    phaseBadge.textContent = labels[mode];
    readout.textContent = formatSecondsClock(remaining);
    cycleEl.textContent = `Completed focus sessions: ${completedWorkSessions}`;
  }

  function stopTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function switchPhase(nextMode) {
    stopTimer();
    mode = nextMode;
    remaining = getMinutes(nextMode) * 60;
    syncUI();
  }

  function startTimer() {
    setErrorBanner(errorBanner, '');
    if (timerId) return;
    savePrefs();
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        stopTimer();
        if (soundChk.checked) playGentleChime();
        if (mode === 'work') {
          completedWorkSessions += 1;
          const next = completedWorkSessions % 4 === 0 ? 'long' : 'short';
          showToast('Focus session complete! Time for a break.');
          switchPhase(next);
        } else {
          showToast('Break finished! Ready for next focus session.');
          switchPhase('work');
        }
        return;
      }
      syncUI();
    }, 1000);
  }

  function resetCurrent() {
    stopTimer();
    savePrefs();
    remaining = getMinutes(mode) * 60;
    syncUI();
  }

  [workIn, shortIn, longIn].forEach((input) => {
    input.addEventListener('change', () => {
      if (!timerId) resetCurrent();
      else savePrefs();
    });
  });

  soundChk.addEventListener('change', savePrefs);

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'chip', onClick: () => switchPhase('work') }, 'Work'),
        el('button', { type: 'button', class: 'chip', onClick: () => switchPhase('short') }, 'Short Break'),
        el('button', { type: 'button', class: 'chip', onClick: () => switchPhase('long') }, 'Long Break')
      ]),
      el('div', { class: 'tool-result-box' }, [
        phaseBadge,
        readout,
        cycleEl
      ]),
      errorBanner,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: startTimer }, [icon('Play', { size: 16 }), 'Start']),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: stopTimer }, [icon('Pause', { size: 16 }), 'Pause']),
        el('button', { type: 'button', class: 'btn btn-ghost', onClick: resetCurrent }, [icon('RotateCcw', { size: 16 }), 'Reset'])
      ]),
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [el('label', { for: 'pomo-work', class: 'form-label', textContent: 'Work Duration (min)' }), workIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'pomo-short', class: 'form-label', textContent: 'Short Break (min)' }), shortIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'pomo-long', class: 'form-label', textContent: 'Long Break (min)' }), longIn])
      ]),
      el('label', { class: 'checkbox-row' }, [
        soundChk,
        el('span', { textContent: 'Play audio chime when an interval ends (browser audio permission via interaction)' })
      ])
    ])
  );

  syncUI();
}
