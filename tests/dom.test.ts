import { describe, expect, it } from 'vitest';
import { find999AdCards, getCurrent999AdId } from '../src/999/dom';

describe('999 DOM helpers', () => {
  it('finds ad cards from detail links and deduplicates links inside the same card', () => {
    document.body.innerHTML = `
      <main>
        <article class="card">
          <a href="/ru/101733641">Main title</a>
          <a href="/ru/101733641?gallery=1">Photo</a>
        </article>
        <ul>
          <li>
            <div><a href="https://999.md/ro/100936448">Second title</a></div>
          </li>
        </ul>
        <a href="/ru/list/real-estate">Not an ad</a>
      </main>
    `;

    const cards = find999AdCards(document);

    expect(cards).toHaveLength(2);
    expect(cards.map((card) => card.id)).toEqual(['101733641', '100936448']);
    expect(cards[0]?.element.tagName).toBe('ARTICLE');
    expect(cards[1]?.element.tagName).toBe('LI');
  });

  it('falls back to the link element when no card-like ancestor exists', () => {
    document.body.innerHTML = '<span><a href="/ru/101733641">Tiny link</a></span>';

    const [card] = find999AdCards(document);

    expect(card?.element.tagName).toBe('A');
  });

  it('does not collapse all grid ads into the shared 999 list container', () => {
    document.body.innerHTML = `
      <main>
        <div data-testid="items-list" class="styles_list__container__Y52eX">
          <a class="styles_advert__photo__link__SnL_t" href="/ro/85455852">
            <div class="styles_advert__photo__LEZSg">First grid ad</div>
          </a>
          <a class="styles_advert__photo__link__SnL_t" href="/ro/103633290">
            <div class="styles_advert__photo__LEZSg">Second grid ad</div>
          </a>
        </div>
      </main>
    `;

    const cards = find999AdCards(document);

    expect(cards).toHaveLength(2);
    expect(cards.map((card) => card.id)).toEqual(['85455852', '103633290']);
    expect(cards.map((card) => card.element)).toEqual([
      document.querySelector<HTMLAnchorElement>('a[href="/ro/85455852"]'),
      document.querySelector<HTMLAnchorElement>('a[href="/ro/103633290"]'),
    ]);
  });

  it('uses the largest single-ad wrapper inside a shared 999 grid', () => {
    document.body.innerHTML = `
      <main>
        <div data-testid="items-list" class="styles_list__container__Y52eX">
          <div class="styles_advert__root__First">
            <div>
              <a class="styles_advert__photo__link__SnL_t" href="/ru/104322153?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
                Booster grid ad
              </a>
            </div>
          </div>
          <div class="styles_advert__root__Second">
            <div>
              <a class="styles_advert__photo__link__SnL_t" href="/ru/104132261?location=subcategory&index=2">
                Organic grid ad
              </a>
            </div>
          </div>
        </div>
      </main>
    `;

    const cards = find999AdCards(document);

    expect(cards).toHaveLength(2);
    expect(cards.map((card) => card.element)).toEqual([
      document.querySelector<HTMLElement>('.styles_advert__root__First'),
      document.querySelector<HTMLElement>('.styles_advert__root__Second'),
    ]);
  });

  it('uses a plain grid slot wrapper when 999 wraps a card link in an unclassified div', () => {
    document.body.innerHTML = `
      <main>
        <div data-testid="items-list" class="styles_list__container__Y52eX">
          <div id="booster-slot">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/100472993?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
              Booster grid ad
            </a>
          </div>
          <div id="organic-slot">
            <a class="styles_advert__photo__link__SnL_t" href="/ru/104132261?location=subcategory&index=2">
              Organic grid ad
            </a>
          </div>
        </div>
      </main>
    `;

    const cards = find999AdCards(document);

    expect(cards).toHaveLength(2);
    expect(cards.map((card) => card.element)).toEqual([
      document.getElementById('booster-slot'),
      document.getElementById('organic-slot'),
    ]);
  });

  it('extracts the current detail page id from a 999 URL', () => {
    expect(getCurrent999AdId('https://999.md/ru/101733641')).toBe('101733641');
    expect(getCurrent999AdId('https://999.md/ro/100936448?from=list')).toBe('100936448');
    expect(getCurrent999AdId('https://999.md/ru/list/real-estate')).toBeNull();
  });
});
