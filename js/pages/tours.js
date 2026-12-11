import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { renderCard } from '../modules/cards.js';
import { avgRating } from '../modules/format.js';

initCommon();
const PER_PAGE = 9;

// Какие номера страниц показывать: первая, последняя и соседи текущей (остальное сворачивается в «…»).
function pageNumbers(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (page >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => set.add(n));
  return [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
}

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
    $('count').textContent += pages > 1 ? `. Страница ${page} из ${pages}` : '';
    const pag = $('pagination');
    pag.replaceChildren();
    if (pages > 1) {
      const go = (n) => { page = n; render(); $('grid').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      const makeBtn = (text, label, n, disabled) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'button button--small'; b.textContent = text;
        b.setAttribute('aria-label', label); b.disabled = disabled;
        b.addEventListener('click', () => go(n));
        return b;
      };
      pag.append(makeBtn('‹', 'Предыдущая страница', page - 1, page === 1));
      let prev = 0;
      pageNumbers(page, pages).forEach((n) => {
        if (n - prev > 1) {
          const gap = document.createElement('span');
          gap.className = 'pagination__gap'; gap.textContent = '…'; gap.setAttribute('aria-hidden', 'true');
          pag.append(gap);
        }
        const b = makeBtn(String(n), `Страница ${n}`, n, false);
        if (n === page) { b.classList.add('button--active'); b.setAttribute('aria-current', 'page'); }
        pag.append(b);
        prev = n;
      });
      pag.append(makeBtn('›', 'Следующая страница', page + 1, page === pages));
    }
  }
  ['search', 'f-region', 'f-budget', 'f-duration', 'f-sort'].forEach((id) => $(id).addEventListener('input', () => { page = 1; render(); }));
  $('search-form').addEventListener('submit', (e) => { e.preventDefault(); page = 1; render(); });
  render();
}
