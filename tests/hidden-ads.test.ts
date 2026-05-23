import { describe, expect, it } from 'vitest';
import {
  clearHiddenAdsState,
  listHiddenAds,
  removeHiddenAd,
  upsertHiddenAd,
} from '../src/storage/hidden-ads';

describe('hidden ads state', () => {
  it('adds a hidden ad by id without mutating the previous state', () => {
    const initial = {};
    const next = upsertHiddenAd(initial, {
      id: '101733641',
      title: 'Apartament cu 3 camere',
      url: 'https://999.md/ro/101733641',
      hiddenAt: '2026-05-23T10:00:00.000Z',
    });

    expect(initial).toEqual({});
    expect(next['101733641']).toMatchObject({
      title: 'Apartament cu 3 camere',
      url: 'https://999.md/ro/101733641',
    });
  });

  it('updates an existing hidden ad while keeping the first hidden timestamp', () => {
    const next = upsertHiddenAd(
      {
        '101733641': {
          id: '101733641',
          title: 'Old title',
          hiddenAt: '2026-05-20T10:00:00.000Z',
        },
      },
      {
        id: '101733641',
        title: 'New title',
        hiddenAt: '2026-05-23T10:00:00.000Z',
      },
    );

    expect(next['101733641']).toEqual({
      id: '101733641',
      title: 'New title',
      hiddenAt: '2026-05-20T10:00:00.000Z',
    });
  });

  it('lists hidden ads newest first', () => {
    const state = {
      older: { id: 'older', hiddenAt: '2026-05-20T10:00:00.000Z' },
      newer: { id: 'newer', hiddenAt: '2026-05-23T10:00:00.000Z' },
    };

    expect(listHiddenAds(state).map((ad) => ad.id)).toEqual(['newer', 'older']);
  });

  it('removes and clears ads immutably', () => {
    const state = {
      a: { id: 'a', hiddenAt: '2026-05-20T10:00:00.000Z' },
      b: { id: 'b', hiddenAt: '2026-05-21T10:00:00.000Z' },
    };

    expect(removeHiddenAd(state, 'a')).toEqual({
      b: { id: 'b', hiddenAt: '2026-05-21T10:00:00.000Z' },
    });
    expect(clearHiddenAdsState()).toEqual({});
  });
});
