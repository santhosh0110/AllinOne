import { formatSecondsClock } from '../../logic/productivity.js';
import { mountToolShell, createErrorBanner, setErrorBanner } from '../../components/tool-shell.js';
import { el, clearEl, showToast } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

function playCompletionBeep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    [660, 880, 660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.setValueAtTime(freq, now + i * 0.18);
      gain.gain.setValueAtTime(0.12, now + i * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.18 + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.18);
      osc.stop(now + i * 0.18 + 0.17);
    });
  } catch {
    // Ignore audio errors
  }
}

export function initTool() {
  mountToolShell('countdown-timer', {
    exampleText: 'Set 0 hours, 5 minutes, 0 seconds for a quick 5-minute break or cooking timer.',
    steps: [
      'Set Hours, Minutes, and Seconds.',
      'Click Start to begin counting down.',
      'Pause or Reset at any time; a visual and optional audio alert triggers at 00:00.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const hrsIn = el('input', { id: 'cd-hrs', type: 'number', min: '0', max: '99', value: '0', class: 'input' });
  const minsIn = el('input', { id: 'cd-mins', type: 'number', min: '0', max: '59', value: '5', class: 'input' });
  const secsIn = el('input', { id: 'cd-secs', type: 'number', min: '0', max: '59', value: '0', class: 'input' });
  const soundChk = el('input', { type: 'checkbox', checked: true });

  const errorBanner = createErrorBanner();
  const readout = el('div', { class: 'timer-readout' }, '05:00');
  const statusBanner = el('div', { class: 'alert alert-success', hidden: true, 'aria-live': 'assertive' }, 'Countdown complete!');

  let remainingSec = 300;
  let timerId = null;

  function computeTotalInputSec() {
    const h = Math.max(0, Math.floor(Number(hrsIn.value) || 0));
    const m = Math.max(0, Math.floor(Number(minsIn.value) || 0));
    const s = Math.max(0, Math.floor(Number(secsIn.value) || 0));
    return h * 3600 + m * 60 + s;
  }

  function syncReadout() {
    readout.textContent = formatSecondsClock(remainingSec);
  }

  function pause() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function reset() {
    pause();
    statusBanner.hidden = true;
    setErrorBanner(errorBanner, '');
    remainingSec = computeTotalInputSec();
    syncReadout();
  }

  function start() {
    setErrorBanner(errorBanner, '');
    statusBanner.hidden = true;
    if (timerId) return;
    if (remainingSec <= 0) {
      remainingSec = computeTotalInputSec();
    }
    if (remainingSec <= 0) {
      setErrorBanner(errorBanner, 'Set a duration greater than 0 seconds.');
      return;
    }
    syncReadout();
    timerId = setInterval(() => {
      remainingSec -= 1;
      syncReadout();
      if (remainingSec <= 0) {
        pause();
        statusBanner.hidden = false;
        showToast('Countdown timer finished!');
        if (soundChk.checked) playCompletionBeep();
      }
    }, 1000);
  }

  [hrsIn, minsIn, secsIn].forEach((i) => {
    i.addEventListener('change', () => {
      if (!timerId) reset();
    });
  });

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      readout,
      statusBanner,
      errorBanner,
      el('div', { class: 'tool-form-grid' }, [
        el('div', { class: 'form-group' }, [el('label', { for: 'cd-hrs', class: 'form-label', textContent: 'Hours' }), hrsIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'cd-mins', class: 'form-label', textContent: 'Minutes' }), minsIn]),
        el('div', { class: 'form-group' }, [el('label', { for: 'cd-secs', class: 'form-label', textContent: 'Seconds' }), secsIn])
      ]),
      el('label', { class: 'checkbox-row' }, [soundChk, el('span', { textContent: 'Play sound alert upon completion' })]),
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: start }, [icon('Play', { size: 16 }), 'Start']),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: pause }, [icon('Pause', { size: 16 }), 'Pause']),
        el('button', { type: 'button', class: 'btn btn-ghost', onClick: reset }, [icon('RotateCcw', { size: 16 }), 'Reset'])
      ])
    ])
  );
}
