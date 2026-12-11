/**
 * Pure Image Math, Metadata Marker Inspector, Chroma Removal & Palette Extractor helpers.
 */

export const SOCIAL_IMAGE_PRESETS = Object.freeze([
  { id: 'ig-square', label: 'Instagram Square (1080 × 1080)', width: 1080, height: 1080 },
  { id: 'ig-story', label: 'Instagram / TikTok Story (1080 × 1920)', width: 1080, height: 1920 },
  { id: 'yt-thumb', label: 'YouTube Thumbnail (1280 × 720)', width: 1280, height: 720 },
  { id: 'linkedin-banner', label: 'LinkedIn Banner (1584 × 396)', width: 1584, height: 396 },
  { id: 'x-header', label: 'X / Twitter Header (1500 × 500)', width: 1500, height: 500 },
  { id: 'og-card', label: 'Open Graph Share Card (1200 × 630)', width: 1200, height: 630 }
]);

export const PASSPORT_PRESETS = Object.freeze([
  { id: 'us-2x2', label: 'US Passport 2×2 in (600 × 600 px @ 300 DPI)', width: 600, height: 600 },
  { id: 'eu-35x45', label: 'India / EU / UK 35×45 mm (413 × 531 px @ 300 DPI)', width: 413, height: 531 },
  { id: 'can-50x70', label: 'Canada 50×70 mm (590 × 827 px @ 300 DPI)', width: 590, height: 827 }
]);

export function parseImageBinaryMetadata(bytesInput) {
  const b = bytesInput instanceof Uint8Array ? bytesInput : new Uint8Array(bytesInput || 0);
  if (b.length < 16) return { format: 'unknown', width: null, height: null, hasExif: false };

  // PNG: signature + IHDR chunk (offset 16 = width BE, 20 = height BE)
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b.length >= 24) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return {
      format: 'PNG',
      width: dv.getUint32(16, false),
      height: dv.getUint32(20, false),
      bitDepth: b[24],
      colorType: b[25],
      hasExif: false
    };
  }

  // JPEG: scan SOF0/SOF2 & APP1 (EXIF) markers
  if (b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    let width = null;
    let height = null;
    let hasExif = false;
    while (i + 3 < b.length) {
      if (b[i] !== 0xff) break;
      const marker = b[i + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      const len = (b[i + 2] << 8) | b[i + 3];
      if (marker === 0xe1) hasExif = true;
      if ((marker === 0xc0 || marker === 0xc2) && i + 8 < b.length) {
        height = (b[i + 5] << 8) | b[i + 6];
        width = (b[i + 7] << 8) | b[i + 8];
      }
      if (len < 2) break;
      i += 2 + len;
    }
    return { format: 'JPEG', width, height, hasExif };
  }

  // BMP
  if (b[0] === 0x42 && b[1] === 0x4d && b.length >= 26) {
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    return {
      format: 'BMP',
      width: dv.getInt32(18, true),
      height: Math.abs(dv.getInt32(22, true)),
      hasExif: false
    };
  }

  return { format: 'WebP / Raster', width: null, height: null, hasExif: false };
}

export function hexToRgb(hex) {
  const clean = String(hex || '#ffffff').trim().replace(/^#/, '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full.slice(0, 6), 16);
  if (!Number.isFinite(num)) return { r: 255, g: 255, b: 255 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((c) => Math.max(0, Math.min(255, Math.round(c))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
}

/**
 * Pure pixel buffer chroma/solid background remover with soft edge alpha falloff.
 */
export function removeSolidBackgroundRgba(rgba, targetHex = '#FFFFFF', tolerance = 35) {
  const target = hexToRgb(targetHex);
  const tol = Math.max(1, Math.min(180, Number(tolerance) || 35));
  const softEdge = tol * 0.35;
  const out = new Uint8ClampedArray(rgba);
  let removedPixels = 0;

  for (let i = 0; i < out.length; i += 4) {
    const dr = out[i] - target.r;
    const dg = out[i + 1] - target.g;
    const db = out[i + 2] - target.b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);
    if (dist <= tol) {
      out[i + 3] = 0;
      removedPixels++;
    } else if (dist <= tol + softEdge) {
      const factor = (dist - tol) / softEdge;
      out[i + 3] = Math.round(out[i + 3] * factor);
    }
  }
  return { pixels: out, removedPixels };
}

/**
 * Extracts top N dominant colors via quantized bucket counting.
 */
export function extractDominantPalette(rgba, maxColors = 6) {
  const counts = new Map();
  const totalPixels = rgba.length / 4;
  const stride = Math.max(1, Math.floor(totalPixels / 4000)) * 4;

  for (let i = 0; i < rgba.length; i += stride) {
    if (rgba[i + 3] < 128) continue;
    const r = Math.round(rgba[i] / 24) * 24;
    const g = Math.round(rgba[i + 1] / 24) * 24;
    const b = Math.round(rgba[i + 2] / 24) * 24;
    const hex = rgbToHex(r, g, b);
    counts.set(hex, (counts.get(hex) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxColors)
    .map(([hex, count]) => ({ hex, sampleHits: count }));
}

export function sanitizeSvgMarkup(svgText) {
  return String(svgText || '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

export function computeAspectRatioInfo(width, height) {
  const w = Math.max(1, Math.round(Number(width) || 1));
  const h = Math.max(1, Math.round(Number(height) || 1));
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
  const divisor = gcd(w, h);
  return {
    width: w,
    height: h,
    ratioText: `${w / divisor}:${h / divisor}`,
    decimalRatio: Number((w / h).toFixed(3)),
    megapixels: Number(((w * h) / 1e6).toFixed(2))
  };
}

/**
 * Pure RGBA buffer mosaic/pixelation filter over a normalized rectangle [x, y, w, h].
 */
export function pixelateRgbaRegion(rgba, imgW, imgH, rect, blockSize = 14) {
  const out = new Uint8ClampedArray(rgba);
  const w = Math.max(1, Math.floor(imgW));
  const h = Math.max(1, Math.floor(imgH));
  const bSize = Math.max(4, Math.min(80, Math.floor(Number(blockSize) || 14)));
  const rx0 = Math.max(0, Math.min(w, Math.floor(rect.x || 0)));
  const ry0 = Math.max(0, Math.min(h, Math.floor(rect.y || 0)));
  const rx1 = Math.max(rx0, Math.min(w, Math.floor((rect.x || 0) + (rect.w || 0))));
  const ry1 = Math.max(ry0, Math.min(h, Math.floor((rect.y || 0) + (rect.h || 0))));

  for (let by = ry0; by < ry1; by += bSize) {
    for (let bx = rx0; bx < rx1; bx += bSize) {
      let r = 0; let g = 0; let b = 0; let a = 0; let count = 0;
      const endY = Math.min(ry1, by + bSize);
      const endX = Math.min(rx1, bx + bSize);
      for (let py = by; py < endY; py++) {
        for (let px = bx; px < endX; px++) {
          const idx = (py * w + px) * 4;
          r += out[idx];
          g += out[idx + 1];
          b += out[idx + 2];
          a += out[idx + 3];
          count++;
        }
      }
      if (count === 0) continue;
      const avgR = Math.round(r / count);
      const avgG = Math.round(g / count);
      const avgB = Math.round(b / count);
      const avgA = Math.round(a / count);
      for (let py = by; py < endY; py++) {
        for (let px = bx; px < endX; px++) {
          const idx = (py * w + px) * 4;
          out[idx] = avgR;
          out[idx + 1] = avgG;
          out[idx + 2] = avgB;
          out[idx + 3] = avgA;
        }
      }
    }
  }
  return out;
}
