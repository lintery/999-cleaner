import type { Found999AdCard } from './dom';

const DEFAULT_999_ORIGIN = 'https://999.md';

const LOCATION_ALIASES_BY_FILTER_ID = new Map<string, string[]>([['912', ['буюкан', 'buiucani']]]);

const ROOM_COUNTS_BY_FILTER_ID = new Map<string, number>([['894', 2]]);

type Currency = 'eur' | 'mdl';

interface Price {
  currency: Currency;
  value: number;
}

interface ActiveForcedFilters {
  allowedLocationAliases: string[];
  allowedRoomCounts: number[];
  maxPrice: Price | null;
}

type ForceHideCard = Pick<Found999AdCard, 'element' | 'link' | 'title' | 'url'>;

export function shouldForceHide999Ad(card: ForceHideCard, pageUrl = window.location.href): boolean {
  if (!isPromotedListAdUrl(card.link.getAttribute('href') ?? card.url ?? '')) {
    return false;
  }

  const filters = getActiveForcedFilters(pageUrl);
  if (!hasSupportedFilter(filters)) {
    return false;
  }

  const text = getNormalizedCardText(card);

  if (
    filters.allowedLocationAliases.length > 0 &&
    !containsAny(text, filters.allowedLocationAliases)
  ) {
    return true;
  }

  const roomCount = extractRoomCount(text);
  if (
    roomCount !== null &&
    filters.allowedRoomCounts.length > 0 &&
    !filters.allowedRoomCounts.includes(roomCount)
  ) {
    return true;
  }

  const price = extractPrimaryPrice(text);
  if (
    price &&
    filters.maxPrice &&
    price.currency === filters.maxPrice.currency &&
    price.value > filters.maxPrice.value
  ) {
    return true;
  }

  return false;
}

function isPromotedListAdUrl(value: string): boolean {
  const url = parseUrl(value);
  if (!url) {
    return false;
  }

  const adType = url.searchParams.get('adType')?.toLowerCase();
  const placement = url.searchParams.get('placement')?.toUpperCase() ?? '';

  return adType === 'booster' || placement.startsWith('ADS_LIST_');
}

function getActiveForcedFilters(pageUrl: string): ActiveForcedFilters {
  const url = parseUrl(pageUrl);
  if (!url) {
    return {
      allowedLocationAliases: [],
      allowedRoomCounts: [],
      maxPrice: null,
    };
  }

  const allowedLocationAliases = url.searchParams
    .getAll('o_16_1')
    .flatMap((filterId) => LOCATION_ALIASES_BY_FILTER_ID.get(filterId) ?? []);

  const allowedRoomCounts = url.searchParams.getAll('o_30_241').flatMap((filterId) => {
    const roomCount = ROOM_COUNTS_BY_FILTER_ID.get(filterId);
    return roomCount === undefined ? [] : [roomCount];
  });

  const maxPrice = getMaxPriceFilter(url.searchParams);

  return {
    allowedLocationAliases,
    allowedRoomCounts,
    maxPrice,
  };
}

function getMaxPriceFilter(searchParams: URLSearchParams): Price | null {
  const value = parseInteger(searchParams.get('to_9441_2') ?? '');
  const currency = normalizeCurrency(searchParams.get('unit_9441_2') ?? '');

  return value !== null && currency ? { currency, value } : null;
}

function hasSupportedFilter(filters: ActiveForcedFilters): boolean {
  return (
    filters.allowedLocationAliases.length > 0 ||
    filters.allowedRoomCounts.length > 0 ||
    filters.maxPrice !== null
  );
}

function getNormalizedCardText(card: ForceHideCard): string {
  return normalizeText(
    [
      card.title,
      card.element.getAttribute('aria-label'),
      card.element.textContent,
      card.link.getAttribute('aria-label'),
      card.link.textContent,
    ]
      .filter(Boolean)
      .join(' '),
  );
}

function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function containsAny(text: string, needles: string[]): boolean {
  return needles.some((needle) => text.includes(needle));
}

function extractRoomCount(text: string): number | null {
  const russianRoomMatch = text.match(/(\d+)\s*[-\u2010-\u2015]?\s*(?:x|х)?\s*комнат/iu);
  const russianRoomCount = parseMatchInteger(russianRoomMatch);
  if (russianRoomCount !== null) {
    return russianRoomCount;
  }

  const romanianRoomMatch = text.match(/(?:cu\s+)?(\d+)\s*camere?\b/i);
  return parseMatchInteger(romanianRoomMatch);
}

function extractPrimaryPrice(text: string): Price | null {
  const match = text.match(/(\d[\d\s.,\u00a0]*)\s*(€|eur|mdl|lei|лей)/i);
  const value = parseMatchInteger(match);
  const currency = normalizeCurrency(match?.[2] ?? '');

  return value !== null && currency ? { currency, value } : null;
}

function parseMatchInteger(match: RegExpMatchArray | null): number | null {
  return parseInteger(match?.[1] ?? '');
}

function parseInteger(value: string): number | null {
  const digits = value.replace(/[^\d]/g, '');
  if (!digits) {
    return null;
  }

  const number = Number(digits);
  return Number.isFinite(number) ? number : null;
}

function normalizeCurrency(value: string): Currency | null {
  const normalized = value.trim().toLowerCase();
  if (normalized === '€' || normalized === 'eur') {
    return 'eur';
  }

  if (normalized === 'mdl' || normalized === 'lei' || normalized === 'лей') {
    return 'mdl';
  }

  return null;
}

function parseUrl(value: string): URL | null {
  try {
    return new URL(value, DEFAULT_999_ORIGIN);
  } catch {
    return null;
  }
}
