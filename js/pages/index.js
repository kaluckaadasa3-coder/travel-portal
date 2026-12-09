import { loadDestinations, loadRegions } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { renderCard } from '../modules/cards.js';
import { CHARS } from '../modules/format.js';
import { countUp } from '../modules/countup.js';

initCommon();
const loader = document.getElementById('loader');
const errorBox = document.getElementById('error');

const [regions, dests] = await Promise.all([loadRegions({ loader, errorBox }), loadDestinations({ errorBox })]);
if (regions && dests) {
  const t = regions.totals;
  document.querySelectorAll('[data-count]').forEach((n) => countUp(n, t.destinations));
  countUp(document.getElementById('stat-countries'), t.countries);
  countUp(document.getElementById('stat-regions'), t.regions);
  countUp(document.getElementById('stat-rating'), t.avgRating, (v) => String(v.toFixed(2)).replace('.', ','));

  const host = document.getElementById('top-cards');
  host.replaceChildren();
  const used = new Set();
  for (const [key, title] of [['beaches', 'Для любителей пляжа'], ['culture', 'Для любителей культуры'], ['nature', 'Для любителей природы']]) {
    const id = regions.topByType[key].find((i) => !used.has(i));
    const d = dests.find((x) => x.id === id);
    if (!d) continue;
    used.add(d.id);
    const wrap = document.createElement('div');
    const h = document.createElement('h3');
    h.textContent = `${title}: ${CHARS[key].toLowerCase()} ${String(d.ratings[key]).replace('.', ',')} из 5`;
    wrap.append(h, renderCard(d, { headingLevel: 4 }));
    host.append(wrap);
  }
}
