import { existsSync } from 'node:fs';

import { defineConfig } from 'wxt';
import { buildExtensionManifest } from './src/manifest/extension-manifest';

const firefoxBinary =
  process.env.FIREFOX_BINARY ??
  [
    'C:\\Program Files\\Firefox Developer Edition\\firefox.exe',
    'C:\\Program Files\\Mozilla Firefox\\firefox.exe',
    'C:\\Program Files (x86)\\Mozilla Firefox\\firefox.exe',
  ].find((path) => existsSync(path));

export default defineConfig({
  webExt: {
    ...(firefoxBinary ? { binaries: { firefox: firefoxBinary } } : {}),
  },
  manifest: ({ browser }) => buildExtensionManifest({ browser }),
});
