import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, '../public/icons/og-card.png');

const WIDTH = 1200;
const HEIGHT = 630;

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

function mix(a, b, t) {
  return Math.round(a * (1 - t) + b * t);
}

function blend(dst, src, alpha) {
  const a = Math.max(0, Math.min(1, alpha));
  return [mix(dst[0], src[0], a), mix(dst[1], src[1], a), mix(dst[2], src[2], a)];
}

function roundedRectSdf(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r;
  const qy = Math.abs(py - cy) - hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function renderOgImage() {
  mkdirSync(dirname(outPath), { recursive: true });
  const stride = WIDTH * 4 + 1;
  const raw = Buffer.alloc(stride * HEIGHT);

  const topLeft = [29, 78, 216]; // #1d4ed8
  const bottomRight = [15, 39, 87]; // #0f2757
  const glowColor = [59, 130, 246]; // #3b82f6
  const white = [248, 250, 252];
  const sky = [147, 197, 253];

  const cx = WIDTH / 2;
  const cy = HEIGHT / 2;

  for (let y = 0; y < HEIGHT; y += 1) {
    const rowOffset = y * stride;
    raw[rowOffset] = 0;
    const ty = y / HEIGHT;

    for (let x = 0; x < WIDTH; x += 1) {
      const tx = x / WIDTH;
      const g = Math.max(0, Math.min(1, tx * 0.45 + ty * 0.75));
      let color = [
        mix(topLeft[0], bottomRight[0], g),
        mix(topLeft[1], bottomRight[1], g),
        mix(topLeft[2], bottomRight[2], g),
      ];

      // Subtle central radial glow
      const radial = Math.hypot((x - cx) / 480, (y - cy) / 340);
      if (radial < 1) {
        const glowAlpha = (1 - radial) * (1 - radial) * 0.35;
        color = blend(color, glowColor, glowAlpha);
      }

      // Outer subtle border card frame
      const frameDist = Math.abs(roundedRectSdf(x, y, cx, cy, 520, 240, 36));
      if (frameDist < 3) {
        const a = 1 - Math.max(0, (frameDist - 1) / 1.5);
        color = blend(color, sky, a * 0.28);
      }

      // Centered bell badge
      const badgeSdf = roundedRectSdf(x, y, cx, cy, 132, 132, 42);
      if (badgeSdf < 2) {
        const fillA = 1 - Math.max(0, Math.min(1, badgeSdf / 1.5));
        color = blend(color, [255, 255, 255], fillA * 0.14);
        const rimDist = Math.abs(badgeSdf);
        if (rimDist < 2.2) {
          const rimA = 1 - Math.max(0, (rimDist - 0.8) / 1.4);
          color = blend(color, sky, rimA * 0.55);
        }
      }

      // Lineart bell inside badge (normalized 0..1 inside 264x264 box centered at cx,cy)
      const scale = 250;
      const nx = (x - (cx - scale / 2)) / scale;
      const ny = (y - (cy - scale / 2)) / scale;

      if (nx > -0.25 && nx < 1.25 && ny > -0.25 && ny < 1.25) {
        const stroke = 0.046;
        const half = stroke / 2;
        const aa = 1.6 / scale;

        let dFg = Infinity;
        const domeCy = 0.44;
        if (ny <= domeCy) {
          dFg = Math.min(dFg, Math.abs(Math.hypot(nx - 0.5, ny - domeCy) - 0.2));
        }
        dFg = Math.min(dFg, pointToSegmentDist(nx, ny, 0.3, 0.44, 0.275, 0.61));
        dFg = Math.min(dFg, pointToSegmentDist(nx, ny, 0.7, 0.44, 0.725, 0.61));
        dFg = Math.min(dFg, pointToSegmentDist(nx, ny, 0.275, 0.61, 0.215, 0.665));
        dFg = Math.min(dFg, pointToSegmentDist(nx, ny, 0.725, 0.61, 0.785, 0.665));
        dFg = Math.min(dFg, pointToSegmentDist(nx, ny, 0.215, 0.665, 0.785, 0.665));
        if (ny >= 0.665) {
          dFg = Math.min(dFg, Math.abs(Math.hypot(nx - 0.5, ny - 0.69) - 0.075));
        }
        dFg = Math.min(dFg, Math.abs(Math.hypot(nx - 0.5, ny - 0.195) - 0.04));

        const fgAlpha = 1 - Math.max(0, Math.min(1, (dFg - half) / aa));
        if (fgAlpha > 0) {
          color = blend(color, white, fgAlpha);
        }

        // Subtle outer sound wave arcs (no stars)
        if (ny > 0.18 && ny < 0.52 && (nx < 0.23 || nx > 0.77)) {
          const w1 = Math.abs(Math.hypot(nx - 0.5, ny - 0.44) - 0.31);
          const w2 = Math.abs(Math.hypot(nx - 0.5, ny - 0.44) - 0.41);
          const dWave = Math.min(w1, w2);
          const waveAlpha = 1 - Math.max(0, Math.min(1, (dWave - half * 0.68) / aa));
          if (waveAlpha > 0) {
            color = blend(color, sky, waveAlpha * 0.92);
          }
        }
      }

      // Outer concentric acoustic rings on far left and right of card
      const ringDist = Math.abs(Math.hypot(x - cx, y - cy) - 245);
      const ringDist2 = Math.abs(Math.hypot(x - cx, y - cy) - 340);
      const outerRing = Math.min(ringDist, ringDist2);
      if (outerRing < 2.5 && (Math.abs(x - cx) > 195)) {
        const ra = 1 - Math.max(0, (outerRing - 0.8) / 1.7);
        color = blend(color, sky, ra * 0.22);
      }

      const pxOffset = rowOffset + 1 + x * 4;
      raw[pxOffset] = color[0];
      raw[pxOffset + 1] = color[1];
      raw[pxOffset + 2] = color[2];
      raw[pxOffset + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(WIDTH, 0);
  ihdr.writeUInt32BE(HEIGHT, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    signature,
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', deflateSync(raw, { level: 9 })),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  writeFileSync(outPath, png);
  console.log(`Generated ${outPath} (${WIDTH}x${HEIGHT}, ${png.length} bytes)`);
}

renderOgImage();
