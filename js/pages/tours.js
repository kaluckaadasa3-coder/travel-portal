import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { renderCard } from '../modules/cards.js';
import { avgRating } from '../modules/format.js';

initCommon();
const PER_PAGE = 9;
const $ = (id) => document.getElementById(id);
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });
let page = 1;

if (dests) {
  const regionSel = $('f-region');
  [...new Map(dests.map((d) => [d.region, d.regionRu]))].sort((a, b) => a[1].localeCompare(b[1], 'ru'))
    .forEach(([v, l]) => regionSel.append(new Option(l, v)));

  const durationOf = (d) => { const m = (d.daysMin + d.daysMax) / 2; return m <= 4 ? 'short' : m <= 6 ? 'medium' : 'long'; };

  function filtered() {
    const q = $('search').value.trim().toLowerCase();
    let list = dests.filter((d) =>
      (!q || `${d.nameRu} ${d.name} ${d.countryRu} ${d.country}`.toLowerCase().includes(q)) &&
      (!regionSel.value || d.region === regionSel.value) &&
      (!$('f-budget').value || d.budget === Number($('f-budget').value)) &&
      (!$('f-duration').value || durationOf(d) === $('f-duration').value));
    const sort = $('f-sort').value;
    list = [...list].sort(sort === 'name'
      ? (a, b) => a.nameRu.localeCompare(b.nameRu, 'ru')
      : (a, b) => (avgRating(b) ?? -1) - (avgRating(a) ?? -1) || a.nameRu.localeCompare(b.nameRu, 'ru'));
    return list;
  }

  function render() {
    const list = filtered();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = Math.min(page, pages);
    const grid = $('grid');
    grid.replaceChildren(...list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((d) => renderCard(d)));
    $('count').textContent = list.length ? `Найдено направлений: ${list.length}` : 'Ничего не найдено. Измените фильтры.';
    const pag = $('pagination');
    pag.replaceChildren();
    if (pages > 1) for (let i = 1; i <= pages; i++) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'button button--small' + (i === page ? ' button--active' : '');
      b.textContent = String(i); b.setAttribute('aria-label', `Страница ${i}`);
      if (i === page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => { page = i; render(); $('grid').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      pag.append(b);
    }
  }
  ['search', 'f-region', 'f-budget', 'f-duration', 'f-sort'].forEach((id) => $(id).addEventListener('input', () => { page = 1; render(); }));
  $('search-form').addEventListener('submit', (e) => { e.preventDefault(); page = 1; render(); });
  render();
}
