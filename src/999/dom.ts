import { extract999AdId, normalize999AdUrl } from './ad-id';

export interface Found999AdCard {
  id: string;
  element: HTMLElement;
  link: HTMLAnchorElement;
  title: string;
  url: string | null;
}

const CARD_SELECTOR = [
  'article',
  'li',
  '[data-testid*="ad" i]',
  '[data-testid*="item" i]',
  '[class*="advert" i]',
  '[class*="card" i]',
  '[class*="item" i]',
  '[class*="offer" i]',
].join(',');

export function find999AdCards(root: ParentNode): Found999AdCard[] {
  const links = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]'));
  const foundByElement = new Map<HTMLElement, Found999AdCard>();

  for (const link of links) {
    const href = link.getAttribute('href');
    const id = href ? extract999AdId(href) : null;
    if (!id) {
      continue;
    }

    const element = findCardElement(link, id);
    if (foundByElement.has(element)) {
      continue;
    }

    foundByElement.set(element, {
      id,
      element,
      link,
      title: extractCardTitle(element, link),
      url: href ? normalize999AdUrl(href) : null,
    });
  }

  return Array.from(foundByElement.values());
}

export function getCurrent999AdId(url = window.location.href): string | null {
  return extract999AdId(url);
}

function findCardElement(link: HTMLAnchorElement, id: string): HTMLElement {
  let candidate: HTMLElement | null = null;
  let listSlotCandidate: HTMLElement | null = null;
  let current: HTMLElement | null = link;

  while (current && current !== document.body && current !== document.documentElement) {
    if (containsOtherAdIds(current, id)) {
      return listSlotCandidate ?? candidate ?? link;
    }

    if (isListSlotCandidate(current) && containsAdId(current, id)) {
      listSlotCandidate = current;
    }

    if (current.matches(CARD_SELECTOR)) {
      candidate = current;
    }

    current = current.parentElement;
  }

  return candidate ?? link;
}

function isListSlotCandidate(element: HTMLElement): boolean {
  return (
    element instanceof HTMLAnchorElement ||
    element.tagName === 'DIV' ||
    element.matches(CARD_SELECTOR)
  );
}

function containsAdId(element: HTMLElement, id: string): boolean {
  if (element instanceof HTMLAnchorElement) {
    const href = element.getAttribute('href');
    if (href && extract999AdId(href) === id) {
      return true;
    }
  }

  const links = Array.from(element.querySelectorAll<HTMLAnchorElement>('a[href]'));

  return links.some((link) => {
    const href = link.getAttribute('href');
    return href ? extract999AdId(href) === id : false;
  });
}

function containsOtherAdIds(element: HTMLElement, id: string): boolean {
  const links = Array.from(element.querySelectorAll<HTMLAnchorElement>('a[href]'));

  return links.some((link) => {
    const href = link.getAttribute('href');
    const linkId = href ? extract999AdId(href) : null;
    return linkId !== null && linkId !== id;
  });
}

function extractCardTitle(element: HTMLElement, link: HTMLAnchorElement): string {
  const ariaLabel = element.getAttribute('aria-label')?.trim();
  if (ariaLabel) {
    return ariaLabel;
  }

  const linkTitle = link.textContent?.trim().replace(/\s+/g, ' ');
  if (linkTitle) {
    return linkTitle;
  }

  return (
    document.title.trim() ||
    `999.md ad ${extract999AdId(link.getAttribute('href') ?? '') ?? ''}`.trim()
  );
}
