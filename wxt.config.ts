import { existsSync } from 'node:fs';

import { defineConfig } from 'wxt';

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
  manifest: {
    name: '999 Cleaner',
    description: 'Clean repeated 999.md ads from lists and detail pages locally.',
    permissions: ['storage'],
    host_permissions: ['https://999.md/*', 'https://www.999.md/*'],
    action: {
      default_title: '999 Cleaner',
    },
    browser_specific_settings: {
      gecko: {
        id: '999-cleaner@local',
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
  },
});
