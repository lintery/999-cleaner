import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const iconSizes = [16, 32, 48, 96, 128];
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('store assets', () => {
  it.each(iconSizes)('includes a %ipx PNG extension icon', (size) => {
    const iconPath = join(process.cwd(), 'public', 'icon', `${size}.png`);

    expect(existsSync(iconPath)).toBe(true);
    expect(readFileSync(iconPath).subarray(0, pngSignature.length)).toEqual(pngSignature);
  });
});
