export interface HiddenAd {
  id: string;
  hiddenAt: string;
  title?: string;
  url?: string;
  source?: string;
}

export type HiddenAdsState = Record<string, HiddenAd>;

export function upsertHiddenAd(state: HiddenAdsState, ad: HiddenAd): HiddenAdsState {
  const previous = state[ad.id];

  return {
    ...state,
    [ad.id]: {
      ...previous,
      ...ad,
      hiddenAt: previous?.hiddenAt ?? ad.hiddenAt,
    },
  };
}

export function removeHiddenAd(state: HiddenAdsState, id: string): HiddenAdsState {
  const next = { ...state };
  delete next[id];
  return next;
}

export function clearHiddenAdsState(): HiddenAdsState {
  return {};
}

export function listHiddenAds(state: HiddenAdsState): HiddenAd[] {
  return Object.values(state).sort((left, right) => right.hiddenAt.localeCompare(left.hiddenAt));
}

export function normalizeHiddenAdsState(value: unknown): HiddenAdsState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  return Object.entries(value).reduce<HiddenAdsState>((result, [id, rawAd]) => {
    if (!rawAd || typeof rawAd !== 'object' || Array.isArray(rawAd)) {
      return result;
    }

    const candidate = rawAd as Partial<HiddenAd>;
    if (candidate.id !== id || typeof candidate.hiddenAt !== 'string') {
      return result;
    }

    result[id] = {
      id,
      hiddenAt: candidate.hiddenAt,
      ...(typeof candidate.title === 'string' ? { title: candidate.title } : {}),
      ...(typeof candidate.url === 'string' ? { url: candidate.url } : {}),
      ...(typeof candidate.source === 'string' ? { source: candidate.source } : {}),
    };

    return result;
  }, {});
}
