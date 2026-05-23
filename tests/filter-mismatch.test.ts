import { describe, expect, it } from 'vitest';
import { find999AdCards } from '../src/999/dom';
import { shouldForceHide999Ad } from '../src/999/filter-mismatch';

const FILTERED_LIST_URL =
  'https://999.md/ru/list/real-estate/apartments-and-rooms?o_16_1=912&o_30_241=894&o_32_9=15666&to_9441_2=500&unit_9441_2=eur';

describe('999 forced filter hiding', () => {
  it('force hides booster ads outside the active location and price filters', () => {
    document.body.innerHTML = `
      <article>
        <a href="/ru/104322153?placement=ADS_LIST_HEADER_REDESIGN&adType=booster">
          2-х комнатная квартира, Старая Почта, Кишинёв 200 200 €
        </a>
      </article>
    `;

    const card = findOnlyCard();
    expect(shouldForceHide999Ad(card, FILTERED_LIST_URL)).toBe(true);
  });

  it('does not force hide normal organic cards even when their text looks mismatched', () => {
    document.body.innerHTML = `
      <article>
        <a href="/ru/104322153?location=subcategory&index=1">
          2-х комнатная квартира, Старая Почта, Кишинёв 200 200 €
        </a>
      </article>
    `;

    const card = findOnlyCard();
    expect(shouldForceHide999Ad(card, FILTERED_LIST_URL)).toBe(false);
  });

  it('keeps matching booster ads visible', () => {
    document.body.innerHTML = `
      <article>
        <a href="/ru/104132261?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
          2-х комнатная квартира, Буюканы, Кишинёв 450 €
        </a>
      </article>
    `;

    const card = findOnlyCard();
    expect(shouldForceHide999Ad(card, FILTERED_LIST_URL)).toBe(false);
  });

  it('force hides inline boosters with conflicting room count and sector', () => {
    document.body.innerHTML = `
      <article>
        <a href="/ru/76981757?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
          1-комнатная квартира, 45 м², Рышкановка, Кишинёв 500 €
        </a>
      </article>
    `;

    const card = findOnlyCard();
    expect(shouldForceHide999Ad(card, FILTERED_LIST_URL)).toBe(true);
  });

  it('force hides booster ads that exceed the active EUR price cap', () => {
    document.body.innerHTML = `
      <article>
        <a href="/ru/103000000?placement=ADS_LIST_INLINE_REDESIGN&adType=booster">
          2-х комнатная квартира, Буюканы, Кишинёв 650 €
        </a>
      </article>
    `;

    const card = findOnlyCard();
    expect(shouldForceHide999Ad(card, FILTERED_LIST_URL)).toBe(true);
  });
});

function findOnlyCard() {
  const [card] = find999AdCards(document);
  expect(card).toBeDefined();
  if (!card) {
    throw new Error('Expected a detected 999 ad card');
  }

  return card;
}
