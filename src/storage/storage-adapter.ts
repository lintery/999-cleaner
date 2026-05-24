import { browser } from 'wxt/browser';

import {
  clearHiddenAdsState,
  type HiddenAd,
  type HiddenAdsState,
  normalizeHiddenAdsState,
  removeHiddenAd,
  upsertHiddenAd,
} from './hidden-ads';

export const STORAGE_KEY = 'cleaner999.hiddenAds.v1';
export const LEGACY_STORAGE_KEY = 'hider999.hiddenAds.v1';

export interface ExtensionStorageArea {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
  remove(key: string): Promise<void>;
}

export interface HiddenAdsStorage {
  load(): Promise<HiddenAdsState>;
  hide(ad: HiddenAd): Promise<HiddenAdsState>;
  unhide(id: string): Promise<HiddenAdsState>;
  clear(): Promise<HiddenAdsState>;
}

export function createHiddenAdsStorage(area: ExtensionStorageArea): HiddenAdsStorage {
  return {
    async load() {
      const stored = await area.get(STORAGE_KEY);
      const currentState = normalizeHiddenAdsState(stored[STORAGE_KEY]);
      if (stored[STORAGE_KEY] !== undefined || Object.keys(currentState).length > 0) {
        return currentState;
      }

      const legacyStored = await area.get(LEGACY_STORAGE_KEY);
      const legacyState = normalizeHiddenAdsState(legacyStored[LEGACY_STORAGE_KEY]);
      if (Object.keys(legacyState).length === 0) {
        return {};
      }

      await area.set({ [STORAGE_KEY]: legacyState });
      await area.remove(LEGACY_STORAGE_KEY);
      return legacyState;
    },

    async hide(ad) {
      const state = await this.load();
      const next = upsertHiddenAd(state, ad);
      await area.set({ [STORAGE_KEY]: next });
      return next;
    },

    async unhide(id) {
      const state = await this.load();
      const next = removeHiddenAd(state, id);
      await area.set({ [STORAGE_KEY]: next });
      return next;
    },

    async clear() {
      await area.remove(STORAGE_KEY);
      return clearHiddenAdsState();
    },
  };
}

export const hiddenAdsStorage: HiddenAdsStorage = {
  load() {
    return createRuntimeStorage().load();
  },
  hide(ad) {
    return createRuntimeStorage().hide(ad);
  },
  unhide(id) {
    return createRuntimeStorage().unhide(id);
  },
  clear() {
    return createRuntimeStorage().clear();
  },
};

function createRuntimeStorage(): HiddenAdsStorage {
  return createHiddenAdsStorage(browser.storage.local);
}
