/**
 * Pure Audio & Video Math Helpers (WAV PCM16 encoder, trim/gain, waveform bins, SRT/VTT subtitle tools).
 */

export function encodeWavPcm16(channels, sampleRate = 44100) {
  const numChannels = Math.max(1, channels.length);
  const length = channels[0].length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = length * blockAlign;
  const buf = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buf);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, channels[ch][i] || 0));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Uint8Array(buf);
}

export function trimAudioChannels(channels, sampleRate, startSec = 0, endSec = null) {
  const totalLen = channels[0].length;
  const s = Math.max(0, Math.floor((Number(startSec) || 0) * sampleRate));
  const e = endSec !== null && Number(endSec) > 0
    ? Math.min(totalLen, Math.floor(Number(endSec) * sampleRate))
    : totalLen;
  if (e <= s) throw new Error('End time must be greater than start time.');
  return channels.map((ch) => ch.slice(s, e));
}

export function applyGainAndFadeChannels(channels, sampleRate, { gain = 1, fadeInSec = 0, fadeOutSec = 0 } = {}) {
  const g = Math.max(0, Math.min(4, Number(gain) || 1));
  const inSamples = Math.max(0, Math.floor((Number(fadeInSec) || 0) * sampleRate));
  const outSamples = Math.max(0, Math.floor((Number(fadeOutSec) || 0) * sampleRate));

  return channels.map((ch) => {
    const out = new Float32Array(ch.length);
    for (let i = 0; i < ch.length; i++) {
      let mult = g;
      if (inSamples > 0 && i < inSamples) mult *= i / inSamples;
      if (outSamples > 0 && i >= ch.length - outSamples) mult *= (ch.length - i) / outSamples;
      out[i] = Math.max(-1, Math.min(1, ch[i] * mult));
    }
    return out;
  });
}

export function computeWaveformBins(samples, binCount = 120) {
  const n = Math.max(16, Math.min(400, Number(binCount) || 120));
  const step = Math.max(1, Math.floor(samples.length / n));
  const bins = [];
  for (let i = 0; i < n; i++) {
    let peak = 0;
    const start = i * step;
    const end = Math.min(samples.length, start + step);
    for (let j = start; j < end; j++) {
      const a = Math.abs(samples[j]);
      if (a > peak) peak = a;
    }
    bins.push(Number(peak.toFixed(4)));
  }
  return bins;
}

export function srtToVtt(srtText) {
  const body = String(srtText || '')
    .replace(/\r\n/g, '\n')
    .trim()
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  return `WEBVTT\n\n${body}\n`;
}

export function vttToSrt(vttText) {
  const cleaned = String(vttText || '')
    .replace(/\r\n/g, '\n')
    .replace(/^WEBVTT[^\n]*\n+/i, '')
    .trim();
  const blocks = cleaned.split(/\n{2,}/);
  return blocks
    .map((block, idx) => {
      const lines = block.split('\n');
      const hasCueNum = /^\d+$/.test(lines[0].trim());
      const bodyLines = (hasCueNum ? lines.slice(1) : lines).map((l) =>
        l.replace(/(\d{2}:\d{2}:\d{2})\.(\d{3})/g, '$1,$2')
      );
      return `${idx + 1}\n${bodyLines.join('\n')}`;
    })
    .join('\n\n');
}

function parseTsMs(ts) {
  const m = /^(\d{2}):(\d{2}):(\d{2})[,.](\d{3})$/.exec(ts.trim());
  if (!m) return null;
  return (((Number(m[1]) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000) + Number(m[4]);
}

function fmtTs(ms, sep = ',') {
  const c = Math.max(0, Math.round(ms));
  const h = Math.floor(c / 3600000);
  const m = Math.floor((c % 3600000) / 60000);
  const s = Math.floor((c % 60000) / 1000);
  const rem = c % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}${sep}${String(rem).padStart(3, '0')}`;
}

export function shiftSubtitleTimestamps(text, offsetMs = 0) {
  const delta = Number(offsetMs) || 0;
  return String(text || '').replace(/(\d{2}:\d{2}:\d{2})([,.])(\d{3})/g, (full, base, sep, msPart) => {
    const parsed = parseTsMs(`${base}${sep}${msPart}`);
    if (parsed === null) return full;
    return fmtTs(parsed + delta, sep);
  });
}
