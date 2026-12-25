import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePng(width: number, height: number, rgba: Uint8Array): Buffer {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // no filter
    Buffer.from(rgba.buffer, rgba.byteOffset + y * stride, stride).copy(raw, rowStart + 1);
  }

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

type RGB = [number, number, number];

const PALETTE: Record<string, RGB> = {
  '.': [17, 18, 31], // #11121F Midnight Indigo void
  'o': [13, 14, 23], // #0D0E17 bold pixel outline
  'p': [26, 28, 46], // #1A1C2E subtle deskmat tile
  'd': [36, 39, 64], // #242740 keycap skirt shadow
  's': [47, 52, 84], // #2F3454 keycap lower side
  'c': [82, 214, 222], // #52D6DE cyan accent
  'b': [48, 152, 166], // cyan shadow
  'l': [144, 238, 244], // cyan specular highlight
  'g': [240, 185, 60], // #F0B93C gold 'T' / crown
  'h': [255, 224, 128], // gold highlight
  'a': [186, 130, 28], // gold shadow
  'w': [239, 234, 216], // #EFEAD8 warm cream
  'k': [235, 83, 88], // #EB5358 coral artisan dot
  'm': [120, 200, 122], // #78C87A mint status LED
};

// 24x24 pixel-art keycap emblem centered cleanly inside ~14% safe-zone padding
const GRID_24 = [
  '........................',
  '........................',
  '........................',
  '.......oooooooooo.......',
  '.....oocccccccclloo.....',
  '....oocllccccccccboo....',
  '...oocccggggggggccboo...',
  '...ooccghhhhhhhagccbo...',
  '...oocccagggggaaccboo...',
  '...oocccbbgghabcccboo...',
  '...oocccbbgggabcccboo...',
  '...oocccbbgggabcccboo...',
  '...oocccbbgggabcccboo...',
  '...oocccbbgwaabcccboo...',
  '...oocccccaaaaccccboo...',
  '...oobbbccccbbbbbbboo...',
  '...oossddddddddddssbo...',
  '...oosssddmdddkdsssbo...',
  '....oossddddddddssbo....',
  '.....oossssssssssoo.....',
  '.......oooooooooo.......',
  '........................',
  '........................',
  '........................',
];

function drawIcon(size: number): Buffer {
  const rgba = new Uint8Array(size * size * 4);
  const gridSize = GRID_24.length;

  for (let y = 0; y < size; y += 1) {
    const gy = Math.min(gridSize - 1, Math.floor((y / size) * gridSize));
    const row = GRID_24[gy];
    // Subtle pixel grid backdrop lines outside the sprite
    const isBorder =
      y < Math.round(size * 0.03) ||
      y >= size - Math.round(size * 0.03);
    for (let x = 0; x < size; x += 1) {
      const gx = Math.min(gridSize - 1, Math.floor((x / size) * gridSize));
      const ch = row[gx] || '.';
      let rgb = PALETTE[ch] || PALETTE['.'];

      if (ch === '.') {
        const edgeX = x < Math.round(size * 0.03) || x >= size - Math.round(size * 0.03);
        const checker = ((Math.floor((x / size) * 24) + Math.floor((y / size) * 24)) & 1) === 0;
        if (isBorder || edgeX) {
          rgb = [13, 14, 23];
        } else if (
          Math.floor((x / size) * 24) === 2 &&
          Math.floor((y / size) * 24) === 2
        ) {
          rgb = PALETTE['p'];
        } else if (checker) {
          rgb = [20, 22, 38];
        } else {
          rgb = PALETTE['.'];
        }
      }

      const idx = (y * size + x) * 4;
      rgba[idx] = rgb[0];
      rgba[idx + 1] = rgb[1];
      rgba[idx + 2] = rgb[2];
      rgba[idx + 3] = 255;
    }
  }

  return encodePng(size, size, rgba);
}

const outDir = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });

for (const size of [192, 512]) {
  const png = drawIcon(size);
  const outPath = path.join(outDir, `icon-${size}.png`);
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${outPath} (${png.length} bytes)`);
}
