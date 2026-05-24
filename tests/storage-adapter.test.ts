import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createHiddenAdsStorage,
  hiddenAdsStorage,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
} from '../src/storage/storage-adapter';

const runtimeStorage = vi.hoisted(() => {
  const data: Record<string, unknown> = {};
  const area = {
    async get(key: string) {
      return { [key]: data[key] };
    },
    async set(items: Record<string, unknown>) {
      Object.assign(data, items);
    },
    async remove(key: string) {
      delete data[key];
    },
  };

  return {
    area,
    reset() {
      for (const key of Object.keys(data)) {
        delete data[key];
      }
    },
  };
});

vi.mock('wxt/browser', () => ({
  browser: {
    storage: {
      local: runtimeStorage.area,
    },
  },
}));

describe('hidden ads storage adapter', () => {
  beforeEach(() => {
    runtimeStorage.reset();
  });

  it('loads an empty state when storage has no value', async () => {
    const storage = createHiddenAdsStorage(createMemoryStorage());

    await expect(storage.load()).resolves.toEqual({});
  });

  it('persists hidden ads in browser storage.local compatible storage', async () => {
    const area = createMemoryStorage();
    const storage = createHiddenAdsStorage(area);

    await storage.hide({
      id: '101733641',
      title: 'Apartment',
      hiddenAt: '2026-05-23T10:00:00.000Z',
    });

    expect(await area.get(STORAGE_KEY)).toEqual({
      [STORAGE_KEY]: {
        '101733641': {
          id: '101733641',
          title: 'Apartment',
          hiddenAt: '2026-05-23T10:00:00.000Z',
        },
      },
    });
  });

  it('migrates hidden ads from the old 999 Hider storage key', async () => {
    const area = createMemoryStorage({
      [LEGACY_STORAGE_KEY]: {
        '101733641': {
          id: '101733641',
          title: 'Apartment',
          hiddenAt: '2026-05-23T10:00:00.000Z',
        },
      },
    });
    const storage = createHiddenAdsStorage(area);

    await expect(storage.load()).resolves.toEqual({
      '101733641': {
        id: '101733641',
        title: 'Apartment',
        hiddenAt: '2026-05-23T10:00:00.000Z',
      },
    });
    await expect(area.get(STORAGE_KEY)).resolves.toEqual({
      [STORAGE_KEY]: {
        '101733641': {
          id: '101733641',
          title: 'Apartment',
          hiddenAt: '2026-05-23T10:00:00.000Z',
        },
      },
    });
    await expect(area.get(LEGACY_STORAGE_KEY)).resolves.toEqual({
      [LEGACY_STORAGE_KEY]: undefined,
    });
  });

  it('unhides and clears persisted ads', async () => {
    const storage = createHiddenAdsStorage(createMemoryStorage());

    await storage.hide({ id: 'a', hiddenAt: '2026-05-20T10:00:00.000Z' });
    await storage.hide({ id: 'b', hiddenAt: '2026-05-21T10:00:00.000Z' });
    await storage.unhide('a');
    expect(await storage.load()).toEqual({
      b: { id: 'b', hiddenAt: '2026-05-21T10:00:00.000Z' },
    });

    await storage.clear();
    expect(await storage.load()).toEqual({});
  });

  it('uses WXT browser storage for the runtime adapter', async () => {
    await hiddenAdsStorage.hide({
      id: '101733641',
      title: 'Apartment',
      hiddenAt: '2026-05-23T10:00:00.000Z',
    });

    await expect(runtimeStorage.area.get(STORAGE_KEY)).resolves.toEqual({
      [STORAGE_KEY]: {
        '101733641': {
          id: '101733641',
          title: 'Apartment',
          hiddenAt: '2026-05-23T10:00:00.000Z',
        },
      },
    });
  });
});

function createMemoryStorage(initial: Record<string, unknown> = {}) {
  const data: Record<string, unknown> = { ...initial };

  return {
    async get(key: string) {
      return { [key]: data[key] };
    },
    async set(items: Record<string, unknown>) {
      Object.assign(data, items);
    },
    async remove(key: string) {
      delete data[key];
    },
  };
}
