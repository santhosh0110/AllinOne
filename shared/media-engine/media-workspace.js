import { mountToolShell, createErrorBanner, setErrorBanner } from '../../js/components/tool-shell.js';
import { el, clearEl, showToast } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';
import {
  validateUploadedFiles,
  mountDropzone,
  triggerBlobDownload,
  ObjectUrlRegistry,
  formatFileSize
} from '../file-engine/file-engine.js';
import {
  encodeWavPcm16,
  trimAudioChannels,
  applyGainAndFadeChannels,
  computeWaveformBins
} from './media-engine.js';

async function decodeAudioBytes(bytes) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error('Web Audio API is unavailable in this browser.');
  const ctx = new AudioCtx();
  try {
    const audioBuf = await ctx.decodeAudioData(bytes.slice().buffer);
    const channels = [];
    for (let i = 0; i < audioBuf.numberOfChannels; i++) {
      channels.push(new Float32Array(audioBuf.getChannelData(i)));
    }
    return { channels, sampleRate: audioBuf.sampleRate, duration: audioBuf.duration };
  } finally {
    await ctx.close();
  }
}

export function mountMediaTool(toolId) {
  const tool = mountToolShell(toolId, {
    steps: [
      'Provide local media or use the interactive browser controls below.',
      'Process or preview your audio/video directly via Web Audio or HTML5 Media APIs.',
      'Download exported WAV or PNG snapshots locally with zero server upload.'
    ],
    disclaimer: 'All audio decoding, WAV encoding, recording, and video frame capture occur locally inside your browser.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const registry = new ObjectUrlRegistry();
  const errorBanner = createErrorBanner();
  const panel = el('div', { class: 'tool-panel' });
  panel.appendChild(errorBanner);
  root.appendChild(panel);

  if (toolId === 'text-to-speech-studio') {
    const txt = el('textarea', { class: 'textarea', placeholder: 'Enter text to read aloud...' });
    txt.value = 'Welcome to EverydayKit. All utilities execute cleanly inside your browser.';
    const rateIn = el('input', { type: 'number', step: '0.1', min: '0.5', max: '2', class: 'input', value: '1.0' });
    const speakBtn = el('button', {
      type: 'button',
      class: 'btn btn-primary',
      onClick: () => {
        if (!window.speechSynthesis) {
          setErrorBanner(errorBanner, 'Speech Synthesis API is unavailable in this browser.');
          return;
        }
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(txt.value);
        u.rate = Number(rateIn.value) || 1;
        window.speechSynthesis.speak(u);
      }
    }, [icon('Play', { size: 15 }), 'Speak']);
    const stopBtn = el('button', { type: 'button', class: 'btn btn-secondary', onClick: () => window.speechSynthesis && window.speechSynthesis.cancel() }, [icon('Pause', { size: 15 }), 'Stop']);
    panel.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Script Text' }), txt]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Speech Rate (0.5x – 2.0x)' }), rateIn]),
      el('div', { class: 'tool-action-bar' }, [speakBtn, stopBtn])
    );
    return;
  }

  if (toolId === 'bpm-metronome-tap' || toolId === 'tone-frequency-generator') {
    const isTone = toolId === 'tone-frequency-generator';
    const valIn = el('input', { type: 'number', class: 'input input-mono', value: isTone ? '440' : '120', min: isTone ? '20' : '30', max: isTone ? '20000' : '260' });
    let audioCtx = null;
    let timerId = 0;
    let oscNode = null;
    const taps = [];
    const readout = el('div', { class: 'stat-value', textContent: isTone ? '440 Hz Ready' : '120 BPM Ready' });

    const stopAll = () => {
      if (timerId) { clearInterval(timerId); timerId = 0; }
      if (oscNode) { try { oscNode.stop(); } catch {} oscNode = null; }
      if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; }
    };

    const startBtn = el('button', {
      type: 'button',
      class: 'btn btn-primary',
      onClick: () => {
        stopAll();
        const Ctx = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Ctx();
        if (isTone) {
          const hz = Math.max(20, Math.min(20000, Number(valIn.value) || 440));
          oscNode = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          gain.gain.value = 0.15;
          oscNode.frequency.value = hz;
          oscNode.connect(gain).connect(audioCtx.destination);
          oscNode.start();
          readout.textContent = `Playing ${hz} Hz`;
        } else {
          const bpm = Math.max(30, Math.min(260, Number(valIn.value) || 120));
          const click = () => {
            if (!audioCtx) return;
            const o = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            o.frequency.value = 880;
            g.gain.setValueAtTime(0.25, audioCtx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
            o.connect(g).connect(audioCtx.destination);
            o.start();
            o.stop(audioCtx.currentTime + 0.055);
          };
          click();
          timerId = setInterval(click, Math.round(60000 / bpm));
          readout.textContent = `Ticking at ${bpm} BPM`;
        }
      }
    }, [icon('Play', { size: 15 }), 'Start']);

    const tapBtn = !isTone
      ? el('button', {
          type: 'button',
          class: 'btn btn-secondary',
          onClick: () => {
            const now = performance.now();
            taps.push(now);
            if (taps.length > 6) taps.shift();
            if (taps.length >= 2) {
              const diffs = taps.slice(1).map((t, i) => t - taps[i]);
              const avgMs = diffs.reduce((a, b) => a + b, 0) / diffs.length;
              const bpm = Math.max(30, Math.min(260, Math.round(60000 / avgMs)));
              valIn.value = String(bpm);
              readout.textContent = `Tapped: ${bpm} BPM`;
            }
          }
        }, 'Tap Tempo')
      : null;

    panel.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: isTone ? 'Frequency (Hz)' : 'Tempo (BPM)' }), valIn]),
      el('div', { class: 'tool-action-bar' }, [startBtn, tapBtn, el('button', { type: 'button', class: 'btn btn-ghost', onClick: () => { stopAll(); readout.textContent = 'Stopped'; } }, 'Stop')]),
      el('div', { class: 'stat-card' }, [el('div', { class: 'stat-label', textContent: 'Status' }), readout])
    );
    return;
  }

  if (toolId === 'audio-wav-recorder') {
    let mediaRec = null;
    let stream = null;
    const chunks = [];
    let lastBlob = null;
    const status = el('p', { class: 'form-hint', textContent: 'Click Record Microphone when ready. Permissions stay local.' });
    const audioEl = el('audio', { controls: true, hidden: true });
    const dlBtn = el('button', {
      type: 'button',
      class: 'btn btn-secondary btn-sm',
      disabled: true,
      onClick: () => lastBlob && triggerBlobDownload(lastBlob, 'recording.webm', registry)
    }, [icon('Download', { size: 15 }), 'Download Audio']);

    const recBtn = el('button', {
      type: 'button',
      class: 'btn btn-primary',
      onClick: async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRec = new MediaRecorder(stream);
          chunks.length = 0;
          mediaRec.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
          mediaRec.onstop = () => {
            lastBlob = new Blob(chunks, { type: mediaRec.mimeType || 'audio/webm' });
            audioEl.src = registry.create(lastBlob);
            audioEl.hidden = false;
            dlBtn.disabled = false;
            stream.getTracks().forEach((t) => t.stop());
            status.textContent = `Recorded ${formatFileSize(lastBlob.size)}. Ready to play or save.`;
          };
          mediaRec.start();
          status.textContent = 'Recording microphone locally... Click Stop when finished.';
        } catch (err) {
          setErrorBanner(errorBanner, err && err.message ? err.message : 'Microphone access denied or unavailable.');
        }
      }
    }, [icon('Mic', { size: 15 }), 'Record']);

    const stopBtn = el('button', {
      type: 'button',
      class: 'btn btn-danger',
      onClick: () => { if (mediaRec && mediaRec.state !== 'inactive') mediaRec.stop(); }
    }, 'Stop Recording');

    panel.append(el('div', { class: 'tool-action-bar' }, [recBtn, stopBtn, dlBtn]), status, audioEl);
    return;
  }

  // Upload-based Audio / Video tools
  const isVideo = toolId === 'video-frame-grabber' || toolId === 'video-aspect-bitrate-inspector';
  let currentItem = null;
  const dropHost = el('div');
  const controlsHost = el('div', { class: 'tool-form-grid' });
  const resultHost = el('div', { class: 'tool-result-box', hidden: true });

  const startIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '0' });
  const endIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '5' });
  const gainIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '1.2' });
  const fadeIn = el('input', { type: 'number', step: '0.1', class: 'input', value: '0.5' });
  const speedIn = el('input', { type: 'number', step: '0.1', min: '0.5', max: '2.5', class: 'input', value: '1.25' });

  if (toolId === 'audio-trimmer-cutter') {
    controlsHost.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Start Time (seconds)' }), startIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'End Time (seconds)' }), endIn])
    );
  } else if (toolId === 'audio-gain-normalizer') {
    controlsHost.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Gain Multiplier (1.0 = original)' }), gainIn]),
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Fade In/Out (seconds)' }), fadeIn])
    );
  } else if (toolId === 'audio-speed-pitch-controller') {
    controlsHost.append(
      el('div', { class: 'form-group' }, [el('label', { class: 'form-label', textContent: 'Playback Rate (0.5× – 2.5×)' }), speedIn])
    );
  }

  const dropzone = mountDropzone(dropHost, {
    accept: isVideo ? 'video/*' : 'audio/*',
    allowedTypes: isVideo ? ['mp4', 'webm', 'any'] : ['wav', 'mp3', 'ogg', 'webm', 'any'],
    label: isVideo ? 'Drop local MP4 / WebM video here' : 'Drop local WAV / MP3 / OGG audio here',
    onFiles: async (fl) => {
      setErrorBanner(errorBanner, '');
      const v = await validateUploadedFiles(fl, { maxFiles: 1 });
      if (!v.ok) { setErrorBanner(errorBanner, v.error); return; }
      currentItem = v.items[0];
      dropzone.renderSelected([currentItem]);
    }
  });

  const runBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary',
    onClick: async () => {
      setErrorBanner(errorBanner, '');
      if (!currentItem) { setErrorBanner(errorBanner, 'Upload a local media file first.'); return; }
      clearEl(resultHost);
      resultHost.hidden = false;
      try {
        if (isVideo) {
          const url = registry.create(new Blob([currentItem.bytes], { type: currentItem.file.type || 'video/mp4' }));
          const video = el('video', { src: url, controls: true, class: 'media-preview-img' });
          await new Promise((res, rej) => { video.onloadedmetadata = res; video.onerror = () => rej(new Error('Unsupported browser video codec.')); });
          const info = { filename: currentItem.file.name, durationSec: Number(video.duration.toFixed(2)), width: video.videoWidth, height: video.videoHeight, size: formatFileSize(currentItem.file.size) };
          resultHost.appendChild(video);
          if (toolId === 'video-frame-grabber') {
            const snapBtn = el('button', {
              type: 'button',
              class: 'btn btn-secondary btn-sm',
              onClick: () => {
                const c = document.createElement('canvas');
                c.width = video.videoWidth;
                c.height = video.videoHeight;
                c.getContext('2d').drawImage(video, 0, 0);
                c.toBlob((b) => { if (b) triggerBlobDownload(b, 'video-frame.png', registry); }, 'image/png');
              }
            }, [icon('Download', { size: 15 }), 'Capture Current Frame (PNG)']);
            resultHost.appendChild(snapBtn);
          } else {
            resultHost.appendChild(el('pre', { class: 'code-output', textContent: JSON.stringify(info, null, 2) }));
          }
          return;
        }

        if (toolId === 'audio-speed-pitch-controller') {
          const url = registry.create(new Blob([currentItem.bytes], { type: currentItem.file.type || 'audio/mpeg' }));
          const audio = el('audio', { src: url, controls: true });
          audio.playbackRate = Number(speedIn.value) || 1.25;
          speedIn.addEventListener('input', () => { audio.playbackRate = Number(speedIn.value) || 1; });
          resultHost.append(audio, el('p', { class: 'form-hint', textContent: `Active speed: ${audio.playbackRate}x` }));
          return;
        }

        const decoded = await decodeAudioBytes(currentItem.bytes);
        if (toolId === 'audio-waveform-snapshot') {
          const bins = computeWaveformBins(decoded.channels[0], 140);
          const canvas = document.createElement('canvas');
          canvas.width = 840;
          canvas.height = 200;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#111318';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#8B72F8';
          bins.forEach((amp, i) => {
            const h = Math.max(4, amp * 160);
            ctx.fillRect(i * 6, (200 - h) / 2, 4, h);
          });
          resultHost.append(
            canvas,
            el('button', {
              type: 'button',
              class: 'btn btn-secondary btn-sm',
              onClick: () => canvas.toBlob((b) => { if (b) triggerBlobDownload(b, 'waveform.png', registry); }, 'image/png')
            }, [icon('Download', { size: 15 }), 'Download Waveform PNG'])
          );
          return;
        }

        const outCh = toolId === 'audio-trimmer-cutter'
          ? trimAudioChannels(decoded.channels, decoded.sampleRate, startIn.value, endIn.value)
          : applyGainAndFadeChannels(decoded.channels, decoded.sampleRate, { gain: gainIn.value, fadeInSec: fadeIn.value, fadeOutSec: fadeIn.value });
        const wavBytes = encodeWavPcm16(outCh, decoded.sampleRate);
        const wavBlob = new Blob([wavBytes], { type: 'audio/wav' });
        const audioPreview = el('audio', { src: registry.create(wavBlob), controls: true });
        resultHost.append(
          audioPreview,
          el('button', {
            type: 'button',
            class: 'btn btn-primary btn-sm',
            onClick: () => triggerBlobDownload(wavBlob, `${toolId}-output.wav`, registry)
          }, [icon('Download', { size: 15 }), `Download WAV (${formatFileSize(wavBlob.size)})`])
        );
        if (tool) window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', { detail: { name: 'conversion_completed', props: { toolId: tool.id } } }));
      } catch (err) {
        setErrorBanner(errorBanner, err && err.message ? err.message : 'Media processing failed.');
      }
    }
  }, [icon('Play', { size: 15 }), 'Process / Load Media']);

  panel.append(dropHost, controlsHost.children.length ? controlsHost : null, el('div', { class: 'tool-action-bar' }, [runBtn]), resultHost);
}
