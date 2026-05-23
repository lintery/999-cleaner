const AD_DETAIL_PATH = /^\/(?:(ru|ro)\/)?(\d{5,14})\/?$/;
const DEFAULT_999_ORIGIN = 'https://999.md';
const VALID_HOSTS = new Set(['999.md', 'www.999.md']);

export function extract999AdId(value: string | URL): string | null {
  const url = parse999Url(value);
  if (!url) {
    return null;
  }

  const match = url.pathname.match(AD_DETAIL_PATH);
  return match?.[2] ?? null;
}

export function is999AdUrl(value: string | URL): boolean {
  return extract999AdId(value) !== null;
}

export function normalize999AdUrl(value: string | URL): string | null {
  const url = parse999Url(value);
  const match = url?.pathname.match(AD_DETAIL_PATH);
  if (!match) {
    return null;
  }

  const [, locale, id] = match;
  return locale ? `${DEFAULT_999_ORIGIN}/${locale}/${id}` : `${DEFAULT_999_ORIGIN}/${id}`;
}

function parse999Url(value: string | URL): URL | null {
  try {
    const url = value instanceof URL ? value : new URL(value, DEFAULT_999_ORIGIN);
    return VALID_HOSTS.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}
