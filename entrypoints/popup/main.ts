import './style.css';
import { listHiddenAds } from '../../src/storage/hidden-ads';
import { hiddenAdsStorage } from '../../src/storage/storage-adapter';

const summary = document.querySelector<HTMLParagraphElement>('#summary');
const clearButton = document.querySelector<HTMLButtonElement>('#clear');
const list = document.querySelector<HTMLOListElement>('#ads');
const empty = document.querySelector<HTMLParagraphElement>('#empty');

void render();

clearButton?.addEventListener('click', async () => {
  await hiddenAdsStorage.clear();
  await render();
});

async function render(): Promise<void> {
  if (!summary || !list || !empty || !clearButton) {
    return;
  }

  const ads = listHiddenAds(await hiddenAdsStorage.load());
  summary.textContent = hiddenSummary(ads.length);
  clearButton.disabled = ads.length === 0;
  list.innerHTML = '';
  empty.hidden = ads.length > 0;

  for (const ad of ads) {
    const item = document.createElement('li');
    item.className = 'ads__item';

    const link = document.createElement(ad.url ? 'a' : 'span');
    link.className = 'ads__title';
    link.textContent = ad.title || `Объявление ${ad.id}`;

    if (link instanceof HTMLAnchorElement && ad.url) {
      link.href = ad.url;
      link.target = '_blank';
      link.rel = 'noreferrer';
    }

    const meta = document.createElement('span');
    meta.className = 'ads__meta';
    meta.textContent = new Date(ad.hiddenAt).toLocaleString('ru-RU');

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'ads__remove';
    remove.textContent = 'Показать';
    remove.addEventListener('click', async () => {
      await hiddenAdsStorage.unhide(ad.id);
      await render();
    });

    item.append(link, meta, remove);
    list.append(item);
  }
}

function hiddenSummary(count: number): string {
  if (count === 0) {
    return 'Нет скрытых объявлений';
  }

  return `Скрыто: ${count}`;
}
