import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[n] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBytes = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBytes, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([len, typeBytes, data, crc]);
}

export function renderEverydayKitIconPng(size, { maskable = false } = {}) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const bg = [17, 19, 24]; // #111318 Midnight Aurora base
  const violet = [139, 114, 248]; // #8B72F8
  const teal = [83, 214, 197]; // #53D6C5
  const white = [245, 245, 247];

  const pad = maskable ? size * 0.14 : size * 0.08;
  const boxSize = size - pad * 2;
  const radius = boxSize * 0.24;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter None
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      let r = bg[0];
      let g = bg[1];
      let b = bg[2];

      const lx = x - pad;
      const ly = y - pad;
      const insideX = lx >= 0 && lx <= boxSize;
      const insideY = ly >= 0 && ly <= boxSize;

      // Rounded-square gradient badge
      let inBadge = false;
      if (insideX && insideY) {
        const cx = lx < radius ? radius - lx : (lx > boxSize - radius ? lx - (boxSize - radius) : 0);
        const cy = ly < radius ? radius - ly : (ly > boxSize - radius ? ly - (boxSize - radius) : 0);
        if (cx * cx + cy * cy <= radius * radius) {
          inBadge = true;
        }
      }

      if (inBadge) {
        const t = Math.min(1, Math.max(0, (lx + ly) / (boxSize * 2)));
        r = Math.round(violet[0] + (teal[0] - violet[0]) * t);
        g = Math.round(violet[1] + (teal[1] - violet[1]) * t);
        b = Math.round(violet[2] + (teal[2] - violet[2]) * t);

        // Crisp 4-point star emblem centered in the badge
        const nx = (x - size / 2) / (boxSize * 0.34);
        const ny = (y - size / 2) / (boxSize * 0.34);
        const starDist = Math.pow(Math.abs(nx), 0.68) + Math.pow(Math.abs(ny), 0.68);
        if (starDist < 0.92) {
          r = white[0];
          g = white[1];
          b = white[2];
        }
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

const isCli = process.argv[1] && process.argv[1].endsWith('generate-pwa-icons.mjs');
if (isCli) {
  const dir = resolve('assets/icons');
  mkdirSync(dir, { recursive: true });
  writeFileSync(resolve(dir, 'icon-192.png'), renderEverydayKitIconPng(192));
  writeFileSync(resolve(dir, 'icon-512.png'), renderEverydayKitIconPng(512));
  writeFileSync(resolve(dir, 'icon-maskable-512.png'), renderEverydayKitIconPng(512, { maskable: true }));
  writeFileSync(resolve(dir, 'apple-touch-icon.png'), renderEverydayKitIconPng(180));
  console.log('Generated PWA PNG icons in assets/icons/ (180, 192, 512, maskable-512).');
}
