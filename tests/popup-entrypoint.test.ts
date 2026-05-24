import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('popup entrypoint manifest metadata', () => {
  it('declares default action icons for WXT popup manifest generation', () => {
    const html = readFileSync(join(process.cwd(), 'entrypoints', 'popup', 'index.html'), 'utf8');

    expect(html).toContain('name="manifest.default_icon"');
    for (const size of [16, 32, 48, 96, 128]) {
      expect(html).toContain(`"/icon/${size}.png"`);
    }
  });
});
