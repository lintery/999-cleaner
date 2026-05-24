import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { deflateSync } from 'node:zlib';

const sizes = [16, 32, 48, 96, 128];
const outDir = join(process.cwd(), 'public', 'icon');
const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const digitNine = ['111', '101', '101', '111', '001', '001', '111'];

mkdirSync(outDir, { recursive: true });

for (const size of sizes) {
  const image = createIcon(size);
  const filePath = join(outDir, `${size}.png`);
  mkdirSync(dirname(filePath), { recursive: true });
  writeFileSync(filePath, encodePng(size, size, image));
}

function createIcon(size) {
  const pixels = Buffer.alloc(size * size * 4);
  const radius = Math.max(3, Math.round(size * 0.2));

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const index = (y * size + x) * 4;
      const coverage = roundedRectCoverage(x + 0.5, y + 0.5, size, radius);
      if (coverage === 0) {
        pixels[index + 3] = 0;
        continue;
      }

      const mix = (x + y) / Math.max(1, size * 2 - 2);
      const color = blend([17, 84, 101], [20, 144, 118], mix);
      pixels[index] = color[0];
      pixels[index + 1] = color[1];
      pixels[index + 2] = color[2];
      pixels[index + 3] = Math.round(255 * coverage);
    }
  }

  drawDigits(pixels, size);
  return pixels;
}

function roundedRectCoverage(x, y, size, radius) {
  const min = radius;
  const max = size - radius;
  const cornerX = x < min ? min : x > max ? max : x;
  const cornerY = y < min ? min : y > max ? max : y;
  const distance = Math.hypot(x - cornerX, y - cornerY);
  return distance <= radius ? 1 : 0;
}

function drawDigits(pixels, size) {
  const scale = Math.max(1, Math.floor(size / 16));
  const digitWidth = digitNine[0].length * scale;
  const digitHeight = digitNine.length * scale;
  const gap = Math.max(1, scale);
  const totalWidth = digitWidth * 3 + gap * 2;
  const startX = Math.floor((size - totalWidth) / 2);
  const startY = Math.floor((size - digitHeight) / 2);

  for (let digit = 0; digit < 3; digit += 1) {
    drawNine(pixels, size, startX + digit * (digitWidth + gap), startY, scale);
  }
}

function drawNine(pixels, size, originX, originY, scale) {
  for (let row = 0; row < digitNine.length; row += 1) {
    for (let column = 0; column < digitNine[row].length; column += 1) {
      if (digitNine[row][column] !== '1') {
        continue;
      }

      fillRect(
        pixels,
        size,
        originX + column * scale,
        originY + row * scale,
        scale,
        scale,
        [255, 255, 255, 245],
      );
    }
  }
}

function fillRect(pixels, size, x, y, width, height, color) {
  for (let offsetY = 0; offsetY < height; offsetY += 1) {
    for (let offsetX = 0; offsetX < width; offsetX += 1) {
      const pixelX = x + offsetX;
      const pixelY = y + offsetY;
      if (pixelX < 0 || pixelX >= size || pixelY < 0 || pixelY >= size) {
        continue;
      }

      const index = (pixelY * size + pixelX) * 4;
      pixels[index] = color[0];
      pixels[index + 1] = color[1];
      pixels[index + 2] = color[2];
      pixels[index + 3] = color[3];
    }
  }
}

function blend(from, to, amount) {
  return from.map((channel, index) => Math.round(channel + (to[index] - channel) * amount));
}

function encodePng(width, height, pixels) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    pixels.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  return Buffer.concat([
    signature,
    chunk('IHDR', Buffer.concat([u32(width), u32(height), Buffer.from([8, 6, 0, 0, 0])])),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  return Buffer.concat([
    u32(data.length),
    typeBuffer,
    data,
    u32(crc32(Buffer.concat([typeBuffer, data]))),
  ]);
}

function u32(value) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32BE(value);
  return buffer;
}

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
  }

  return (crc ^ 0xffffffff) >>> 0;
}
