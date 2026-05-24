import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const packageJson = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

describe('package scripts', () => {
  it('defines browser-specific development, build, and zip scripts', () => {
    expect(packageJson.scripts).toMatchObject({
      'dev:firefox': 'wxt -b firefox',
      'dev:chrome': 'wxt -b chrome',
      'dev:edge': 'wxt -b edge',
      'build:firefox': 'wxt build -b firefox',
      'build:chrome': 'wxt build -b chrome',
      'build:edge': 'wxt build -b edge',
      'zip:firefox': 'wxt zip -b firefox',
      'zip:chrome': 'wxt zip -b chrome',
      'zip:edge': 'wxt zip -b edge',
    });
  });

  it('defines deterministic icon, aggregate package, and release check scripts', () => {
    expect(packageJson.scripts).toMatchObject({
      'generate:icons': 'node scripts/generate-icons.mjs',
      'clean:output':
        "node -e \"require('node:fs').rmSync('.output',{recursive:true,force:true})\"",
      'build:all': 'wxt build -b firefox && wxt build -b chrome && wxt build -b edge',
      'zip:all':
        "node -e \"require('node:fs').rmSync('.output',{recursive:true,force:true})\" && wxt zip -b firefox && wxt zip -b chrome && wxt zip -b edge",
      'release:check':
        "biome check . && biome format . && vitest run && tsc --noEmit && node -e \"require('node:fs').rmSync('.output',{recursive:true,force:true})\" && wxt zip -b firefox && wxt zip -b chrome && wxt zip -b edge",
    });
    expect(packageJson.scripts.quality).toBe(
      'biome check . && vitest run && tsc --noEmit && wxt build -b firefox && wxt build -b chrome && wxt build -b edge',
    );
  });
});
