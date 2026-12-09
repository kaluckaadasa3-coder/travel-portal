import { loadRegions } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { SEASON_RU } from '../modules/about-labels.js';

initCommon();
const $ = (id) => document.getElementById(id);
const r = await loadRegions({ loader: $('loader'), errorBox: $('error') });
if (r) {
  const t = r.totals;
  $('dataset-facts').replaceChildren(...[
    `Направлений в подготовленном файле: ${t.destinations}`, `Стран: ${t.countries}`, `Регионов: ${t.regions}`,
    `Средняя оценка по всем характеристикам: ${String(t.avgRating).replace('.', ',')} из 5`,
    'Средняя температура по сезонам: ' + Object.entries(r.avgTempBySeason).map(([k, v]) => `${SEASON_RU[k]} ${String(v).replace('.', ',')} °C`).join(', ')
  ].map((x) => { const li = document.createElement('li'); li.textContent = x; return li; }));
  $('sample-warning').hidden = !r.isSample;
}
