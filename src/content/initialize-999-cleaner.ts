import { normalize999AdUrl } from '../999/ad-id';
import { type Found999AdCard, find999AdCards, getCurrent999AdId } from '../999/dom';
import { shouldForceHide999Ad } from '../999/filter-mismatch';
import type { HiddenAdsState } from '../storage/hidden-ads';
import { type HiddenAdsStorage, hiddenAdsStorage } from '../storage/storage-adapter';

const CARD_CLASS = 'cleaner999-card';
const HIDDEN_CLASS = 'cleaner999-hidden';
const FILTER_HIDDEN_CLASS = 'cleaner999-filter-hidden';
const BUTTON_CLASS = 'cleaner999-hide-button';
const DETAIL_PANEL_ID = 'cleaner999-detail-panel';
const CHANGE_EVENT = 'cleaner999:changed';

interface RuntimeContext {
  isInvalid?: boolean;
}

export async function initialize999Cleaner(
  context: RuntimeContext = {},
  storage: HiddenAdsStorage = hiddenAdsStorage,
): Promise<void> {
  let state = await storage.load();
  let timer: number | undefined;

  const refresh = () => {
    applyHiddenState(state, storage);
  };

  const scheduleRefresh = () => {
    if (context.isInvalid || timer !== undefined) {
      return;
    }

    timer = window.setTimeout(() => {
      timer = undefined;
      refresh();
    }, 100);
  };

  const reloadAndRefresh = async () => {
    state = await storage.load();
    refresh();
  };

  document.addEventListener(CHANGE_EVENT, () => {
    void reloadAndRefresh();
  });

  refresh();

  const observer = new MutationObserver(scheduleRefresh);
  observer.observe(document.body, { childList: true, subtree: true });
}

function applyHiddenState(state: HiddenAdsState, storage: HiddenAdsStorage): void {
  for (const card of find999AdCards(document)) {
    if (hideCardOutsideActiveFilters(card)) {
      continue;
    }

    decorateCard(card, state, storage);
  }

  decorateDetailPage(state, storage);
}

function hideCardOutsideActiveFilters(card: Found999AdCard): boolean {
  card.element.classList.remove(FILTER_HIDDEN_CLASS);

  if (!shouldForceHide999Ad(card)) {
    return false;
  }

  card.element.dataset.cleaner999Id = card.id;
  card.element.classList.add(FILTER_HIDDEN_CLASS);
  removeCardButton(card.element, card.id);

  return true;
}

function decorateCard(
  card: Found999AdCard,
  state: HiddenAdsState,
  storage: HiddenAdsStorage,
): void {
  card.element.dataset.cleaner999Id = card.id;

  if (state[card.id]) {
    card.element.classList.add(HIDDEN_CLASS);
    removeCardButton(card.element, card.id);
    return;
  }

  card.element.classList.remove(HIDDEN_CLASS);
  ensureCardButton(card, storage);
}

function ensureCardButton(card: Found999AdCard, storage: HiddenAdsStorage): void {
  if (card.element.querySelector(`.${BUTTON_CLASS}[data-cleaner999-id="${card.id}"]`)) {
    return;
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = BUTTON_CLASS;
  button.dataset.cleaner999Id = card.id;
  button.title = 'Скрыть объявление';
  button.textContent = 'Скрыть';

  button.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();

    await storage.hide({
      id: card.id,
      title: card.title,
      url: card.url ?? normalize999AdUrl(card.link.getAttribute('href') ?? '') ?? undefined,
      hiddenAt: new Date().toISOString(),
      source: window.location.href,
    });

    card.element.classList.add(HIDDEN_CLASS);
    document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  });

  if (card.element === card.link) {
    card.link.classList.add(CARD_CLASS);
    card.link.append(button);
    return;
  }

  card.element.classList.add(CARD_CLASS);
  card.element.append(button);
}

function removeCardButton(element: HTMLElement, id: string): void {
  element.querySelector(`.${BUTTON_CLASS}[data-cleaner999-id="${id}"]`)?.remove();
}

function decorateDetailPage(state: HiddenAdsState, storage: HiddenAdsStorage): void {
  const id = getCurrent999AdId();
  const existingPanel = document.getElementById(DETAIL_PANEL_ID);

  if (!id) {
    existingPanel?.remove();
    return;
  }

  const panel = existingPanel ?? document.createElement('aside');
  panel.id = DETAIL_PANEL_ID;
  panel.className = 'cleaner999-detail-panel';
  panel.innerHTML = '';

  const status = document.createElement('span');
  status.className = 'cleaner999-detail-status';
  status.textContent = state[id] ? 'Объявление скрыто' : '999 Cleaner';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cleaner999-detail-button';
  button.textContent = state[id] ? 'Показать' : 'Скрыть объявление';

  button.addEventListener('click', async () => {
    if (state[id]) {
      await storage.unhide(id);
    } else {
      await storage.hide({
        id,
        title: document.title.trim(),
        url: normalize999AdUrl(window.location.href) ?? undefined,
        hiddenAt: new Date().toISOString(),
        source: window.location.href,
      });
    }

    document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  });

  panel.append(status, button);

  if (!existingPanel) {
    document.body.append(panel);
  }
}
