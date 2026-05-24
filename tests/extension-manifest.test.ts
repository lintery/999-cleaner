import { describe, expect, it } from 'vitest';
import { buildExtensionManifest } from '../src/manifest/extension-manifest';

describe('extension manifest', () => {
  it('includes store-ready shared metadata and icon fields', () => {
    const manifest = buildExtensionManifest({ browser: 'chrome' });

    expect(manifest).toMatchObject({
      name: '999 Cleaner',
      description: 'Clean repeated 999.md ads from lists and detail pages locally.',
      permissions: ['storage'],
      host_permissions: ['https://999.md/*', 'https://www.999.md/*'],
      icons: {
        16: 'icon/16.png',
        32: 'icon/32.png',
        48: 'icon/48.png',
        96: 'icon/96.png',
        128: 'icon/128.png',
      },
      action: {
        default_title: '999 Cleaner',
        default_popup: 'popup.html',
        default_icon: {
          16: 'icon/16.png',
          32: 'icon/32.png',
          48: 'icon/48.png',
          96: 'icon/96.png',
          128: 'icon/128.png',
        },
      },
    });
  });

  it('keeps Firefox review metadata only in Firefox builds', () => {
    const firefoxManifest = buildExtensionManifest({ browser: 'firefox' });
    const chromeManifest = buildExtensionManifest({ browser: 'chrome' });
    const edgeManifest = buildExtensionManifest({ browser: 'edge' });

    expect(firefoxManifest).toMatchObject({
      browser_specific_settings: {
        gecko: {
          id: '999-cleaner@local',
          data_collection_permissions: {
            required: ['none'],
          },
        },
      },
    });
    expect(chromeManifest).not.toHaveProperty('browser_specific_settings');
    expect(edgeManifest).not.toHaveProperty('browser_specific_settings');
  });
});
