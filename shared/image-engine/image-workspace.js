import { mountToolShell, createErrorBanner, setErrorBanner } from '../../js/components/tool-shell.js';
import { copyText } from '../../js/utils/clipboard.js';
import { el, clearEl, showToast } from '../../js/utils/dom.js';
import { icon } from '../../js/utils/icons.js';
import JSZip from '../../assets/vendor/jszip.esm.js';
import {
  validateUploadedFiles,
  mountDropzone,
  triggerBlobDownload,
  ObjectUrlRegistry,
  formatFileSize
} from '../file-engine/file-engine.js';
import {
  SOCIAL_IMAGE_PRESETS,
  PASSPORT_PRESETS,
  parseImageBinaryMetadata,
  removeSolidBackgroundRgba,
  extractDominantPalette,
  sanitizeSvgMarkup,
  computeAspectRatioInfo,
  pixelateRgbaRegion
} from './image-engine.js';

function loadHtmlImageFromBytes(bytes, mime) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([bytes], { type: mime || 'image/png' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image file.'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, mime, quality) {
  return new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
}

export const IMAGE_SPECS = {
  'image-resizer': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'width', label: 'Target Width (px)', type: 'number', defaultValue: '800' },
      { name: 'height', label: 'Target Height (px, 0 = auto aspect)', type: 'number', defaultValue: '0' },
      { name: 'format', label: 'Output Format', type: 'select', defaultValue: 'image/png', options: ['image/png', 'image/jpeg', 'image/webp'] },
      { name: 'quality', label: 'Quality (0.1 – 1.0)', type: 'number', defaultValue: '0.9' }
    ],
    run: async ({ img, opts }) => {
      const targetW = Math.max(1, Number(opts.width) || img.naturalWidth);
      const targetH = Number(opts.height) > 0 ? Number(opts.height) : Math.round((targetW / img.naturalWidth) * img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.getContext('2d').drawImage(img, 0, 0, targetW, targetH);
      const blob = await canvasToBlob(canvas, opts.format, Number(opts.quality) || 0.9);
      return { canvas, blob, filename: `resized-${targetW}x${targetH}.${opts.format.split('/')[1].replace('jpeg', 'jpg')}` };
    }
  },
  'image-cropper': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'x', label: 'Crop X Offset (px)', type: 'number', defaultValue: '0' },
      { name: 'y', label: 'Crop Y Offset (px)', type: 'number', defaultValue: '0' },
      { name: 'width', label: 'Crop Width (px, 0 = 80%)', type: 'number', defaultValue: '0' },
      { name: 'height', label: 'Crop Height (px, 0 = 80%)', type: 'number', defaultValue: '0' }
    ],
    run: async ({ img, opts }) => {
      const sx = Math.max(0, Number(opts.x) || 0);
      const sy = Math.max(0, Number(opts.y) || 0);
      const sw = Number(opts.width) > 0 ? Number(opts.width) : Math.round(img.naturalWidth * 0.8);
      const sh = Number(opts.height) > 0 ? Number(opts.height) : Math.round(img.naturalHeight * 0.8);
      const cw = Math.max(1, Math.min(sw, img.naturalWidth - sx));
      const ch = Math.max(1, Math.min(sh, img.naturalHeight - sy));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      canvas.getContext('2d').drawImage(img, sx, sy, cw, ch, 0, 0, cw, ch);
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: `cropped-${cw}x${ch}.png` };
    }
  },
  'image-compressor': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'format', label: 'Compressed Format', type: 'select', defaultValue: 'image/jpeg', options: [{ value: 'image/jpeg', label: 'JPEG' }, { value: 'image/webp', label: 'WebP (Smallest)' }] },
      { name: 'quality', label: 'Manual Quality (0.1 – 0.95)', type: 'number', defaultValue: '0.75' },
      { name: 'targetKb', label: 'Auto-Fit Under Max KB (0 = use manual quality)', type: 'number', defaultValue: '0' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const targetBytes = Math.max(0, Number(opts.targetKb) || 0) * 1024;
      let usedQ = Math.max(0.1, Math.min(1, Number(opts.quality) || 0.75));
      let blob = await canvasToBlob(canvas, opts.format, usedQ);
      if (targetBytes > 1024 && blob && blob.size > targetBytes) {
        let lo = 0.08;
        let hi = usedQ;
        for (let iter = 0; iter < 6; iter++) {
          const mid = (lo + hi) / 2;
          const probe = await canvasToBlob(canvas, opts.format, mid);
          if (!probe) break;
          if (probe.size <= targetBytes) {
            blob = probe;
            usedQ = mid;
            lo = mid;
          } else {
            hi = mid;
            blob = probe;
            usedQ = mid;
          }
        }
      }
      return {
        canvas,
        blob,
        filename: `compressed.${opts.format === 'image/webp' ? 'webp' : 'jpg'}`,
        infoText: targetBytes > 0 ? `Auto-tuned quality: ${Math.round(usedQ * 100)}% (${formatFileSize(blob ? blob.size : 0)})` : ''
      };
    }
  },
  'image-format-converter': {
    accept: 'image/png,image/jpeg,image/webp,image/bmp',
    allowedTypes: ['png', 'jpg', 'webp', 'bmp'],
    fields: [
      { name: 'format', label: 'Target Format', type: 'select', defaultValue: 'image/webp', options: ['image/png', 'image/jpeg', 'image/webp', 'image/bmp'] },
      { name: 'quality', label: 'Quality (for JPG/WebP)', type: 'number', defaultValue: '0.92' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, opts.format, Number(opts.quality) || 0.92);
      const ext = opts.format.split('/')[1].replace('jpeg', 'jpg');
      return { canvas, blob, filename: `converted.${ext}` };
    }
  },
  'image-rotate-flip': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'angle', label: 'Rotate Degrees', type: 'select', defaultValue: '90', options: ['0', '90', '180', '270'] },
      { name: 'flipH', label: 'Flip Horizontal', type: 'checkbox', defaultValue: false },
      { name: 'flipV', label: 'Flip Vertical', type: 'checkbox', defaultValue: false }
    ],
    run: async ({ img, opts }) => {
      const ang = (Number(opts.angle) || 0) * (Math.PI / 180);
      const swap = Number(opts.angle) === 90 || Number(opts.angle) === 270;
      const canvas = document.createElement('canvas');
      canvas.width = swap ? img.naturalHeight : img.naturalWidth;
      canvas.height = swap ? img.naturalWidth : img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(ang);
      ctx.scale(opts.flipH ? -1 : 1, opts.flipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: 'transformed.png' };
    }
  },
  'image-watermark-tool': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'text', label: 'Watermark Text', type: 'text', defaultValue: '© EverydayKit' },
      { name: 'position', label: 'Placement', type: 'select', defaultValue: 'bottom-right', options: [
        { value: 'bottom-right', label: 'Bottom Right' },
        { value: 'bottom-left', label: 'Bottom Left' },
        { value: 'top-right', label: 'Top Right' },
        { value: 'center', label: 'Centered Diagonal' },
        { value: 'tile', label: 'Repeating Grid Tile' }
      ] },
      { name: 'color', label: 'Text Color', type: 'select', defaultValue: '#FFFFFF', options: [
        { value: '#FFFFFF', label: 'White Ink' },
        { value: '#0F172A', label: 'Dark Slate' },
        { value: '#FACC15', label: 'Gold Yellow' },
        { value: '#EF4444', label: 'Crimson Red' }
      ] },
      { name: 'opacity', label: 'Opacity (0.1 – 1.0)', type: 'number', defaultValue: '0.5' },
      { name: 'fontSize', label: 'Font Size (px)', type: 'number', defaultValue: '36' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const label = opts.text || 'Watermark';
      const sz = Math.max(10, Number(opts.fontSize) || 36);
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, Number(opts.opacity) || 0.5));
      ctx.fillStyle = opts.color || '#FFFFFF';
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = Math.max(1, Math.round(sz / 14));
      ctx.font = `bold ${sz}px sans-serif`;
      const pos = opts.position || 'bottom-right';
      if (pos === 'tile') {
        const stepX = Math.max(160, sz * 6);
        const stepY = Math.max(110, sz * 3.5);
        for (let y = stepY / 2; y < canvas.height + stepY; y += stepY) {
          for (let x = stepX / 3; x < canvas.width + stepX; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-0.42);
            ctx.strokeText(label, 0, 0);
            ctx.fillText(label, 0, 0);
            ctx.restore();
          }
        }
      } else if (pos === 'center') {
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-0.42);
        ctx.textAlign = 'center';
        ctx.strokeText(label, 0, 0);
        ctx.fillText(label, 0, 0);
      } else {
        const isLeft = pos.includes('left');
        const isTop = pos.includes('top');
        ctx.textAlign = isLeft ? 'left' : 'right';
        const tx = isLeft ? 24 : canvas.width - 24;
        const ty = isTop ? Math.max(sz + 16, 28 + sz) : canvas.height - 24;
        ctx.strokeText(label, tx, ty);
        ctx.fillText(label, tx, ty);
      }
      ctx.restore();
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: 'watermarked.png' };
    }
  },
  'image-background-remover': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    disclaimer: 'Uses client-side color tolerance masking best suited for solid/studio backgrounds (white, green-screen, product backdrops) rather than complex multi-tone portraits.',
    fields: [
      { name: 'targetHex', label: 'Backdrop Color to Remove (HEX)', type: 'text', defaultValue: '#FFFFFF' },
      { name: 'tolerance', label: 'Color Tolerance (5 – 150)', type: 'number', defaultValue: '42' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const res = removeSolidBackgroundRgba(imgData.data, opts.targetHex, opts.tolerance);
      imgData.data.set(res.pixels);
      ctx.putImageData(imgData, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/png', 1);
      return {
        canvas,
        blob,
        filename: 'transparent-bg.png',
        infoText: JSON.stringify({ clearedPixels: res.removedPixels, targetColor: opts.targetHex }, null, 2)
      };
    }
  },
  'image-metadata-viewer': {
    accept: 'image/png,image/jpeg,image/webp,image/bmp',
    allowedTypes: ['png', 'jpg', 'webp', 'bmp'],
    fields: [{ name: 'stripMeta', label: 'Re-encode cleanly via Canvas to strip EXIF/metadata for download', type: 'checkbox', defaultValue: true }],
    run: async ({ img, item, opts }) => {
      const meta = parseImageBinaryMetadata(item.bytes);
      const report = { filename: item.file.name, fileSize: formatFileSize(item.file.size), decodedWidth: img.naturalWidth, decodedHeight: img.naturalHeight, ...meta };
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = opts.stripMeta ? await canvasToBlob(canvas, 'image/png', 0.95) : null;
      return { canvas, blob, filename: `clean-${item.file.name.replace(/\.[^.]+$/, '')}.png`, infoText: JSON.stringify(report, null, 2) };
    }
  },
  'social-media-image-resizer': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [{ name: 'presetId', label: 'Platform Preset', type: 'select', defaultValue: 'ig-square', options: SOCIAL_IMAGE_PRESETS.map((p) => ({ value: p.id, label: p.label })) }],
    run: async ({ img, opts }) => {
      const preset = SOCIAL_IMAGE_PRESETS.find((p) => p.id === opts.presetId) || SOCIAL_IMAGE_PRESETS[0];
      const canvas = document.createElement('canvas');
      canvas.width = preset.width;
      canvas.height = preset.height;
      const ctx = canvas.getContext('2d');
      const scale = Math.max(preset.width / img.naturalWidth, preset.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (preset.width - w) / 2, (preset.height - h) / 2, w, h);
      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      return { canvas, blob, filename: `${preset.id}.jpg` };
    }
  },
  'passport-photo-resizer': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'presetId', label: 'Passport Standard (300 DPI)', type: 'select', defaultValue: 'us-2x2', options: PASSPORT_PRESETS.map((p) => ({ value: p.id, label: p.label })) },
      { name: 'sheetLayout', label: 'Output Sheet Layout', type: 'select', defaultValue: 'single', options: [
        { value: 'single', label: 'Single Cutout Photo' },
        { value: '4x6-6up', label: '4×6" Printable Sheet (6 Copies)' },
        { value: 'a4-12up', label: 'A4 Printable Sheet (12 Copies)' }
      ] }
    ],
    run: async ({ img, opts }) => {
      const preset = PASSPORT_PRESETS.find((p) => p.id === opts.presetId) || PASSPORT_PRESETS[0];
      const single = document.createElement('canvas');
      single.width = preset.width;
      single.height = preset.height;
      const sctx = single.getContext('2d');
      sctx.fillStyle = '#FFFFFF';
      sctx.fillRect(0, 0, single.width, single.height);
      const scale = Math.max(preset.width / img.naturalWidth, preset.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      sctx.drawImage(img, (preset.width - w) / 2, (preset.height - h) / 2, w, h);

      let outCanvas = single;
      const layoutMode = opts.sheetLayout || 'single';
      if (layoutMode !== 'single') {
        const isA4 = layoutMode === 'a4-12up';
        const cols = isA4 ? 4 : 3;
        const rows = isA4 ? 3 : 2;
        const gap = 24;
        outCanvas = document.createElement('canvas');
        outCanvas.width = cols * preset.width + (cols + 1) * gap;
        outCanvas.height = rows * preset.height + (rows + 1) * gap;
        const ctx = outCanvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
        ctx.strokeStyle = '#CBD5E1';
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = gap + c * (preset.width + gap);
            const y = gap + r * (preset.height + gap);
            ctx.drawImage(single, x, y);
            ctx.strokeRect(x, y, preset.width, preset.height);
          }
        }
      }
      const blob = await canvasToBlob(outCanvas, 'image/jpeg', 0.95);
      return { canvas: outCanvas, blob, filename: `passport-${preset.id}-${layoutMode}.jpg` };
    }
  },
  'image-filters-studio': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'preset', label: 'Quick Style Preset', type: 'select', defaultValue: 'custom', options: [
        { value: 'custom', label: 'Custom Sliders Below' },
        { value: 'bw', label: 'Crisp Monochrome B&W' },
        { value: 'vintage', label: 'Warm Vintage Sepia' },
        { value: 'vivid', label: 'Vivid High Contrast' },
        { value: 'matte', label: 'Soft Cool Matte' }
      ] },
      { name: 'brightness', label: 'Brightness (%)', type: 'number', defaultValue: '100' },
      { name: 'contrast', label: 'Contrast (%)', type: 'number', defaultValue: '110' },
      { name: 'saturate', label: 'Saturation (%)', type: 'number', defaultValue: '100' },
      { name: 'grayscale', label: 'Grayscale (%)', type: 'number', defaultValue: '0' },
      { name: 'blur', label: 'Blur (px)', type: 'number', defaultValue: '0' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      const presetFilters = {
        bw: 'grayscale(100%) contrast(125%) brightness(102%)',
        vintage: 'sepia(55%) contrast(105%) saturate(85%) brightness(104%)',
        vivid: 'saturate(145%) contrast(118%) brightness(102%)',
        matte: 'contrast(90%) brightness(106%) saturate(82%)'
      };
      ctx.filter = presetFilters[opts.preset] ||
        `brightness(${opts.brightness || 100}%) contrast(${opts.contrast || 100}%) saturate(${opts.saturate || 100}%) grayscale(${opts.grayscale || 0}%) blur(${opts.blur || 0}px)`;
      ctx.drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: 'filtered-image.png' };
    }
  },
  'svg-sanitizer-previewer': {
    accept: '.svg,image/svg+xml',
    allowedTypes: ['svg', 'xml', 'text'],
    fields: [
      { name: 'svgCode', label: 'SVG Markup (paste or upload .svg)', type: 'textarea', fullWidth: true, defaultValue: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="24" fill="#8B72F8"/><circle cx="60" cy="60" r="32" fill="#53D6C5"/></svg>' },
      { name: 'pngWidth', label: 'Raster PNG Width (px)', type: 'number', defaultValue: '512' }
    ],
    optionalUpload: true,
    run: async ({ item, opts }) => {
      const raw = item ? new TextDecoder('utf-8').decode(item.bytes) : opts.svgCode;
      const clean = sanitizeSvgMarkup(raw);
      const svgBlob = new Blob([clean], { type: 'image/svg+xml' });
      const img = await loadHtmlImageFromBytes(new TextEncoder().encode(clean), 'image/svg+xml');
      const w = Math.max(16, Number(opts.pngWidth) || 512);
      const h = Math.round((w / (img.naturalWidth || 100)) * (img.naturalHeight || 100));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const blob = await canvasToBlob(canvas, 'image/png', 1);
      return { canvas, blob, filename: `raster-${w}px.png`, infoText: clean, extraBlob: svgBlob };
    }
  },
  'favicon-app-icon-generator': {
    accept: 'image/png,image/jpeg,image/webp,image/svg+xml',
    allowedTypes: ['png', 'jpg', 'webp', 'svg'],
    fields: [],
    run: async ({ img }) => {
      const sizes = [16, 32, 48, 180, 192, 512];
      const zip = new JSZip();
      let previewCanvas = null;
      for (const sz of sizes) {
        const c = document.createElement('canvas');
        c.width = sz;
        c.height = sz;
        c.getContext('2d').drawImage(img, 0, 0, sz, sz);
        if (sz === 192) previewCanvas = c;
        const b = await canvasToBlob(c, 'image/png', 1);
        zip.file(`icon-${sz}x${sz}.png`, b);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      return { canvas: previewCanvas, blob, filename: 'favicon-icons-pack.zip', infoText: `Generated PNG sizes: ${sizes.join(', ')} px` };
    }
  },
  'image-color-palette-extractor': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [{ name: 'colorsCount', label: 'Palette Colors (3 – 12)', type: 'number', defaultValue: '6' }],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(img.naturalWidth, 300);
      canvas.height = Math.max(1, Math.round((canvas.width / img.naturalWidth) * img.naturalHeight));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const palette = extractDominantPalette(data, Math.max(3, Math.min(12, Number(opts.colorsCount) || 6)));
      return { canvas, blob: null, filename: '', infoText: JSON.stringify(palette, null, 2) };
    }
  },
  'image-caption-banner-maker': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'topText', label: 'Top Banner Text', type: 'text', defaultValue: 'EVERYDAYKIT STUDIO' },
      { name: 'bottomText', label: 'Bottom Caption Text', type: 'text', defaultValue: '100% Client-Side Image Processing' },
      { name: 'barColor', label: 'Bar Fill Color', type: 'select', defaultValue: '#0F172A', options: [
        { value: '#0F172A', label: 'Midnight Slate' },
        { value: '#FFFFFF', label: 'Pure White' },
        { value: '#4F46E5', label: 'Indigo Accent' },
        { value: '#059669', label: 'Emerald Accent' }
      ] },
      { name: 'textColor', label: 'Text Color', type: 'select', defaultValue: '#FFFFFF', options: [
        { value: '#FFFFFF', label: 'White' },
        { value: '#0F172A', label: 'Dark Slate' },
        { value: '#FACC15', label: 'Warm Gold' }
      ] }
    ],
    run: async ({ img, opts }) => {
      const topH = String(opts.topText || '').trim() ? 64 : 0;
      const botH = String(opts.bottomText || '').trim() ? 64 : 0;
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight + topH + botH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = opts.barColor || '#0F172A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, topH);
      ctx.fillStyle = opts.textColor || '#FFFFFF';
      const fontSize = Math.max(20, Math.min(44, Math.round(canvas.width / 22)));
      ctx.font = `bold ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (topH) ctx.fillText(String(opts.topText || '').trim(), canvas.width / 2, topH / 2);
      if (botH) ctx.fillText(String(opts.bottomText || '').trim(), canvas.width / 2, topH + img.naturalHeight + botH / 2);
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: 'captioned-banner.png' };
    }
  },
  'image-collage-grid-maker': {
    multiple: true,
    maxFiles: 6,
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'cols', label: 'Grid Columns (1–3)', type: 'select', defaultValue: '2', options: [
        { value: '2', label: '2 Columns (2×N Grid)' },
        { value: '3', label: '3 Columns (3×N Grid)' },
        { value: '1', label: '1 Column (Vertical Strip)' }
      ] },
      { name: 'cellSize', label: 'Cell Size (px)', type: 'number', defaultValue: '540' },
      { name: 'gap', label: 'Grid Spacing (px)', type: 'number', defaultValue: '16' },
      { name: 'bgColor', label: 'Background Color', type: 'select', defaultValue: '#FFFFFF', options: [
        { value: '#FFFFFF', label: 'Crisp White' },
        { value: '#0F172A', label: 'Dark Matte' },
        { value: '#F1F5F9', label: 'Soft Gray' }
      ] }
    ],
    run: async ({ imgs, opts }) => {
      const list = Array.isArray(imgs) && imgs.length > 0 ? imgs : [];
      if (list.length < 2) {
        throw new Error('Upload at least 2 images to build a photo collage grid.');
      }
      const cols = Math.max(1, Math.min(3, Number(opts.cols) || 2));
      const rows = Math.ceil(list.length / cols);
      const cell = Math.max(200, Math.min(1200, Number(opts.cellSize) || 540));
      const gap = Math.max(0, Math.min(64, Number(opts.gap) || 16));
      const canvas = document.createElement('canvas');
      canvas.width = cols * cell + (cols + 1) * gap;
      canvas.height = rows * cell + (rows + 1) * gap;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = opts.bgColor || '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      list.forEach((im, idx) => {
        const c = idx % cols;
        const r = Math.floor(idx / cols);
        const dx = gap + c * (cell + gap);
        const dy = gap + r * (cell + gap);
        const scale = Math.max(cell / im.naturalWidth, cell / im.naturalHeight);
        const sw = cell / scale;
        const sh = cell / scale;
        const sx = (im.naturalWidth - sw) / 2;
        const sy = (im.naturalHeight - sh) / 2;
        ctx.drawImage(im, sx, sy, sw, sh, dx, dy, cell, cell);
      });
      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      return { canvas, blob, filename: `collage-${list.length}-photos.jpg` };
    }
  },
  'image-round-corners': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'mode', label: 'Shape Style', type: 'select', defaultValue: 'rounded', options: [
        { value: 'rounded', label: 'Rounded Rectangle' },
        { value: 'circle', label: 'Perfect Circle / Avatar Crop' }
      ] },
      { name: 'radiusPct', label: 'Corner Radius (% of short edge)', type: 'number', defaultValue: '14' },
      { name: 'borderWidth', label: 'Border Thickness (px, 0 = none)', type: 'number', defaultValue: '0' },
      { name: 'borderColor', label: 'Border Color', type: 'select', defaultValue: '#6366F1', options: [
        { value: '#6366F1', label: 'Indigo Accent' },
        { value: '#FFFFFF', label: 'Crisp White' },
        { value: '#0F172A', label: 'Midnight Slate' },
        { value: '#10B981', label: 'Emerald Green' }
      ] }
    ],
    run: async ({ img, opts }) => {
      const isCircle = opts.mode === 'circle';
      const w = isCircle ? Math.min(img.naturalWidth, img.naturalHeight) : img.naturalWidth;
      const h = isCircle ? w : img.naturalHeight;
      const sx = Math.floor((img.naturalWidth - w) / 2);
      const sy = Math.floor((img.naturalHeight - h) / 2);
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      const bw = Math.max(0, Math.min(60, Number(opts.borderWidth) || 0));
      const r = isCircle ? w / 2 : Math.min(w, h) * Math.max(0, Math.min(50, Number(opts.radiusPct) || 14)) / 100;

      ctx.save();
      ctx.beginPath();
      if (isCircle) {
        ctx.arc(w / 2, h / 2, w / 2 - bw / 2, 0, Math.PI * 2);
      } else {
        ctx.roundRect(bw / 2, bw / 2, w - bw, h - bw, r);
      }
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(img, sx, sy, w, h, 0, 0, w, h);
      ctx.restore();

      if (bw > 0) {
        ctx.beginPath();
        if (isCircle) ctx.arc(w / 2, h / 2, w / 2 - bw / 2, 0, Math.PI * 2);
        else ctx.roundRect(bw / 2, bw / 2, w - bw, h - bw, r);
        ctx.lineWidth = bw;
        ctx.strokeStyle = opts.borderColor || '#6366F1';
        ctx.stroke();
      }
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: isCircle ? 'avatar-circle.png' : 'rounded-image.png' };
    }
  },
  'image-mockup-framer': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'theme', label: 'Backdrop & Frame Style', type: 'select', defaultValue: 'aurora', options: [
        { value: 'aurora', label: 'Midnight Aurora Gradient + macOS Window' },
        { value: 'sunset', label: 'Warm Sunset Gradient + Browser Bar' },
        { value: 'minimal', label: 'Minimal Slate Frame (No Chrome)' }
      ] },
      { name: 'padding', label: 'Outer Frame Padding (px)', type: 'number', defaultValue: '64' },
      { name: 'radius', label: 'Inner Corner Radius (px)', type: 'number', defaultValue: '16' }
    ],
    run: async ({ img, opts }) => {
      const pad = Math.max(16, Math.min(200, Number(opts.padding) || 64));
      const barH = opts.theme === 'minimal' ? 0 : 40;
      const rad = Math.max(4, Math.min(36, Number(opts.radius) || 16));
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth + pad * 2;
      canvas.height = img.naturalHeight + pad * 2 + barH;
      const ctx = canvas.getContext('2d');

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      if (opts.theme === 'sunset') {
        grad.addColorStop(0, '#F59E0B');
        grad.addColorStop(0.5, '#EC4899');
        grad.addColorStop(1, '#6366F1');
      } else if (opts.theme === 'minimal') {
        grad.addColorStop(0, '#1E293B');
        grad.addColorStop(1, '#0F172A');
      } else {
        grad.addColorStop(0, '#312E81');
        grad.addColorStop(0.55, '#6D28D9');
        grad.addColorStop(1, '#0EA5E9');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const boxW = img.naturalWidth;
      const boxH = img.naturalHeight + barH;
      ctx.save();
      ctx.shadowColor = 'rgba(2, 6, 23, 0.45)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.roundRect(pad, pad, boxW, boxH, rad);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(pad, pad, boxW, boxH, rad);
      ctx.clip();

      if (barH > 0) {
        ctx.fillStyle = '#1E293B';
        ctx.fillRect(pad, pad, boxW, barH);
        [['#EF4444', 18], ['#F59E0B', 38], ['#10B981', 58]].forEach(([col, dx]) => {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.arc(pad + dx, pad + barH / 2, 6, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.drawImage(img, pad, pad + barH);
      ctx.restore();

      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return { canvas, blob, filename: 'framed-mockup.png' };
    }
  },
  'image-exif-cleaner': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    disclaimer: 'Re-encodes pixel buffers onto a clean HTML5 Canvas to discard camera model, timestamps, software headers, and GPS coordinates locally.',
    fields: [
      { name: 'format', label: 'Clean Output Format', type: 'select', defaultValue: 'image/jpeg', options: [
        { value: 'image/jpeg', label: 'Clean JPEG (.jpg)' },
        { value: 'image/png', label: 'Clean PNG (.png)' },
        { value: 'image/webp', label: 'Clean WebP (.webp)' }
      ] },
      { name: 'quality', label: 'Quality (0.5 – 1.0)', type: 'number', defaultValue: '0.94' }
    ],
    run: async ({ img, item, opts }) => {
      const beforeMeta = parseImageBinaryMetadata(item.bytes);
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, opts.format, Number(opts.quality) || 0.94);
      const outBytes = new Uint8Array(await blob.arrayBuffer());
      const afterMeta = parseImageBinaryMetadata(outBytes);
      const ext = opts.format.split('/')[1].replace('jpeg', 'jpg');
      return {
        canvas,
        blob,
        filename: `clean-noexif.${ext}`,
        infoText: JSON.stringify({
          inputMetadataDetected: beforeMeta,
          outputMetadataAfterClean: afterMeta,
          exifStripped: !afterMeta.hasExif
        }, null, 2)
      };
    }
  },
  'image-grid-splitter': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'cols', label: 'Columns (1–6)', type: 'number', defaultValue: '3' },
      { name: 'rows', label: 'Rows (1–6)', type: 'number', defaultValue: '2' }
    ],
    run: async ({ img, opts }) => {
      const cols = Math.max(1, Math.min(6, Math.floor(Number(opts.cols) || 3)));
      const rows = Math.max(1, Math.min(6, Math.floor(Number(opts.rows) || 2)));
      const tileW = Math.max(1, Math.floor(img.naturalWidth / cols));
      const tileH = Math.max(1, Math.floor(img.naturalHeight / rows));
      const zip = new JSZip();

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tCanvas = document.createElement('canvas');
          tCanvas.width = tileW;
          tCanvas.height = tileH;
          tCanvas.getContext('2d').drawImage(img, c * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
          const tBlob = await canvasToBlob(tCanvas, 'image/png', 0.95);
          zip.file(`tile-r${r + 1}-c${c + 1}.png`, tBlob);
        }
      }
      const previewCanvas = document.createElement('canvas');
      previewCanvas.width = img.naturalWidth;
      previewCanvas.height = img.naturalHeight;
      const pctx = previewCanvas.getContext('2d');
      pctx.drawImage(img, 0, 0);
      pctx.strokeStyle = 'rgba(99, 102, 241, 0.85)';
      pctx.lineWidth = Math.max(2, Math.round(img.naturalWidth / 300));
      for (let c = 1; c < cols; c++) {
        pctx.beginPath(); pctx.moveTo(c * tileW, 0); pctx.lineTo(c * tileW, previewCanvas.height); pctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        pctx.beginPath(); pctx.moveTo(0, r * tileH); pctx.lineTo(previewCanvas.width, r * tileH); pctx.stroke();
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      return {
        canvas: previewCanvas,
        blob: zipBlob,
        filename: `split-grid-${rows}x${cols}.zip`,
        infoText: `Created ${rows * cols} PNG tiles (${tileW}×${tileH} px each) inside split-grid-${rows}x${cols}.zip.`
      };
    }
  },
  'image-pixelate-blur-redactor': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'xPct', label: 'Start X (% from left, 0–95)', type: 'number', defaultValue: '15' },
      { name: 'yPct', label: 'Start Y (% from top, 0–95)', type: 'number', defaultValue: '20' },
      { name: 'wPct', label: 'Redact Width (% of image)', type: 'number', defaultValue: '40' },
      { name: 'hPct', label: 'Redact Height (% of image)', type: 'number', defaultValue: '20' },
      { name: 'blockSize', label: 'Pixel Block Size (4–60 px)', type: 'number', defaultValue: '16' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const rect = {
        x: (Math.max(0, Math.min(95, Number(opts.xPct) || 0)) / 100) * canvas.width,
        y: (Math.max(0, Math.min(95, Number(opts.yPct) || 0)) / 100) * canvas.height,
        w: (Math.max(5, Math.min(100, Number(opts.wPct) || 30)) / 100) * canvas.width,
        h: (Math.max(5, Math.min(100, Number(opts.hPct) || 20)) / 100) * canvas.height
      };
      const nextPixels = pixelateRgbaRegion(imageData.data, canvas.width, canvas.height, rect, opts.blockSize);
      imageData.data.set(nextPixels);
      ctx.putImageData(imageData, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/png', 0.95);
      return {
        canvas,
        blob,
        filename: 'redacted-image.png',
        infoText: `Pixelated region (${Math.round(rect.w)}×${Math.round(rect.h)} px) cleanly with block size ${opts.blockSize} px.`
      };
    }
  },
  'image-compare-overlay-checker': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
      { name: 'jpgQuality', label: 'Benchmark JPG/WebP Quality (0.4 – 0.95)', type: 'number', defaultValue: '0.82' }
    ],
    run: async ({ img, item, opts }) => {
      const q = Math.max(0.4, Math.min(0.95, Number(opts.jpgQuality) || 0.82));
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const [pngBlob, jpgBlob, webpBlob] = await Promise.all([
        canvasToBlob(canvas, 'image/png', 0.95),
        canvasToBlob(canvas, 'image/jpeg', q),
        canvasToBlob(canvas, 'image/webp', q)
      ]);
      const ratio = computeAspectRatioInfo(img.naturalWidth, img.naturalHeight);
      const origSize = item.file?.size || item.bytes.byteLength;
      const report = {
        originalBytes: origSize,
        aspectRatio: ratio.ratioText,
        decimalRatio: ratio.decimalRatio,
        megapixels: ratio.megapixels,
        estimatedOutputs: {
          png: formatFileSize(pngBlob ? pngBlob.size : 0),
          jpeg: formatFileSize(jpgBlob ? jpgBlob.size : 0),
          webp: formatFileSize(webpBlob ? webpBlob.size : 0)
        },
        recommendedFormat: webpBlob && jpgBlob && webpBlob.size <= jpgBlob.size ? 'WebP (Smallest)' : 'JPEG'
      };
      return {
        canvas,
        blob: webpBlob || jpgBlob || pngBlob,
        filename: 'optimized-benchmark.webp',
        infoText: JSON.stringify(report, null, 2)
      };
    }
  }
};

export function mountImageTool(toolId) {
  const spec = IMAGE_SPECS[toolId];
  if (!spec) return;

  const tool = mountToolShell(toolId, {
    steps: [
      'Upload an image locally (PNG, JPG, WebP, or SVG).',
      'Adjust quality, dimensions, or filter parameters.',
      'Preview the processed Canvas output before downloading.'
    ],
    disclaimer: spec.disclaimer || 'All image decoding and rendering run offline on HTML5 Canvas inside your browser.'
  });

  const root = document.getElementById('tool-workspace');
  if (!root) return;
  clearEl(root);

  const registry = new ObjectUrlRegistry();
  const errorBanner = createErrorBanner();
  const dropHost = el('div');
  const compareStatsHost = el('div', { class: 'stat-grid', hidden: true });
  const previewFrame = el('div', { class: 'media-preview-frame', hidden: true });
  const infoOut = el('pre', { class: 'code-output', hidden: true });

  let currentItems = [];
  let lastBlob = null;
  let lastName = 'image.png';
  let lastInfo = '';

  const controls = {};
  const formGrid = el('div', { class: 'tool-form-grid' });
  for (const field of spec.fields || []) {
    const id = `img-${toolId}-${field.name}`;
    let ctrl;
    if (field.type === 'select') {
      ctrl = el('select', { id, class: 'select' },
        field.options.map((o) => {
          const val = typeof o === 'object' ? o.value : o;
          const lbl = typeof o === 'object' ? o.label : o;
          return el('option', { value: val, selected: val === field.defaultValue, textContent: lbl });
        })
      );
    } else if (field.type === 'textarea') {
      ctrl = el('textarea', { id, class: 'textarea textarea-mono' });
      ctrl.value = field.defaultValue || '';
    } else if (field.type === 'checkbox') {
      ctrl = el('input', { id, type: 'checkbox', checked: Boolean(field.defaultValue) });
    } else {
      ctrl = el('input', { id, type: field.type || 'text', class: 'input', value: field.defaultValue ?? '' });
    }
    controls[field.name] = { def: field, el: ctrl };
    formGrid.appendChild(
      field.type === 'checkbox'
        ? el('div', { class: 'form-group col-span-full' }, el('label', { class: 'checkbox-row' }, [ctrl, el('span', { textContent: field.label })]))
        : el('div', { class: `form-group${field.fullWidth ? ' col-span-full' : ''}` }, [el('label', { for: id, class: 'form-label', textContent: field.label }), ctrl])
    );
  }

  const dropzone = mountDropzone(dropHost, {
    multiple: Boolean(spec.multiple),
    accept: spec.accept,
    label: spec.multiple ? 'Drop 2 or more images here or click to browse' : 'Drop image here or click to browse',
    onFiles: async (fileList) => {
      setErrorBanner(errorBanner, '');
      const v = await validateUploadedFiles(fileList, {
        multiple: Boolean(spec.multiple),
        maxFiles: spec.maxFiles || 1,
        allowedTypes: spec.allowedTypes
      });
      if (!v.ok) { setErrorBanner(errorBanner, v.error); return; }
      currentItems = v.items;
      dropzone.renderSelected(currentItems);
    }
  });

  const downloadBtn = el('button', {
    type: 'button',
    class: 'btn btn-primary btn-sm',
    disabled: true,
    onClick: () => {
      if (!lastBlob) return;
      triggerBlobDownload(lastBlob, lastName, registry);
      if (tool) window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', { detail: { name: 'download_completed', props: { toolId: tool.id } } }));
    }
  }, [icon('Download', { size: 15 }), 'Download Output']);

  const copyInfoBtn = el('button', {
    type: 'button',
    class: 'btn btn-secondary btn-sm',
    disabled: true,
    onClick: () => { if (lastInfo) copyText(lastInfo); }
  }, [icon('Copy', { size: 15 }), 'Copy Data']);

  async function processImage() {
    setErrorBanner(errorBanner, '');
    const primaryItem = currentItems[0] || null;
    if (!primaryItem && !spec.optionalUpload) {
      setErrorBanner(errorBanner, 'Upload an image file first.');
      return;
    }
    try {
      const opts = {};
      for (const [k, v] of Object.entries(controls)) opts[k] = v.def.type === 'checkbox' ? v.el.checked : v.el.value;
      const decodedImgs = [];
      for (const it of currentItems) {
        decodedImgs.push(await loadHtmlImageFromBytes(it.bytes, it.signature.mime));
      }
      const img = decodedImgs[0] || null;
      const res = await spec.run({ img, imgs: decodedImgs, item: primaryItem, items: currentItems, opts });
      clearEl(previewFrame);
      clearEl(compareStatsHost);
      compareStatsHost.hidden = true;
      if (res.canvas) {
        res.canvas.className = 'media-preview-canvas';
        previewFrame.hidden = false;
        previewFrame.appendChild(res.canvas);
      }
      if (primaryItem && img && res.canvas && res.blob) {
        const origTotal = currentItems.reduce((sum, it) => sum + (it.file?.size || 0), 0);
        const deltaPct = origTotal > 0 ? Math.round(((origTotal - res.blob.size) / origTotal) * 100) : 0;
        const deltaText = deltaPct >= 0 ? `-${deltaPct}% smaller` : `+${Math.abs(deltaPct)}% larger`;
        compareStatsHost.hidden = false;
        compareStatsHost.append(
          el('div', { class: 'stat-card' }, [el('div', { class: 'stat-label', textContent: 'Original Input' }), el('div', { class: 'stat-value', textContent: `${img.naturalWidth}×${img.naturalHeight} · ${formatFileSize(origTotal)}` })]),
          el('div', { class: 'stat-card' }, [el('div', { class: 'stat-label', textContent: 'Processed Output' }), el('div', { class: 'stat-value', textContent: `${res.canvas.width}×${res.canvas.height} · ${formatFileSize(res.blob.size)}` })]),
          el('div', { class: 'stat-card' }, [el('div', { class: 'stat-label', textContent: 'Size Change' }), el('div', { class: 'stat-value', textContent: deltaText })])
        );
      }
      if (res.infoText) {
        lastInfo = res.infoText;
        infoOut.textContent = res.infoText;
        infoOut.hidden = false;
        copyInfoBtn.disabled = false;
      } else {
        infoOut.hidden = true;
      }
      if (res.blob) {
        lastBlob = res.blob;
        lastName = res.filename;
        downloadBtn.disabled = false;
        showToast(`Ready: ${formatFileSize(res.blob.size)}`);
      }
      if (tool) window.dispatchEvent(new CustomEvent('everydaykit:analytics-event', { detail: { name: 'conversion_completed', props: { toolId: tool.id } } }));
    } catch (err) {
      setErrorBanner(errorBanner, err && err.message ? err.message : 'Image processing failed.');
    }
  }

  root.appendChild(
    el('div', { class: 'tool-panel' }, [
      dropHost,
      formGrid.children.length ? formGrid : null,
      el('div', { class: 'tool-action-bar' }, [
        el('button', { type: 'button', class: 'btn btn-primary', onClick: processImage }, [icon('Play', { size: 15 }), 'Preview & Process']),
        downloadBtn,
        copyInfoBtn,
        el('button', {
          type: 'button',
          class: 'btn btn-ghost',
          onClick: () => {
            registry.revokeAll();
            currentItems = [];
            lastBlob = null;
            downloadBtn.disabled = true;
            copyInfoBtn.disabled = true;
            dropzone.clearInput();
            clearEl(compareStatsHost);
            compareStatsHost.hidden = true;
            clearEl(previewFrame);
            previewFrame.hidden = true;
            infoOut.hidden = true;
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Reset'])
      ]),
      errorBanner,
      compareStatsHost,
      previewFrame,
      infoOut
    ])
  );
}
