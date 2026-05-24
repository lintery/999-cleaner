const EXTENSION_NAME = '999 Cleaner';
const EXTENSION_DESCRIPTION = 'Clean repeated 999.md ads from lists and detail pages locally.';

const ICONS = {
  16: 'icon/16.png',
  32: 'icon/32.png',
  48: 'icon/48.png',
  96: 'icon/96.png',
  128: 'icon/128.png',
} as const;

export interface BuildExtensionManifestOptions {
  browser?: string;
}

export function buildExtensionManifest({ browser }: BuildExtensionManifestOptions = {}) {
  const manifest = {
    name: EXTENSION_NAME,
    short_name: EXTENSION_NAME,
    description: EXTENSION_DESCRIPTION,
    permissions: ['storage'],
    host_permissions: ['https://999.md/*', 'https://www.999.md/*'],
    icons: ICONS,
    action: {
      default_title: EXTENSION_NAME,
      default_popup: 'popup.html',
      default_icon: ICONS,
    },
  };

  if (browser !== 'firefox') {
    return manifest;
  }

  return {
    ...manifest,
    browser_specific_settings: {
      gecko: {
        id: '999-cleaner@local',
        data_collection_permissions: {
          required: ['none'],
        },
      },
    },
  };
}
