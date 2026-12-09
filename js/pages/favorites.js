import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { getFavorites } from '../modules/favorites.js';
import { renderCard } from '../modules/cards.js';
import { el, CHARS, rating, temp } from '../modules/format.js';

initCommon();
const $ = (id) => document.getElementById(id);
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });

function render() {
  const ids = getFavorites();
  const list = ids.map((id) => dests.find((d) => d.id === id)).filter(Boolean);
  $('fav-msg').textContent = list.length ? `В избранном направлений: ${list.length} из 10.` : 'Избранное пока пусто. Добавьте направления в каталоге или на странице подбора.';
  $('fav-grid').replaceChildren(...list.map((d) => renderCard(d, { onFav: render })));
  const table = $('compare');
  table.replaceChildren();
  if (list.length < 2) { $('compare-wrap').hidden = true; return; }
  $('compare-wrap').hidden = false;
  const head = el('tr', {}, el('th', { scope: 'col', text: 'Характеристика' }), ...list.map((d) => el('th', { scope: 'col', text: d.nameRu })));
  table.append(el('thead', {}, head));
  const body = el('tbody');
  for (const [k, label] of Object.entries(CHARS)) body.append(el('tr', {}, el('th', { scope: 'row', text: label }), ...list.map((d) => el('td', { text: rating(d.ratings[k]) }))));
  body.append(el('tr', {}, el('th', { scope: 'row', text: 'Июль, °C' }), ...list.map((d) => el('td', { text: temp(d.temps[6]) }))));
  body.append(el('tr', {}, el('th', { scope: 'row', text: 'Январь, °C' }), ...list.map((d) => el('td', { text: temp(d.temps[0]) }))));
  table.append(body);
}
if (dests) render();
