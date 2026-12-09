import { el, cityImage, rating, temp, days, BUDGETS, CHARS, avgRating, NO_DATA } from './format.js';
import { openModal } from './modal.js';
import { isFavorite, toggleFavorite } from './favorites.js';

export function quickView(d, trigger) {
  const box = document.createElement('div');
  box.append(cityImage(d, 'card__media'));
  box.append(el('p', { class: 'card__meta', text: `${d.countryRu}, ${d.regionRu} · бюджет: ${BUDGETS[d.budget]} · ${days(d)}` }));
  box.append(el('p', { text: d.short || NO_DATA }));
  const list = el('ul');
  for (const [k, v] of Object.entries(d.ratings)) list.append(el('li', { text: `${CHARS[k]}: ${rating(v)} из 5` }));
  box.append(list);
  box.append(el('a', { class: 'button button--primary', href: `tour.html?id=${encodeURIComponent(d.id)}`, text: 'Открыть карточку' }));
  openModal({ title: d.nameRu, content: box, trigger });
}

export function favButton(d, onChange) {
  const btn = el('button', { class: 'button button--small', type: 'button' });
  const paint = () => {
    const on = isFavorite(d.id);
    btn.textContent = on ? '★ В избранном' : '☆ В избранное';
    btn.setAttribute('aria-pressed', String(on));
  };
  btn.addEventListener('click', () => {
    const r = toggleFavorite(d.id);
    if (!r.ok) openModal({ title: 'Избранное заполнено', content: r.reason, trigger: btn });
    paint();
    if (onChange) onChange();
  });
  paint();
  return btn;
}

export function renderCard(d, { pct = null, onFav, headingLevel = 3 } = {}) {
  const month = d.temps;
  const art = el('article', { class: 'card' + (pct !== null ? ' card--match' : '') });
  art.append(cityImage(d));
  const body = el('div', { class: 'card__body' });
  const h = el(`h${headingLevel}`, { class: 'card__title' });
  h.append(el('a', { href: `tour.html?id=${encodeURIComponent(d.id)}`, text: d.nameRu }));
  body.append(h);
  body.append(el('p', { class: 'card__meta', text: `${d.countryRu} · ${d.regionRu}` }));
  const tags = el('p', { class: 'card__meta' });
  if (pct !== null) tags.append(el('span', { class: 'tag tag--match', text: `Совпадение ${pct}%` }), ' ');
  tags.append(el('span', { class: 'tag', text: `Бюджет: ${BUDGETS[d.budget]}` }), ' ', el('span', { class: 'tag', text: days(d) }));
  body.append(tags);
  const avg = avgRating(d);
  body.append(el('p', { class: 'card__text', text: `Средняя оценка: ${avg === null ? NO_DATA : avg.toFixed(1).replace('.', ',')} из 5. Июль: ${temp(month[6])}.` }));
  const actions = el('div', { class: 'card__actions' });
  const quick = el('button', { class: 'button button--small', type: 'button', text: 'Быстрый просмотр' });
  quick.addEventListener('click', () => quickView(d, quick));
  actions.append(quick, favButton(d, onFav));
  body.append(actions);
  art.append(body);
  return art;
}
