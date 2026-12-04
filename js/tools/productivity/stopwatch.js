import { formatStopwatchMs } from '../../logic/productivity.js';
import { mountToolShell } from '../../components/tool-shell.js';
import { copyText } from '../../utils/clipboard.js';
import { el, clearEl } from '../../utils/dom.js';
import { icon } from '../../utils/icons.js';

export function initTool() {
  mountToolShell('stopwatch', {
    exampleText: 'Click Start, record split times with Lap, Pause when done, and copy your lap log.',
    steps: [
      'Click Start to begin timing.',
      'Click Lap while running to record split and total times.',
      'Use Pause to hold or Reset to clear elapsed time and laps.'
    ]
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const readout = el('div', { class: 'timer-readout' }, '00:00:00.00');
  const lapBody = el('tbody');

  let running = false;
  let startStamp = 0;
  let accumulatedMs = 0;
  let lastLapTotalMs = 0;
  let rafId = 0;
  const laps = [];

  function currentElapsed() {
    return running ? accumulatedMs + (performance.now() - startStamp) : accumulatedMs;
  }

  function tick() {
    readout.textContent = formatStopwatchMs(currentElapsed());
    if (running) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function start() {
    if (running) return;
    running = true;
    startStamp = performance.now();
    tick();
  }

  function pause() {
    if (!running) return;
    accumulatedMs += performance.now() - startStamp;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    readout.textContent = formatStopwatchMs(accumulatedMs);
  }

  function reset() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    accumulatedMs = 0;
    lastLapTotalMs = 0;
    laps.length = 0;
    readout.textContent = '00:00:00.00';
    clearEl(lapBody);
  }

  function recordLap() {
    const total = currentElapsed();
    if (total <= 0) return;
    const split = total - lastLapTotalMs;
    lastLapTotalMs = total;
    const lapObj = {
      num: laps.length + 1,
      split: formatStopwatchMs(split),
      total: formatStopwatchMs(total)
    };
    laps.unshift(lapObj);
    clearEl(lapBody);
    laps.forEach((l) => {
      lapBody.appendChild(
        el('tr', {}, [
          el('td', { textContent: `#${l.num}` }),
          el('td', { textContent: l.split }),
          el('td', { textContent: l.total })
        ])
      );
    });
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      readout,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: start }, [icon('Play', { size: 16 }), 'Start']),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: pause }, [icon('Pause', { size: 16 }), 'Pause']),
        el('button', { type: 'button', class: 'btn btn-secondary', onClick: recordLap }, [icon('Plus', { size: 16 }), 'Lap']),
        el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => copyText(laps.map((l) => `Lap ${l.num}: ${l.split} (Total ${l.total})`).join('\n'), 'Laps copied')
        }, [icon('Copy', { size: 16 }), 'Copy Laps']),
        el('button', { type: 'button', class: 'btn btn-ghost', onClick: reset }, [icon('RotateCcw', { size: 16 }), 'Reset'])
      ]),
      el('div', { class: 'table-wrap' }, [
        el('table', { class: 'data-table' }, [
          el('thead', {}, el('tr', {}, [
            el('th', { textContent: 'Lap' }),
            el('th', { textContent: 'Lap Time' }),
            el('th', { textContent: 'Total Time' })
          ])),
          lapBody
        ])
      ])
    ])
  );
}
