import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = resolve(__dirname, '../public/icons');

const BG = [29, 78, 216]; // #1d4ed8
const FG = [248, 250, 252]; // #f8fafc
const ACCENT = [147, 197, 253]; // #93c5fd

const CRC_TABLE = new Uint32Array(256).map((_, index) => {
  let c = index;
  for (let bit = 0; bit < 8; bit += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function pointToSegmentDist(px, py, ax, ay, bx, by) {
  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;
  const lenSq = abx * abx + aby * aby || 1;
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / lenSq));
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t));
}

function blend(dst, src, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [
    Math.round(dst[0] * (1 - a) + src[0] * a),
    Math.round(dst[1] * (1 - a) + src[1] * a),
    Math.round(dst[2] * (1 - a) + src[2] * a),
  ];
}

function sampleIconPixel(nx, ny, size) {
  const stroke = 0.055;
  const halfStroke = stroke / 2;
  const aa = 1.6 / size;

  // Bell dome arc (upper semicircle)
  const domeCy = 0.43;
  const domeR = 0.2;
  let distFg = Infinity;

  if (ny <= domeCy) {
    distFg = Math.min(distFg, Math.abs(Math.hypot(nx - 0.5, ny - domeCy) - domeR));
  }

  // Bell sides curving slightly outward to the brim
  distFg = Math.min(distFg, pointToSegmentDist(nx, ny, 0.3, 0.43, 0.28, 0.6));
  distFg = Math.min(distFg, pointToSegmentDist(nx, ny, 0.7, 0.43, 0.72, 0.6));
  distFg = Math.min(distFg, pointToSegmentDist(nx, ny, 0.28, 0.6, 0.22, 0.65));
  distFg = Math.min(distFg, pointToSegmentDist(nx, ny, 0.72, 0.6, 0.78, 0.65));

  // Bell base horizontal bar
  distFg = Math.min(distFg, pointToSegmentDist(nx, ny, 0.22, 0.65, 0.78, 0.65));

  // Bell clapper arc at the bottom
  const clapperDist = Math.abs(Math.hypot(nx - 0.5, ny - 0.68) - 0.075);
  if (ny >= 0.66) {
    distFg = Math.min(distFg, clapperDist);
  }

  // Subtle top ring handle
  distFg = Math.min(distFg, Math.abs(Math.hypot(nx - 0.5, ny - 0.19) - 0.04));

  // Subtle outer circular wave arcs (notification hint, no stars)
  let distAccent = Infinity;
  const waveLeft = Math.abs(Math.hypot(nx - 0.5, ny - 0.43) - 0.31);
  if (ny < 0.48 && (nx < 0.25 || nx > 0.75)) {
    distAccent = Math.min(distAccent, waveLeft);
  }

  let color = BG;
  const fgAlpha = 1 - Math.max(0, Math.min(1, (distFg - halfStroke) / aa));
  if (fgAlpha > 0) {
    color = blend(color, FG, fgAlpha);
  }

  const accentAlpha = 1 - Math.max(0, Math.min(1, (distAccent - halfStroke * 0.7) / aa));
  if (accentAlpha > 0) {
    color = blend(color, ACCENT, accentAlpha * 0.9);
  }

  return color;
}

function createPngBuffer(size) {
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * stride;
    raw[rowOffset] = 0; // filter none
    const ny = (y + 0.5) / size;

    for (let x = 0; x < size; x += 1) {
      const nx = (x + 0.5) / size;
      const [r, g, b] = sampleIconPixel(nx, ny, size);
      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = r;
      raw[pxOffset + 1] = g;
      raw[pxOffset + 2] = b;
      raw[pxOffset + 3] = 255;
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
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function generateAllIcons() {
  mkdirSync(iconsDir, { recursive: true });
  const targets = [
    { file: 'icon-192.png', size: 192 },
    { file: 'icon-512.png', size: 512 },
    { file: 'apple-touch-icon.png', size: 180 },
  ];

  for (const target of targets) {
    const outPath = resolve(iconsDir, target.file);
    writeFileSync(outPath, createPngBuffer(target.size));
    console.log(`Generated ${outPath} (${target.size}x${target.size})`);
  }
}

generateAllIcons();
