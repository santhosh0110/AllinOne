import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseImageBinaryMetadata,
  removeSolidBackgroundRgba,
  extractDominantPalette,
  sanitizeSvgMarkup
} from '../../../shared/image-engine/image-engine.js';
import {
  encodeWavPcm16,
  trimAudioChannels,
  applyGainAndFadeChannels,
  computeWaveformBins,
  srtToVtt,
  vttToSrt,
  shiftSubtitleTimestamps
} from '../../../shared/media-engine/media-engine.js';

test('Image Engine: binary metadata parsing, chroma background removal, palette & SVG sanitize', () => {
  // Minimal 24-byte PNG signature + IHDR chunk (320 x 240)
  const pngBytes = new Uint8Array(26);
  pngBytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const dv = new DataView(pngBytes.buffer);
  dv.setUint32(16, 320, false);
  dv.setUint32(20, 240, false);
  const meta = parseImageBinaryMetadata(pngBytes);
  assert.equal(meta.format, 'PNG');
  assert.equal(meta.width, 320);
  assert.equal(meta.height, 240);

  // 2 pixels: pure white (to remove) & primary #8B72F8 (to keep)
  const rgba = new Uint8ClampedArray([255, 255, 255, 255, 139, 114, 248, 255]);
  const bg = removeSolidBackgroundRgba(rgba, '#FFFFFF', 20);
  assert.equal(bg.removedPixels, 1);
  assert.equal(bg.pixels[3], 0);
  assert.equal(bg.pixels[7], 255);

  const pal = extractDominantPalette(new Uint8ClampedArray([139, 114, 248, 255, 139, 114, 248, 255]), 3);
  assert.equal(pal.length, 1);

  const cleanSvg = sanitizeSvgMarkup('<svg onclick="evil()"><script>alert(1)</script><rect width="10" height="10"/></svg>');
  assert.doesNotMatch(cleanSvg, /<script|onclick/i);
});

test('Media Engine: WAV PCM16 encoding, trimming, gain/fade, waveform & SRT/VTT subtitles', () => {
  const sr = 1000;
  const ch = new Float32Array(2000).fill(0.5); // 2 seconds
  const trimmed = trimAudioChannels([ch], sr, 0.5, 1.5);
  assert.equal(trimmed[0].length, 1000);

  const faded = applyGainAndFadeChannels(trimmed, sr, { gain: 1.5, fadeInSec: 0.1, fadeOutSec: 0.1 });
  assert.equal(faded[0][0], 0);
  assert.ok(faded[0][500] > 0.7);

  const wav = encodeWavPcm16(faded, sr);
  assert.equal(String.fromCharCode(...wav.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...wav.slice(8, 12)), 'WAVE');
  assert.equal(wav.byteLength, 44 + 1000 * 2);

  const bins = computeWaveformBins(faded[0], 20);
  assert.equal(bins.length, 20);

  const srt = '1\n00:00:01,000 --> 00:00:03,500\nHello world\n';
  const vtt = srtToVtt(srt);
  assert.match(vtt, /^WEBVTT/);
  assert.match(vtt, /00:00:01\.000/);
  assert.match(vttToSrt(vtt), /00:00:01,000/);
  assert.match(shiftSubtitleTimestamps(srt, 1500), /00:00:02,500/);
});
