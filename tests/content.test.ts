import { describe, expect, it } from 'vitest';
import { initialize999Cleaner } from '../src/content/initialize-999-cleaner';

describe('999 content initializer', () => {
  it('keeps the hide button inside link-wrapped 999 ad cards', async () => {
    document.body.innerHTML = `
      <main>
        <a class="styles_advert__photo__link" href="/ru/103481638">
          <div class="styles_advert__photo">
            <h4>Current 999 card</h4>
          </div>
        </a>
      </main>
    `;

    await initialize999Cleaner({ isInvalid: true }, createMemoryHiddenAdsStorage());

    const link = document.querySelector<HTMLAnchorElement>('a[href="/ru/103481638"]');
    const button = document.querySelector<HTMLButtonElement>('.cleaner999-hide-button');

    expect(button).not.toBeNull();
    expect(button?.parentElement).toBe(link);
    expect(link?.classList.contains('cleaner999-card')).toBe(true);
  });

  it('force hides booster cards that violate active list filters', async () => {
    window.history.replaceState(
      {},
      '',
      '/ru/list/real-estate/apartments-and-rooms?o_16_1=912&o_30_241=894&o_32_9=15666&to_9441_2=500&unit_9441_2=eur',
    );
    document.body.innerHTML = `
      <main>
        <article>
          <a href="/ru/104322153?placement=ADS_LIST_HEADER_REDESIGN&adType=booster">
            2-х комнатная квартира, Старая Почта, Кишинёв 200 200 €
          </a>
        </article>
      </main>
    `;

    await initialize999Cleaner({ isInvalid: true }, createMemoryHiddenAdsStorage());

    const card = document.querySelector<HTMLElement>('article');

    expect(card?.classList.contains('cleaner999-filter-hidden')).toBe(true);
    expect(card?.querySelector('.cleaner999-hide-button')).toBeNull();
  });

  it('force hides the grid item wrapper so filtered boosters do not leave empty cells', async () => {
    window.history.replaceState(
      {},
      '',
      '/ru/list/real-estate/apartments-and-rooms?o_16_1=912&o_30_241=894&o_32_9=15666&to_9441_2=500&unit_9441_2=eur',
    );
    document.body.innerHTML = `
      <main>
        <div data-testid="items-list">
          <div class="styles_advert__root__First">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/104322153?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
              2-х комнатная квартира, Старая Почта, Кишинёв 200 200 €
            </a>
          </div>
          <div class="styles_advert__root__Second">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/104132261?location=subcategory&index=2">
              2-х комнатная квартира, Буюканы, Кишинёв 450 €
            </a>
          </div>
        </div>
      </main>
    `;

    await initialize999Cleaner({ isInvalid: true }, createMemoryHiddenAdsStorage());

    const boosterWrapper = document.querySelector<HTMLElement>('.styles_advert__root__First');
    const boosterLink = document.querySelector<HTMLElement>('a[href^="/ru/104322153"]');
    const organicWrapper = document.querySelector<HTMLElement>('.styles_advert__root__Second');

    expect(boosterWrapper?.classList.contains('cleaner999-filter-hidden')).toBe(true);
    expect(boosterLink?.classList.contains('cleaner999-filter-hidden')).toBe(false);
    expect(organicWrapper?.classList.contains('cleaner999-filter-hidden')).toBe(false);
  });

  it('force hides plain grid slot wrappers when 999 does not put classes on the wrapper', async () => {
    window.history.replaceState(
      {},
      '',
      '/ru/list/real-estate/apartments-and-rooms?o_16_1=912&o_30_241=894&o_32_9=15666&to_9441_2=500&unit_9441_2=eur',
    );
    document.body.innerHTML = `
      <main>
        <div data-testid="items-list">
          <div id="booster-slot">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/100472993?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
              2-х комнатная квартира, БАМ, Бельцы, Бельцы мун. 400 €
            </a>
          </div>
          <div id="organic-slot">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/104132261?location=subcategory&index=2">
              2-х комнатная квартира, Буюканы, Кишинёв 450 €
            </a>
          </div>
        </div>
      </main>
    `;

    await initialize999Cleaner({ isInvalid: true }, createMemoryHiddenAdsStorage());

    const boosterWrapper = document.getElementById('booster-slot');
    const boosterLink = document.querySelector<HTMLElement>('a[href^="/ru/100472993"]');
    const organicWrapper = document.getElementById('organic-slot');

    expect(boosterWrapper?.classList.contains('cleaner999-filter-hidden')).toBe(true);
    expect(boosterLink?.classList.contains('cleaner999-filter-hidden')).toBe(false);
    expect(organicWrapper?.classList.contains('cleaner999-filter-hidden')).toBe(false);
  });
});

function createMemoryHiddenAdsStorage() {
  return {
    async load() {
      return {};
    },
    async hide() {
      return {};
    },
    async unhide() {
      return {};
    },
    async clear() {
      return {};
    },
  };
}
