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
  sanitizeSvgMarkup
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
      { name: 'quality', label: 'Quality (0.1 – 0.95)', type: 'number', defaultValue: '0.7' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      const blob = await canvasToBlob(canvas, opts.format, Math.max(0.1, Math.min(1, Number(opts.quality) || 0.7)));
      return { canvas, blob, filename: `compressed.${opts.format === 'image/webp' ? 'webp' : 'jpg'}` };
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
      { name: 'opacity', label: 'Opacity (0.1 – 1.0)', type: 'number', defaultValue: '0.45' },
      { name: 'fontSize', label: 'Font Size (px)', type: 'number', defaultValue: '36' }
    ],
    run: async ({ img, opts }) => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      ctx.save();
      ctx.globalAlpha = Math.max(0.05, Math.min(1, Number(opts.opacity) || 0.45));
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.font = `bold ${Number(opts.fontSize) || 36}px sans-serif`;
      ctx.textAlign = 'right';
      ctx.strokeText(opts.text || 'Watermark', canvas.width - 24, canvas.height - 24);
      ctx.fillText(opts.text || 'Watermark', canvas.width - 24, canvas.height - 24);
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
    fields: [{ name: 'presetId', label: 'Passport Standard (300 DPI)', type: 'select', defaultValue: 'us-2x2', options: PASSPORT_PRESETS.map((p) => ({ value: p.id, label: p.label })) }],
    run: async ({ img, opts }) => {
      const preset = PASSPORT_PRESETS.find((p) => p.id === opts.presetId) || PASSPORT_PRESETS[0];
      const canvas = document.createElement('canvas');
      canvas.width = preset.width;
      canvas.height = preset.height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      const scale = Math.max(preset.width / img.naturalWidth, preset.height / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (preset.width - w) / 2, (preset.height - h) / 2, w, h);
      const blob = await canvasToBlob(canvas, 'image/jpeg', 0.95);
      return { canvas, blob, filename: `passport-${preset.id}.jpg` };
    }
  },
  'image-filters-studio': {
    accept: 'image/png,image/jpeg,image/webp',
    allowedTypes: ['png', 'jpg', 'webp'],
    fields: [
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
      ctx.filter = `brightness(${opts.brightness || 100}%) contrast(${opts.contrast || 100}%) saturate(${opts.saturate || 100}%) grayscale(${opts.grayscale || 0}%) blur(${opts.blur || 0}px)`;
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
  const previewFrame = el('div', { class: 'media-preview-frame', hidden: true });
  const infoOut = el('pre', { class: 'code-output', hidden: true });

  let currentItem = null;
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
    accept: spec.accept,
    label: 'Drop image here or click to browse',
    onFiles: async (fileList) => {
      setErrorBanner(errorBanner, '');
      const v = await validateUploadedFiles(fileList, { maxFiles: 1, allowedTypes: spec.allowedTypes });
      if (!v.ok) { setErrorBanner(errorBanner, v.error); return; }
      currentItem = v.items[0];
      dropzone.renderSelected([currentItem]);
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
    if (!currentItem && !spec.optionalUpload) {
      setErrorBanner(errorBanner, 'Upload an image file first.');
      return;
    }
    try {
      const opts = {};
      for (const [k, v] of Object.entries(controls)) opts[k] = v.def.type === 'checkbox' ? v.el.checked : v.el.value;
      const img = currentItem ? await loadHtmlImageFromBytes(currentItem.bytes, currentItem.signature.mime) : null;
      const res = await spec.run({ img, item: currentItem, opts });
      clearEl(previewFrame);
      if (res.canvas) {
        res.canvas.className = 'media-preview-canvas';
        previewFrame.hidden = false;
        previewFrame.appendChild(res.canvas);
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
            currentItem = null;
            lastBlob = null;
            downloadBtn.disabled = true;
            copyInfoBtn.disabled = true;
            dropzone.clearInput();
            clearEl(previewFrame);
            previewFrame.hidden = true;
            infoOut.hidden = true;
            setErrorBanner(errorBanner, '');
          }
        }, [icon('RotateCcw', { size: 15 }), 'Reset'])
      ]),
      errorBanner,
      previewFrame,
      infoOut
    ])
  );
}
